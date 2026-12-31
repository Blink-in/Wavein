import { useCallback, useEffect, useState } from "react";
import {
  Store,
  Save,
  RefreshCw,
  LoaderCircle,
  AlertCircle,
  CheckCircle2,
  ExternalLink,
  Power,
  ImagePlus,
} from "lucide-react";
import api from "../../services/api";
import AsyncActionButton from "../../components/common/AsyncActionButton";

const initialForm = {
  name: "",
  description: "",
  logo: "",
  brandDisplay: "logo_name",
  themePreset: "plum",
  email: "",
  phone: "",
  address: "",
};

const themePresets = [
  {
    id: "plum",
    label: "Classic Plum",
    primaryColor: "#76528B",
    secondaryColor: "#FFFFFF",
    softColor: "#F0E6F4",
    inkColor: "#2D1A38",
  },
  {
    id: "ocean",
    label: "Ocean Blue",
    primaryColor: "#2563EB",
    secondaryColor: "#FFFFFF",
    softColor: "#EFF6FF",
    inkColor: "#172554",
  },
  {
    id: "forest",
    label: "Forest Green",
    primaryColor: "#15803D",
    secondaryColor: "#FFFFFF",
    softColor: "#ECFDF3",
    inkColor: "#052E16",
  },
  {
    id: "sunset",
    label: "Sunset Orange",
    primaryColor: "#EA580C",
    secondaryColor: "#FFFFFF",
    softColor: "#FFF7ED",
    inkColor: "#431407",
  },
  {
    id: "rose",
    label: "Rose Pink",
    primaryColor: "#DB2777",
    secondaryColor: "#FFFFFF",
    softColor: "#FDF2F8",
    inkColor: "#500724",
  },
];

