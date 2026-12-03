import { useEffect, useState } from "react";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";
const statusLabels = {
  pending: "Awaiting approval",
  accepted: "Accepted",
  preparing: "In prep",
  completed: "Completed",
  cancelled: "Cancelled",
};

function getTodayInPakistan() {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Karachi",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());
  const values = Object.fromEntries(parts.map(({ type, value }) => [type, value]));
  return `${values.year}-${values.month}-${values.day}`;
}

function formatPrice(amount) {
  return `Rs. ${amount.toLocaleString("en-PK", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function formatOrderTime(timestamp) {
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Karachi",
  }).format(new Date(timestamp));
}

function statusStyle(status) {
  if (status === "completed") return "bg-green-100 text-green-800";
  if (status === "cancelled") return "bg-red-100 text-red-800";
  if (status === "preparing") return "bg-blue-100 text-blue-800";
  if (status === "accepted") return "bg-purple-100 text-purple-800";
  return "bg-yellow-100 text-yellow-800";
}

export default function AdminSales() {
  const [selectedDate, setSelectedDate] = useState(getTodayInPakistan);
  const [orders, setOrders] = useState([]);
  const [dailyTotal, setDailyTotal] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;
    const controller = new AbortController();

    async function loadSales() {
      setIsLoading(true);
      setError("");
      try {
        const response = await fetch(
          `${API_URL}/api/admin/orders?date=${encodeURIComponent(selectedDate)}`,
          { credentials: "include", signal: controller.signal },
        );
        const result = await response.json();
        if (!response.ok) {
          throw new Error(result.error || "Could not load sales.");
        }
        if (isMounted) {
          setOrders(result.orders);
          setDailyTotal(result.dailyTotal);
        }
      } catch (loadError) {
        if (isMounted && loadError.name !== "AbortError") {
          setError(loadError instanceof Error ? loadError.message : "Could not load sales.");
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    loadSales();
    return () => {
      isMounted = false;
      controller.abort();
    };
  }, [selectedDate]);

  return (
    <main className="mx-auto w-full max-w-6xl px-6 py-10">
      <h1 className="text-3xl font-extrabold">Sales</h1>

      <div className="mt-6 flex flex-wrap items-end justify-between gap-5 rounded-lg border border-gray-200 bg-white p-5">
        <label className="text-sm font-bold">
          Select day
          <input
            type="date"
            value={selectedDate}
            onChange={(event) => setSelectedDate(event.target.value)}
            className="mt-2 block rounded border border-gray-300 px-3 py-2 font-normal"
          />
        </label>
        <div className="text-right">
          <p className="m-0 text-sm font-semibold text-gray-600">Total Sales Today</p>
          <p className="m-0 mt-1 text-2xl font-extrabold">{formatPrice(dailyTotal)}</p>
        </div>
      </div>

      {error && <p className="mt-6 rounded bg-red-50 p-4 text-sm text-red-700" role="alert">{error}</p>}
      {isLoading ? (
        <p className="mt-8">Loading orders...</p>
      ) : orders.length === 0 ? (
        <p className="mt-8 rounded-lg bg-gray-50 p-6 text-gray-600">No orders for this day.</p>
      ) : (
        <div className="mt-8 space-y-3">
          {orders.map((order) => (
            <details key={order.id} className="group rounded-lg border border-gray-200 bg-white shadow-sm">
              <summary className="flex cursor-pointer list-none flex-wrap items-center justify-between gap-3 p-5 [&::-webkit-details-marker]:hidden">
                <div>
                  <h2 className="m-0 text-lg font-bold">
                    Order #{order.id.slice(-6).toUpperCase()} · {order.customer.firstName} {order.customer.lastName}
                  </h2>
                  <p className="m-0 mt-1 text-sm text-gray-600">{formatOrderTime(order.createdAt)}</p>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <span className={`rounded-full px-3 py-1 text-xs font-bold uppercase ${statusStyle(order.status)}`}>
                    {statusLabels[order.status] || order.status}
                  </span>
                  <span className="font-extrabold">{formatPrice(order.total)}</span>
                  <span className="text-gray-500 transition-transform group-open:rotate-180" aria-hidden="true">
                    <svg
                      viewBox="0 0 24 24"
                      className="h-5 w-5"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="m6 9 6 6 6-6" />
                    </svg>
                  </span>
                </div>
              </summary>
              <div className="border-t border-gray-100 px-5 pb-5 pt-4">
                <dl className="grid gap-4 text-sm sm:grid-cols-2">
                  <div>
                    <dt className="font-semibold text-gray-600">Customer</dt>
                    <dd className="mt-1">{order.customer.phone} · {order.customer.email}</dd>
                  </div>
                  <div>
                    <dt className="font-semibold text-gray-600">Delivery address</dt>
                    <dd className="mt-1">
                      {order.address.house}, {order.address.street}, {order.address.area}, {order.address.city}
                    </dd>
                  </div>
                  <div>
                    <dt className="font-semibold text-gray-600">Payment</dt>
                    <dd className="mt-1">
                      {order.paymentMethod === "cash_on_delivery" ? "Cash on delivery" : "Card payment"}
                    </dd>
                  </div>
                  <div>
                    <dt className="font-semibold text-gray-600">Order status</dt>
                    <dd className="mt-1">{statusLabels[order.status] || order.status}</dd>
                  </div>
                </dl>
                <ul className="mt-5 space-y-2 border-t border-gray-100 pt-4">
                  {order.items.map((item, index) => (
                    <li key={`${item.name}-${index}`} className="flex justify-between gap-4 text-sm">
                      <span>{item.quantity} × {item.name}</span>
                      <span>{formatPrice(item.subtotal)}</span>
                    </li>
                  ))}
                  <li className="flex justify-between gap-4 border-t border-gray-200 pt-3 font-extrabold">
                    <span>Order total</span>
                    <span>{formatPrice(order.total)}</span>
                  </li>
                </ul>
              </div>
            </details>
          ))}
        </div>
      )}
    </main>
  );
}
