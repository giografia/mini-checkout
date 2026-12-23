import { expect, test } from "vitest";
import {
  getCartLines,
  getMaxQuantity,
  getSubtotalCents,
  setQuantity,
} from "./cart.js";

const products = [
  { id: 1, name: "Mug", priceCents: 1400 },
  { id: 2, name: "Lamp", priceCents: 4999 },
];

test("adds a product and changes its quantity", () => {
  expect(setQuantity({}, 1, 1)).toEqual({ 1: 1 });
  expect(setQuantity({ 1: 1, 2: 1 }, 1, 3)).toEqual({ 1: 3, 2: 1 });
});

test("removes a product when its quantity is zero", () => {
  expect(setQuantity({ 1: 1, 2: 4 }, 1, 0)).toEqual({ 2: 4 });
});

test("limits the quantity to 99", () => {
  expect(setQuantity({}, 1, 100)).toEqual({ 1: 99 });
});

test("calculates line totals and the subtotal", () => {
  const lines = getCartLines({ 1: 2, 2: 3 }, products);

  expect(lines.map((line) => line.lineTotalCents)).toEqual([2800, 14997]);
  expect(getSubtotalCents(lines)).toBe(17797);
});

test("limits the quantity to the stock", () => {
  expect(getMaxQuantity({ stock: 3 })).toBe(3);
  expect(getMaxQuantity({ stock: 500 })).toBe(99);
});
