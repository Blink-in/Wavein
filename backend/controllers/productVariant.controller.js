import mongoose from "mongoose";
import Product from "../models/productModel.js";
import Store from "../models/storeModel.js";

const isImagePath = (value) =>
  typeof value === "string" &&
  (value.startsWith("/") || /^https?:\/\//i.test(value));

const cleanVariants = (variants) => {
  if (!Array.isArray(variants) || variants.length > 30) {
    throw new Error("Variants must be an array with no more than 30 colours");
  }

  const seen = new Set();

  return variants.map((variant) => {
    const colour = String(variant.colour || "").trim();
    const colourCode = variant.colourCode || "#76528B";
    const stockQuantity = Number(variant.stockQuantity);
    const images = variant.images || [];

    if (!colour || colour.length > 60) {
      throw new Error("Every variant needs a colour name");
    }

    if (!/^#[0-9a-fA-F]{6}$/.test(colourCode)) {
      throw new Error(`Invalid colour value for ${colour}`);
    }

    if (!Number.isInteger(stockQuantity) || stockQuantity < 0) {
      throw new Error(
        `Stock for ${colour} must be a non-negative whole number`
      );
    }

    if (
      !Array.isArray(images) ||
      images.length > 10 ||
      !images.every(isImagePath)
    ) {
      throw new Error(`Images for ${colour} must be valid uploaded image paths`);
    }

    const key = colour.toLowerCase();

    if (seen.has(key)) {
      throw new Error(`The colour ${colour} is duplicated`);
    }

    seen.add(key);

    return {
      ...(variant._id && mongoose.Types.ObjectId.isValid(variant._id)
        ? { _id: variant._id }
        : {}),
      colour,
      colourCode,
      sku: variant.sku ? String(variant.sku).trim().toUpperCase() : "",
      stockQuantity,
      images,
    };
  });
};

export const getProductVariants = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.productId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID",
      });
    }

    const store = await Store.findOne({
      owner: req.user._id,
    });

    if (!store) {
      return res.status(404).json({
        success: false,
        message: "Store not found",
      });
    }

    const product = await Product.findOne({
      _id: req.params.productId,
      store: store._id,
    }).select("variants stockQuantity");

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    return res.status(200).json({
      success: true,
      variants: product.variants,
      stockQuantity: product.stockQuantity,
    });
  } catch (error) {
    console.error("Get product variants error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve product variants",
    });
  }
};

export const updateProductVariants = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.productId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID",
      });
    }

    const store = await Store.findOne({
      owner: req.user._id,
    });

    if (!store) {
      return res.status(404).json({
        success: false,
        message: "Store not found",
      });
    }

    const product = await Product.findOne({
      _id: req.params.productId,
      store: store._id,
    });

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    const { variants, stockQuantity } = req.body;
    const cleanedVariants = cleanVariants(variants);
    const baseStock = Number(stockQuantity ?? product.stockQuantity);

    if (
      !cleanedVariants.length &&
      (!Number.isInteger(baseStock) || baseStock < 0)
    ) {
      return res.status(400).json({
        success: false,
        message: "Product stock must be a non-negative whole number",
      });
    }

    const totalStock = cleanedVariants.reduce(
      (total, variant) => total + variant.stockQuantity,
      0
    );

    product.variants = cleanedVariants;

    if (cleanedVariants.length) {
      product.stockQuantity = totalStock;

      if (!product.images.length) {
        product.images = cleanedVariants[0].images.slice(0, 10);
      }
    } else {
      product.stockQuantity = baseStock;
    }

    await product.save();

    return res.status(200).json({
      success: true,
      message: "Product variants updated successfully",
      variants: product.variants,
      stockQuantity: product.stockQuantity,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message || "Failed to update product variants",
    });
  }
};
