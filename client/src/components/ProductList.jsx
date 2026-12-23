import { getMaxQuantity } from "../cart.js";
import { formatCents } from "../money.js";

function getButtonText(product, inCart) {
  if (product.stock === 0) return "Sold out";
  return inCart > 0 ? `Add another (${inCart})` : "Add to cart";
}

function ProductList({ products, cart, onChangeQuantity }) {
  return (
    <ul className="divide-y divide-slate-200 border-y border-slate-200">
      {products.map((product) => {
        const inCart = cart[product.id] ?? 0;
        return (
          <li
            key={product.id}
            className="flex items-center justify-between gap-4 py-5"
          >
            <div>
              <h3 className="text-lg font-medium">{product.name}</h3>
              <p className="text-slate-600">{product.description}</p>
              <p className="mt-1 font-medium">
                {formatCents(product.priceCents)}
              </p>
              {product.stock > 0 && product.stock <= 5 && (
                <p className="text-amber-800">Only {product.stock} left</p>
              )}
            </div>
            <button
              type="button"
              onClick={() => onChangeQuantity(product.id, inCart + 1)}
              disabled={inCart >= getMaxQuantity(product)}
              aria-label={`Add ${product.name} to cart`}
              className="shrink-0 rounded-full border border-emerald-900 px-4 py-2 font-medium text-emerald-900 hover:bg-emerald-900 hover:text-white disabled:opacity-40"
            >
              {getButtonText(product, inCart)}
            </button>
          </li>
        );
      })}
    </ul>
  );
}

export default ProductList;
