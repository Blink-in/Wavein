import { useCallback, useEffect, useRef, useState } from "react";
import {
  Link,
  Outlet,
  useParams,
} from "react-router-dom";
import {
  LoaderCircle,
  ShoppingBag,
} from "lucide-react";
import api from "../services/api";

export default function StorefrontLayout() {
  const { slug } = useParams();

  const [store, setStore] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [cartCount, setCartCount] = useState(0);
  const [cartBump, setCartBump] = useState(false);
  const cartButtonRef = useRef(null);
  const theme = {
    primary: store?.themeSettings?.primaryColor || "#76528B",
    secondary: store?.themeSettings?.secondaryColor || "#FFFFFF",
    soft: store?.themeSettings?.softColor || "#F0E6F4",
    ink: store?.themeSettings?.inkColor || "#2D1A38",
  };

  const loadCartCount = useCallback(async () => {
    try {
      const { data } = await api.get(`/storefront/${slug}/cart`);
      setCartCount(data.cart?.itemCount || 0);
    } catch {
      setCartCount(0);
    }
  }, [slug]);

  useEffect(() => {
    let active = true;

    const loadStore = async () => {
      setLoading(true);
      setError("");

      try {
        const { data } = await api.get(`/storefront/${slug}`);

        if (active) {
          setStore(data.store);
        }
      } catch (requestError) {
        if (active) {
          setError(
            requestError.response?.data?.message ||
              "This store could not be found."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    loadStore();

    return () => {
      active = false;
    };
  }, [slug]);

  useEffect(() => {
    loadCartCount();
  }, [loadCartCount]);

  useEffect(() => {
    const handleCartUpdated = (event) => {
      if (Number.isFinite(event.detail?.cartCount)) {
        setCartCount(event.detail.cartCount);
      }

      setCartBump(true);
      window.setTimeout(() => setCartBump(false), 420);

      const target = cartButtonRef.current;
      const sourceRect = event.detail?.sourceRect;
      const targetRect = target?.getBoundingClientRect();

      if (!sourceRect || !targetRect || !window.Element.prototype.animate) {
        return;
      }

      const flyingItem = document.createElement("div");
      flyingItem.className =
        "pointer-events-none fixed z-[100] overflow-hidden rounded-xl border-2 border-white bg-[var(--store-soft)] shadow-xl";
      flyingItem.style.left = `${sourceRect.left + sourceRect.width / 2 - 28}px`;
      flyingItem.style.top = `${sourceRect.top + sourceRect.height / 2 - 28}px`;
      flyingItem.style.width = "56px";
      flyingItem.style.height = "56px";

      if (event.detail?.image) {
        const image = document.createElement("img");
        image.src = event.detail.image;
        image.alt = "";
        image.className = "h-full w-full object-contain";
        flyingItem.appendChild(image);
      } else {
        flyingItem.innerHTML =
          '<div style="display:grid;place-items:center;height:100%;font-size:24px;color:var(--store-primary)">w</div>';
      }

      document.body.appendChild(flyingItem);

      const deltaX =
        targetRect.left + targetRect.width / 2 -
        (sourceRect.left + sourceRect.width / 2);
      const deltaY =
        targetRect.top + targetRect.height / 2 -
        (sourceRect.top + sourceRect.height / 2);

      flyingItem.animate(
        [
          {
            transform: "translate(0, 0) scale(1)",
            opacity: 1,
          },
          {
            transform: `translate(${deltaX * 0.55}px, ${deltaY * 0.35}px) scale(0.72)`,
            opacity: 0.95,
            offset: 0.55,
          },
          {
            transform: `translate(${deltaX}px, ${deltaY}px) scale(0.18)`,
            opacity: 0,
          },
        ],
        {
          duration: 650,
          easing: "cubic-bezier(.2,.8,.2,1)",
        }
      ).finished.finally(() => flyingItem.remove());
    };

    window.addEventListener("wavebuy-cart-updated", handleCartUpdated);
    return () =>
      window.removeEventListener("wavebuy-cart-updated", handleCartUpdated);
  }, [loadCartCount]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center gap-3 text-sm text-[#88798E]">
        <LoaderCircle
          size={21}
          className="animate-spin text-[var(--store-primary)]"
        />
        Loading store...
      </div>
    );
  }

  if (error || !store) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center px-5 text-center">
        <h1 className="text-3xl font-bold text-[var(--store-ink)]">
          Store unavailable
        </h1>

        <p className="mt-3 text-sm text-[#88798E]">
          {error || "This store is not available right now."}
        </p>

        <Link
          to="/"
          className="mt-6 rounded-xl bg-[var(--store-primary)] px-5 py-3 text-sm font-semibold text-white"
        >
          Return to Wavebuy
        </Link>
      </main>
    );
  }

  return (
    <div
      className="min-h-screen bg-[#FFFEFF]"
      style={{
        "--store-primary": theme.primary,
        "--store-primary-dark": `color-mix(in srgb, ${theme.primary} 82%, #000)`,
        "--store-secondary": theme.secondary,
        "--store-soft": theme.soft,
        "--store-ink": theme.ink,
      }}
    >
      <header className="sticky top-0 z-40 border-b border-[#EDE6F0] bg-white/95 backdrop-blur">
        <div className="mx-auto flex h-[72px] max-w-[1440px] items-center justify-between px-5 sm:px-8 lg:px-12">
          <Link
            to={`/store/${slug}`}
            className="flex min-w-0 items-center gap-2"
          >
            {store.logo &&
            store.themeSettings?.brandDisplay !== "name_only" ? (
              <img
                src={store.logo}
                alt={`${store.name} logo`}
                className="h-18 w-18 shrink-0 rounded-xl object-contain"
              />
            ) : store.themeSettings?.brandDisplay !== "name_only" ? (
              <span className="flex h-18 w-18 shrink-0 items-center justify-center rounded-xl bg-[var(--store-soft)] text-sm font-bold text-[var(--store-primary)]">
                {store.name?.charAt(0)?.toUpperCase()}
              </span>
            ) : null}

            {store.themeSettings?.brandDisplay !== "logo_only" && (
              <span className="truncate text-base font-bold tracking-tight text-[var(--store-ink)]">
                {store.name}
              </span>
            )}
          </Link>

          <Link
            ref={cartButtonRef}
            to={`/store/${slug}/cart`}
            className="inline-flex h-10 items-center gap-2 rounded-xl border border-[#E7DCEC] px-4 text-sm font-semibold text-[#67596D] transition hover:border-[var(--store-primary)] hover:text-[var(--store-primary)]"
          >
            <ShoppingBag size={17} />
            <span className="hidden sm:inline">Cart</span>
            {cartCount > 0 && (
              <span
                className={`flex h-5 min-w-5 items-center justify-center rounded-full bg-[var(--store-primary)] px-1 text-[10px] font-bold text-white ${
                  cartBump ? "cart-count-bump" : ""
                }`}
              >
                {cartCount}
              </span>
            )}
          </Link>
        </div>
      </header>

      <Outlet context={{ store }} />

      <footer className="border-t border-[#EDE6F0] bg-white">
        <div className="mx-auto flex max-w-[1440px] flex-col gap-2 px-5 py-7 text-center sm:flex-row sm:items-center sm:justify-between sm:px-8 sm:text-left lg:px-12">
          <p className="text-sm font-semibold text-[#67596D]">
            {store.name}
          </p>

          <p className="text-xs text-[#A596AA]">
            Powered by Wavebuy
          </p>
        </div>
      </footer>
    </div>
  );
}