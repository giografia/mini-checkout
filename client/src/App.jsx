import { useEffect, useState } from "react";
import { getCartLines } from "./cart.js";
import Cart from "./components/Cart.jsx";
import OrderConfirmation from "./components/OrderConfirmation.jsx";
import ProductList from "./components/ProductList.jsx";
import { useCart } from "./useCart.js";

function App() {
  const [products, setProducts] = useState(null);
  const [loadFailed, setLoadFailed] = useState(false);
  const [placedOrder, setPlacedOrder] = useState(null);
  const [reloadCount, setReloadCount] = useState(0);
  const { cart, changeQuantity, clearCart } = useCart();

  //runs when page opens and again whenever reloadCount changes.
  useEffect(() => {
    async function loadProducts() {
      try {
        const response = await fetch("/api/products");
        if (!response.ok) throw new Error("Could not load products");
        setProducts(await response.json());
        setLoadFailed(false);
      } catch {
        setLoadFailed(true);
      }
    }
    loadProducts();
  }, [reloadCount]);

  //gets latest stock after an order succeeds or fails.
  function reloadProducts() {
    setReloadCount((count) => count + 1);
  }

  function handleOrderPlaced(order) {
    clearCart();
    setPlacedOrder(order);
  }

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900">
      <header className="bg-emerald-900 text-white">
        <h1 className="mx-auto max-w-5xl px-4 py-5 text-xl font-semibold">
          Mini Checkout
        </h1>
      </header>
      <main className="mx-auto max-w-5xl px-4 py-10">
        {loadFailed && (
          <p className="text-red-700">
            Products could not be loaded. Check that the API is running, then
            refresh.
          </p>
        )}
        {!products && !loadFailed && <p>Loading products…</p>}
        {placedOrder && (
          <OrderConfirmation
            order={placedOrder}
            onContinue={() => setPlacedOrder(null)}
          />
        )}
        {products && !placedOrder && (
          <div className="grid items-start gap-10 lg:grid-cols-[1fr_22rem]">
            <section>
              <h2 className="mb-4 text-2xl font-semibold">Products</h2>
              <ProductList
                products={products}
                cart={cart}
                onChangeQuantity={changeQuantity}
              />
            </section>
            <section className="rounded-2xl bg-white p-6 shadow-sm lg:sticky lg:top-6">
              <h2 className="text-2xl font-semibold">Your cart</h2>
              <Cart
                lines={getCartLines(cart, products)}
                onChangeQuantity={changeQuantity}
                onOrderPlaced={handleOrderPlaced}
              />
            </section>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
