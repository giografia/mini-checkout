import { useState } from "react";
import { placeOrder } from "../placeOrder.js";

function PlaceOrderButton({ lines, disabled, onOrderPlaced, onOrderFailed }) {
  const [isPlacing, setIsPlacing] = useState(false);
  const [errorMessage, setErrorMessage] = useState(null);

  async function handleClick() {
    setIsPlacing(true);
    setErrorMessage(null);
    try {
      onOrderPlaced(await placeOrder(lines));
    } catch (error) {
      setErrorMessage(error.message);
      setIsPlacing(false);
      onOrderFailed();
    }
  }

  return (
    <>
      {errorMessage && (
        <p role="alert" className="mt-4 text-red-700">
          {errorMessage}
        </p>
      )}
      <button
        type="button"
        onClick={handleClick}
        disabled={disabled || isPlacing}
        className="mt-5 w-full rounded-full bg-emerald-900 px-4 py-3 font-medium text-white hover:bg-emerald-800 disabled:opacity-60"
      >
        {isPlacing ? "Placing order…" : "Place order"}
      </button>
    </>
  );
}

export default PlaceOrderButton;
