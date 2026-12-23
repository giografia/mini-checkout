import { getSubtotalCents, MAX_QUANTITY } from "../cart.js";
import { formatCents } from "../money.js";
import PlaceOrderButton from "./PlaceOrderButton.jsx";

const roundButton =
  "size-9 rounded-full border border-slate-300 hover:border-slate-500 disabled:opacity-40";

function Cart({ lines, onChangeQuantity, onOrderPlaced }) {
  if (lines.length === 0) {
    return (
      <p className="mt-3 text-slate-600">
        Your cart is empty. Add a product to start an order.
      </p>
    );
  }

  const subtotal = formatCents(getSubtotalCents(lines));

  return (
    <>
      <ul className="mt-3 divide-y divide-dashed divide-slate-300">
        {lines.map(({ product, quantity, lineTotalCents }) => (
          <li key={product.id} className="py-4">
            <div className="flex justify-between gap-4">
              <span className="font-medium">{product.name}</span>
              <span>{formatCents(lineTotalCents)}</span>
            </div>
            <div className="mt-2 flex items-center">
              <button
                type="button"
                onClick={() => onChangeQuantity(product.id, quantity - 1)}
                disabled={quantity <= 1}
                aria-label={`Remove one ${product.name}`}
                className={roundButton}
              >
                −
              </button>
              <span className="w-10 text-center">{quantity}</span>
              <button
                type="button"
                onClick={() => onChangeQuantity(product.id, quantity + 1)}
                disabled={quantity >= MAX_QUANTITY}
                aria-label={`Add one ${product.name}`}
                className={roundButton}
              >
                +
              </button>
              <button
                type="button"
                onClick={() => onChangeQuantity(product.id, 0)}
                aria-label={`Remove ${product.name} from cart`}
                className="ml-auto text-slate-600 underline hover:text-red-700"
              >
                Remove
              </button>
            </div>
          </li>
        ))}
      </ul>

      <div className="space-y-1 border-t border-dashed border-slate-300 pt-4">
        <p className="flex justify-between text-slate-600">
          <span>Subtotal</span>
          <span>{subtotal}</span>
        </p>
        <p className="flex justify-between text-slate-600">
          <span>Shipping</span>
          <span>Free</span>
        </p>
        {/*shipping is free so the total is  same as  subtotal. */}
        <p className="flex justify-between pt-2 text-xl font-semibold">
          <span>Total</span>
          <span>{subtotal}</span>
        </p>
      </div>
      <PlaceOrderButton lines={lines} onOrderPlaced={onOrderPlaced} />
    </>
  );
}

export default Cart;
