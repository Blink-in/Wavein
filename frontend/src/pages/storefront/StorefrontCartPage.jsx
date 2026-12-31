import { useCallback, useEffect, useState } from "react";
import {
  Link,
  useOutletContext,
  useParams,
} from "react-router-dom";
import {
  ArrowLeft,
  LoaderCircle,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
} from "lucide-react";
import api from "../../services/api";

const money = (value, currency = "NGN") =>
  new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(value || 0);

export default function StorefrontCartPage() {
  const { slug } = useParams();
  const { store } = useOutletContext();

  const [cart, setCart] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      const { data } = await api.get(
        `/storefront/${slug}/cart`
      );

      setCart(data.cart);
      setError("");
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          "Could not load your cart"
      );
    } finally {
      setLoading(false);
    }
  }, [slug]);

  useEffect(() => {
    load();
  }, [load]);

  const update = async (item, quantity) => {
    setBusy(item.id);
    setError("");

    try {
      const { data } = await api.patch(
        `/storefront/${slug}/cart/items/${item.id}`,
        { quantity }
      );

      setCart(data.cart);
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          "Could not update quantity"
      );
    } finally {
      setBusy("");
    }
  };

  const remove = async (item) => {
    setBusy(item.id);
    setError("");

    try {
      const { data } = await api.delete(
        `/storefront/${slug}/cart/items/${item.id}`
      );

      setCart(data.cart);
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          "Could not remove item"
      );
    } finally {
      setBusy("");
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[55vh] items-center justify-center gap-2 text-sm text-[#88798E]">
        <LoaderCircle
          size={18}
          className="animate-spin text-[var(--store-primary)]"
        />
        Loading your cart...
      </div>
    );
  }

  return (
    <main className="mx-auto max-w-[1100px] px-5 py-12 sm:px-8 lg:px-12">
      <Link
        to={`/store/${slug}`}
        className="inline-flex items-center gap-2 text-sm font-semibold text-[#88798E] hover:text-[var(--store-primary)]"
      >
        <ArrowLeft size={16} />
        Continue shopping
      </Link>

      <div className="mt-7 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#927DA0]">
            Your selection
          </p>

          <h1 className="mt-2 text-3xl font-bold text-[var(--store-ink)]">
            Shopping cart
          </h1>
        </div>

        <p className="text-sm text-[#88798E]">
          {cart?.itemCount || 0} items
        </p>
      </div>

      {error && (
        <p className="mt-5 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {error}
        </p>
      )}

      {!cart?.items?.length ? (
        <div className="mt-8 rounded-2xl border border-[#EDE6F0] bg-white px-5 py-16 text-center">
          <ShoppingBag
            size={34}
            className="mx-auto text-[#A596AA]"
          />

          <h2 className="mt-4 text-lg font-bold text-[var(--store-ink)]">
            Your cart is empty
          </h2>

          <p className="mt-2 text-sm text-[#88798E]">
            Explore the store and add something you like.
          </p>

          <Link
            to={`/store/${slug}`}
            className="mt-6 inline-flex rounded-xl bg-[var(--store-primary)] px-5 py-3 text-sm font-semibold text-white"
          >
            Browse products
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid gap-7 lg:grid-cols-[1fr_340px]">
          <section className="divide-y divide-[#EDE6F0] rounded-2xl border border-[#EDE6F0] bg-white px-4 sm:px-6">
            {cart.items.map((item) => {
              const image =
                item.variant?.images?.[0] ||
                item.product?.images?.[0];

              const availableStock = item.availableStock ?? 0;

              return (
                <div
                  key={item.id}
                  className="grid grid-cols-[80px_minmax(0,1fr)] gap-3 py-5 sm:grid-cols-[96px_minmax(0,1fr)_auto] sm:gap-4"
                >
                  <div className="h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-[#F4EEF7] sm:h-24 sm:w-24">
                    {image && (
                      <img
                        src={image}
                        alt={item.product?.name || "Product"}
                        className="h-full w-full object-contain"
                      />
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <Link
                      to={`/store/${slug}/products/${item.product?.slug}`}
                      className="text-sm font-bold text-[var(--store-ink)] hover:text-[var(--store-primary)]"
                    >
                      {item.product?.name}
                    </Link>

                    {item.variant && (
                      <div className="mt-1 flex items-center gap-2 text-xs text-[#88798E]">
                        <span
                          className="h-3 w-3 rounded-full border border-black/10"
                          style={{
                            backgroundColor:
                              item.variant.colourCode,
                          }}
                        />
                        Colour: {item.variant.colour}
                      </div>
                    )}

                    <p className="mt-2 text-sm font-semibold text-[var(--store-primary)]">
                      {money(item.unitPrice, store.currency)}
                    </p>

                    {!item.available && (
                      <p className="mt-1 text-xs text-red-600">
                        This item is unavailable or stock has changed.
                      </p>
                    )}

                    <div className="mt-3 flex items-center justify-between gap-3">
                      <div className="flex h-9 items-center rounded-lg border border-[#E7DCEC]">
                        <button
                          type="button"
                          disabled={
                            busy === item.id ||
                            item.quantity <= 1
                          }
                          onClick={() =>
                            update(item, item.quantity - 1)
                          }
                          className="px-2 text-[#67596D] disabled:opacity-30"
                          aria-label="Decrease quantity"
                        >
                          <Minus size={13} />
                        </button>

                        <span className="min-w-7 text-center text-xs font-bold">
                          {item.quantity}
                        </span>

                        <button
                          type="button"
                          disabled={
                            busy === item.id ||
                            item.quantity >= availableStock
                          }
                          onClick={() =>
                            update(item, item.quantity + 1)
                          }
                          className="px-2 text-[#67596D] disabled:opacity-30"
                          aria-label="Increase quantity"
                        >
                          <Plus size={13} />
                        </button>
                      </div>

                      <button
                        type="button"
                        disabled={busy === item.id}
                        onClick={() => remove(item)}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#A84E55] hover:text-red-700 disabled:opacity-40"
                      >
                        <Trash2 size={13} />
                        Remove
                      </button>
                    </div>
                  </div>

                  <p className="col-start-2 text-sm font-bold text-[var(--store-ink)] sm:col-start-auto sm:self-start">
                    {money(item.lineTotal, store.currency)}
                  </p>
                </div>
              );
            })}
          </section>

          <aside className="h-fit rounded-2xl border border-[#EDE6F0] bg-[#FAF8FB] p-5">
            <h2 className="text-base font-bold text-[var(--store-ink)]">
              Order summary
            </h2>

            <div className="mt-5 flex justify-between text-sm text-[#88798E]">
              <span>Subtotal</span>
              <span className="font-semibold text-[var(--store-ink)]">
                {money(cart.subtotal, store.currency)}
              </span>
            </div>

            <p className="mt-3 text-xs leading-5 text-[#A596AA]">
              Delivery fee will be calculated at checkout based on your location.
            </p>

            <div className="my-5 border-t border-[#E7DCEC]" />

            <Link
              to={`/store/${slug}/checkout`}
              className={`flex h-12 w-full items-center justify-center rounded-xl bg-[var(--store-primary)] text-sm font-semibold text-white hover:bg-[var(--store-primary-dark)] ${
                cart.items.some((item) => !item.available)
                  ? "pointer-events-none opacity-40"
                  : ""
              }`}
            >
              Continue to checkout
            </Link>
          </aside>
        </div>
      )}
    </main>
  );
}