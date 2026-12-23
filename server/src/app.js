import express from "express";
import { pool } from "./db.js";

export const app = express();

app.get("/api/products", async (req, res) => {
  const result = await pool.query(
    `SELECT id, name, description, price_cents AS "priceCents", stock
     FROM products
     ORDER BY id`,
  );
  res.json(result.rows);
});
