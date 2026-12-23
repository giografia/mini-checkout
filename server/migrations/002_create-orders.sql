-- Up Migration
CREATE TABLE orders (
  id          integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  total_cents integer NOT NULL CHECK (total_cents > 0),
  created_at  timestamptz NOT NULL DEFAULT now()
);

-- Name and price are copied from the product, so old orders never change
CREATE TABLE order_items (
  id               integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  order_id         integer NOT NULL REFERENCES orders (id),
  product_id       integer NOT NULL REFERENCES products (id),
  product_name     text NOT NULL,
  unit_price_cents integer NOT NULL CHECK (unit_price_cents > 0),
  quantity         integer NOT NULL CHECK (quantity > 0),
  UNIQUE (order_id, product_id)
);

-- Down Migration
DROP TABLE order_items;
DROP TABLE orders;