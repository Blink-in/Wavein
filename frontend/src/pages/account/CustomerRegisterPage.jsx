import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, LoaderCircle, UserRound } from "lucide-react";
import { toast } from "sonner";
import api from "../../services/api";
import useAuthStore from "../../store/authStore";

export default function CustomerRegisterPage() {
  const navigate = useNavigate();
  const updateUser = useAuthStore((state) => state.updateUser);

  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const update = (event) => {
    setForm((current) => ({
      ...current,
      [event.target.name]: event.target.value,
    }));
  };

  const submit = async (event) => {
    event.preventDefault();
    setError("");

    if (form.password !== form.confirmPassword) {
      setError("Your passwords do not match.");
      return;
    }

    if (form.password.length < 8) {
      setError("Your password must contain at least 8 characters.");
      return;
    }

    try {
      setLoading(true);

      const { data } = await api.post("/customer-account/register", {
        firstName: form.firstName,
        lastName: form.lastName,
        email: form.email,
        password: form.password,
      });

      updateUser(data.user);
      toast.success(data.message || "Account created successfully.");
      navigate("/account", { replace: true });
    } catch (requestError) {
      const message =
        requestError.response?.data?.message ||
        "Unable to create your account.";

      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F8F4FA] px-5 py-12">
      <div className="w-full max-w-md">
        <Link
          to="/"
          className="mb-7 inline-flex items-center gap-2 text-sm font-semibold text-[#76528B]"
        >
          <ArrowLeft size={16} />
          Back to Wavebuy
        </Link>

        <div className="rounded-2xl border border-[#EDE6F0] bg-white p-7 shadow-sm sm:p-9">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#F0E6F4] text-[#76528B]">
            <UserRound size={22} />
          </div>

          <h1 className="mt-6 text-2xl font-bold tracking-tight text-[#2D1A38]">
            Create your customer account
          </h1>

          <p className="mt-2 text-sm leading-6 text-[#88798E]">
            Save your delivery details and keep track of purchases across stores.
          </p>

          {error && (
            <div className="mt-5 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
              {error}
            </div>
          )}

          <form onSubmit={submit} className="mt-6 space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="text-xs font-semibold text-[#67596D]">
                First name
                <input
                  required
                  name="firstName"
                  value={form.firstName}
                  onChange={update}
                  autoComplete="given-name"
                  className="mt-2 h-11 w-full rounded-xl border border-[#E7DCEC] px-3 text-sm font-normal outline-none focus:border-[#76528B]"
                />
              </label>

              <label className="text-xs font-semibold text-[#67596D]">
                Last name
                <input
                  required
                  name="lastName"
                  value={form.lastName}
                  onChange={update}
                  autoComplete="family-name"
                  className="mt-2 h-11 w-full rounded-xl border border-[#E7DCEC] px-3 text-sm font-normal outline-none focus:border-[#76528B]"
                />
              </label>
            </div>

            <label className="block text-xs font-semibold text-[#67596D]">
              Email address
              <input
                required
                type="email"
                name="email"
                value={form.email}
                onChange={update}
                autoComplete="email"
                className="mt-2 h-11 w-full rounded-xl border border-[#E7DCEC] px-3 text-sm font-normal outline-none focus:border-[#76528B]"
              />
            </label>

            <label className="block text-xs font-semibold text-[#67596D]">
              Password
              <input
                required
                type="password"
                name="password"
                value={form.password}
                onChange={update}
                autoComplete="new-password"
                minLength={8}
                className="mt-2 h-11 w-full rounded-xl border border-[#E7DCEC] px-3 text-sm font-normal outline-none focus:border-[#76528B]"
              />
            </label>

            <label className="block text-xs font-semibold text-[#67596D]">
              Confirm password
              <input
                required
                type="password"
                name="confirmPassword"
                value={form.confirmPassword}
                onChange={update}
                autoComplete="new-password"
                className="mt-2 h-11 w-full rounded-xl border border-[#E7DCEC] px-3 text-sm font-normal outline-none focus:border-[#76528B]"
              />
            </label>

            <button
              type="submit"
              disabled={loading}
              className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#76528B] text-sm font-semibold text-white transition hover:bg-[#634276] disabled:opacity-50"
            >
              {loading && (
                <LoaderCircle size={17} className="animate-spin" />
              )}
              {loading ? "Creating account..." : "Create account"}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-[#88798E]">
            Already have an account?{" "}
            <Link
              to="/account/login"
              className="font-semibold text-[#76528B]"
            >
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}