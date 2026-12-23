import express from "express";
import { pool } from "./db.js";
import { createOrder, parseItems } from "./orders.js";

export const app = express();

app.use(express.json());

app.get("/api/products", async (req, res) => {
  const result = await pool.query(
    `SELECT id, name, description, price_cents AS "priceCents", stock
     FROM products
     ORDER BY id`,
  );
  res.json(result.rows);
});

app.post("/api/orders", async (req, res) => {
  const order = await createOrder(parseItems(req.body));
  res.status(201).json(order);
});

//express knows this is error handler because it has four parameters
app.use((error, req, res, _next) => {
  if (error.status >= 400 && error.status < 500) {
    res.status(error.status).json({ error: error.message });
    return;
  }
  console.error(error);
  res.status(500).json({ error: "Something went wrong, Please try again" });
});
