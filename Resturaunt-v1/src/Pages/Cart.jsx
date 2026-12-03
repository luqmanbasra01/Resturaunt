import { Link } from "react-router-dom";

function formatPrice(amount) {
  return `Rs. ${amount.toLocaleString("en-PK", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export default function Cart({ items, onChangeQuantity, onRemoveItem, onContinue }) {
  const total = items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);

  if (items.length === 0) {
    return (
      <main className="mx-auto min-h-[60vh] w-full max-w-5xl px-6 py-12">
        <h1 className="text-3xl font-extrabold">Your cart</h1>
        <p className="mt-4 text-gray-600">Your cart is empty.</p>
        <Link
          to="/order"
          className="mt-6 inline-flex rounded-lg bg-black px-5 py-3 font-bold text-white hover:bg-gray-800"
        >
          Browse menu
        </Link>
      </main>
    );
  }

  return (
    <main className="mx-auto min-h-[60vh] w-full max-w-5xl px-6 py-12">
      <h1 className="text-3xl font-extrabold">Your cart</h1>
      <div className="mt-8 space-y-4">
        {items.map((item) => (
          <article
            key={item.key}
            className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-gray-200 bg-white p-4"
          >
            <div className="min-w-[180px] flex-1">
              <h2 className="m-0 text-lg font-bold">{item.name}</h2>
              <p className="m-0 mt-1 text-sm text-gray-600">
                {formatPrice(item.unitPrice)} each
              </p>
            </div>
            <div className="flex items-center gap-3">
              <button
                type="button"
                aria-label={`Decrease ${item.name} quantity`}
                disabled={item.quantity <= 1}
                onClick={() => onChangeQuantity(item.key, item.quantity - 1)}
                className="h-9 w-9 rounded border border-gray-300 text-lg font-bold disabled:opacity-40"
              >
                −
              </button>
              <span className="min-w-6 text-center font-semibold">{item.quantity}</span>
              <button
                type="button"
                aria-label={`Increase ${item.name} quantity`}
                disabled={item.quantity >= 99}
                onClick={() => onChangeQuantity(item.key, item.quantity + 1)}
                className="h-9 w-9 rounded border border-gray-300 text-lg font-bold disabled:opacity-40"
              >
                +
              </button>
            </div>
            <div className="w-full text-right font-bold sm:w-32">
              {formatPrice(item.unitPrice * item.quantity)}
            </div>
            <button
              type="button"
              onClick={() => onRemoveItem(item.key)}
              className="text-sm font-bold text-red-700 underline"
            >
              Remove
            </button>
          </article>
        ))}
      </div>

      <div className="mt-8 flex items-center justify-between border-t border-gray-300 pt-5 text-lg font-extrabold">
        <span>Total</span>
        <span>{formatPrice(total)}</span>
      </div>
      <button
        type="button"
        onClick={onContinue}
        className="mt-6 w-full rounded-lg bg-black px-5 py-3 font-bold text-white hover:bg-gray-800 sm:w-auto"
      >
        Continue to checkout
      </button>
    </main>
  );
}
