import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, LoaderCircle } from "lucide-react";
import api from "../../services/api";

const money = (value, currency = "NGN") =>
  new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);

const dateTime = (value) =>
  value
    ? new Date(value).toLocaleString("en-NG", {
        dateStyle: "medium",
        timeStyle: "short",
      })
    : "Not available";

export default function CustomerOrderDetailPage() {
  const { orderId } = useParams();

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    api
      .get(`/customer-account/orders/${orderId}`)
      .then(({ data }) => {
        if (active) setOrder(data.order);
      })
      .catch((requestError) => {
        if (active) {
          setError(
            requestError.response?.data?.message ||
              "Unable to load this order."
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [orderId]);

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center gap-2 text-sm text-[#88798E]">
        <LoaderCircle size={18} className="animate-spin" />
        Loading order...
      </div>
    );
  }

  if (!order) {
    return (
      <main className="mx-auto max-w-3xl px-5 py-16 text-center">
        <h1 className="text-xl font-bold text-[#2D1A38]">
          Order unavailable
        </h1>
        <p className="mt-2 text-sm text-[#88798E]">{error}</p>
        <Link
          to="/account"
          className="mt-5 inline-flex text-sm font-semibold text-[#76528B]"
        >
          Return to account
        </Link>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-3xl px-5 py-10 sm:px-8">
      <Link
        to="/account"
        className="inline-flex items-center gap-2 text-sm font-semibold text-[#76528B]"
      >
        <ArrowLeft size={16} />
        Back to account
      </Link>

      <div className="mt-7 rounded-2xl border border-[#EDE6F0] bg-white p-5 sm:p-7">
        <p className="text-xs font-bold uppercase tracking-wider text-[#927DA0]">
          Order details
        </p>
        <h1 className="mt-2 text-2xl font-bold text-[#2D1A38]">
          {order.orderNumber}
        </h1>
        <p className="mt-2 text-sm text-[#88798E]">
          Placed {dateTime(order.createdAt)}
        </p>

        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          <div className="rounded-xl bg-[#FAF8FB] p-4">
            <p className="text-xs text-[#A596AA]">Order status</p>
            <p className="mt-1 text-sm font-bold capitalize text-[#2D1A38]">
              {order.orderStatus}
            </p>
          </div>
          <div className="rounded-xl bg-[#FAF8FB] p-4">
            <p className="text-xs text-[#A596AA]">Payment status</p>
            <p className="mt-1 text-sm font-bold capitalize text-[#2D1A38]">
              {order.paymentStatus}
            </p>
          </div>
        </div>

        <h2 className="mt-8 text-sm font-bold text-[#2D1A38]">
          Items
        </h2>

        <div className="mt-3 divide-y divide-[#EDE6F0]">
          {order.items.map((item, index) => (
            <div
              key={`${item.product}-${index}`}
              className="flex items-center justify-between gap-3 py-4"
            >
              <div className="flex items-center gap-3">
                {item.image && (
                  <img
                    src={item.image}
                    alt={item.name}
                    className="h-14 w-14 rounded-lg object-cover"
                  />
                )}
                <div>
                  <p className="text-sm font-semibold text-[#2D1A38]">
                    {item.name}
                  </p>
                  <p className="mt-1 text-xs text-[#A596AA]">
                    Quantity: {item.quantity}
                  </p>
                </div>
              </div>
              <p className="text-sm font-bold text-[#2D1A38]">
                {money(item.lineTotal, order.currency)}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-5 space-y-2 border-t border-[#EDE6F0] pt-5 text-sm">
          <div className="flex justify-between text-[#88798E]">
            <span>Subtotal</span>
            <span>{money(order.subtotal, order.currency)}</span>
          </div>
          <div className="flex justify-between text-[#88798E]">
            <span>Delivery</span>
            <span>{money(order.deliveryFee, order.currency)}</span>
          </div>
          <div className="flex justify-between pt-2 font-bold text-[#2D1A38]">
            <span>Total</span>
            <span>{money(order.total, order.currency)}</span>
          </div>
        </div>

        <h2 className="mt-8 text-sm font-bold text-[#2D1A38]">
          Order timeline
        </h2>

        <div className="mt-4 space-y-4">
          {(order.timeline || []).map((item, index) => (
            <div key={`${item.status}-${index}`} className="flex gap-3">
              <span className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full bg-[#76528B]" />
              <div>
                <p className="text-sm font-semibold capitalize text-[#2D1A38]">
                  {item.status}
                </p>
                <p className="mt-1 text-xs text-[#88798E]">
                  {item.note}
                </p>
                <p className="mt-1 text-[11px] text-[#A596AA]">
                  {dateTime(item.createdAt)}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}