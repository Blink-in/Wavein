import { useCallback, useEffect, useState } from "react";
import {
  BarChart,
  Bar,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  RefreshCw,
  LoaderCircle,
  AlertCircle,
  Wallet,
  ShoppingBag,
  Clock3,
  CheckCircle2,
  ChartNoAxesCombined,
} from "lucide-react";
import api from "../../services/api";

const formatCurrency = (amount) =>
  new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  }).format(Number(amount || 0));

const formatDate = (date) => {
  if (!date) return "Date unavailable";

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) {
    return "Date unavailable";
  }

  return parsed.toLocaleDateString("en-NG", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const statusColors = {
  pending: "#D69E36",
  confirmed: "#76528B",
  processing: "#9271A5",
  shipped: "#64748B",
  delivered: "#4D8069",
  cancelled: "#C66A6A",
};

const Stat = ({ label, value, description, icon: Icon, loading }) => (
  <div className="rounded-xl border border-[#E7DCEC] bg-white p-5">
    <div className="flex items-start justify-between gap-3">
      <div>
        <p className="text-sm font-medium text-[#88798E]">{label}</p>
        <p className="mt-3 text-2xl font-bold tracking-tight text-[#2D1A38]">
          {loading ? (
            <span className="inline-block h-7 w-24 animate-pulse rounded bg-[#F0E6F4]" />
          ) : (
            value
          )}
        </p>
        <p className="mt-2 text-xs text-[#A596AA]">{description}</p>
      </div>

      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#F0E6F4] text-[#76528B]">
        <Icon size={19} />
      </div>
    </div>
  </div>
);

export default function AnalyticsPage() {
  const [stats, setStats] = useState({
    totalOrders: 0,
    pendingOrders: 0,
    paidOrders: 0,
    totalRevenue: 0,
  });
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const fetchAnalytics = useCallback(async (refresh = false) => {
    if (refresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    setError("");

    try {
      const [dashboardResponse, ordersResponse] = await Promise.all([
        api.get("/orders/merchant/dashboard"),
        api.get("/orders/merchant", {
          params: {
            page: 1,
            limit: 50,
          },
        }),
      ]);

      const dashboard = dashboardResponse.data;
      const summary = dashboard.stats || {};

      setStats({
        totalOrders: Number(summary.totalOrders || 0),
        pendingOrders: Number(summary.pendingOrders || 0),
        paidOrders: Number(summary.paidOrders || 0),
        totalRevenue: Number(summary.totalRevenue || 0),
      });

      setOrders(
        Array.isArray(ordersResponse.data.orders)
          ? ordersResponse.data.orders
          : []
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load analytics. Please refresh and try again."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchAnalytics();
  }, [fetchAnalytics]);

  const statuses = [
    "pending",
    "confirmed",
    "processing",
    "shipped",
    "delivered",
    "cancelled",
  ];

  const statusData = statuses.map((status) => ({
    status: status.charAt(0).toUpperCase() + status.slice(1),
    orders: orders.filter(
      (order) => order.orderStatus === status
    ).length,
    fill: statusColors[status],
  }));

  const latestOrders = orders.slice(0, 8);

  return (
    <div className="mx-auto max-w-6xl space-y-7">
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-bold tracking-[0.16em] text-[#76528B]">
            BUSINESS PERFORMANCE
          </p>
          <h2 className="mt-2 text-2xl font-bold tracking-tight text-[#2D1A38] sm:text-3xl">
            Analytics
          </h2>
          <p className="mt-2 max-w-xl text-sm leading-6 text-[#88798E]">
            Monitor your store's order activity and paid revenue.
          </p>
        </div>

        <button
          type="button"
          onClick={() => fetchAnalytics(true)}
          disabled={loading || refreshing}
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-[#E7DCEC] bg-white px-4 text-sm font-semibold text-[#67596D] transition hover:border-[#76528B] hover:text-[#76528B] disabled:opacity-50"
        >
          <RefreshCw
            size={16}
            className={refreshing ? "animate-spin" : ""}
          />
          Refresh analytics
        </button>
      </section>

      {error && (
        <div className="flex items-start gap-3 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle size={18} className="mt-0.5 shrink-0" />
          {error}
        </div>
      )}

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat
          label="Total revenue"
          value={formatCurrency(stats.totalRevenue)}
          description="From successfully paid orders"
          icon={Wallet}
          loading={loading}
        />
        <Stat
          label="Total orders"
          value={stats.totalOrders.toLocaleString("en-NG")}
          description="All orders recorded"
          icon={ShoppingBag}
          loading={loading}
        />
        <Stat
          label="Pending orders"
          value={stats.pendingOrders.toLocaleString("en-NG")}
          description="Awaiting merchant action"
          icon={Clock3}
          loading={loading}
        />
        <Stat
          label="Paid orders"
          value={stats.paidOrders.toLocaleString("en-NG")}
          description="Successfully paid orders"
          icon={CheckCircle2}
          loading={loading}
        />
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
        <div className="rounded-xl border border-[#E7DCEC] bg-white p-5 sm:p-6">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h3 className="font-bold text-[#2D1A38]">
                Order status breakdown
              </h3>
              <p className="mt-1 text-sm text-[#A596AA]">
                Distribution across your latest 50 orders.
              </p>
            </div>
            <ChartNoAxesCombined
              size={20}
              className="text-[#76528B]"
            />
          </div>

          {loading ? (
            <div className="flex h-72 items-center justify-center gap-2 text-sm text-[#88798E]">
              <LoaderCircle size={18} className="animate-spin" />
              Loading chart...
            </div>
          ) : orders.length === 0 ? (
            <div className="flex h-72 flex-col items-center justify-center text-center">
              <ShoppingBag size={28} className="text-[#A596AA]" />
              <p className="mt-3 text-sm font-semibold text-[#2D1A38]">
                No order activity yet
              </p>
              <p className="mt-1 text-xs text-[#A596AA]">
                Your order statistics will appear here.
              </p>
            </div>
          ) : (
            <div className="mt-5 h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={statusData}
                  layout="vertical"
                  margin={{ top: 5, right: 12, left: 8, bottom: 5 }}
                >
                  <CartesianGrid
                    stroke="#F0EAF2"
                    horizontal={false}
                  />
                  <XAxis
                    type="number"
                    allowDecimals={false}
                    tick={{ fill: "#A596AA", fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    type="category"
                    dataKey="status"
                    width={82}
                    tick={{ fill: "#67596D", fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    cursor={{ fill: "#F8F4FA" }}
                    contentStyle={{
                      border: "1px solid #E7DCEC",
                      borderRadius: 8,
                      fontSize: 12,
                    }}
                  />
                  <Bar
                    dataKey="orders"
                    name="Orders"
                    radius={[0, 5, 5, 0]}
                    barSize={19}
                    fill="#76528B"
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className="rounded-xl border border-[#E7DCEC] bg-white p-5 sm:p-6">
          <h3 className="font-bold text-[#2D1A38]">
            Order activity
          </h3>
          <p className="mt-1 text-sm text-[#A596AA]">
            Latest 50 orders by status.
          </p>

          <div className="mt-5 space-y-4">
            {statusData.map((item) => {
              const percentage =
                orders.length > 0
                  ? (item.orders / orders.length) * 100
                  : 0;

              return (
                <div key={item.status}>
                  <div className="mb-2 flex items-center justify-between gap-3">
                    <span className="text-sm font-medium text-[#67596D]">
                      {item.status}
                    </span>
                    <span className="text-sm font-bold text-[#2D1A38]">
                      {item.orders}
                    </span>
                  </div>

                  <div className="h-2 overflow-hidden rounded-full bg-[#F0EAF2]">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{
                        width: `${percentage}%`,
                        backgroundColor: item.fill,
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <p className="mt-6 border-t border-[#EFE7F2] pt-4 text-xs leading-5 text-[#A596AA]">
            This breakdown uses the latest page of orders returned by the
            backend. The headline totals and revenue use the full-store
            dashboard aggregation.
          </p>
        </div>
      </section>

      <section className="overflow-hidden rounded-xl border border-[#E7DCEC] bg-white">
        <div className="border-b border-[#EFE7F2] p-5 sm:p-6">
          <h3 className="font-bold text-[#2D1A38]">
            Recent orders
          </h3>
          <p className="mt-1 text-sm text-[#A596AA]">
            Your latest customer transactions.
          </p>
        </div>

        {loading ? (
          <div className="flex items-center justify-center gap-2 p-12 text-sm text-[#88798E]">
            <LoaderCircle size={18} className="animate-spin" />
            Loading orders...
          </div>
        ) : latestOrders.length === 0 ? (
          <div className="p-12 text-center text-sm text-[#A596AA]">
            No orders have been recorded yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[650px] text-left">
              <thead className="bg-[#FAF8FB]">
                <tr className="text-[11px] font-bold uppercase tracking-wider text-[#A596AA]">
                  <th className="px-5 py-3.5">Order</th>
                  <th className="px-5 py-3.5">Customer</th>
                  <th className="px-5 py-3.5">Date</th>
                  <th className="px-5 py-3.5">Amount</th>
                  <th className="px-5 py-3.5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0EAF2]">
                {latestOrders.map((order) => {
                  const status = order.orderStatus || "pending";

                  return (
                    <tr key={order._id}>
                      <td className="px-5 py-4 text-sm font-semibold text-[#76528B]">
                        {order.orderNumber || `#${order._id.slice(-8)}`}
                      </td>
                      <td className="px-5 py-4 text-sm text-[#67596D]">
                        {order.customer?.name ||
                          order.shippingAddress?.fullName ||
                          "Customer"}
                      </td>
                      <td className="px-5 py-4 text-sm text-[#88798E]">
                        {formatDate(order.createdAt)}
                      </td>
                      <td className="px-5 py-4 text-sm font-semibold text-[#2D1A38]">
                        {formatCurrency(order.total)}
                      </td>
                      <td className="px-5 py-4">
                        <span
                          className="rounded-full px-2.5 py-1 text-xs font-semibold capitalize"
                          style={{
                            color: statusColors[status] || "#67596D",
                            backgroundColor: `${statusColors[status] || "#67596D"}18`,
                          }}
                        >
                          {status}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}