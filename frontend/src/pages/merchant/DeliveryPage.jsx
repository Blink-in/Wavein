import { useCallback, useEffect, useState } from "react";
import {
  Truck,
  Plus,
  Trash2,
  RefreshCw,
  LoaderCircle,
  AlertCircle,
  CheckCircle2,
  MapPin,
  X,
} from "lucide-react";
import api from "../../services/api";
import AsyncActionButton from "../../components/common/AsyncActionButton";
import { sortCreatedItems } from "../../utils/sortCreatedItems";

const emptyZone = {
  name: "",
  states: "",
  cities: "",
  fee: "",
};

const formatCurrency = (amount) =>
  new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  }).format(Number(amount || 0));

const formatDate = (date) =>
  date
    ? new Date(date).toLocaleDateString("en-NG", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : "Date unavailable";

const splitLocations = (value) =>
  [...new Set(
    value
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean)
  )];

export default function DeliveryPage() {
  const [zones, setZones] = useState([]);
  const [sortOrder, setSortOrder] = useState("name_az");
  const [isDeliveryEnabled, setIsDeliveryEnabled] = useState(true);
  const [form, setForm] = useState(emptyZone);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const fetchSettings = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await api.get("/delivery/settings");
      const settings = response.data.settings;

      setZones(settings?.zones || []);
      setIsDeliveryEnabled(settings?.isDeliveryEnabled ?? true);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load delivery settings."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSettings();
  }, [fetchSettings]);

  const resetForm = () => {
    setForm(emptyZone);
    setEditingId(null);
  };

  const saveSettings = async (nextZones, nextEnabled) => {
    setSaving(true);
    setError("");
    setMessage("");

    try {
      const response = await api.patch("/delivery/settings", {
        zones: nextZones,
        isDeliveryEnabled: nextEnabled,
      });

      setZones(response.data.settings?.zones || nextZones);
      setIsDeliveryEnabled(
        response.data.settings?.isDeliveryEnabled ?? nextEnabled
      );

      setMessage("Delivery settings saved successfully.");
      return true;
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to save delivery settings."
      );
      return false;
    } finally {
      setSaving(false);
    }
  };

  const handleZoneSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setMessage("");

    const states = splitLocations(form.states);
    const cities = splitLocations(form.cities);
    const fee = Number(form.fee);

    if (!form.name.trim()) {
      setError("Enter a name for this delivery zone.");
      return;
    }

    if (states.length === 0) {
      setError("Enter at least one state for this zone.");
      return;
    }

    if (!Number.isFinite(fee) || fee < 0) {
      setError("Enter a valid delivery fee.");
      return;
    }

    const zone = {
      ...(editingId ? { _id: editingId } : {}),
      name: form.name.trim(),
      states,
      cities,
      fee,
      isActive: editingId
        ? zones.find((item) => item._id === editingId)?.isActive ?? true
        : true,
    };

    const nextZones = editingId
      ? zones.map((item) =>
          item._id === editingId ? zone : item
        )
      : [...zones, zone];

    const saved = await saveSettings(
      nextZones,
      isDeliveryEnabled
    );

    if (saved) resetForm();
  };

  const startEditing = (zone) => {
    setEditingId(zone._id);
    setForm({
      name: zone.name || "",
      states: (zone.states || []).join(", "),
      cities: (zone.cities || []).join(", "),
      fee: String(zone.fee ?? ""),
    });
    setError("");
    setMessage("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const removeZone = async (zoneId) => {
    const confirmed = window.confirm(
      "Remove this delivery zone?"
    );

    if (!confirmed) return;

    const nextZones = zones.filter(
      (zone) => zone._id !== zoneId
    );

    const saved = await saveSettings(
      nextZones,
      isDeliveryEnabled
    );

    if (saved && editingId === zoneId) resetForm();
  };

  const toggleZone = async (zone) => {
    const nextZones = zones.map((item) =>
      item._id === zone._id
        ? { ...item, isActive: !item.isActive }
        : item
    );

    await saveSettings(nextZones, isDeliveryEnabled);
  };

  const toggleDelivery = async () => {
    const nextEnabled = !isDeliveryEnabled;
    const saved = await saveSettings(zones, nextEnabled);

    if (!saved) {
      setIsDeliveryEnabled(!nextEnabled);
    }
  };

  const sortedZones = sortCreatedItems(zones, sortOrder);

  return (
    <div className="mx-auto max-w-6xl space-y-7">
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-bold tracking-[0.16em] text-[#76528B]">
            ORDER FULFILMENT
          </p>

          <h2 className="mt-2 text-2xl font-bold tracking-tight text-[#2D1A38] sm:text-3xl">
            Delivery settings
          </h2>

          <p className="mt-2 max-w-xl text-sm leading-6 text-[#88798E]">
            Define where you deliver and how much customers pay
            for delivery in each location.
          </p>
        </div>

        <button
          type="button"
          onClick={fetchSettings}
          disabled={loading}
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-[#E7DCEC] bg-white px-4 text-sm font-semibold text-[#67596D] transition hover:border-[#76528B] hover:text-[#76528B] disabled:opacity-50"
        >
          <RefreshCw
            size={16}
            className={loading ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </section>

      {(error || message) && (
        <div
          role="status"
          className={`flex items-start gap-3 rounded-lg border p-4 text-sm ${
            error
              ? "border-red-200 bg-red-50 text-red-700"
              : "border-[#DCCBE5] bg-[#F5EFF8] text-[#76528B]"
          }`}
        >
          {error ? (
            <AlertCircle size={18} className="mt-0.5 shrink-0" />
          ) : (
            <CheckCircle2 size={18} className="mt-0.5 shrink-0" />
          )}
          <span>{error || message}</span>
        </div>
      )}

      <section className="flex flex-col justify-between gap-4 rounded-xl border border-[#E7DCEC] bg-white p-5 sm:flex-row sm:items-center sm:p-6">
        <div className="flex items-start gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-[#F0E6F4] text-[#76528B]">
            <Truck size={20} />
          </div>

          <div>
            <h3 className="font-bold text-[#2D1A38]">
              Delivery availability
            </h3>
            <p className="mt-1 text-sm text-[#88798E]">
              Control whether customers can select delivery at checkout.
            </p>
          </div>
        </div>

        <button
          type="button"
          role="switch"
          aria-checked={isDeliveryEnabled}
          onClick={toggleDelivery}
          disabled={saving || loading}
          className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition ${
            isDeliveryEnabled ? "bg-[#76528B]" : "bg-[#C9BECF]"
          } disabled:opacity-50`}
        >
          <span
            className={`h-5 w-5 rounded-full bg-white transition-transform ${
              isDeliveryEnabled ? "translate-x-6" : "translate-x-1"
            }`}
          />
        </button>
      </section>

      <section className="grid items-start gap-6 lg:grid-cols-[0.9fr_1.1fr]">
        <form
          onSubmit={handleZoneSubmit}
          className="rounded-xl border border-[#E7DCEC] bg-white p-5 sm:p-6"
        >
          <div className="flex items-center justify-between gap-3 border-b border-[#EFE7F2] pb-5">
            <div>
              <h3 className="font-bold text-[#2D1A38]">
                {editingId ? "Edit delivery zone" : "Add delivery zone"}
              </h3>
              <p className="mt-1 text-xs text-[#A596AA]">
                Set the locations and delivery fee.
              </p>
            </div>

            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                aria-label="Cancel editing"
                className="rounded-lg p-2 text-[#88798E] hover:bg-[#F5EFF8]"
              >
                <X size={18} />
              </button>
            )}
          </div>

          <div className="mt-5 space-y-4">
            <div>
              <label
                htmlFor="zone-name"
                className="mb-2 block text-sm font-semibold text-[#67596D]"
              >
                Zone name
              </label>
              <input
                id="zone-name"
                value={form.name}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    name: event.target.value,
                  }))
                }
                required
                maxLength={100}
                placeholder="e.g. Lagos Mainland"
                className="min-h-11 w-full rounded-lg border border-[#E7DCEC] px-3.5 text-sm outline-none focus:border-[#76528B]"
              />
            </div>

            <div>
              <label
                htmlFor="zone-states"
                className="mb-2 block text-sm font-semibold text-[#67596D]"
              >
                States
              </label>
              <input
                id="zone-states"
                value={form.states}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    states: event.target.value,
                  }))
                }
                required
                placeholder="Lagos, Ogun, Oyo"
                className="min-h-11 w-full rounded-lg border border-[#E7DCEC] px-3.5 text-sm outline-none focus:border-[#76528B]"
              />
              <p className="mt-1 text-xs text-[#A596AA]">
                Separate multiple states with commas.
              </p>
            </div>

            <div>
              <label
                htmlFor="zone-cities"
                className="mb-2 block text-sm font-semibold text-[#67596D]"
              >
                Cities
                <span className="ml-1 font-normal text-[#A596AA]">
                  (optional)
                </span>
              </label>
              <input
                id="zone-cities"
                value={form.cities}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    cities: event.target.value,
                  }))
                }
                placeholder="Ikeja, Lekki, Surulere"
                className="min-h-11 w-full rounded-lg border border-[#E7DCEC] px-3.5 text-sm outline-none focus:border-[#76528B]"
              />
              <p className="mt-1 text-xs text-[#A596AA]">
                Separate multiple cities with commas.
              </p>
            </div>

            <div>
              <label
                htmlFor="zone-fee"
                className="mb-2 block text-sm font-semibold text-[#67596D]"
              >
                Delivery fee (NGN)
              </label>
              <input
                id="zone-fee"
                type="number"
                min="0"
                step="1"
                value={form.fee}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    fee: event.target.value,
                  }))
                }
                required
                placeholder="2500"
                className="min-h-11 w-full rounded-lg border border-[#E7DCEC] px-3.5 text-sm outline-none focus:border-[#76528B]"
              />
            </div>

            <AsyncActionButton
              type="submit"
              disabled={saving || loading}
              status={
                saving
                  ? "loading"
                  : error
                    ? "error"
                    : message
                      ? "success"
                      : "idle"
              }
              idleLabel={
                editingId ? "Save delivery zone" : "Add delivery zone"
              }
              loadingLabel="Saving..."
              successLabel="Saved"
              errorLabel="Try again"
              className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#76528B] px-5 text-sm font-semibold text-white transition hover:bg-[#624276] disabled:opacity-60"
            >
              <Plus size={17} />
              {editingId ? "Save delivery zone" : "Add delivery zone"}
            </AsyncActionButton>
          </div>
        </form>

        <section className="overflow-hidden rounded-xl border border-[#E7DCEC] bg-white">
          <div className="flex flex-col gap-3 border-b border-[#EFE7F2] p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
            <div>
              <h3 className="font-bold text-[#2D1A38]">
                Delivery zones
              </h3>
              <p className="mt-1 text-xs text-[#A596AA]">
                {zones.length} zones configured
              </p>
            </div>

            <select
              value={sortOrder}
              onChange={(event) => setSortOrder(event.target.value)}
              aria-label="Sort delivery zones"
              className="min-h-10 rounded-lg border border-[#E7DCEC] bg-white px-3 text-sm text-[#67596D] outline-none focus:border-[#76528B]"
            >
              <option value="name_az">Name: A-Z</option>
              <option value="name_za">Name: Z-A</option>
              <option value="newest">Newest first</option>
              <option value="oldest">Oldest first</option>
            </select>
          </div>

          {loading ? (
            <div className="flex items-center justify-center gap-2 p-12 text-sm text-[#88798E]">
              <LoaderCircle size={18} className="animate-spin" />
              Loading delivery settings...
            </div>
          ) : zones.length === 0 ? (
            <div className="px-6 py-14 text-center">
              <MapPin size={28} className="mx-auto text-[#A596AA]" />
              <h4 className="mt-4 text-sm font-bold text-[#2D1A38]">
                No delivery zones yet
              </h4>
              <p className="mx-auto mt-1 max-w-xs text-sm text-[#A596AA]">
                Add your first zone to define where you deliver.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-[#F0EAF2]">
              {sortedZones.map((zone) => (
                <article
                  key={zone._id}
                  className="space-y-4 p-5 sm:p-6"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h4 className="font-bold text-[#2D1A38]">
                          {zone.name}
                        </h4>
                        <span
                          className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                            zone.isActive
                              ? "bg-[#F0E6F4] text-[#76528B]"
                              : "bg-[#F3F0F4] text-[#88798E]"
                          }`}
                        >
                          {zone.isActive ? "Active" : "Inactive"}
                        </span>
                      </div>

                      <p className="mt-2 text-sm text-[#88798E]">
                        {(zone.states || []).join(", ")}
                      </p>

                      {zone.cities?.length > 0 && (
                        <p className="mt-1 text-xs text-[#A596AA]">
                          Cities: {zone.cities.join(", ")}
                        </p>
                      )}
                      <p className="mt-2 text-xs text-[#A596AA]">
                        Created {formatDate(zone.createdAt)}
                      </p>
                    </div>

                    <p className="shrink-0 text-sm font-bold text-[#76528B]">
                      {formatCurrency(zone.fee)}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => startEditing(zone)}
                      className="min-h-9 rounded-lg border border-[#E7DCEC] px-3 text-xs font-semibold text-[#67596D] transition hover:border-[#76528B] hover:text-[#76528B]"
                    >
                      Edit
                    </button>

                    <button
                      type="button"
                      onClick={() => toggleZone(zone)}
                      disabled={saving}
                      className="min-h-9 rounded-lg border border-[#E7DCEC] px-3 text-xs font-semibold text-[#67596D] transition hover:border-[#76528B] hover:text-[#76528B] disabled:opacity-50"
                    >
                      {zone.isActive ? "Deactivate" : "Activate"}
                    </button>

                    <button
                      type="button"
                      onClick={() => removeZone(zone._id)}
                      disabled={saving}
                      className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-[#F0DCDC] px-3 text-xs font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                    >
                      <Trash2 size={14} />
                      Remove
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </section>
    </div>
  );
}