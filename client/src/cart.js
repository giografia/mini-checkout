//the cart stores a quantity for each product id, for example { 1: 2, 3: 1 }.
export const MAX_QUANTITY = 99;

export function setQuantity(cart, productId, quantity) {
  const newCart = { ...cart };
  if (quantity < 1) {
    delete newCart[productId];
  } else {
    newCart[productId] = Math.min(quantity, MAX_QUANTITY);
  }
  return newCart;
}

export function getCartLines(cart, products) {
  return products
    .filter((product) => cart[product.id])
    .map((product) => ({
      product,
      quantity: cart[product.id],
      lineTotalCents: product.priceCents * cart[product.id],
    }));
}

export function getSubtotalCents(lines) {
  return lines.reduce((sum, line) => sum + line.lineTotalCents, 0);
}
