import test from "node:test";
import assert from "node:assert/strict";
import {
  formatPriceParts,
  getProductBadge,
  getProductCardPhoto,
  getProductDiscount,
} from "./productCard";
import { PRODUCTS } from "./products";
import { getShowroomProducts } from "../components/landing/productsData";

test("getProductDiscount calculates integer percentage only when oldPrice exceeds price", () => {
  assert.equal(getProductDiscount(9_000_000, 10_000_000), 10);
  assert.equal(getProductDiscount(14_290_000, 15_400_000), 7);
  assert.equal(getProductDiscount(5_000_000, 5_000_000), 0);
  assert.equal(getProductDiscount(5_000_000, 4_000_000), 0);
  assert.equal(getProductDiscount(5_000_000, undefined), 0);
});

test("formatPriceParts splits Persian formatted amount and currency unit", () => {
  const parts = formatPriceParts(1_234_000);
  assert.equal(parts.currency, "تومان");
  assert.ok(parts.amount.includes("۱") && parts.amount.includes("۲۳۴"));
});

test("getProductBadge prioritizes out-of-stock, then discount, new, bestSeller, and category", () => {
  assert.deepEqual(
    getProductBadge({ inStock: false, price: 100, oldPrice: 200, isNew: true, bestSeller: true, category: "optical" }),
    { label: "ناموجود", tone: "muted" },
  );
  assert.deepEqual(
    getProductBadge({ inStock: true, price: 800, oldPrice: 1000, isNew: true, bestSeller: true, category: "optical" }),
    { label: "۲۰٪ تخفیف", tone: "green" },
  );
  assert.deepEqual(
    getProductBadge({ inStock: true, price: 1000, isNew: true, bestSeller: true, category: "sunglasses" }),
    { label: "جدید", tone: "green" },
  );
  assert.deepEqual(
    getProductBadge({ inStock: true, price: 1000, bestSeller: true, category: "sunglasses" }),
    { label: "پرفروش", tone: "green" },
  );
  assert.deepEqual(
    getProductBadge({ inStock: true, price: 1000, category: "kids" }),
    { label: "عینک کودک", tone: "green" },
  );
});

test("getProductCardPhoto resolves a cohesive studio cover photo for all 30 catalog products", () => {
  for (const product of PRODUCTS) {
    const photo = getProductCardPhoto(product.slug);
    assert.ok(photo, `Missing unified studio photo for ${product.slug}`);
    assert.equal(photo.fit, "cover");
    assert.ok(photo.src.startsWith("/images/"), `Photo for ${product.slug} must use local /images/ asset`);
  }
  assert.equal(getProductCardPhoto("nonexistent-slug"), undefined);
});

test("catalog contains exactly 30 unique products and 10 linked showroom items", () => {
  assert.equal(PRODUCTS.length, 30);
  const slugs = new Set(PRODUCTS.map((p) => p.slug));
  assert.equal(slugs.size, 30);

  const showroom = getShowroomProducts();
  assert.equal(showroom.length, 10);
  for (const item of showroom) {
    assert.ok(slugs.has(item.slug), `Showroom slug ${item.slug} must exist in PRODUCTS`);
  }
});
