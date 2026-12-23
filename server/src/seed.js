import { pool } from "./db.js";

const products = [
  {
    slug: "ceramic-mug",
    name: "Ceramic mug",
    description: "Holds 350 ml and is dishwasher safe.",
    priceCents: 1400,
    stock: 25,
  },
  {
    slug: "canvas-tote",
    name: "Canvas tote",
    description: "Heavy cotton bag with long handles.",
    priceCents: 1850,
    stock: 40,
  },
  {
    slug: "desk-lamp",
    name: "Desk lamp",
    description: "Adjustable arm with a warm LED bulb.",
    priceCents: 4999,
    stock: 8,
  },
  {
    slug: "notebook",
    name: "Dotted notebook",
    description: "160 pages of A5 dotted paper.",
    priceCents: 1225,
    stock: 60,
  },
  {
    slug: "wall-clock",
    name: "Wall clock",
    description: "Silent movement with an oak frame.",
    priceCents: 5600,
    stock: 1,
  },
  {
    slug: "plant-pot",
    name: "Terracotta pot",
    description: "15 cm pot with a matching saucer.",
    priceCents: 1695,
    stock: 0,
  },
];

// If a product already exists, its details and stock are reset.
for (const product of products) {
  await pool.query(
    `INSERT INTO products (slug, name, description, price_cents, stock)
     VALUES ($1, $2, $3, $4, $5)
     ON CONFLICT (slug) DO UPDATE
     SET name = EXCLUDED.name,
         description = EXCLUDED.description,
         price_cents = EXCLUDED.price_cents,
         stock = EXCLUDED.stock`,
    [
      product.slug,
      product.name,
      product.description,
      product.priceCents,
      product.stock,
    ],
  );
}

console.log(`Added ${products.length} products.`);
await pool.end();
