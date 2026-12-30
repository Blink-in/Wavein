import { useCallback, useEffect, useState } from "react";
import {
  AlertCircle,
  ImagePlus,
  LoaderCircle,
  Package,
  Pencil,
  Plus,
  Search,
  Trash2,
  X,
} from "lucide-react";
import api from "../../services/api";

const emptyForm = {
  name: "",
  description: "",
  price: "",
  compareAtPrice: "",
  sku: "",
  stockQuantity: "0",
  category: "",
  status: "draft",
  isFeatured: false,
};

const emptyVariant = () => ({
  colour: "",
  colourCode: "#76528B",
  sku: "",
  stockQuantity: "0",
  images: [],
});

const money = (amount) =>
  new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  }).format(Number(amount) || 0);

const getError = (error) =>
  error.response?.data?.message ||
  "Something went wrong. Please try again.";

export default function ProductsPage() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [images, setImages] = useState([]);
  const [variants, setVariants] = useState([]);

  const loadProducts = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const { data } = await api.get("/products", {
        params: {
          page: 1,
          limit: 100,
          search: search.trim() || undefined,
          status: status || undefined,
          sort: "newest",
        },
      });

      setProducts(data.products || []);
    } catch (requestError) {
      setError(getError(requestError));
    } finally {
      setLoading(false);
    }
  }, [search, status]);

  const loadCategories = useCallback(async () => {
    try {
      const { data } = await api.get("/categories");
      setCategories(data.categories || []);
    } catch {
      setCategories([]);
    }
  }, []);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  useEffect(() => {
    loadCategories();
  }, [loadCategories]);

  const updateForm = (event) => {
    const { name, value, type, checked } = event.target;

    setForm((current) => ({
      ...current,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const uploadImages = async (files) => {
    const selectedFiles = Array.from(files || []);

    if (!selectedFiles.length) return [];

    const invalid = selectedFiles.find(
      (file) =>
        !["image/jpeg", "image/png", "image/webp", "image/avif"].includes(
          file.type
        ) || file.size > 5 * 1024 * 1024
    );

    if (invalid) {
      throw new Error(
        "Images must be JPG, PNG, WEBP or AVIF and no larger than 5MB each."
      );
    }

    const body = new FormData();

    selectedFiles.forEach((file) => {
      body.append("images", file);
    });

    const { data } = await api.post("/products/uploads", body, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });

    return data.images || [];
  };

  const handleBaseImageUpload = async (event) => {
    const files = event.target.files;
    if (!files?.length) return;

    try {
      setUploading(true);
      const uploaded = await uploadImages(files);

      setImages((current) => [...current, ...uploaded].slice(0, 10));
    } catch (uploadError) {
      setError(uploadError.message || getError(uploadError));
    } finally {
      setUploading(false);
      event.target.value = "";
    }
  };

  const handleVariantImageUpload = async (index, event) => {
    const files = event.target.files;
    if (!files?.length) return;

    try {
      setUploading(true);
      const uploaded = await uploadImages(files);

      setVariants((current) =>
        current.map((variant, variantIndex) =>
          variantIndex === index
            ? {
                ...variant,
                images: [...variant.images, ...uploaded].slice(0, 10),
              }
            : variant
        )
      );
    } catch (uploadError) {
      setError(uploadError.message || getError(uploadError));
    } finally {
      setUploading(false);
      event.target.value = "";
    }
  };

  const updateVariant = (index, key, value) => {
    setVariants((current) =>
      current.map((variant, variantIndex) =>
        variantIndex === index
          ? { ...variant, [key]: value }
          : variant
      )
    );
  };

  const removeVariant = (index) => {
    setVariants((current) =>
      current.filter((_variant, variantIndex) => variantIndex !== index)
    );
  };

  const removeVariantImage = (variantIndex, imageIndex) => {
    setVariants((current) =>
      current.map((variant, index) =>
        index === variantIndex
          ? {
              ...variant,
              images: variant.images.filter(
                (_image, currentImageIndex) =>
                  currentImageIndex !== imageIndex
              ),
            }
          : variant
      )
    );
  };

  const openCreate = () => {
    setEditingProduct(null);
    setForm(emptyForm);
    setImages([]);
    setVariants([]);
    setError("");
    setModalOpen(true);
  };

  const openEdit = async (product) => {
    setEditingProduct(product);
    setError("");

    setForm({
      name: product.name || "",
      description: product.description || "",
      price: String(product.price ?? ""),
      compareAtPrice:
        product.compareAtPrice == null
          ? ""
          : String(product.compareAtPrice),
      sku: product.sku || "",
      category:
        typeof product.category === "object"
          ? product.category?._id || ""
          : product.category || "",
      status: product.status || "draft",
      isFeatured: Boolean(product.isFeatured),
      stockQuantity: String(product.stockQuantity ?? 0),
    });

    setImages(product.images || []);
    setVariants([]);
    setModalOpen(true);

    try {
      const { data } = await api.get(
        `/products/${product._id || product.id}/variants`
      );

      setVariants(
        (data.variants || []).map((variant) => ({
          _id: variant._id,
          colour: variant.colour || "",
          colourCode: variant.colourCode || "#76528B",
          sku: variant.sku || "",
          stockQuantity: String(variant.stockQuantity ?? 0),
          images: variant.images || [],
        }))
      );
    } catch (requestError) {
      setError(getError(requestError));
    }
  };

  const saveProduct = async (event) => {
    event.preventDefault();
    setError("");

    if (!form.name.trim()) {
      setError("Product name is required.");
      return;
    }

    if (!Number.isFinite(Number(form.price)) || Number(form.price) < 0) {
      setError("Enter a valid product price.");
      return;
    }

    if (
      form.compareAtPrice &&
      Number(form.compareAtPrice) <= Number(form.price)
    ) {
      setError("Compare-at price must be greater than the selling price.");
      return;
    }

    for (const variant of variants) {
      if (!variant.colour.trim()) {
        setError("Every variant needs a colour name.");
        return;
      }

      if (
        !Number.isInteger(Number(variant.stockQuantity)) ||
        Number(variant.stockQuantity) < 0
      ) {
        setError(`Enter valid stock for ${variant.colour}.`);
        return;
      }

      if (!variant.images.length) {
        setError(`Upload at least one image for ${variant.colour}.`);
        return;
      }
    }

    try {
      setSaving(true);

      const payload = {
        name: form.name.trim(),
        description: form.description,
        price: Number(form.price),
        compareAtPrice: form.compareAtPrice
          ? Number(form.compareAtPrice)
          : null,
        images,
        sku: form.sku.trim() || null,
        stockQuantity: variants.length
          ? variants.reduce(
              (total, variant) =>
                total + Number(variant.stockQuantity),
              0
            )
          : Number(form.stockQuantity),
        category: form.category || null,
        status: form.status,
        isFeatured: form.isFeatured,
      };

      let productId;

      if (editingProduct) {
        productId = editingProduct._id || editingProduct.id;

        await api.patch(`/products/${productId}`, payload);
      } else {
        const { data } = await api.post("/products", payload);
        productId = data.product._id || data.product.id;
      }

      await api.put(`/products/${productId}/variants`, {
        variants: variants.map((variant) => ({
          ...(variant._id ? { _id: variant._id } : {}),
          colour: variant.colour.trim(),
          colourCode: variant.colourCode,
          sku: variant.sku.trim(),
          stockQuantity: Number(variant.stockQuantity),
          images: variant.images,
        })),
        stockQuantity: Number(form.stockQuantity),
      });

      setModalOpen(false);
      setEditingProduct(null);
      await loadProducts();
    } catch (saveError) {
      setError(getError(saveError));
    } finally {
      setSaving(false);
    }
  };

  const deleteProduct = async (product) => {
    const confirmed = window.confirm(
      `Delete "${product.name}"? This cannot be undone.`
    );

    if (!confirmed) return;

    try {
      await api.delete(`/products/${product._id || product.id}`);
      await loadProducts();
    } catch (deleteError) {
      setError(getError(deleteError));
    }
  };

  return (
    <div className="space-y-7">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#927DA0]">
            Catalogue management
          </p>

          <h1 className="mt-2 text-2xl font-bold tracking-tight text-[#2D1A38] sm:text-3xl">
            Products
          </h1>

          <p className="mt-2 text-sm text-[#88798E]">
            Manage your products, images, colour options and stock.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[#76528B] px-5 text-sm font-semibold text-white transition hover:bg-[#634276]"
        >
          <Plus size={17} />
          Add product
        </button>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search
            size={17}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#A596AA]"
          />

          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search products..."
            className="h-11 w-full rounded-xl border border-[#E7DCEC] bg-white pl-10 pr-4 text-sm outline-none focus:border-[#76528B]"
          />
        </div>

        <select
          value={status}
          onChange={(event) => setStatus(event.target.value)}
          className="h-11 rounded-xl border border-[#E7DCEC] bg-white px-4 text-sm text-[#67596D] outline-none focus:border-[#76528B]"
        >
          <option value="">All statuses</option>
          <option value="published">Published</option>
          <option value="draft">Draft</option>
        </select>
      </div>

      {error && !modalOpen && (
        <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle size={17} className="mt-0.5 shrink-0" />
          {error}
        </div>
      )}

      <section className="overflow-hidden rounded-2xl border border-[#EDE6F0] bg-white">
        {loading ? (
          <div className="flex min-h-48 items-center justify-center gap-2 text-sm text-[#88798E]">
            <LoaderCircle
              size={19}
              className="animate-spin text-[#76528B]"
            />
            Loading products...
          </div>
        ) : products.length === 0 ? (
          <div className="px-5 py-16 text-center">
            <Package
              size={35}
              className="mx-auto text-[#A596AA]"
            />
            <h2 className="mt-4 text-base font-bold text-[#2D1A38]">
              No products found
            </h2>
            <p className="mt-2 text-sm text-[#88798E]">
              Add your first product to start building your catalogue.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] text-left">
              <thead className="border-b border-[#EDE6F0] bg-[#FAF8FB]">
                <tr className="text-[11px] font-bold uppercase tracking-wider text-[#927DA0]">
                  <th className="px-5 py-4">Product</th>
                  <th className="px-5 py-4">Price</th>
                  <th className="px-5 py-4">Stock</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4 text-right">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-[#F0EAF2]">
                {products.map((product) => (
                  <tr key={product._id || product.id}>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-[#F4EEF7]">
                          {product.images?.[0] ||
                          product.variants?.[0]?.images?.[0] ? (
                            <img
                              src={
                                product.images?.[0] ||
                                product.variants?.[0]?.images?.[0]
                              }
                              alt={product.name}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <div className="flex h-full items-center justify-center text-[#A596AA]">
                              <Package size={18} />
                            </div>
                          )}
                        </div>

                        <div>
                          <p className="text-sm font-bold text-[#2D1A38]">
                            {product.name}
                          </p>
                          <p className="mt-1 text-xs text-[#A596AA]">
                            {product.sku || "No SKU"}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-5 py-4 text-sm font-semibold text-[#2D1A38]">
                      {money(product.price)}
                    </td>

                    <td className="px-5 py-4 text-sm text-[#67596D]">
                      {product.stockQuantity ?? 0}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-[11px] font-semibold ${
                          product.status === "published"
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-[#F4EEF7] text-[#76528B]"
                        }`}
                      >
                        {product.status}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => openEdit(product)}
                          className="rounded-lg border border-[#E7DCEC] p-2 text-[#76528B] hover:bg-[#F7F1F9]"
                          aria-label={`Edit ${product.name}`}
                        >
                          <Pencil size={15} />
                        </button>

                        <button
                          type="button"
                          onClick={() => deleteProduct(product)}
                          className="rounded-lg border border-red-100 p-2 text-red-600 hover:bg-red-50"
                          aria-label={`Delete ${product.name}`}
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-[#21152A]/55 p-3 py-8 sm:p-6">
          <div className="w-full max-w-3xl rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#EDE6F0] px-5 py-4 sm:px-7">
              <div>
                <h2 className="text-lg font-bold text-[#2D1A38]">
                  {editingProduct ? "Edit product" : "Add product"}
                </h2>
                <p className="mt-1 text-xs text-[#88798E]">
                  Add product details, photos and colour options.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-2 text-[#88798E] hover:bg-[#F4EEF7]"
                aria-label="Close product form"
              >
                <X size={19} />
              </button>
            </div>

            <form onSubmit={saveProduct} className="space-y-7 p-5 sm:p-7">
              {error && (
                <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                  {error}
                </div>
              )}

              <section className="grid gap-4 sm:grid-cols-2">
                <label className="sm:col-span-2">
                  <span className="mb-1.5 block text-xs font-semibold text-[#67596D]">
                    Product name
                  </span>
                  <input
                    required
                    name="name"
                    value={form.name}
                    onChange={updateForm}
                    className="h-11 w-full rounded-xl border border-[#E7DCEC] px-3 text-sm outline-none focus:border-[#76528B]"
                  />
                </label>

                <label className="sm:col-span-2">
                  <span className="mb-1.5 block text-xs font-semibold text-[#67596D]">
                    Description
                  </span>
                  <textarea
                    name="description"
                    value={form.description}
                    onChange={updateForm}
                    rows={4}
                    className="w-full rounded-xl border border-[#E7DCEC] p-3 text-sm outline-none focus:border-[#76528B]"
                  />
                </label>

                <label>
                  <span className="mb-1.5 block text-xs font-semibold text-[#67596D]">
                    Selling price (NGN)
                  </span>
                  <input
                    required
                    min="0"
                    step="0.01"
                    type="number"
                    name="price"
                    value={form.price}
                    onChange={updateForm}
                    className="h-11 w-full rounded-xl border border-[#E7DCEC] px-3 text-sm outline-none focus:border-[#76528B]"
                  />
                </label>

                <label>
                  <span className="mb-1.5 block text-xs font-semibold text-[#67596D]">
                    Compare-at price (optional)
                  </span>
                  <input
                    min="0"
                    step="0.01"
                    type="number"
                    name="compareAtPrice"
                    value={form.compareAtPrice}
                    onChange={updateForm}
                    className="h-11 w-full rounded-xl border border-[#E7DCEC] px-3 text-sm outline-none focus:border-[#76528B]"
                  />
                </label>

                <label>
                  <span className="mb-1.5 block text-xs font-semibold text-[#67596D]">
                    Standard product stock
                  </span>
                  <input
                    type="number"
                    min="0"
                    step="1"
                    name="stockQuantity"
                    value={form.stockQuantity}
                    onChange={updateForm}
                    disabled={variants.length > 0}
                    className="h-11 w-full rounded-xl border border-[#E7DCEC] px-3 text-sm outline-none focus:border-[#76528B] disabled:bg-[#F4EEF7]"
                  />
                  <span className="mt-1 block text-[11px] text-[#A596AA]">
                    Variant stock is calculated automatically when colour options are added.
                  </span>
                </label>

                <label>
                  <span className="mb-1.5 block text-xs font-semibold text-[#67596D]">
                    Product SKU
                  </span>
                  <input
                    name="sku"
                    value={form.sku}
                    onChange={updateForm}
                    className="h-11 w-full rounded-xl border border-[#E7DCEC] px-3 text-sm outline-none focus:border-[#76528B]"
                  />
                </label>

                <label>
                  <span className="mb-1.5 block text-xs font-semibold text-[#67596D]">
                    Category
                  </span>
                  <select
                    name="category"
                    value={form.category}
                    onChange={updateForm}
                    className="h-11 w-full rounded-xl border border-[#E7DCEC] bg-white px-3 text-sm outline-none focus:border-[#76528B]"
                  >
                    <option value="">No category</option>
                    {categories.map((category) => (
                      <option
                        key={category.id || category._id}
                        value={category.id || category._id}
                      >
                        {category.name}
                      </option>
                    ))}
                  </select>
                </label>

                <label>
                  <span className="mb-1.5 block text-xs font-semibold text-[#67596D]">
                    Product status
                  </span>
                  <select
                    name="status"
                    value={form.status}
                    onChange={updateForm}
                    className="h-11 w-full rounded-xl border border-[#E7DCEC] bg-white px-3 text-sm outline-none focus:border-[#76528B]"
                  >
                    <option value="draft">Draft</option>
                    <option value="published">Published</option>
                  </select>
                </label>

                <label className="flex items-center gap-2 self-end pb-3 text-sm text-[#67596D]">
                  <input
                    type="checkbox"
                    name="isFeatured"
                    checked={form.isFeatured}
                    onChange={updateForm}
                    className="accent-[#76528B]"
                  />
                  Featured product
                </label>
              </section>

              <section className="border-t border-[#EDE6F0] pt-6">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <h3 className="text-sm font-bold text-[#2D1A38]">
                      General product images
                    </h3>
                    <p className="mt-1 text-xs text-[#88798E]">
                      Used when the product has no colour variants.
                    </p>
                  </div>

                  <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-[#E7DCEC] px-3 py-2 text-xs font-semibold text-[#76528B] hover:bg-[#F7F1F9]">
                    <ImagePlus size={15} />
                    Upload
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/avif"
                      multiple
                      onChange={handleBaseImageUpload}
                      className="hidden"
                    />
                  </label>
                </div>

                {images.length > 0 && (
                  <div className="mt-4 grid grid-cols-3 gap-3 sm:grid-cols-5">
                    {images.map((image, index) => (
                      <div
                        key={`${image}-${index}`}
                        className="group relative aspect-square overflow-hidden rounded-xl bg-[#F4EEF7]"
                      >
                        <img
                          src={image}
                          alt={`Product image ${index + 1}`}
                          className="h-full w-full object-cover"
                        />

                        <button
                          type="button"
                          onClick={() =>
                            setImages((current) =>
                              current.filter(
                                (_item, currentIndex) =>
                                  currentIndex !== index
                              )
                            )
                          }
                          className="absolute right-1 top-1 rounded-md bg-white p-1.5 text-red-600 shadow"
                          aria-label="Remove image"
                        >
                          <X size={13} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </section>

              <section className="border-t border-[#EDE6F0] pt-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="text-sm font-bold text-[#2D1A38]">
                      Colour variants
                    </h3>
                    <p className="mt-1 text-xs text-[#88798E]">
                      Add each colour with its own images, SKU and stock.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      setVariants((current) => [
                        ...current,
                        emptyVariant(),
                      ])
                    }
                    className="inline-flex items-center gap-2 rounded-lg bg-[#F0E6F4] px-3 py-2 text-xs font-bold text-[#76528B] hover:bg-[#E8DCEC]"
                  >
                    <Plus size={14} />
                    Add colour
                  </button>
                </div>

                <div className="mt-4 space-y-4">
                  {variants.map((variant, index) => (
                    <div
                      key={variant._id || index}
                      className="rounded-xl border border-[#E7DCEC] p-4"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <p className="text-sm font-bold text-[#2D1A38]">
                          Colour option {index + 1}
                        </p>

                        <button
                          type="button"
                          onClick={() => removeVariant(index)}
                          className="text-xs font-semibold text-red-600 hover:text-red-700"
                        >
                          Remove
                        </button>
                      </div>

                      <div className="mt-4 grid gap-3 sm:grid-cols-2">
                        <label>
                          <span className="mb-1.5 block text-xs font-semibold text-[#67596D]">
                            Colour name
                          </span>
                          <input
                            value={variant.colour}
                            onChange={(event) =>
                              updateVariant(
                                index,
                                "colour",
                                event.target.value
                              )
                            }
                            placeholder="e.g. Midnight Black"
                            className="h-10 w-full rounded-lg border border-[#E7DCEC] px-3 text-sm outline-none focus:border-[#76528B]"
                          />
                        </label>

                        <label>
                          <span className="mb-1.5 block text-xs font-semibold text-[#67596D]">
                            Colour swatch
                          </span>
                          <input
                            type="color"
                            value={variant.colourCode}
                            onChange={(event) =>
                              updateVariant(
                                index,
                                "colourCode",
                                event.target.value
                              )
                            }
                            className="h-10 w-full cursor-pointer rounded-lg border border-[#E7DCEC] bg-white p-1"
                          />
                        </label>

                        <label>
                          <span className="mb-1.5 block text-xs font-semibold text-[#67596D]">
                            Variant SKU
                          </span>
                          <input
                            value={variant.sku}
                            onChange={(event) =>
                              updateVariant(
                                index,
                                "sku",
                                event.target.value
                              )
                            }
                            placeholder="Optional SKU"
                            className="h-10 w-full rounded-lg border border-[#E7DCEC] px-3 text-sm outline-none focus:border-[#76528B]"
                          />
                        </label>

                        <label>
                          <span className="mb-1.5 block text-xs font-semibold text-[#67596D]">
                            Available stock
                          </span>
                          <input
                            type="number"
                            min="0"
                            step="1"
                            value={variant.stockQuantity}
                            onChange={(event) =>
                              updateVariant(
                                index,
                                "stockQuantity",
                                event.target.value
                              )
                            }
                            className="h-10 w-full rounded-lg border border-[#E7DCEC] px-3 text-sm outline-none focus:border-[#76528B]"
                          />
                        </label>
                      </div>

                      <div className="mt-4">
                        <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-[#E7DCEC] px-3 py-2 text-xs font-semibold text-[#76528B] hover:bg-[#F7F1F9]">
                          <ImagePlus size={15} />
                          Upload colour images
                          <input
                            type="file"
                            accept="image/jpeg,image/png,image/webp,image/avif"
                            multiple
                            onChange={(event) =>
                              handleVariantImageUpload(index, event)
                            }
                            className="hidden"
                          />
                        </label>

                        <div className="mt-3 grid grid-cols-4 gap-2 sm:grid-cols-6">
                          {variant.images.map((image, imageIndex) => (
                            <div
                              key={`${image}-${imageIndex}`}
                              className="relative aspect-square overflow-hidden rounded-lg bg-[#F4EEF7]"
                            >
                              <img
                                src={image}
                                alt={`${variant.colour} image ${imageIndex + 1}`}
                                className="h-full w-full object-cover"
                              />

                              <button
                                type="button"
                                onClick={() =>
                                  removeVariantImage(index, imageIndex)
                                }
                                className="absolute right-1 top-1 rounded bg-white p-1 text-red-600 shadow"
                                aria-label="Remove variant image"
                              >
                                <X size={12} />
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  ))}

                  {variants.length === 0 && (
                    <div className="rounded-xl border border-dashed border-[#DCCFE2] px-4 py-7 text-center">
                      <p className="text-sm text-[#88798E]">
                        No colour variants added.
                      </p>
                      <p className="mt-1 text-xs text-[#A596AA]">
                        You can publish this as a standard product instead.
                      </p>
                    </div>
                  )}
                </div>
              </section>

              <div className="flex flex-col-reverse gap-3 border-t border-[#EDE6F0] pt-5 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="h-11 rounded-xl border border-[#E7DCEC] px-5 text-sm font-semibold text-[#67596D] hover:bg-[#FAF8FB]"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving || uploading}
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[#76528B] px-6 text-sm font-semibold text-white hover:bg-[#634276] disabled:opacity-50"
                >
                  {saving || uploading ? (
                    <LoaderCircle
                      size={16}
                      className="animate-spin"
                    />
                  ) : null}

                  {uploading
                    ? "Uploading images..."
                    : saving
                      ? "Saving product..."
                      : editingProduct
                        ? "Save changes"
                        : "Create product"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}