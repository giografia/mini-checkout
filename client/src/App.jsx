import { useEffect, useState } from "react";
import ProductList from "./components/ProductList.jsx";

function App() {
  const [products, setProducts] = useState(null);
  const [loadFailed, setLoadFailed] = useState(false);

  useEffect(() => {
    async function loadProducts() {
      try {
        const response = await fetch("/api/products");
        if (!response.ok) throw new Error("Could not load products");
        setProducts(await response.json());
      } catch {
        setLoadFailed(true);
      }
    }
    loadProducts();
  }, []);

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900">
      <header className="bg-emerald-900 text-white">
        <h1 className="mx-auto max-w-5xl px-4 py-5 text-xl font-semibold">
          Mini Checkout
        </h1>
      </header>
      <main className="mx-auto max-w-5xl px-4 py-10">
        <h2 className="mb-4 text-2xl font-semibold">Products</h2>
        {loadFailed && (
          <p className="text-red-700">
            Products could not be loaded. Check that the API is running, then
            refresh.
          </p>
        )}
        {!products && !loadFailed && <p>Loading products…</p>}
        {products && <ProductList products={products} />}
      </main>
    </div>
  );
}

export default App;
