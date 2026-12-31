import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useOutletContext, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Check,
  ChevronRight,
  Image as ImageIcon,
  LoaderCircle,
  Minus,
  MoveHorizontal,
  Plus,
  RotateCcw,
  ShoppingBag,
} from "lucide-react";
import { toast } from "sonner";
import api from "../../services/api";

const formatCurrency = (amount, currency = "NGN") =>
  new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(amount || 0);

export default function StorefrontProductPage() {
  const { slug, productSlug } = useParams();
  const { store } = useOutletContext();

  const [product, setProduct] = useState(null);
  const [selectedVariantId, setSelectedVariantId] = useState("");
  const [selectedImage, setSelectedImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [error, setError] = useState("");
  const [isDragging, setIsDragging] = useState(false);
  const [rotationFrame, setRotationFrame] = useState(0);
  const dragStartX = useRef(0);
  const dragStartFrame = useRef(0);
  const draggingRef = useRef(false);

  useEffect(() => {
    let active = true;

    const loadProduct = async () => {
      setLoading(true);
      setError("");
      setProduct(null);
      setSelectedVariantId("");
      setSelectedImage(0);
      setQuantity(1);

      try {
        const { data } = await api.get(
          `/storefront/${slug}/products/${productSlug}`
        );

        if (active) {
          const nextProduct = data.product;
          setProduct(nextProduct);

          if (nextProduct.variants?.length) {
            setSelectedVariantId(nextProduct.variants[0]._id);
          }
        }
      } catch (requestError) {
        if (active) {
          setError(
            requestError.response?.data?.message ||
              "We couldn't find this product."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    loadProduct();

    return () => {
      active = false;
    };
  }, [slug, productSlug]);

  const selectedVariant = useMemo(
    () =>
      product?.variants?.find(
        (variant) => variant._id === selectedVariantId
      ) || null,
    [product, selectedVariantId]
  );

  const hasVariants = Boolean(product?.variants?.length);

  const images = hasVariants
    ? selectedVariant?.images || []
    : product?.images || [];

  const stockQuantity = hasVariants
    ? selectedVariant?.stockQuantity || 0
    : product?.stockQuantity || 0;

  const inStock = stockQuantity > 0;

  const rotationImages =
    images.length > 1 ? images : [];

  const rotationIndex =
    rotationImages.length > 1
      ? ((rotationFrame % rotationImages.length) +
          rotationImages.length) %
        rotationImages.length
      : selectedImage;

  const displayedImage =
    rotationImages.length > 1
      ? rotationImages[rotationIndex]
      : images[selectedImage];

  useEffect(() => {
    setSelectedImage(0);
    setRotationFrame(0);
    setQuantity(1);
  }, [selectedVariantId]);

  const startRotation = (event) => {
    if (rotationImages.length < 2) return;

    event.currentTarget.setPointerCapture(event.pointerId);
    dragStartX.current = event.clientX;
    dragStartFrame.current = rotationFrame;
    draggingRef.current = true;
    setIsDragging(true);
  };

  const dragRotation = (event) => {
    if (!draggingRef.current || rotationImages.length < 2) return;

    const distance = event.clientX - dragStartX.current;
    const frameDelta = Math.round(distance / 38);
    setRotationFrame(dragStartFrame.current + frameDelta);
  };

  const stopRotation = () => {
    draggingRef.current = false;
    setIsDragging(false);
  };

  const rotateByKey = (event) => {
    if (rotationImages.length < 2) return;

    if (event.key === "ArrowLeft") {
      setRotationFrame((current) => current - 1);
    }

    if (event.key === "ArrowRight") {
      setRotationFrame((current) => current + 1);
    }
  };

  const addToCart = async (event) => {
    if (!product || !inStock) return;

    if (hasVariants && !selectedVariant) {
      toast.error("Please select a colour first.");
      return;
    }

    try {
      setAdding(true);
      const sourceRect =
        event.currentTarget.getBoundingClientRect();

      const { data } = await api.post(
        `/storefront/${slug}/cart/items`,
        {
          productId: product._id,
          variantId: selectedVariant?._id || null,
          quantity,
        }
      );

      window.dispatchEvent(
        new CustomEvent("wavebuy-cart-updated", {
          detail: {
            sourceRect,
            image: images[selectedImage] || "",
            cartCount: data.cart?.itemCount || 0,
          },
        })
      );
    } catch (requestError) {
      toast.error(
        requestError.response?.data?.message ||
          "Unable to add this product to your cart."
      );
    } finally {
      setAdding(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center gap-3 text-sm text-[#88798E]">
        <LoaderCircle
          size={21}
          className="animate-spin text-[var(--store-primary)]"
        />
        Loading product...
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="mx-auto max-w-2xl px-5 py-24 text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[var(--store-soft)] text-[var(--store-primary)]">
          <ShoppingBag size={29} />
        </div>

        <h1 className="mt-6 text-2xl font-bold text-[var(--store-ink)]">
          Product unavailable
        </h1>

        <p className="mt-3 text-sm text-[#88798E]">
          {error || "This product could not be found."}
        </p>

        <Link
          to={`/store/${slug}`}
          className="mt-7 inline-flex items-center gap-2 rounded-xl bg-[var(--store-primary)] px-5 py-3 text-sm font-semibold text-white hover:bg-[var(--store-primary-dark)]"
        >
          <ArrowLeft size={16} />
          Back to shop
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1280px] px-5 py-10 sm:px-8 sm:py-14 lg:px-12">
      <Link
        to={`/store/${slug}`}
        className="inline-flex items-center gap-2 text-sm font-semibold text-[#88798E] transition hover:text-[var(--store-primary)]"
      >
        <ArrowLeft size={16} />
        Back to shop
      </Link>

      <div className="mt-8 grid gap-10 lg:grid-cols-2 lg:gap-16">
        <section>
          <div
            role="img"
            tabIndex={rotationImages.length > 1 ? 0 : -1}
            aria-label={
              rotationImages.length > 1
                ? "Drag left or right to rotate the product"
                : `${product.name} product image`
            }
            onPointerDown={startRotation}
            onPointerMove={dragRotation}
            onPointerUp={stopRotation}
            onPointerCancel={stopRotation}
            onKeyDown={rotateByKey}
            className={`relative h-[360px] w-full touch-none overflow-hidden rounded-2xl bg-[#F0EAF2] outline-none sm:h-[560px] ${
              rotationImages.length > 1
                ? isDragging
                  ? "cursor-grabbing"
                  : "cursor-grab"
                : ""
            }`}
          >
            {displayedImage ? (
              <img
                key={`${selectedVariantId}-${rotationIndex}`}
                src={displayedImage}
                alt={`${product.name}${selectedVariant ? ` in ${selectedVariant.colour}` : ""}`}
                className="h-full w-full object-contain"
              />
            ) : (
              <div className="flex h-full items-center justify-center text-[#A596AA]">
                <ImageIcon size={48} />
              </div>
            )}

            {product.isFeatured && (
              <span className="absolute left-4 top-4 rounded-full bg-white/95 px-4 py-2 text-[10px] font-bold uppercase tracking-wider text-[var(--store-primary)]">
                Featured product
              </span>
            )}
          </div>

          {images.length > 1 && (
            <div className="mt-4 flex flex-wrap gap-3">
              {images.map((image, index) => (
                <button
                  key={`${image}-${index}`}
                  type="button"
                  onClick={() => {
                    setSelectedImage(index);
                    setRotationFrame(index);
                  }}
                  className={`h-20 w-20 overflow-hidden rounded-xl border-2 transition ${
                    selectedImage === index
                      ? "border-[var(--store-primary)]"
                      : "border-transparent hover:border-[#DCCFE2]"
                  }`}
                  aria-label={`View product image ${index + 1}`}
                >
                  <img
                    src={image}
                    alt={`${product.name} image ${index + 1}`}
                    className="h-full w-full object-contain"
                  />
                </button>
              ))}
            </div>
          )}
        </section>

        <section className="lg:py-5">
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#A596AA]">
            <Link
              to={`/store/${slug}`}
              className="hover:text-[var(--store-primary)]"
            >
              Shop
            </Link>

            <ChevronRight size={13} />

            {product.category?.name && (
              <>
                <span>{product.category.name}</span>
                <ChevronRight size={13} />
              </>
            )}

            <span className="text-[#67596D]">{product.name}</span>
          </div>

          {product.category?.name && (
            <p className="mt-7 text-xs font-bold uppercase tracking-[0.18em] text-[#927DA0]">
              {product.category.name}
            </p>
          )}

          <h1 className="mt-3 text-3xl font-bold leading-tight tracking-[-0.04em] text-[var(--store-ink)] sm:text-4xl lg:text-5xl">
            {product.name}
          </h1>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <span className="text-2xl font-bold text-[var(--store-primary)]">
              {formatCurrency(product.price, store.currency)}
            </span>

            {product.compareAtPrice > product.price && (
              <>
                <span className="text-base text-[#A596AA] line-through">
                  {formatCurrency(
                    product.compareAtPrice,
                    store.currency
                  )}
                </span>

                <span className="rounded-full bg-[var(--store-soft)] px-3 py-1 text-xs font-semibold text-[var(--store-primary)]">
                  {Math.round(
                    ((product.compareAtPrice - product.price) /
                      product.compareAtPrice) *
                      100
                  )}
                  % off
                </span>
              </>
            )}
          </div>

          {hasVariants && (
            <div className="mt-8">
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-sm font-bold text-[var(--store-ink)]">
                  Choose a colour
                </h2>

                {selectedVariant && (
                  <span className="text-xs font-medium text-[#88798E]">
                    {selectedVariant.colour}
                  </span>
                )}

                {rotationImages.length > 1 && (
                  <div className="absolute bottom-4 left-1/2 flex -translate-x-1/2 items-center gap-2 rounded-full bg-white/95 px-3 py-2 text-[10px] font-bold uppercase tracking-wider text-[var(--store-primary)] shadow-sm">
                    <MoveHorizontal size={14} />
                    Drag to rotate
                  </div>
                )}

                {rotationImages.length > 1 && (
                  <button
                    type="button"
                    onPointerDown={(event) => event.stopPropagation()}
                    onClick={(event) => {
                      event.stopPropagation();
                      setRotationFrame(0);
                      setSelectedImage(0);
                    }}
                    className="absolute right-4 top-4 flex h-9 items-center gap-1.5 rounded-full bg-white/95 px-3 text-[10px] font-bold uppercase tracking-wider text-[var(--store-primary)] shadow-sm"
                  >
                    <RotateCcw size={14} />
                    Reset
                  </button>
                )}
              </div>

              <div className="mt-3 flex flex-wrap gap-3">
                {product.variants.map((variant) => {
                  const selected =
                    variant._id === selectedVariantId;

                  const available = variant.stockQuantity > 0;

                  return (
                    <button
                      key={variant._id}
                      type="button"
                      disabled={!available}
                      onClick={() =>
                        setSelectedVariantId(variant._id)
                      }
                      title={`${variant.colour}${available ? "" : " - Out of stock"}`}
                      className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                        selected
                          ? "border-[var(--store-primary)] bg-[var(--store-soft)] text-[var(--store-primary-dark)]"
                          : "border-[#E7DCEC] bg-white text-[#67596D] hover:border-[#BCA9C8]"
                      } disabled:cursor-not-allowed disabled:opacity-40`}
                    >
                      <span
                        className="h-5 w-5 rounded-full border border-black/10"
                        style={{
                          backgroundColor: variant.colourCode,
                        }}
                      />

                      {variant.colour}

                      {selected && <Check size={14} />}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div className="mt-6 flex items-center gap-2">
            {inStock ? (
              <>
                <span className="h-2 w-2 rounded-full bg-emerald-500" />
                <span className="text-sm font-medium text-emerald-700">
                  In stock
                </span>
                <span className="text-xs text-[#A596AA]">
                  ({stockQuantity} available)
                </span>
              </>
            ) : (
              <>
                <span className="h-2 w-2 rounded-full bg-red-500" />
                <span className="text-sm font-medium text-red-700">
                  Out of stock
                </span>
              </>
            )}
          </div>

          <div className="my-8 border-t border-[#EDE6F0]" />

          <div>
            <h2 className="text-sm font-bold text-[var(--store-ink)]">
              Product description
            </h2>

            <p className="mt-3 whitespace-pre-line text-sm leading-8 text-[#88798E]">
              {product.description ||
                "No product description has been provided."}
            </p>
          </div>

          <div className="my-8 border-t border-[#EDE6F0]" />

          <div className="flex flex-col gap-4 sm:flex-row">
            <div className="flex h-12 w-full items-center justify-between rounded-xl border border-[#E7DCEC] px-3 sm:w-36">
              <button
                type="button"
                disabled={quantity <= 1 || !inStock}
                onClick={() =>
                  setQuantity((current) => current - 1)
                }
                className="p-2 text-[#67596D] transition hover:text-[var(--store-primary)] disabled:opacity-30"
                aria-label="Decrease quantity"
              >
                <Minus size={16} />
              </button>

              <span className="text-sm font-bold tabular-nums text-[var(--store-ink)]">
                {quantity}
              </span>

              <button
                type="button"
                disabled={!inStock || quantity >= stockQuantity}
                onClick={() =>
                  setQuantity((current) => current + 1)
                }
                className="p-2 text-[#67596D] transition hover:text-[var(--store-primary)] disabled:opacity-30"
                aria-label="Increase quantity"
              >
                <Plus size={16} />
              </button>
            </div>

            <button
              type="button"
              disabled={adding || !inStock}
              onClick={addToCart}
              className="flex h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-[var(--store-primary)] px-6 text-sm font-semibold text-white transition hover:bg-[var(--store-primary-dark)] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {adding ? (
                <LoaderCircle size={17} className="animate-spin" />
              ) : (
                <ShoppingBag size={17} />
              )}

              {adding
                ? "Adding to cart..."
                : inStock
                  ? "Add to cart"
                  : "Out of stock"}
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}