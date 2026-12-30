import crypto from "crypto";
import mongoose from "mongoose";
import Cart from "../models/cartModel.js";
import Store from "../models/storeModel.js";
import Product from "../models/productModel.js";

const GUEST_COOKIE_NAME = "wavebuy_guest_cart";
const GUEST_CART_DAYS = 30;

const createGuestToken = () => crypto.randomBytes(32).toString("hex");

const hashGuestToken = (token) =>
  crypto.createHash("sha256").update(token).digest("hex");

const setGuestCookie = (res, token) => {
  const isProduction = process.env.NODE_ENV === "production";

  res.cookie(GUEST_COOKIE_NAME, token, {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? "none" : "lax",
    maxAge: GUEST_CART_DAYS * 24 * 60 * 60 * 1000,
    path: "/",
  });
};

const getActiveStore = (slug) =>
  Store.findOne({
    slug: slug.toLowerCase(),
    status: "active",
  });

const getOrCreateCart = async (req, res, storeId) => {
  let identity;

  if (req.user) {
    identity = { user: req.user._id };
  } else {
    let token = req.cookies?.[GUEST_COOKIE_NAME];

    if (!token || !/^[a-f0-9]{64}$/i.test(token)) {
      token = createGuestToken();
      setGuestCookie(res, token);
    }

    identity = { guestTokenHash: hashGuestToken(token) };
  }

  const filter = { store: storeId, ...identity };

  let cart = await Cart.findOne(filter);

  if (cart) return cart;

  try {
    return await Cart.create({
      ...filter,
      items: [],
      ...(identity.guestTokenHash
        ? {
            expiresAt: new Date(
              Date.now() + GUEST_CART_DAYS * 86400000
            ),
          }
        : {}),
    });
  } catch (error) {
    if (error.code === 11000) {
      return Cart.findOne(filter);
    }

    throw error;
  }
};

const getSelectedVariant = (product, variantId) => {
  if (!product.variants?.length) {
    return variantId ? null : null;
  }

  if (!variantId || !mongoose.Types.ObjectId.isValid(variantId)) {
    return null;
  }

  return product.variants.id(variantId) || null;
};

const getCartResponse = (cart, store) => {
  let subtotal = 0;

  const items = cart.items.map((item) => {
    const product = item.product;
    const variant = product?.variants?.id(item.variantId);

    const hasVariants = Boolean(product?.variants?.length);
    const validVariant = !hasVariants || Boolean(variant);

    const stock = hasVariants
      ? variant?.stockQuantity ?? 0
      : product?.stockQuantity ?? 0;

    const available = Boolean(
      product &&
      product.store?.toString() === store._id.toString() &&
      product.status === "published" &&
      validVariant &&
      stock >= item.quantity
    );

    const unitPrice = product?.price ?? 0;
    const lineTotal = available ? unitPrice * item.quantity : 0;

    subtotal += lineTotal;

    return {
      id: item._id,
      product: product
        ? {
            id: product._id,
            name: product.name,
            slug: product.slug,
            price: product.price,
            images: product.images,
            stockQuantity: product.stockQuantity,
          }
        : null,
      variant: variant
        ? {
            id: variant._id,
            colour: variant.colour,
            colourCode: variant.colourCode,
            sku: variant.sku,
            images: variant.images,
            stockQuantity: variant.stockQuantity,
          }
        : null,
      quantity: item.quantity,
      unitPrice,
      lineTotal,
      available,
      availableStock: stock,
    };
  });

  return {
    id: cart._id,
    store: {
      id: store._id,
      name: store.name,
      slug: store.slug,
      currency: store.currency,
    },
    items,
    itemCount: items.reduce((total, item) => total + item.quantity, 0),
    subtotal,
    updatedAt: cart.updatedAt,
  };
};

const populateCart = async (cart) => {
  await cart.populate({
    path: "items.product",
    select: "name slug price images stockQuantity status store variants",
  });

  return cart;
};

export const getCart = async (req, res) => {
  try {
    const store = await getActiveStore(req.params.slug);

    if (!store) {
      return res.status(404).json({
        success: false,
        message: "Store not found or currently unavailable",
      });
    }

    const cart = await getOrCreateCart(req, res, store._id);

    await populateCart(cart);

    return res.status(200).json({
      success: true,
      cart: getCartResponse(cart, store),
    });
  } catch (error) {
    console.error("Get cart error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve cart",
    });
  }
};

