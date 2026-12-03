import { useEffect, useState } from "react";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";
const statusLabels = {
  pending: "Awaiting approval",
  accepted: "Accepted",
  preparing: "In prep",
  completed: "Completed",
  cancelled: "Cancelled",
};
const nextOrderStatus = {
  pending: "accepted",
  accepted: "preparing",
  preparing: "completed",
};
const nextActionLabels = {
  pending: "Approve",
  accepted: "Start preparing",
  preparing: "Mark completed",
};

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

export default function Kitchen() {
  const [orders, setOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState("");
  const [error, setError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    let isMounted = true;

    async function loadOrders() {
      setIsLoading(true);
      setError("");
      try {
        const response = await fetch(`${API_URL}/api/kitchen/orders`, {
          credentials: "include",
        });
        const result = await response.json();
        if (!response.ok) {
          throw new Error(result.error || "Could not load orders.");
        }
        if (isMounted) {
          setOrders(result.orders);
        }
      } catch (loadError) {
        if (isMounted) {
          setError(loadError instanceof Error ? loadError.message : "Could not load orders.");
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    loadOrders();
    return () => {
      isMounted = false;
    };
  }, [refreshKey]);

  async function updateStatus(order) {
    const status = nextOrderStatus[order.status];
    if (!status) return;

    setUpdatingId(order.id);
    setError("");
    try {
      const response = await fetch(
        `${API_URL}/api/kitchen/orders/${encodeURIComponent(order.id)}/status`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({ status }),
        },
      );
      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.error || "Could not update this order.");
      }
      setOrders((currentOrders) =>
        currentOrders.map((currentOrder) =>
          currentOrder.id === result.order.id ? result.order : currentOrder,
        ),
      );
    } catch (updateError) {
      setError(updateError instanceof Error ? updateError.message : "Could not update this order.");
    } finally {
      setUpdatingId("");
    }
  }

  return (
    <main className="mx-auto w-full max-w-6xl px-6 py-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold">Kitchen Orders</h1>
          <p className="mt-2 text-gray-600">Review each order and move it through preparation.</p>
        </div>
        <button
          type="button"
          onClick={() => setRefreshKey((current) => current + 1)}
          className="rounded border border-black px-4 py-2 text-sm font-bold"
        >
          Refresh orders
        </button>
      </div>

      {error && <p className="mt-6 rounded bg-red-50 p-4 text-sm text-red-700" role="alert">{error}</p>}
      {isLoading ? (
        <p className="mt-8">Loading orders...</p>
      ) : orders.length === 0 ? (
        <p className="mt-8 rounded-lg bg-gray-50 p-6 text-gray-600">No orders yet.</p>
      ) : (
        <div className="mt-8 space-y-4">
          {orders.map((order) => {
            const isUpdating = updatingId === order.id;
            return (
              <article key={order.id} className="rounded-lg border border-gray-200 bg-white p-5 shadow-sm">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h2 className="m-0 text-xl font-bold">Order #{order.id.slice(-6).toUpperCase()}</h2>
                    <p className="m-0 mt-1 text-sm text-gray-600">
                      {order.customer.firstName} {order.customer.lastName} · {formatOrderTime(order.createdAt)}
                    </p>
                  </div>
                  <span className={`rounded-full px-3 py-1 text-xs font-bold uppercase ${statusStyle(order.status)}`}>
                    {statusLabels[order.status] || order.status}
                  </span>
                </div>

                <dl className="mt-5 grid grid-cols-1 gap-4 text-sm sm:grid-cols-2 lg:grid-cols-3">
                  <div>
                    <dt className="font-semibold text-gray-600">Contact</dt>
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
                </dl>

                <div className="mt-5 border-t border-gray-100 pt-4">
                  <h3 className="m-0 text-sm font-bold">Items</h3>
                  <ul className="mt-2 space-y-2 p-0">
                    {order.items.map((item, index) => (
                      <li key={`${item.name}-${index}`} className="flex justify-between gap-4 text-sm">
                        <span>{item.quantity} × {item.name}</span>
                        <span className="font-semibold">{formatPrice(item.subtotal)}</span>
                      </li>
                    ))}
                  </ul>
                  <p className="mb-0 mt-4 text-right font-extrabold">Total: {formatPrice(order.total)}</p>
                </div>

                {nextOrderStatus[order.status] && (
                  <button
                    type="button"
                    disabled={isUpdating}
                    onClick={() => updateStatus(order)}
                    className="mt-5 rounded bg-black px-4 py-2 text-sm font-bold text-white disabled:opacity-50"
                  >
                    {isUpdating ? "Updating..." : nextActionLabels[order.status]}
                  </button>
                )}
              </article>
            );
          })}
        </div>
      )}
    </main>
  );
}
