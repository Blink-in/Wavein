import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { LoaderCircle } from "lucide-react";
import api from "../../services/api";

const emptyCustomer = { name: "", email: "", phone: "" };
const emptyAddress = {
  fullName: "",
  phone: "",
  addressLine1: "",
  addressLine2: "",
  city: "",
  state: "",
  country: "Nigeria",
  postalCode: "",
};

export default function StorefrontCheckoutPage() {
  const { slug } = useParams();
  const [cart, setCart] = useState(null);
  const [zones, setZones] = useState([]);
  const [customer, setCustomer] = useState(emptyCustomer);
  const [address, setAddress] = useState(emptyAddress);
  const [zoneId, setZoneId] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      const [cartResponse, zonesResponse] = await Promise.all([
        api.get(`/storefront/${slug}/cart`),
        api.get(`/storefront/${slug}/delivery-zones`),
      ]);
      setCart(cartResponse.data.cart);
      setZones(zonesResponse.data.zones || []);
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          "Unable to load checkout."
      );
    } finally {
      setLoading(false);
    }
  }, [slug]);

  useEffect(() => {
    load();
  }, [load]);

  const submit = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setError("");

    try {
      const checkoutResponse = await api.post(
        `/storefront/${slug}/checkout`,
        {
          customer,
          shippingAddress: address,
          deliveryZoneId: zoneId,
        }
      );

      const order = checkoutResponse.data.order;
      const trackingToken = checkoutResponse.data.trackingToken;
      const paymentResponse = await api.post("/payments/initialize", {
        orderId: order._id,
        trackingToken,
      });

      window.location.assign(paymentResponse.data.payment.authorizationUrl);
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          "Unable to create your order or initialize payment."
      );
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center gap-2 text-sm text-[#88798E]">
        <LoaderCircle size={18} className="animate-spin" />
        Loading checkout...
      </div>
    );
  }

  if (!cart?.items?.length) {
    return (
      <main className="mx-auto max-w-xl px-5 py-20 text-center">
        <h1 className="text-2xl font-bold text-[var(--store-ink)]">
          Your cart is empty
        </h1>
        <Link
          to={`/store/${slug}`}
          className="mt-6 inline-flex rounded-xl bg-[var(--store-primary)] px-5 py-3 text-sm font-semibold text-white"
        >
          Continue shopping
        </Link>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-4xl px-5 py-12 sm:px-8">
      <h1 className="text-3xl font-bold text-[var(--store-ink)]">Checkout</h1>
      <p className="mt-2 text-sm text-[#88798E]">
        Complete your details to place your order.
      </p>

      {error && (
        <p className="mt-5 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {error}
        </p>
      )}

      <form onSubmit={submit} className="mt-8 grid gap-6 lg:grid-cols-2">
        <section className="space-y-4 rounded-2xl border border-[#E7DCEC] bg-white p-5">
          <h2 className="font-bold text-[var(--store-ink)]">Customer details</h2>
          {[
            ["name", "Full name"],
            ["email", "Email address"],
            ["phone", "Phone number"],
          ].map(([name, label]) => (
            <label key={name} className="block">
              <span className="mb-1 block text-xs font-semibold text-[#67596D]">
                {label}
              </span>
              <input
                required
                type={name === "email" ? "email" : "text"}
                value={customer[name]}
                onChange={(event) =>
                  setCustomer((current) => ({
                    ...current,
                    [name]: event.target.value,
                  }))
                }
                className="h-11 w-full rounded-xl border border-[#E7DCEC] px-3 text-sm outline-none focus:border-[var(--store-primary)]"
              />
            </label>
          ))}
        </section>

        <section className="space-y-4 rounded-2xl border border-[#E7DCEC] bg-white p-5">
          <h2 className="font-bold text-[var(--store-ink)]">Shipping address</h2>
          {[
            ["fullName", "Full name"],
            ["phone", "Phone number"],
            ["addressLine1", "Address line 1"],
            ["addressLine2", "Address line 2"],
            ["city", "City"],
            ["state", "State"],
            ["country", "Country"],
            ["postalCode", "Postal code"],
          ].map(([name, label]) => (
            <label key={name} className="block">
              <span className="mb-1 block text-xs font-semibold text-[#67596D]">
                {label}
              </span>
              <input
                required={!["addressLine2", "postalCode"].includes(name)}
                value={address[name]}
                onChange={(event) =>
                  setAddress((current) => ({
                    ...current,
                    [name]: event.target.value,
                  }))
                }
                className="h-11 w-full rounded-xl border border-[#E7DCEC] px-3 text-sm outline-none focus:border-[var(--store-primary)]"
              />
            </label>
          ))}
        </section>

        <section className="space-y-4 rounded-2xl border border-[#E7DCEC] bg-white p-5 lg:col-span-2">
          <h2 className="font-bold text-[var(--store-ink)]">Delivery zone</h2>
          <select
            required
            value={zoneId}
            onChange={(event) => setZoneId(event.target.value)}
            className="h-11 w-full rounded-xl border border-[#E7DCEC] bg-white px-3 text-sm outline-none focus:border-[var(--store-primary)]"
          >
            <option value="">Select delivery zone</option>
            {zones.map((zone) => (
              <option key={zone._id} value={zone._id}>
                {zone.name} - NGN {zone.fee}
              </option>
            ))}
          </select>

          <button
            type="submit"
            disabled={submitting}
            className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[var(--store-primary)] text-sm font-semibold text-white disabled:opacity-60"
          >
            {submitting && <LoaderCircle size={17} className="animate-spin" />}
            {submitting ? "Processing..." : "Place order and pay"}
          </button>
        </section>
      </form>
    </main>
  );
}
