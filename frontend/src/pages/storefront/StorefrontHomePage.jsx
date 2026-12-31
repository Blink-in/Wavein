import { useCallback, useEffect, useState } from "react";
import { Link, useOutletContext, useParams } from "react-router-dom";
import {
  Image as ImageIcon,
  LoaderCircle,
  ShoppingBag,
  Search,
} from "lucide-react";
import { toast } from "sonner";
import api from "../../services/api";

const money = (value, currency = "NGN") =>
  new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(value || 0);

export default function StorefrontHomePage() {
  const { slug, categorySlug } = useParams();
  const { store } = useOutletContext();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("newest");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [addingId, setAddingId] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const [productsResponse, categoriesResponse] = await Promise.all([
        api.get(`/storefront/${slug}/products`, {
          params: {
            search: search.trim() || undefined,
            category: categorySlug || undefined,
            sort,
            limit: 50,
          },
        }),
        api.get(`/storefront/${slug}/categories`),
      ]);

      setProducts(productsResponse.data.products || []);
      setCategories(categoriesResponse.data.categories || []);
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          "Unable to load this store."
      );
    } finally {
      setLoading(false);
    }
  }, [categorySlug, search, slug, sort]);

  useEffect(() => {
    const timeout = setTimeout(load, 300);
    return () => clearTimeout(timeout);
  }, [load]);

  const addToCart = async (event, product) => {
    event.preventDefault();
    event.stopPropagation();

    if (product.variants?.length) {
      window.location.assign(
        `/store/${slug}/products/${product.slug}`
      );
      return;
    }

    if (!product.stockQuantity) {
      toast.error("This product is currently out of stock.");
      return;
    }

    setAddingId(product._id);
    const sourceRect =
      event.currentTarget.getBoundingClientRect();

    try {
      const { data } = await api.post(
        `/storefront/${slug}/cart/items`,
        {
          productId: product._id,
          quantity: 1,
        }
      );

      window.dispatchEvent(
        new CustomEvent("wavebuy-cart-updated", {
          detail: {
            sourceRect:
              sourceRect,
            image:
              product.images?.[0] || "",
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
      setAddingId("");
    }
  };

  return (
    <main className="mx-auto max-w-[1440px] px-5 py-10 sm:px-8 lg:px-12">
      <section className="rounded-3xl bg-[var(--store-soft)] p-7 sm:p-10">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#927DA0]">
          Welcome to
        </p>
        <h1 className="mt-3 text-3xl font-bold text-[var(--store-ink)] sm:text-5xl">
          {store.name}
        </h1>
        <p className="mt-4 max-w-2xl text-sm leading-7 text-[#88798E]">
          {store.description || "Browse products and shop with confidence."}
        </p>
      </section>

      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search
            size={17}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-[#A596AA]"
          />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search products..."
            className="h-11 w-full rounded-xl border border-[#E7DCEC] pl-10 pr-3 text-sm outline-none focus:border-[var(--store-primary)]"
          />
        </div>

        <select
          value={sort}
          onChange={(event) => setSort(event.target.value)}
          className="h-11 rounded-xl border border-[#E7DCEC] bg-white px-3 text-sm outline-none focus:border-[var(--store-primary)]"
        >
          <option value="newest">Newest first</option>
          <option value="oldest">Oldest first</option>
          <option value="name_az">Name: A-Z</option>
          <option value="name_za">Name: Z-A</option>
          <option value="price_low">Price: low to high</option>
          <option value="price_high">Price: high to low</option>
        </select>
      </div>

      {categories.length > 0 && (
        <div className="mt-5 flex flex-wrap gap-2">
          <Link
            to={`/store/${slug}`}
            className={`rounded-full border px-4 py-2 text-xs font-semibold ${
              !categorySlug
                ? "border-[var(--store-primary)] bg-[var(--store-primary)] text-white"
                : "border-[#E7DCEC] text-[#67596D]"
            }`}
          >
            All
          </Link>
          {categories.map((category) => (
            <Link
              key={category._id}
              to={`/store/${slug}/category/${category.slug}`}
              className={`rounded-full border px-4 py-2 text-xs font-semibold ${
                categorySlug === category.slug
                  ? "border-[var(--store-primary)] bg-[var(--store-primary)] text-white"
                  : "border-[#E7DCEC] text-[#67596D]"
              }`}
            >
              {category.name}
            </Link>
          ))}
        </div>
      )}

      {loading ? (
        <div className="flex min-h-52 items-center justify-center gap-2 text-sm text-[#88798E]">
          <LoaderCircle size={18} className="animate-spin" />
          Loading products...
        </div>
      ) : error ? (
        <p className="mt-8 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </p>
      ) : products.length === 0 ? (
        <p className="mt-10 text-center text-sm text-[#88798E]">
          No products found.
        </p>
      ) : (
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {products.map((product) => (
            <article
              key={product._id}
              className="overflow-hidden rounded-2xl border border-[#EDE6F0] bg-white transition hover:-translate-y-1 hover:shadow-lg"
            >
              <Link
                to={`/store/${slug}/products/${product.slug}`}
                className="block"
              >
                <div className="h-56 w-full bg-[#F4EEF7] sm:h-72">
                  {product.images?.[0] ||
                  product.variants?.[0]?.images?.[0] ? (
                    <img
                      src={
                        product.images?.[0] ||
                        product.variants?.[0]?.images?.[0]
                      }
                      alt={product.name}
                      className="h-full w-full object-contain"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-[#A596AA]">
                      <ImageIcon size={32} />
                    </div>
                  )}
                </div>
                <div className="p-4 pb-2">
                  <p className="text-sm font-bold text-[var(--store-ink)]">
                    {product.name}
                  </p>
                  <p className="mt-2 text-sm font-semibold text-[var(--store-primary)]">
                    {money(product.price, store.currency)}
                  </p>
                </div>
              </Link>

              <div className="flex items-center gap-2 px-4 pb-4">
                <button
                  type="button"
                  disabled={addingId === product._id}
                  onClick={(event) => addToCart(event, product)}
                  className="flex h-10 flex-1 items-center justify-center gap-2 rounded-xl bg-[var(--store-primary)] text-xs font-bold text-white transition hover:bg-[var(--store-primary-dark)] disabled:opacity-60"
                >
                  {addingId === product._id ? (
                    <LoaderCircle size={15} className="animate-spin" />
                  ) : (
                    <ShoppingBag size={15} />
                  )}
                  {product.variants?.length
                    ? "Choose colour"
                    : addingId === product._id
                      ? "Adding..."
                      : "Add to cart"}
                </button>

                <Link
                  to={`/store/${slug}/products/${product.slug}`}
                  className="flex h-10 items-center rounded-xl border border-[#E7DCEC] px-3 text-xs font-semibold text-[#67596D] hover:border-[var(--store-primary)] hover:text-[var(--store-primary)]"
                >
                  Details
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </main>
  );
}
