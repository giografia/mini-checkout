export async function placeOrder(lines) {
  const items = lines.map((line) => ({
    productId: line.product.id,
    quantity: line.quantity,
  }));

  const response = await fetch("/api/orders", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ items }),
  });
  //if API is down the reply isnt JSON
  const body = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(
      body.error ?? "The order could not be placed. Please try again.",
    );
  }
  return body;
}
