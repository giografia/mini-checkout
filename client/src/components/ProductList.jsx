import { formatCents } from "../money.js";

function ProductList({ products }) {
  return (
    <ul className="divide-y divide-slate-200 border-y border-slate-200">
      {products.map((product) => (
        <li key={product.id} className="py-5">
          <h3 className="text-lg font-medium">{product.name}</h3>
          <p className="text-slate-600">{product.description}</p>
          <p className="mt-1 font-medium">{formatCents(product.priceCents)}</p>
        </li>
      ))}
    </ul>
  );
}

export default ProductList;
