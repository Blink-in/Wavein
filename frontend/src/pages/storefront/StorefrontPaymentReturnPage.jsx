import { useEffect, useState } from "react";
import { Link, useOutletContext, useParams, useSearchParams } from "react-router-dom";
import { CheckCircle2, LoaderCircle, XCircle } from "lucide-react";
import api from "../../services/api";

export default function StorefrontPaymentReturnPage() {
  const { slug } = useParams();
  const { store } = useOutletContext();
  const [searchParams] = useSearchParams();
  const [status, setStatus] = useState("loading");
  const [message, setMessage] = useState("Verifying your payment...");

  useEffect(() => {
    const reference = searchParams.get("reference");
    const trackingToken = searchParams.get("trackingToken");

    if (!reference || !trackingToken) {
      setStatus("error");
      setMessage("Payment verification details are missing.");
      return;
    }

    const verify = async () => {
      try {
        const { data } = await api.get(
          `/payments/verify/${encodeURIComponent(reference)}`,
          { params: { trackingToken } }
        );

        setStatus(data.paymentStatus === "success" ? "success" : "error");
        setMessage(
          data.paymentStatus === "success"
            ? "Your payment was verified successfully."
            : "Your payment could not be verified."
        );
      } catch (requestError) {
        setStatus("error");
        setMessage(
          requestError.response?.data?.message ||
            "Unable to verify your payment."
        );
      }
    };

    verify();
  }, [searchParams]);

  return (
    <main className="mx-auto max-w-xl px-5 py-24 text-center">
      {status === "loading" && (
        <LoaderCircle size={34} className="mx-auto animate-spin text-[var(--store-primary)]" />
      )}
      {status === "success" && (
        <CheckCircle2 size={38} className="mx-auto text-emerald-600" />
      )}
      {status === "error" && (
        <XCircle size={38} className="mx-auto text-red-600" />
      )}

      <h1 className="mt-5 text-2xl font-bold text-[var(--store-ink)]">
        {status === "success" ? "Payment confirmed" : "Payment status"}
      </h1>
      <p className="mt-3 text-sm text-[#88798E]">{message}</p>

      <Link
        to={`/store/${slug}`}
        className="mt-7 inline-flex rounded-xl bg-[var(--store-primary)] px-5 py-3 text-sm font-semibold text-white"
      >
        Return to {store.name}
      </Link>
    </main>
  );
}
