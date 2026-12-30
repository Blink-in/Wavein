import { useCallback, useEffect, useState } from "react";
import {
  AlertTriangle,
  Boxes,
  Package,
  Search,
  TrendingUp,
  X,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  Image as ImageIcon,
} from "lucide-react";
import api from "../../services/api";

const LOW_STOCK_THRESHOLD = 5;

const formatCurrency = (amount) =>
  new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  }).format(amount || 0);

const getStockStatus = (quantity) => {
  if (quantity === 0) {
    return {
      label: "Out of stock",
      className: "bg-red-50 text-red-700",
    };
  }

  if (quantity <= LOW_STOCK_THRESHOLD) {
    return {
      label: "Low stock",
      className: "bg-amber-50 text-amber-700",
    };
  }

  return {
    label: "In stock",
    className: "bg-emerald-50 text-emerald-700",
  };
};

const InventoryPage = () => {
  const [products, setProducts] = useState([]);
  const [summary, setSummary] = useState({
    totalProducts: 0,
    totalUnits: 0,
    inStock: 0,
    lowStock: 0,
    outOfStock: 0,
  });

  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    totalProducts: 0,
  });

  const [search, setSearch] = useState("");
  const [stockStatus, setStockStatus] = useState("all");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [selectedProduct, setSelectedProduct] = useState(null);
  const [newQuantity, setNewQuantity] = useState("");
  const [saving, setSaving] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");

  const loadInventory = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/products/inventory", {
        params: {
          page,
          limit: 10,
          search,
          stockStatus,
          lowStockThreshold: LOW_STOCK_THRESHOLD,
        },
      });

      setProducts(response.data.products || []);
      setSummary(response.data.summary || {});
      setPagination(
        response.data.pagination || {
          currentPage: 1,
          totalPages: 1,
          totalProducts: 0,
        }
      );
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          "Unable to load inventory. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }, [page, search, stockStatus]);

  useEffect(() => {
    const timeout = setTimeout(() => {
      loadInventory();
    }, 300);

    return () => clearTimeout(timeout);
  }, [loadInventory]);

  const openStockEditor = (product) => {
    setSelectedProduct(product);
    setNewQuantity(String(product.stockQuantity));
    setSuccessMessage("");
  };

  const closeStockEditor = () => {
    if (saving) return;

    setSelectedProduct(null);
    setNewQuantity("");
  };

  const updateStock = async (event) => {
    event.preventDefault();

    const quantity = Number(newQuantity);

    if (!Number.isInteger(quantity) || quantity < 0) {
      setError("Stock quantity must be a non-negative whole number.");
      return;
    }

    try {
      setSaving(true);
      setError("");

      await api.patch(
        `/products/${selectedProduct.id}/stock`,
        { stockQuantity: quantity }
      );

      setSelectedProduct(null);
      setNewQuantity("");
      setSuccessMessage("Inventory updated successfully.");

      await loadInventory();
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          "Unable to update stock quantity."
      );
    } finally {
      setSaving(false);
    }
  };

  const metrics = [
    {
      label: "Total products",
      value: summary.totalProducts,
      icon: Package,
    },
    {
      label: "Units in inventory",
      value: summary.totalUnits,
      icon: Boxes,
    },
    {
      label: "Low stock",
      value: summary.lowStock,
      icon: AlertTriangle,
    },
    {
      label: "Out of stock",
      value: summary.outOfStock,
      icon: TrendingUp,
    },
  ];

  return (
    <div className="space-y-7">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#927DA0]">
            Product management
          </p>
          <h2 className="text-2xl font-bold tracking-tight text-[#2D1A38]">
            Inventory
          </h2>
          <p className="mt-2 text-sm text-[#88798E]">
            Monitor product quantities and keep your stock up to date.
          </p>
        </div>

        <button
          type="button"
          onClick={loadInventory}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 self-start rounded-xl border border-[#E7DCEC] bg-white px-4 py-2.5 text-sm font-semibold text-[#67596D] transition hover:bg-[#F5EFF8] disabled:opacity-60 sm:self-auto"
        >
          <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
          Refresh
        </button>
      </div>

      {successMessage && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
          {successMessage}
        </div>
      )}

      {error && (
        <div className="flex items-start justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <span>{error}</span>
          <button
            type="button"
            onClick={() => setError("")}
            aria-label="Dismiss error"
          >
            <X size={17} />
          </button>
        </div>
      )}

      <section className="overflow-hidden rounded-2xl border border-[#E7DCEC] bg-white">
        <div className="grid grid-cols-1 divide-x divide-y divide-[#EFE7F2] min-[420px]:grid-cols-2 sm:grid-cols-4 sm:divide-y-0">
          {metrics.map((metric) => {
            const Icon = metric.icon;

            return (
              <div key={metric.label} className="p-5 sm:p-6">
                <div className="mb-4 flex items-center justify-between gap-2">
                  <p className="text-xs font-medium text-[#88798E]">
                    {metric.label}
                  </p>
                  <Icon size={17} className="text-[#927DA0]" />
                </div>
                <p className="text-2xl font-bold tabular-nums text-[#2D1A38]">
                  {(metric.value || 0).toLocaleString()}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      <section className="overflow-hidden rounded-2xl border border-[#E7DCEC] bg-white">
        <div className="flex flex-col gap-3 border-b border-[#EFE7F2] p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
          <div>
            <h3 className="font-bold text-[#2D1A38]">Stock overview</h3>
            <p className="mt-1 text-xs text-[#A596AA]">
              {pagination.totalProducts} products found
            </p>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row">
            <div className="relative">
              <Search
                size={17}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-[#A596AA]"
              />
              <input
                type="search"
                value={search}
                onChange={(event) => {
                  setSearch(event.target.value);
                  setPage(1);
                }}
                placeholder="Search products or SKU"
                className="w-full rounded-xl border border-[#E7DCEC] py-2.5 pl-9 pr-3 text-sm text-[#2D1A38] outline-none transition placeholder:text-[#B2A5B8] focus:border-[#76528B] sm:w-64"
              />
            </div>

            <select
              value={stockStatus}
              onChange={(event) => {
                setStockStatus(event.target.value);
                setPage(1);
              }}
              className="rounded-xl border border-[#E7DCEC] bg-white px-3 py-2.5 text-sm text-[#67596D] outline-none focus:border-[#76528B]"
            >
              <option value="all">All stock</option>
              <option value="in_stock">In stock</option>
              <option value="low_stock">Low stock</option>
              <option value="out_of_stock">Out of stock</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left">
            <thead className="bg-[#FBF9FC]">
              <tr className="text-[11px] font-semibold uppercase tracking-wider text-[#A596AA]">
                <th className="px-5 py-4">Product</th>
                <th className="px-5 py-4">SKU</th>
                <th className="px-5 py-4">Price</th>
                <th className="px-5 py-4">Available stock</th>
                <th className="px-5 py-4">Status</th>
                <th className="px-5 py-4 text-right">Action</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-[#F0EAF2]">
              {loading ? (
                <tr>
                  <td colSpan="6" className="px-5 py-14 text-center text-sm text-[#A596AA]">
                    Loading inventory...
                  </td>
                </tr>
              ) : products.length === 0 ? (
                <tr>
                  <td colSpan="6" className="px-5 py-14 text-center">
                    <Package size={28} className="mx-auto mb-3 text-[#B2A5B8]" />
                    <p className="text-sm font-semibold text-[#67596D]">
                      No products found
                    </p>
                    <p className="mt-1 text-xs text-[#A596AA]">
                      Try changing your search or stock filter.
                    </p>
                  </td>
                </tr>
              ) : (
                products.map((product) => {
                  const status = getStockStatus(product.stockQuantity);

                  return (
                    <tr key={product.id} className="transition hover:bg-[#FCFAFD]">
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-[#F5EFF8]">
                            {product.images?.[0] ? (
                              <img
                                src={product.images[0]}
                                alt={product.name}
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <ImageIcon size={18} className="text-[#A596AA]" />
                            )}
                          </div>
                          <div>
                            <p className="max-w-[220px] truncate text-sm font-semibold text-[#2D1A38]">
                              {product.name}
                            </p>
                            <p className="mt-1 text-xs text-[#A596AA]">
                              {product.status === "published" ? "Published" : "Draft"}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-5 py-4 text-sm text-[#88798E]">
                        {product.sku || "Not assigned"}
                      </td>

                      <td className="px-5 py-4 text-sm font-medium text-[#2D1A38]">
                        {formatCurrency(product.price)}
                      </td>

                      <td className="px-5 py-4">
                        <span className="text-sm font-bold tabular-nums text-[#2D1A38]">
                          {product.stockQuantity}
                        </span>
                        <span className="ml-1 text-xs text-[#A596AA]">units</span>
                      </td>

                      <td className="px-5 py-4">
                        <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${status.className}`}>
                          {status.label}
                        </span>
                      </td>

                      <td className="px-5 py-4 text-right">
                        <button
                          type="button"
                          onClick={() => openStockEditor(product)}
                          className="rounded-lg border border-[#E7DCEC] px-3 py-2 text-xs font-semibold text-[#76528B] transition hover:bg-[#F5EFF8]"
                        >
                          Adjust stock
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        <div className="flex items-center justify-between border-t border-[#EFE7F2] px-5 py-4">
          <p className="text-xs text-[#A596AA]">
            Page {pagination.currentPage} of {Math.max(pagination.totalPages, 1)}
          </p>

          <div className="flex gap-2">
            <button
              type="button"
              disabled={page <= 1 || loading}
              onClick={() => setPage((current) => Math.max(1, current - 1))}
              className="rounded-lg border border-[#E7DCEC] p-2 text-[#67596D] hover:bg-[#F5EFF8] disabled:cursor-not-allowed disabled:opacity-40"
              aria-label="Previous page"
            >
              <ChevronLeft size={17} />
            </button>

            <button
              type="button"
              disabled={page >= pagination.totalPages || loading}
              onClick={() => setPage((current) => current + 1)}
              className="rounded-lg border border-[#E7DCEC] p-2 text-[#67596D] hover:bg-[#F5EFF8] disabled:cursor-not-allowed disabled:opacity-40"
              aria-label="Next page"
            >
              <ChevronRight size={17} />
            </button>
          </div>
        </div>
      </section>

      {selectedProduct && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-[#24152D]/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <div className="mb-5 flex items-start justify-between gap-4">
              <div>
                <h3 className="text-lg font-bold text-[#2D1A38]">
                  Adjust stock
                </h3>
                <p className="mt-1 text-sm text-[#88798E]">
                  Update the available quantity for {selectedProduct.name}.
                </p>
              </div>

              <button
                type="button"
                onClick={closeStockEditor}
                disabled={saving}
                className="rounded-lg p-2 text-[#88798E] hover:bg-[#F5EFF8]"
                aria-label="Close stock editor"
              >
                <X size={19} />
              </button>
            </div>

            <form onSubmit={updateStock} className="space-y-5">
              <div>
                <label className="mb-2 block text-sm font-semibold text-[#67596D]">
                  Available quantity
                </label>
                <input
                  type="number"
                  min="0"
                  step="1"
                  required
                  autoFocus
                  value={newQuantity}
                  onChange={(event) => setNewQuantity(event.target.value)}
                  className="w-full rounded-xl border border-[#E7DCEC] px-4 py-3 text-lg font-semibold text-[#2D1A38] outline-none focus:border-[#76528B]"
                />
                <p className="mt-2 text-xs text-[#A596AA]">
                  Enter a whole number. Use 0 when the product is out of stock.
                </p>
              </div>

              <div className="flex justify-end gap-3 border-t border-[#EFE7F2] pt-5">
                <button
                  type="button"
                  onClick={closeStockEditor}
                  disabled={saving}
                  className="rounded-xl border border-[#E7DCEC] px-4 py-2.5 text-sm font-semibold text-[#67596D] hover:bg-[#F8F4FA]"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-xl bg-[#76528B] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#634276] disabled:opacity-60"
                >
                  {saving ? "Saving..." : "Save quantity"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default InventoryPage;
