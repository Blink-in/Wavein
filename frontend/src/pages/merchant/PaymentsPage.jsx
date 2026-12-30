import { useCallback, useEffect, useState } from "react";
import {
  CreditCard,
  ShieldCheck,
  RefreshCw,
  LoaderCircle,
  AlertCircle,
  CheckCircle2,
  LockKeyhole,
} from "lucide-react";
import api from "../../services/api";
import AsyncActionButton from "../../components/common/AsyncActionButton";

const emptyForm = {
  businessName: "",
  settlementBank: "",
  accountNumber: "",
  contactName: "",
  contactEmail: "",
  contactPhone: "",
};

export default function PaymentsPage() {
  const [banks, setBanks] = useState([]);
  const [config, setConfig] = useState(null);
  const [connected, setConnected] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const fetchPaymentData = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const [banksResponse, configResponse] = await Promise.all([
        api.get("/payments/banks"),
        api.get("/payments/config"),
      ]);

      setBanks(banksResponse.data.banks || []);
      setConfig(configResponse.data.config || null);
      setConnected(Boolean(configResponse.data.connected));
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load payment settings. Check your Paystack test configuration."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPaymentData();
  }, [fetchPaymentData]);

  const handleChange = (event) => {
    setForm((current) => ({
      ...current,
      [event.target.name]: event.target.value,
    }));
  };

  const handleConnect = async (event) => {
    event.preventDefault();
    setError("");
    setMessage("");

    if (!form.businessName.trim()) {
      setError("Enter your business name.");
      return;
    }

    if (!form.settlementBank) {
      setError("Select your settlement bank.");
      return;
    }

    if (!/^\d{10}$/.test(form.accountNumber)) {
      setError("Enter a valid 10-digit Nigerian bank account number.");
      return;
    }

    if (
      form.contactEmail &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.contactEmail)
    ) {
      setError("Enter a valid contact email.");
      return;
    }

    setSaving(true);

    try {
      const response = await api.post("/payments/connect", {
        businessName: form.businessName.trim(),
        settlementBank: form.settlementBank,
        accountNumber: form.accountNumber,
        contactName: form.contactName.trim(),
        contactEmail: form.contactEmail.trim(),
        contactPhone: form.contactPhone.trim(),
      });

      setConfig(response.data.config || null);
      setConnected(Boolean(response.data.config?.isActive));
      setForm(emptyForm);
      setMessage(
        response.data.message ||
          "Your Paystack test account has been connected."
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to connect your Paystack account."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-7">
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-bold tracking-[0.16em] text-[#76528B]">
            PAYMENT CONFIGURATION
          </p>
          <h2 className="mt-2 text-2xl font-bold tracking-tight text-[#2D1A38] sm:text-3xl">
            Payments
          </h2>
          <p className="mt-2 max-w-xl text-sm leading-6 text-[#88798E]">
            Connect your merchant settlement account to prepare your store
            for Paystack test transactions.
          </p>
        </div>

        <button
          type="button"
          onClick={fetchPaymentData}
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

      <section className="flex flex-col gap-4 rounded-xl border border-[#DCCBE5] bg-[#F5EFF8] p-5 sm:flex-row sm:items-start sm:p-6">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-white text-[#76528B]">
          <ShieldCheck size={22} />
        </div>

        <div className="flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="font-bold text-[#2D1A38]">
              Paystack test mode only
            </h3>
            <span className="rounded-full bg-[#76528B] px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-white">
              Test environment
            </span>
          </div>

          <p className="mt-2 text-sm leading-6 text-[#67596D]">
            This Wavebuy implementation is restricted to Paystack test
            credentials. Do not enter real banking information for a live
            settlement setup. Use test details supplied for your Paystack
            test environment.
          </p>
        </div>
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

      {loading ? (
        <div className="flex min-h-52 items-center justify-center gap-2 text-sm text-[#88798E]">
          <LoaderCircle size={19} className="animate-spin" />
          Loading payment configuration...
        </div>
      ) : connected && config ? (
        <section className="rounded-xl border border-[#E7DCEC] bg-white p-5 sm:p-7">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="flex items-start gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-[#F0E6F4] text-[#76528B]">
                <CreditCard size={20} />
              </div>
              <div>
                <h3 className="font-bold text-[#2D1A38]">
                  Paystack connected
                </h3>
                <p className="mt-1 text-sm text-[#88798E]">
                  Your merchant test settlement configuration is saved.
                </p>
              </div>
            </div>

            <span className="inline-flex items-center gap-1.5 self-start rounded-full bg-[#F0E6F4] px-3 py-1.5 text-xs font-bold text-[#76528B]">
              <CheckCircle2 size={14} />
              {config.isActive ? "Active" : "Inactive"}
            </span>
          </div>

          <div className="mt-6 grid gap-5 border-t border-[#EFE7F2] pt-6 sm:grid-cols-2">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#A596AA]">
                Business name
              </p>
              <p className="mt-2 text-sm font-semibold text-[#2D1A38]">
                {config.businessName || "Not available"}
              </p>
            </div>

            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#A596AA]">
                Account name
              </p>
              <p className="mt-2 text-sm font-semibold text-[#2D1A38]">
                {config.accountName || "Not returned by Paystack"}
              </p>
            </div>

            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#A596AA]">
                Settlement bank
              </p>
              <p className="mt-2 text-sm font-semibold text-[#2D1A38]">
                {banks.find((bank) => bank.code === config.settlementBank)
                  ?.name || config.settlementBank || "Not available"}
              </p>
            </div>

            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#A596AA]">
                Currency
              </p>
              <p className="mt-2 text-sm font-semibold text-[#2D1A38]">
                {config.currency || "NGN"}
              </p>
            </div>
          </div>

          <p className="mt-6 flex items-start gap-2 border-t border-[#EFE7F2] pt-5 text-xs leading-5 text-[#88798E]">
            <LockKeyhole size={15} className="mt-0.5 shrink-0" />
            Account details are not displayed here. Your subaccount code
            remains on the backend.
          </p>
        </section>
      ) : config ? (
        <section className="rounded-xl border border-amber-200 bg-amber-50 p-5">
          <h3 className="font-bold text-amber-900">
            Payment configuration is inactive
          </h3>
          <p className="mt-2 text-sm leading-6 text-amber-800">
            A Paystack configuration already exists for this store, but it
            is not active. The current backend does not provide a reconnect
            or replacement endpoint. Do not create another account from
            this form. This needs a backend management action before it can
            be changed.
          </p>
        </section>
      ) : (
        <form
          onSubmit={handleConnect}
          className="space-y-6 rounded-xl border border-[#E7DCEC] bg-white p-5 sm:p-7"
        >
          <div className="flex items-center gap-3 border-b border-[#EFE7F2] pb-5">
            <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-[#F0E6F4] text-[#76528B]">
              <CreditCard size={20} />
            </div>
            <div>
              <h3 className="font-bold text-[#2D1A38]">
                Connect a test settlement account
              </h3>
              <p className="mt-1 text-xs text-[#A596AA]">
                Enter the test account details for your Paystack test setup.
              </p>
            </div>
          </div>

          <div>
            <label
              htmlFor="business-name"
              className="mb-2 block text-sm font-semibold text-[#67596D]"
            >
              Business name
            </label>
            <input
              id="business-name"
              name="businessName"
              value={form.businessName}
              onChange={handleChange}
              required
              maxLength={150}
              placeholder="Your registered business name"
              className="min-h-11 w-full rounded-lg border border-[#E7DCEC] px-3.5 text-sm outline-none focus:border-[#76528B]"
            />
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label
                htmlFor="settlement-bank"
                className="mb-2 block text-sm font-semibold text-[#67596D]"
              >
                Settlement bank
              </label>
              <select
                id="settlement-bank"
                name="settlementBank"
                value={form.settlementBank}
                onChange={handleChange}
                required
                className="min-h-11 w-full rounded-lg border border-[#E7DCEC] bg-white px-3.5 text-sm outline-none focus:border-[#76528B]"
              >
                <option value="">Select a bank</option>
                {banks.map((bank) => (
                  <option key={bank.code} value={bank.code}>
                    {bank.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="account-number"
                className="mb-2 block text-sm font-semibold text-[#67596D]"
              >
                Test account number
              </label>
              <input
                id="account-number"
                name="accountNumber"
                inputMode="numeric"
                autoComplete="off"
                value={form.accountNumber}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    accountNumber: event.target.value
                      .replace(/\D/g, "")
                      .slice(0, 10),
                  }))
                }
                required
                maxLength={10}
                placeholder="10 digits"
                className="min-h-11 w-full rounded-lg border border-[#E7DCEC] px-3.5 text-sm outline-none focus:border-[#76528B]"
              />
            </div>
          </div>

          <div className="border-t border-[#EFE7F2] pt-5">
            <h4 className="font-bold text-[#2D1A38]">
              Contact information
            </h4>
            <p className="mt-1 text-xs text-[#A596AA]">
              Optional contact details for the merchant subaccount.
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label
                htmlFor="contact-name"
                className="mb-2 block text-sm font-semibold text-[#67596D]"
              >
                Contact name
              </label>
              <input
                id="contact-name"
                name="contactName"
                value={form.contactName}
                onChange={handleChange}
                maxLength={100}
                className="min-h-11 w-full rounded-lg border border-[#E7DCEC] px-3.5 text-sm outline-none focus:border-[#76528B]"
              />
            </div>

            <div>
              <label
                htmlFor="contact-email"
                className="mb-2 block text-sm font-semibold text-[#67596D]"
              >
                Contact email
              </label>
              <input
                id="contact-email"
                name="contactEmail"
                type="email"
                value={form.contactEmail}
                onChange={handleChange}
                className="min-h-11 w-full rounded-lg border border-[#E7DCEC] px-3.5 text-sm outline-none focus:border-[#76528B]"
              />
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="contact-phone"
                className="mb-2 block text-sm font-semibold text-[#67596D]"
              >
                Contact phone
              </label>
              <input
                id="contact-phone"
                name="contactPhone"
                type="tel"
                value={form.contactPhone}
                onChange={handleChange}
                maxLength={30}
                placeholder="+234..."
                className="min-h-11 w-full rounded-lg border border-[#E7DCEC] px-3.5 text-sm outline-none focus:border-[#76528B]"
              />
            </div>
          </div>

          <AsyncActionButton
            type="submit"
            disabled={saving || banks.length === 0}
            status={
              saving
                ? "loading"
                : error
                  ? "error"
                  : message
                    ? "success"
                    : "idle"
            }
            idleLabel="Connect test account"
            loadingLabel="Connecting..."
            successLabel="Connected"
            errorLabel="Try again"
            className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#76528B] px-5 text-sm font-semibold text-white transition hover:bg-[#624276] disabled:cursor-not-allowed disabled:opacity-60"
          >
            <LockKeyhole size={16} />
            Connect test account
          </AsyncActionButton>

          <p className="text-xs leading-5 text-[#A596AA]">
            Connecting creates a Paystack subaccount using your backend's
            test credentials. This page does not initiate a customer payment.
          </p>
        </form>
      )}
    </div>
  );
}