import { pool } from "./db.js";

const MAX_QUANTITY = 99;

//a problem with the request. message is safe to show to the user
export class RequestError extends Error {
  constructor(message, status = 400) {
    super(message);
    this.status = status;
  }
}

//keeps only the id and quantity so prices sent by  browser are ignored
export function parseItems(body) {
  const items = body?.items;
  if (!Array.isArray(items) || items.length === 0) {
    throw new RequestError("Your cart is empty.");
  }

  const seenIds = new Set();
  return items.map((item) => {
    const productId = item?.productId;
    const quantity = item?.quantity;

    if (!Number.isSafeInteger(productId) || seenIds.has(productId)) {
      throw new RequestError(
        "Each product must be listed once with a valid id.",
      );
    }
    if (
      !Number.isInteger(quantity) ||
      quantity < 1 ||
      quantity > MAX_QUANTITY
    ) {
      throw new RequestError(
        `Quantity must be a whole number from 1 to ${MAX_QUANTITY}.`,
      );
    }

    seenIds.add(productId);
    return { productId, quantity };
  });
}

async function addPrices(items) {
  const { rows: products } = await pool.query(
    "SELECT id, name, price_cents FROM products WHERE id = ANY($1::bigint[])",
    [items.map((item) => item.productId)],
  );

  return items.map(({ productId, quantity }) => {
    const product = products.find((product) => product.id === productId);
    if (!product)
      throw new RequestError("A product in your cart is no longer available.");
    return {
      productId,
      name: product.name,
      quantity,
      unitPriceCents: product.price_cents,
      lineTotalCents: product.price_cents * quantity,
    };
  });
}

async function takeStock(client, lines) {
  //always update products in same order so two orders cant block each other
  const sortedLines = [...lines].sort((a, b) => a.productId - b.productId);

  for (const line of sortedLines) {
    //checks and reduces  stock in one step so two buyers cant take the same item
    const result = await client.query(
      "UPDATE products SET stock = stock - $1 WHERE id = $2 AND stock >= $1",
      [line.quantity, line.productId],
    );
    if (result.rowCount === 0) {
      throw new RequestError(
        `Not enough stock for ${line.name}. Update your cart and try again.`,
        409,
      );
    }
  }
}

export async function createOrder(items) {
  const lines = await addPrices(items);
  const totalCents = lines.reduce((sum, line) => sum + line.lineTotalCents, 0);

  const client = await pool.connect();
  try {
    // transaction: stock, order and items are all saved or nothing is.
    await client.query("BEGIN");
    await takeStock(client, lines);
    const { rows } = await client.query(
      "INSERT INTO orders (total_cents) VALUES ($1) RETURNING id",
      [totalCents],
    );
    const orderId = rows[0].id;

    for (const line of lines) {
      await client.query(
        `INSERT INTO order_items (order_id, product_id, product_name, unit_price_cents, quantity)
         VALUES ($1, $2, $3, $4, $5)`,
        [
          orderId,
          line.productId,
          line.name,
          line.unitPriceCents,
          line.quantity,
        ],
      );
    }

    await client.query("COMMIT");
    return { id: orderId, items: lines, totalCents };
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}
