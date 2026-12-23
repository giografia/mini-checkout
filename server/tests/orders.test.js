import request from "supertest";
import { afterAll, beforeEach, expect, test } from "vitest";
import { app } from "../src/app.js";
import { pool } from "../src/db.js";

//before each test: no orders, mug with id 1 and lamp with id 2
beforeEach(async () => {
  await pool.query("TRUNCATE order_items, orders, products RESTART IDENTITY");
  await pool.query(
    `INSERT INTO products (slug, name, description, price_cents, stock)
     VALUES ('mug', 'Mug', 'A mug', 1400, 10), ('lamp', 'Lamp', 'A lamp', 4999, 5)`,
  );
});

afterAll(() => pool.end());

async function countOrders() {
  const { rows } = await pool.query(
    "SELECT count(*)::int AS count FROM orders",
  );
  return rows[0].count;
}

test("lists products", async () => {
  const response = await request(app).get("/api/products");

  expect(response.status).toBe(200);
  expect(response.body.map((product) => product.name)).toEqual(["Mug", "Lamp"]);
});

test("saves an order and its items", async () => {
  const response = await request(app)
    .post("/api/orders")
    .send({
      items: [
        { productId: 1, quantity: 2 },
        { productId: 2, quantity: 1 },
      ],
    });

  expect(response.status).toBe(201);
  expect(response.body.totalCents).toBe(7799);

  const orders = await pool.query("SELECT id, total_cents FROM orders");
  expect(orders.rows).toEqual([{ id: response.body.id, total_cents: 7799 }]);

  const items = await pool.query(
    "SELECT product_name, unit_price_cents, quantity FROM order_items ORDER BY id",
  );
  expect(items.rows).toEqual([
    { product_name: "Mug", unit_price_cents: 1400, quantity: 2 },
    { product_name: "Lamp", unit_price_cents: 4999, quantity: 1 },
  ]);
});

test("ignores prices sent by the browser", async () => {
  const response = await request(app)
    .post("/api/orders")
    .send({
      totalCents: 1,
      items: [{ productId: 2, quantity: 1, unitPriceCents: 1 }],
    });

  expect(response.body.totalCents).toBe(4999);
});

test.each([
  ["an empty cart", []],
  ["a zero quantity", [{ productId: 1, quantity: 0 }]],
  ["a fractional quantity", [{ productId: 1, quantity: 1.5 }]],
  ["a quantity over 99", [{ productId: 1, quantity: 100 }]],
  [
    "a repeated product",
    [
      { productId: 1, quantity: 1 },
      { productId: 1, quantity: 1 },
    ],
  ],
  ["an unknown product", [{ productId: 999, quantity: 1 }]],
])("rejects %s", async (_name, items) => {
  const response = await request(app).post("/api/orders").send({ items });

  expect(response.status).toBe(400);
  expect(await countOrders()).toBe(0);
});

test("saves nothing if one item fails to save", async () => {
  await pool.query(
    `ALTER TABLE order_items ADD CONSTRAINT no_lamps CHECK (product_name <> 'Lamp')`,
  );

  const response = await request(app)
    .post("/api/orders")
    .send({
      items: [
        { productId: 1, quantity: 1 },
        { productId: 2, quantity: 1 },
      ],
    });
  await pool.query("ALTER TABLE order_items DROP CONSTRAINT no_lamps");

  expect(response.status).toBe(500);
  expect(await countOrders()).toBe(0);
});

async function getStock() {
  const { rows } = await pool.query("SELECT stock FROM products ORDER BY id");
  return rows.map((row) => row.stock);
}

test("reduces the stock when an order is placed", async () => {
  await request(app)
    .post("/api/orders")
    .send({ items: [{ productId: 1, quantity: 3 }] });

  expect(await getStock()).toEqual([7, 5]);
});

test("rejects an order when one product has too little stock", async () => {
  const response = await request(app)
    .post("/api/orders")
    .send({
      items: [
        { productId: 1, quantity: 1 },
        { productId: 2, quantity: 6 },
      ],
    });

  expect(response.status).toBe(409);
  expect(await countOrders()).toBe(0);
  expect(await getStock()).toEqual([10, 5]);
});

test("sells the last item only once", async () => {
  await pool.query("UPDATE products SET stock = 1 WHERE id = 2");

  //lock lamp so all five buyers are waiting for it at the same time
  const blocker = await pool.connect();
  await blocker.query("BEGIN");
  await blocker.query("SELECT * FROM products WHERE id = 2 FOR UPDATE");

  const buyLamp = () =>
    request(app)
      .post("/api/orders")
      .send({ items: [{ productId: 2, quantity: 1 }] });
  const orders = Promise.all([
    buyLamp(),
    buyLamp(),
    buyLamp(),
    buyLamp(),
    buyLamp(),
  ]);
  await new Promise((resolve) => setTimeout(resolve, 200));

  //remove the lock and let them all compete.
  await blocker.query("COMMIT");
  blocker.release();

  const statuses = (await orders).map((response) => response.status).sort();
  expect(statuses).toEqual([201, 409, 409, 409, 409]);
  expect(await countOrders()).toBe(1);
  expect(await getStock()).toEqual([10, 0]);
});
