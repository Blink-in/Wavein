import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  LoaderCircle,
  MapPin,
  Package,
  Plus,
  Save,
  Trash2,
  UserRound,
} from "lucide-react";
import { toast } from "sonner";
import api from "../../services/api";
import useAuthStore from "../../store/authStore";

const emptyAddress = {
  label: "Home",
  fullName: "",
  phone: "",
  addressLine1: "",
  addressLine2: "",
  city: "",
  state: "",
  country: "Nigeria",
  postalCode: "",
  isDefault: false,
};

const money = (amount, currency = "NGN") =>
  new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(Number(amount) || 0);

const date = (value) =>
  value
    ? new Date(value).toLocaleDateString("en-NG", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : "Not available";

export default function CustomerAccountPage() {
  const updateUser = useAuthStore((state) => state.updateUser);

  const [profile, setProfile] = useState(null);
  const [orders, setOrders] = useState([]);
  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    phone: "",
  });
  const [address, setAddress] = useState(emptyAddress);
  const [editingAddressId, setEditingAddressId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showAddressForm, setShowAddressForm] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);

    try {
      const [profileResponse, orderResponse] = await Promise.all([
        api.get("/customer-account/profile"),
        api.get("/customer-account/orders", {
          params: { page: 1, limit: 8 },
        }),
      ]);

      const nextProfile = profileResponse.data.profile;

      setProfile(nextProfile);
      setForm({
        firstName: nextProfile.firstName || "",
        lastName: nextProfile.lastName || "",
        phone: nextProfile.phone || "",
      });
      setOrders(orderResponse.data.orders || []);
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Unable to load your account."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const saveProfile = async (event) => {
    event.preventDefault();
    setSaving(true);

    try {
      const { data } = await api.patch(
        "/customer-account/profile",
        form
      );

      setProfile(data.profile);
      updateUser(data.profile);
      toast.success("Profile updated.");
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Unable to update profile."
      );
    } finally {
      setSaving(false);
    }
  };

  const saveAddress = async (event) => {
    event.preventDefault();
    setSaving(true);

    try {
      const endpoint = editingAddressId
        ? `/customer-account/addresses/${editingAddressId}`
        : "/customer-account/addresses";

      const { data } = editingAddressId
        ? await api.patch(endpoint, address)
        : await api.post(endpoint, address);

      setProfile(data.profile);
      setAddress(emptyAddress);
      setEditingAddressId(null);
      setShowAddressForm(false);
      toast.success("Address saved.");
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Unable to save address."
      );
    } finally {
      setSaving(false);
    }
  };

  const editAddress = (item) => {
    setAddress({
      label: item.label || "Home",
      fullName: item.fullName || "",
      phone: item.phone || "",
      addressLine1: item.addressLine1 || "",
      addressLine2: item.addressLine2 || "",
      city: item.city || "",
      state: item.state || "",
      country: item.country || "Nigeria",
      postalCode: item.postalCode || "",
      isDefault: Boolean(item.isDefault),
    });

    setEditingAddressId(item._id);
    setShowAddressForm(true);
  };

  const deleteAddress = async (id) => {
    if (!window.confirm("Delete this saved address?")) return;

    try {
      const { data } = await api.delete(
        `/customer-account/addresses/${id}`
      );

      setProfile(data.profile);
      toast.success("Address deleted.");
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Unable to delete address."
      );
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center gap-2 text-sm text-[#88798E]">
        <LoaderCircle size={18} className="animate-spin text-[#76528B]" />
        Loading your account...
      </div>
    );
  }

  return (
    <main className="mx-auto max-w-[1100px] px-5 py-10 sm:px-8 lg:px-12">
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#927DA0]">
          Customer account
        </p>
        <h1 className="mt-2 text-3xl font-bold text-[#2D1A38]">
          Welcome, {profile?.firstName}
        </h1>
        <p className="mt-2 text-sm text-[#88798E]">
          Manage your details, delivery addresses and purchases.
        </p>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-[0.85fr_1.15fr]">
        <section className="h-fit rounded-2xl border border-[#EDE6F0] bg-white p-5 sm:p-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F0E6F4] text-[#76528B]">
              <UserRound size={19} />
            </div>
            <div>
              <h2 className="font-bold text-[#2D1A38]">Personal details</h2>
              <p className="text-xs text-[#A596AA]">Your account information</p>
            </div>
          </div>

          <form onSubmit={saveProfile} className="mt-6 space-y-4">
            {[
              ["First name", "firstName"],
              ["Last name", "lastName"],
              ["Phone number", "phone"],
            ].map(([label, key]) => (
              <label
                key={key}
                className="block text-xs font-semibold text-[#67596D]"
              >
                {label}
                <input
                  value={form[key]}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      [key]: event.target.value,
                    }))
                  }
                  className="mt-2 h-10 w-full rounded-lg border border-[#E7DCEC] px-3 text-sm font-normal outline-none focus:border-[#76528B]"
                />
              </label>
            ))}

            <div className="rounded-lg bg-[#FAF8FB] px-3 py-3">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-[#A596AA]">
                Email address
              </p>
              <p className="mt-1 text-sm text-[#67596D]">
                {profile?.email}
              </p>
            </div>

            <button
              disabled={saving}
              className="flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-[#76528B] text-sm font-semibold text-white hover:bg-[#634276] disabled:opacity-50"
            >
              <Save size={15} />
              Save profile
            </button>
          </form>
        </section>

        <section className="rounded-2xl border border-[#EDE6F0] bg-white p-5 sm:p-6">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F0E6F4] text-[#76528B]">
                <MapPin size={19} />
              </div>
              <div>
                <h2 className="font-bold text-[#2D1A38]">Saved addresses</h2>
                <p className="text-xs text-[#A596AA]">
                  Reuse your delivery details
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                setAddress(emptyAddress);
                setEditingAddressId(null);
                setShowAddressForm(true);
              }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#E7DCEC] px-3 py-2 text-xs font-semibold text-[#76528B] hover:bg-[#F7F1F9]"
            >
              <Plus size={14} />
              Add
            </button>
          </div>

          <div className="mt-5 space-y-3">
            {profile?.addresses?.length ? (
              profile.addresses.map((item) => (
                <div
                  key={item._id}
                  className="rounded-xl border border-[#EDE6F0] p-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-sm font-bold text-[#2D1A38]">
                          {item.label}
                        </p>
                        {item.isDefault && (
                          <span className="rounded-full bg-[#F0E6F4] px-2 py-1 text-[10px] font-bold text-[#76528B]">
                            Default
                          </span>
                        )}
                      </div>

                      <p className="mt-2 text-xs leading-5 text-[#88798E]">
                        {item.fullName}<br />
                        {item.addressLine1}
                        {item.addressLine2 && `, ${item.addressLine2}`}
                        <br />
                        {item.city}, {item.state}, {item.country}
                        <br />
                        {item.phone}
                      </p>
                    </div>

                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => editAddress(item)}
                        className="text-xs font-semibold text-[#76528B]"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteAddress(item._id)}
                        className="text-red-600"
                        aria-label="Delete address"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <p className="rounded-xl border border-dashed border-[#DCCFE2] px-4 py-8 text-center text-sm text-[#A596AA]">
                You haven't saved an address yet.
              </p>
            )}
          </div>

          {showAddressForm && (
            <form
              onSubmit={saveAddress}
              className="mt-5 space-y-3 rounded-xl bg-[#FAF8FB] p-4"
            >
              <h3 className="text-sm font-bold text-[#2D1A38]">
                {editingAddressId ? "Edit address" : "New address"}
              </h3>

              {[
                ["Address label", "label"],
                ["Full name", "fullName"],
                ["Phone", "phone"],
                ["Address line 1", "addressLine1"],
                ["Address line 2", "addressLine2"],
                ["City", "city"],
                ["State", "state"],
                ["Country", "country"],
                ["Postal code", "postalCode"],
              ].map(([label, key]) => (
                <label
                  key={key}
                  className="block text-xs font-semibold text-[#67596D]"
                >
                  {label}
                  <input
                    required={
                      !["addressLine2", "postalCode"].includes(key)
                    }
                    value={address[key]}
                    onChange={(event) =>
                      setAddress((current) => ({
                        ...current,
                        [key]: event.target.value,
                      }))
                    }
                    className="mt-1.5 h-10 w-full rounded-lg border border-[#E7DCEC] bg-white px-3 text-sm font-normal outline-none focus:border-[#76528B]"
                  />
                </label>
              ))}

              <label className="flex items-center gap-2 text-xs font-semibold text-[#67596D]">
                <input
                  type="checkbox"
                  checked={address.isDefault}
                  onChange={(event) =>
                    setAddress((current) => ({
                      ...current,
                      isDefault: event.target.checked,
                    }))
                  }
                  className="accent-[#76528B]"
                />
                Set as default address
              </label>

              <div className="flex gap-2 pt-2">
                <button
                  disabled={saving}
                  className="rounded-lg bg-[#76528B] px-4 py-2 text-xs font-semibold text-white"
                >
                  Save address
                </button>
                <button
                  type="button"
                  onClick={() => setShowAddressForm(false)}
                  className="rounded-lg border border-[#E7DCEC] px-4 py-2 text-xs font-semibold text-[#67596D]"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}
        </section>
      </div>

      <section className="mt-7 rounded-2xl border border-[#EDE6F0] bg-white">
        <div className="flex items-center gap-3 border-b border-[#EDE6F0] px-5 py-5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F0E6F4] text-[#76528B]">
            <Package size={19} />
          </div>
          <div>
            <h2 className="font-bold text-[#2D1A38]">Recent orders</h2>
            <p className="text-xs text-[#A596AA]">
              Your purchases across Wavebuy stores
            </p>
          </div>
        </div>

        {orders.length ? (
          <div className="divide-y divide-[#EDE6F0]">
            {orders.map((order) => (
              <div
                key={order._id}
                className="flex flex-wrap items-center justify-between gap-3 px-5 py-4"
              >
                <div>
                  <p className="text-sm font-bold text-[#2D1A38]">
                    {order.orderNumber}
                  </p>
                  <p className="mt-1 text-xs text-[#A596AA]">
                    {order.store?.name || "Wavebuy store"} · {date(order.createdAt)}
                  </p>
                </div>

                <div className="text-right">
                  <p className="text-sm font-bold text-[#2D1A38]">
                    {money(order.total, order.currency)}
                  </p>
                  <p className="mt-1 text-xs capitalize text-[#88798E]">
                    {order.orderStatus} · {order.paymentStatus}
                  </p>
                </div>

                <Link
                  to={`/account/orders/${order._id}`}
                  className="text-xs font-bold text-[#76528B]"
                >
                  View order
                </Link>
              </div>
            ))}
          </div>
        ) : (
          <div className="px-5 py-12 text-center text-sm text-[#A596AA]">
            You haven't placed any orders while signed in.
          </div>
        )}
      </section>
    </main>
  );
}