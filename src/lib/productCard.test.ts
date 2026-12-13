import test from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { join } from "node:path";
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
    getProductBadge({ inStock: true, price: 1000, category: "optical" }),
    { label: "عینک طبی", tone: "green" },
  );
});

test("each of the 8 products has 1 photorealistic stone cover plus 3 original gallery photos on disk", () => {
  for (const product of PRODUCTS) {
    const photo = getProductCardPhoto(product.slug);
    assert.ok(photo, `Missing unified studio photo for ${product.slug}`);
    assert.equal(photo.fit, "cover");
    assert.ok(photo.src.startsWith("/images/products/") && photo.src.endsWith("/stone.webp"), `Photo for ${product.slug} must use /images/products/*/stone.webp asset`);
    assert.ok(existsSync(join(process.cwd(), "public", photo.src)), `Cover asset missing on disk: ${photo.src}`);

    assert.equal(product.photos?.length, 4, `${product.slug} must have 1 stone photo + 3 original gallery photos`);
    assert.equal(product.photos?.[0], photo.src, `First gallery photo for ${product.slug} must be its stone cover`);
    for (const orig of product.photos?.slice(1) ?? []) {
      assert.ok(orig.startsWith("/assets/aistudio/"), `Original gallery photo must point to /assets/aistudio/: ${orig}`);
      assert.ok(existsSync(join(process.cwd(), "public", orig)), `Original gallery asset missing on disk: ${orig}`);
    }
  }
  assert.equal(getProductCardPhoto("nonexistent-slug"), undefined);
});

test("catalog contains exactly 8 unique products and 8 linked showroom items with crisp PNG cutouts", () => {
  assert.equal(PRODUCTS.length, 8);
  const slugs = new Set(PRODUCTS.map((p) => p.slug));
  assert.equal(slugs.size, 8);

  const showroom = getShowroomProducts();
  assert.equal(showroom.length, 8);
  for (const item of showroom) {
    assert.ok(slugs.has(item.slug), `Showroom slug ${item.slug} must exist in PRODUCTS`);
    assert.ok(item.image.endsWith("/cutout.png"), `Showroom cutout must be crisp PNG: ${item.image}`);
    assert.ok(existsSync(join(process.cwd(), "public", item.image)), `Showroom cutout missing on disk: ${item.image}`);
  }
});
