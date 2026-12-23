import { useEffect, useState } from "react";
import { setQuantity } from "./cart.js";

function loadCart() {
  try {
    return JSON.parse(localStorage.getItem("cart")) ?? {};
  } catch {
    return {};
  }
}

export function useCart() {
  const [cart, setCart] = useState(loadCart);

  //saves the cart in the browser so it survives a refresh.
  useEffect(() => {
    localStorage.setItem("cart", JSON.stringify(cart));
  }, [cart]);

  function changeQuantity(productId, quantity) {
    setCart((current) => setQuantity(current, productId, quantity));
  }

  function clearCart() {
    setCart({});
  }

  return { cart, changeQuantity, clearCart };
}