export const addCartItem = async (req, res) => {
  try {
    const {
      productId,
      variantId = null,
      quantity = 1,
    } = req.body;

    if (!mongoose.Types.ObjectId.isValid(productId)) {
      return res.status(400).json({
        success: false,
        message: "A valid product ID is required",
      });
    }

    if (!Number.isInteger(quantity) || quantity < 1) {
      return res.status(400).json({
        success: false,
        message: "Quantity must be a positive whole number",
      });
    }

    const store = await getActiveStore(req.params.slug);

    if (!store) {
      return res.status(404).json({
        success: false,
        message: "Store not found or currently unavailable",
      });
    }

    const product = await Product.findOne({
      _id: productId,
      store: store._id,
      status: "published",
    });

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found or unavailable",
      });
    }

    const hasVariants = product.variants?.length > 0;
    const variant = hasVariants
      ? getSelectedVariant(product, variantId)
      : null;

    if (hasVariants && !variant) {
      return res.status(400).json({
        success: false,
        message: "Please select an available product colour",
      });
    }

    const availableStock = hasVariants
      ? variant.stockQuantity
      : product.stockQuantity;

    if (availableStock < 1) {
      return res.status(409).json({
        success: false,
        message: "This product option is out of stock",
      });
    }

    const cart = await getOrCreateCart(req, res, store._id);

    const existingItem = cart.items.find((item) => {
      const sameProduct =
        item.product.toString() === product._id.toString();

      const sameVariant = variant
        ? item.variantId?.toString() === variant._id.toString()
        : !item.variantId;

      return sameProduct && sameVariant;
    });

    const newQuantity = existingItem
      ? existingItem.quantity + quantity
      : quantity;

    if (newQuantity > availableStock) {
      return res.status(409).json({
        success: false,
        message: `Only ${availableStock} units are currently available`,
      });
    }

    if (existingItem) {
      existingItem.quantity = newQuantity;
    } else {
      cart.items.push({
        product: product._id,
        variantId: variant?._id || null,
        quantity,
      });
    }

    if (!req.user) {
      cart.expiresAt = new Date(
        Date.now() + GUEST_CART_DAYS * 86400000
      );
    }

    await cart.save();
    await populateCart(cart);

    return res.status(200).json({
      success: true,
      message: "Product added to cart successfully",
      cart: getCartResponse(cart, store),
    });
  } catch (error) {
    console.error("Add cart item error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to add product to cart",
    });
  }
};

export const updateCartItem = async (req, res) => {
  try {
    const { itemId } = req.params;
    const { quantity } = req.body;

    if (!mongoose.Types.ObjectId.isValid(itemId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid cart item ID",
      });
    }

    if (!Number.isInteger(quantity) || quantity < 1) {
      return res.status(400).json({
        success: false,
        message: "Quantity must be a positive whole number",
      });
    }

    const store = await getActiveStore(req.params.slug);

    if (!store) {
      return res.status(404).json({
        success: false,
        message: "Store not found or currently unavailable",
      });
    }

    const cart = await getOrCreateCart(req, res, store._id);
    const item = cart.items.id(itemId);

    if (!item) {
      return res.status(404).json({
        success: false,
        message: "Cart item not found",
      });
    }

    const product = await Product.findOne({
      _id: item.product,
      store: store._id,
      status: "published",
    });

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "This product is no longer available",
      });
    }

    const variant = product.variants?.length
      ? product.variants.id(item.variantId)
      : null;

    if (product.variants?.length && !variant) {
      return res.status(409).json({
        success: false,
        message: "The selected product option is no longer available",
      });
    }

    const stock = variant
      ? variant.stockQuantity
      : product.stockQuantity;

    if (quantity > stock) {
      return res.status(409).json({
        success: false,
        message: `Only ${stock} units are currently available`,
      });
    }

    item.quantity = quantity;

    if (!req.user) {
      cart.expiresAt = new Date(
        Date.now() + GUEST_CART_DAYS * 86400000
      );
    }

    await cart.save();
    await populateCart(cart);

    return res.status(200).json({
      success: true,
      message: "Cart quantity updated successfully",
      cart: getCartResponse(cart, store),
    });
  } catch (error) {
    console.error("Update cart item error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update cart item",
    });
  }
};

export const removeCartItem = async (req, res) => {
  try {
    const { itemId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(itemId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid cart item ID",
      });
    }

    const store = await getActiveStore(req.params.slug);

    if (!store) {
      return res.status(404).json({
        success: false,
        message: "Store not found or currently unavailable",
      });
    }

    const cart = await getOrCreateCart(req, res, store._id);
    const item = cart.items.id(itemId);

    if (!item) {
      return res.status(404).json({
        success: false,
        message: "Cart item not found",
      });
    }

    item.deleteOne();

    if (!req.user) {
      cart.expiresAt = new Date(
        Date.now() + GUEST_CART_DAYS * 86400000
      );
    }

    await cart.save();
    await populateCart(cart);

    return res.status(200).json({
      success: true,
      message: "Product removed from cart",
      cart: getCartResponse(cart, store),
    });
  } catch (error) {
    console.error("Remove cart item error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to remove cart item",
    });
  }
};