import { useState } from "react";
import { Link } from "react-router-dom";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

function formatPrice(amount) {
  return `Rs. ${amount.toLocaleString("en-PK", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export default function Checkout({ user, items, onOrderPlaced }) {
  const [customer, setCustomer] = useState(() => {
    const nameParts = (user.name || "").trim().split(/\s+/).filter(Boolean);
    return {
      firstName: nameParts[0] || "",
      lastName: nameParts.slice(1).join(" "),
      email: user.email || "",
    };
  });
  const [paymentMethod, setPaymentMethod] = useState("cash_on_delivery");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [orderComplete, setOrderComplete] = useState(false);
  const total = items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);

  async function submitOrder(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);
    const address = {
      house: String(formData.get("house") || "").trim(),
      street: String(formData.get("street") || "").trim(),
      area: String(formData.get("area") || "").trim(),
      city: String(formData.get("city") || "").trim(),
    };

    setError("");
    setIsSubmitting(true);
    try {
      const response = await fetch(`${API_URL}/api/orders`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          customer: { ...customer, phone: String(formData.get("phone") || "").trim() },
          address,
          paymentMethod,
          items: items.map((item) => ({
            menuItemId: item.menuItemId,
            categoryKey: item.categoryKey,
            legacyKey: item.legacyKey,
            quantity: item.quantity,
          })),
        }),
      });
      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.error || "Could not place the order.");
      }

      onOrderPlaced();
      setOrderComplete(true);
    } catch (submitError) {
      setError(
        submitError instanceof Error ? submitError.message : "Could not place the order.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  if (orderComplete) {
    return (
      <main className="flex min-h-[65vh] items-center justify-center bg-black px-6 py-12 text-center text-white">
        <div className="max-w-xl">
          <h1 className="text-4xl font-extrabold">Order confirmed</h1>
          <p className="mt-4 text-lg">Your order has been received. Thank you!</p>
          <Link
            to="/order"
            className="mt-8 inline-flex rounded-lg bg-white px-6 py-3 font-bold text-black hover:bg-gray-200"
          >
            Back to menu
          </Link>
        </div>
      </main>
    );
  }

  if (items.length === 0) {
    return (
      <main className="mx-auto min-h-[60vh] w-full max-w-5xl px-6 py-12">
        <h1 className="text-3xl font-extrabold">Checkout</h1>
        <p className="mt-4 text-gray-600">Your cart is empty.</p>
        <Link to="/order" className="mt-4 inline-block font-bold underline">
          Browse menu
        </Link>
      </main>
    );
  }

  return (
    <main className="mx-auto min-h-[60vh] w-full max-w-6xl px-6 py-10">
      <h1 className="text-3xl font-extrabold">Delivery and checkout</h1>
      <div className="mt-8 grid gap-8 lg:grid-cols-[3fr_2fr]">
        <form
          onSubmit={submitOrder}
          className="space-y-5 rounded-xl border border-gray-200 bg-white p-5 sm:p-7"
        >
          <h2 className="m-0 text-xl font-bold">Your details</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="text-sm font-semibold">
              First name
              <input
                className="mt-1 w-full rounded border border-gray-300 px-3 py-2"
                name="firstName"
                value={customer.firstName}
                onChange={(event) =>
                  setCustomer((current) => ({ ...current, firstName: event.target.value }))
                }
                maxLength={50}
                autoComplete="given-name"
                required
              />
            </label>
            <label className="text-sm font-semibold">
              Last name
              <input
                className="mt-1 w-full rounded border border-gray-300 px-3 py-2"
                name="lastName"
                value={customer.lastName}
                onChange={(event) =>
                  setCustomer((current) => ({ ...current, lastName: event.target.value }))
                }
                maxLength={50}
                autoComplete="family-name"
              />
            </label>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="text-sm font-semibold">
              Email
              <input
                className="mt-1 w-full rounded border border-gray-300 px-3 py-2"
                name="email"
                type="email"
                value={customer.email}
                onChange={(event) =>
                  setCustomer((current) => ({ ...current, email: event.target.value }))
                }
                maxLength={254}
                autoComplete="email"
                required
              />
            </label>
            <label className="text-sm font-semibold">
              Phone
              <input
                className="mt-1 w-full rounded border border-gray-300 px-3 py-2"
                name="phone"
                type="tel"
                placeholder="03XX XXXXXXX"
                autoComplete="tel"
                required
              />
            </label>
          </div>

          <h2 className="m-0 pt-3 text-xl font-bold">Delivery address</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="text-sm font-semibold">
              House / building
              <input
                className="mt-1 w-full rounded border border-gray-300 px-3 py-2"
                name="house"
                autoComplete="address-line2"
                required
              />
            </label>
            <label className="text-sm font-semibold">
              Street
              <input
                className="mt-1 w-full rounded border border-gray-300 px-3 py-2"
                name="street"
                autoComplete="address-line1"
                required
              />
            </label>
            <label className="text-sm font-semibold">
              Area
              <input
                className="mt-1 w-full rounded border border-gray-300 px-3 py-2"
                name="area"
                required
              />
            </label>
            <label className="text-sm font-semibold">
              City
              <input
                className="mt-1 w-full rounded border border-gray-300 px-3 py-2"
                name="city"
                autoComplete="address-level2"
                required
              />
            </label>
          </div>

          <fieldset>
            <legend className="text-sm font-bold">Payment method</legend>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <label className="flex cursor-pointer items-center gap-3 rounded-lg border border-gray-300 p-4">
                <input
                  type="radio"
                  className="shrink-0 accent-black"
                  name="paymentMethod"
                  value="cash_on_delivery"
                  checked={paymentMethod === "cash_on_delivery"}
                  onChange={() => setPaymentMethod("cash_on_delivery")}
                />
                <span>
                  <span className="block font-bold">Cash on delivery</span>
                </span>
              </label>
              <label className="flex cursor-pointer items-center gap-3 rounded-lg border border-gray-300 p-4">
                <input
                  type="radio"
                  className="shrink-0 accent-black"
                  name="paymentMethod"
                  value="card_on_delivery"
                  checked={paymentMethod === "card_on_delivery"}
                  onChange={() => setPaymentMethod("card_on_delivery")}
                />
                <span>
                  <span className="block font-bold">Card payment</span>
                </span>
              </label>
            </div>
          </fieldset>

          {error && <p className="m-0 text-sm font-semibold text-red-700" role="alert">{error}</p>}
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full rounded-lg bg-black px-5 py-3 font-bold text-white hover:bg-gray-800 disabled:opacity-60"
          >
            {isSubmitting ? "Placing order..." : "Confirm order"}
          </button>
        </form>

        <aside className="h-fit rounded-xl border border-gray-200 bg-gray-50 p-5 sm:p-7">
          <h2 className="m-0 text-xl font-bold">Order summary</h2>
          <ul className="mt-5 space-y-4 p-0">
            {items.map((item) => (
              <li key={item.key} className="flex justify-between gap-4 text-sm">
                <span>{item.name} × {item.quantity}</span>
                <span className="shrink-0 font-semibold">
                  {formatPrice(item.unitPrice * item.quantity)}
                </span>
              </li>
            ))}
          </ul>
          <div className="mt-5 flex justify-between border-t border-gray-300 pt-4 font-extrabold">
            <span>Total</span>
            <span>{formatPrice(total)}</span>
          </div>
        </aside>
      </div>
    </main>
  );
}