export default function StoreSettingsPage() {
  const [form, setForm] = useState(initialForm);
  const [store, setStore] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [activating, setActivating] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const fetchStore = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await api.get("/stores/my-store");
      const data = response.data.store;

      setStore(data);
      setForm({
        name: data.name || "",
        description: data.description || "",
        logo: data.logo || "",
        brandDisplay:
          data.themeSettings?.brandDisplay || "logo_name",
        themePreset:
          data.themeSettings?.themePreset || "plum",
        email: data.contactDetails?.email || "",
        phone: data.contactDetails?.phone || "",
        address: data.contactDetails?.address || "",
      });
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load your store information."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStore();
  }, [fetchStore]);

  const handleChange = (event) => {
    setForm((current) => ({
      ...current,
      [event.target.name]: event.target.value,
    }));
  };

  const handleLogoUpload = async (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    if (
      !["image/jpeg", "image/png", "image/webp", "image/avif"].includes(
        file.type
      ) ||
      file.size > 5 * 1024 * 1024
    ) {
      setError(
        "Logo images must be JPG, PNG, WEBP or AVIF and no larger than 5MB."
      );
      event.target.value = "";
      return;
    }

    setUploadingLogo(true);
    setError("");
    setMessage("");

    try {
      const body = new FormData();
      body.append("images", file);

      const response = await api.post("/products/uploads", body, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      const uploadedLogo = response.data.images?.[0];

      if (!uploadedLogo) {
        throw new Error("The logo upload did not return an image URL.");
      }

      setForm((current) => ({
        ...current,
        logo: uploadedLogo,
      }));
      setMessage("Logo uploaded. Save your store settings to apply it.");
    } catch (uploadError) {
      setError(
        uploadError.response?.data?.message ||
          uploadError.message ||
          "Unable to upload the logo."
      );
    } finally {
      setUploadingLogo(false);
      event.target.value = "";
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setMessage("");

    if (form.name.trim().length < 2) {
      setError("Store name must contain at least 2 characters.");
      return;
    }

    if (!form.email.trim()) {
      setError("A business email is required.");
      return;
    }

    if (
      form.logo.trim() &&
      !/^https?:\/\/.+/i.test(form.logo.trim())
    ) {
      setError("Enter a valid logo URL starting with http:// or https://.");
      return;
    }

    setSaving(true);

    try {
      const selectedTheme =
        themePresets.find(
          (theme) => theme.id === form.themePreset
        ) || themePresets[0];

      const response = await api.patch("/stores/my-store", {
        name: form.name.trim(),
        description: form.description.trim(),
        logo: form.logo.trim() || null,
        themeSettings: {
          ...(store?.themeSettings || {}),
          brandDisplay: form.brandDisplay,
          themePreset: selectedTheme.id,
          primaryColor: selectedTheme.primaryColor,
          secondaryColor: selectedTheme.secondaryColor,
          softColor: selectedTheme.softColor,
          inkColor: selectedTheme.inkColor,
        },
        contactDetails: {
          email: form.email.trim(),
          phone: form.phone.trim(),
          address: form.address.trim(),
        },
      });

      setStore(response.data.store);
      setMessage("Your store settings have been saved.");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to save your store settings."
      );
    } finally {
      setSaving(false);
    }
  };

  const activateStore = async () => {
    const confirmed = window.confirm(
      "Activate your store? Customers will be able to access it when the public storefront is available."
    );

    if (!confirmed) return;

    setActivating(true);
    setError("");
    setMessage("");

    try {
      const response = await api.patch("/stores/my-store/activate");
      setStore(response.data.store);
      setMessage(response.data.message || "Your store is now active.");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to activate your store."
      );
    } finally {
      setActivating(false);
    }
  };

  const statusStyles = {
    setup: "bg-amber-50 text-amber-700",
    active: "bg-[#F0E6F4] text-[#76528B]",
    suspended: "bg-red-50 text-red-700",
  };

  if (loading) {
    return (
      <div className="flex min-h-64 items-center justify-center gap-2 text-sm text-[#88798E]">
        <LoaderCircle size={19} className="animate-spin" />
        Loading store settings...
      </div>
    );
  }

  if (!store) {
    return (
      <div className="rounded-xl border border-[#E7DCEC] bg-white p-8 text-center">
        <Store size={28} className="mx-auto text-[#76528B]" />
        <h2 className="mt-4 font-bold text-[#2D1A38]">
          Store not found
        </h2>
        <p className="mt-2 text-sm text-[#88798E]">
          Create your store before configuring its settings.
        </p>
        <a
          href="/dashboard/store-setup"
          className="mt-5 inline-flex min-h-11 items-center justify-center rounded-lg bg-[#76528B] px-5 text-sm font-semibold text-white"
        >
          Set up your store
        </a>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-7">
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-bold tracking-[0.16em] text-[#76528B]">
            STORE MANAGEMENT
          </p>
          <h2 className="mt-2 text-2xl font-bold tracking-tight text-[#2D1A38] sm:text-3xl">
            Store settings
          </h2>
          <p className="mt-2 text-sm leading-6 text-[#88798E]">
            Manage your store identity and the contact details customers see.
          </p>
        </div>

        <button
          type="button"
          onClick={fetchStore}
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-[#E7DCEC] bg-white px-4 text-sm font-semibold text-[#67596D] transition hover:border-[#76528B] hover:text-[#76528B]"
        >
          <RefreshCw size={16} />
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
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#A596AA]">
            Store status
          </p>
          <div className="mt-2 flex flex-wrap items-center gap-3">
            <h3 className="text-lg font-bold text-[#2D1A38]">
              {store.name}
            </h3>
            <span
              className={`rounded-full px-3 py-1 text-xs font-bold capitalize ${
                statusStyles[store.status] || "bg-gray-100 text-gray-600"
              }`}
            >
              {store.status}
            </span>
          </div>
          <p className="mt-2 text-sm text-[#88798E]">
            Store URL: /store/{store.slug}
          </p>
        </div>

        {store.status === "setup" && (
          <button
            type="button"
            onClick={activateStore}
            disabled={activating}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-[#76528B] px-4 text-sm font-semibold text-white transition hover:bg-[#624276] disabled:opacity-60"
          >
            {activating ? (
              <LoaderCircle size={17} className="animate-spin" />
            ) : (
              <Power size={17} />
            )}
            Activate store
          </button>
        )}
      </section>

      <form
        onSubmit={handleSubmit}
        className="space-y-7 rounded-xl border border-[#E7DCEC] bg-white p-5 sm:p-7"
      >
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label
              htmlFor="store-name"
              className="mb-2 block text-sm font-semibold text-[#67596D]"
            >
              Store name
            </label>
            <input
              id="store-name"
              name="name"
              value={form.name}
              onChange={handleChange}
              required
              minLength={2}
              maxLength={100}
              className="min-h-11 w-full rounded-lg border border-[#E7DCEC] px-3.5 text-sm outline-none focus:border-[#76528B]"
            />
          </div>

          <div>
            <p className="mb-2 text-sm font-semibold text-[#67596D]">
              Store logo
            </p>

            <div className="flex flex-col items-center justify-center gap-5 rounded-2xl border border-[#E7DCEC] bg-[#FCFAFD] p-4 text-center">
              <label className="block w-full min-w-0 max-w-[200px]">
                <select
                  name="brandDisplay"
                  value={form.brandDisplay}
                  onChange={handleChange}
                  className="h-11 w-full rounded-lg border border-[#E7DCEC] bg-white px-3.5 text-sm outline-none focus:border-[#76528B]"
                >
                  <option value="logo_name">Logo and store name</option>
                  <option value="logo_only">Logo only</option>
                  <option value="name_only">Store name only</option>
                </select>
                
                
              </label>

              <div className="min-w-0 text-center">
                <p className="break-words text-[11px] text-[#A596AA]">
                  JPG, PNG, WEBP or AVIF · Maximum 5MB
                </p>

                <label
                  htmlFor="store-logo"
                  className={`mt-2 inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-xl bg-[#76528B] px-4 text-xs font-bold text-white transition hover:bg-[#634276] ${
                    uploadingLogo ? "pointer-events-none opacity-60" : ""
                  }`}
                >
                  {uploadingLogo ? (
                    <LoaderCircle size={15} className="animate-spin" />
                  ) : (
                    <ImagePlus size={15} />
                  )}
                  {uploadingLogo
                    ? "Uploading..."
                    : form.logo
                      ? "Replace logo"
                      : "Choose logo"}
                </label>

                <input
                  id="store-logo"
                  name="logo"
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/avif"
                  onChange={handleLogoUpload}
                  disabled={uploadingLogo}
                  className="sr-only"
                />
              </div>
            </div>

            <div>
              <p className="mb-3 text-sm font-semibold text-[#67596D]">
                Storefront theme
              </p>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
                {themePresets.map((theme) => (
                  <button
                    key={theme.id}
                    type="button"
                    onClick={() =>
                      setForm((current) => ({
                        ...current,
                        themePreset: theme.id,
                      }))
                    }
                    className={`rounded-xl border p-3 text-left transition ${
                      form.themePreset === theme.id
                        ? "border-[#76528B] bg-[#F7F1F9] shadow-sm"
                        : "border-[#E7DCEC] bg-white hover:border-[#BCA9C8]"
                    }`}
                  >
                    <span
                      className="mb-3 block h-8 w-full rounded-lg"
                      style={{ background: theme.primaryColor }}
                    />
                    <span className="block text-xs font-bold text-[#2D1A38]">
                      {theme.label}
                    </span>
                    <span
                      className="mt-2 block h-3 w-full rounded-full"
                      style={{ background: theme.softColor }}
                    />
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div>
          <label
            htmlFor="store-description"
            className="mb-2 block text-sm font-semibold text-[#67596D]"
          >
            Store description
          </label>
          <textarea
            id="store-description"
            name="description"
            value={form.description}
            onChange={handleChange}
            rows={4}
            maxLength={1000}
            placeholder="Tell customers about your business..."
            className="w-full resize-y rounded-lg border border-[#E7DCEC] px-3.5 py-3 text-sm outline-none focus:border-[#76528B]"
          />
          <p className="mt-1 text-right text-xs text-[#A596AA]">
            {form.description.length}/1000
          </p>
        </div>

        <div className="border-t border-[#EFE7F2] pt-6">
          <h3 className="font-bold text-[#2D1A38]">
            Contact information
          </h3>
          <p className="mt-1 text-sm text-[#88798E]">
            Keep these details current so customers can contact your business.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label
              htmlFor="store-email"
              className="mb-2 block text-sm font-semibold text-[#67596D]"
            >
              Business email
            </label>
            <input
              id="store-email"
              name="email"
              type="email"
              value={form.email}
              onChange={handleChange}
              required
              className="min-h-11 w-full rounded-lg border border-[#E7DCEC] px-3.5 text-sm outline-none focus:border-[#76528B]"
            />
          </div>

          <div>
            <label
              htmlFor="store-phone"
              className="mb-2 block text-sm font-semibold text-[#67596D]"
            >
              Phone number
            </label>
            <input
              id="store-phone"
              name="phone"
              type="tel"
              value={form.phone}
              onChange={handleChange}
              placeholder="+234..."
              className="min-h-11 w-full rounded-lg border border-[#E7DCEC] px-3.5 text-sm outline-none focus:border-[#76528B]"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="store-address"
            className="mb-2 block text-sm font-semibold text-[#67596D]"
          >
            Business address
          </label>
          <textarea
            id="store-address"
            name="address"
            value={form.address}
            onChange={handleChange}
            rows={3}
            className="w-full resize-y rounded-lg border border-[#E7DCEC] px-3.5 py-3 text-sm outline-none focus:border-[#76528B]"
          />
        </div>

        <div className="flex flex-col-reverse gap-3 border-t border-[#EFE7F2] pt-6 sm:flex-row sm:items-center sm:justify-between">
          <a
            href={`/store/${store.slug}`}
            target="_blank"
            rel="noreferrer"
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-[#E7DCEC] px-4 text-sm font-semibold text-[#67596D] transition hover:border-[#76528B] hover:text-[#76528B]"
          >
            Store preview
            <ExternalLink size={15} />
          </a>

          <AsyncActionButton
            type="submit"
            disabled={saving}
            status={
              saving
                ? "loading"
                : error
                  ? "error"
                  : message
                    ? "success"
                    : "idle"
            }
            idleLabel="Save changes"
            loadingLabel="Saving..."
            successLabel="Saved"
            errorLabel="Try again"
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-[#76528B] px-5 text-sm font-semibold text-white transition hover:bg-[#624276] disabled:opacity-60"
          >
            <Save size={17} />
            Save changes
          </AsyncActionButton>
        </div>
      </form>
    </div>
  );
}