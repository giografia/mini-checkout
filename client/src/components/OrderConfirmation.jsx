import { formatCents } from "../money.js";

function OrderConfirmation({ order, onContinue }) {
  return (
    <section className="mx-auto max-w-md">
      <h2 className="text-2xl font-semibold">Order {order.id} is placed</h2>
      <ul className="mt-6 divide-y divide-dashed divide-slate-300 border-y border-dashed border-slate-300">
        {order.items.map((item) => (
          <li key={item.productId} className="flex justify-between gap-4 py-3">
            <span>
              {item.quantity} × {item.name}
            </span>
            <span>{formatCents(item.lineTotalCents)}</span>
          </li>
        ))}
      </ul>
      <p className="mt-4 flex justify-between text-xl font-semibold">
        <span>Total</span>
        <span>{formatCents(order.totalCents)}</span>
      </p>
      <button
        type="button"
        onClick={onContinue}
        className="mt-6 w-full rounded-full bg-emerald-900 px-4 py-3 font-medium text-white hover:bg-emerald-800"
      >
        Continue shopping
      </button>
    </section>
  );
}

export default OrderConfirmation;
