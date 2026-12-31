import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, LoaderCircle, UserRound } from "lucide-react";
import { toast } from "sonner";
import useAuthStore from "../../store/authStore";

export default function CustomerLoginPage() {
  const navigate = useNavigate();
  const login = useAuthStore((state) => state.login);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const submit = async (event) => {
    event.preventDefault();
    setError("");

    try {
      setLoading(true);
      const response = await login({ email, password });

      if (response.user?.accountType !== "customer") {
        await useAuthStore.getState().logout();
        setError("This is not a customer account. Use merchant sign-in instead.");
        return;
      }

      toast.success("Welcome back.");
      navigate("/account", { replace: true });
    } catch (requestError) {
      const message =
        requestError.response?.data?.message ||
        "Unable to sign in.";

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

          <h1 className="mt-6 text-2xl font-bold text-[#2D1A38]">
            Sign in to your account
          </h1>

          <p className="mt-2 text-sm text-[#88798E]">
            Access your saved addresses and order history.
          </p>

          {error && (
            <div className="mt-5 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
              {error}
            </div>
          )}

          <form onSubmit={submit} className="mt-6 space-y-4">
            <label className="block text-xs font-semibold text-[#67596D]">
              Email address
              <input
                required
                type="email"
                autoComplete="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                className="mt-2 h-11 w-full rounded-xl border border-[#E7DCEC] px-3 text-sm font-normal outline-none focus:border-[#76528B]"
              />
            </label>

            <label className="block text-xs font-semibold text-[#67596D]">
              Password
              <input
                required
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className="mt-2 h-11 w-full rounded-xl border border-[#E7DCEC] px-3 text-sm font-normal outline-none focus:border-[#76528B]"
              />
            </label>

            <button
              type="submit"
              disabled={loading}
              className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#76528B] text-sm font-semibold text-white hover:bg-[#634276] disabled:opacity-50"
            >
              {loading && (
                <LoaderCircle size={17} className="animate-spin" />
              )}
              {loading ? "Signing in..." : "Sign in"}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-[#88798E]">
            New to Wavebuy?{" "}
            <Link
              to="/account/register"
              className="font-semibold text-[#76528B]"
            >
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}