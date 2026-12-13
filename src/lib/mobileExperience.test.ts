import test from "node:test";
import assert from "node:assert/strict";
import { ALL_NAV_ROUTES } from "./navigation";
import {
  MOBILE_DOCK_TABS,
  MOBILE_SHEET_ROUTES,
  computeCoverflowTransform,
  computeOfferDiscountPercent,
  formatCountdownParts,
} from "./mobileExperience";

test("mobile dock + sheet cover all site navigation routes without gaps", () => {
  const dockHrefs = MOBILE_DOCK_TABS.map((t) => t.href).filter(Boolean);
  const sheetHrefs = MOBILE_SHEET_ROUTES.map((r) => r.href);
  const combined = new Set([...dockHrefs, ...sheetHrefs, "/cart"]);

  assert.equal(MOBILE_DOCK_TABS.length, 4);
  for (const route of ALL_NAV_ROUTES) {
    assert.ok(combined.has(route.href), `Missing route in mobile dock/sheet: ${route.href}`);
  }
});

test("computeOfferDiscountPercent calculates accurate rounded percentages", () => {
  assert.equal(computeOfferDiscountPercent(687700, 1058000), 35);
  assert.equal(computeOfferDiscountPercent(211000000, 260646400), 19);
  assert.equal(computeOfferDiscountPercent(500000, 500000), null);
  assert.equal(computeOfferDiscountPercent(500000, undefined), null);
});

test("formatCountdownParts returns zero-padded Persian digits", () => {
  assert.deepEqual(formatCountdownParts(10 * 3600 + 51 * 60 + 31), {
    hours: "۱۰",
    minutes: "۵۱",
    seconds: "۳۱",
  });
  assert.deepEqual(formatCountdownParts(65), {
    hours: "۰۰",
    minutes: "۰۱",
    seconds: "۰۵",
  });
  assert.deepEqual(formatCountdownParts(-20), {
    hours: "۰۰",
    minutes: "۰۰",
    seconds: "۰۰",
  });
});

test("computeCoverflowTransform peaks at center and tapers symmetrically", () => {
  const center = computeCoverflowTransform(0);
  const right = computeCoverflowTransform(1);
  const left = computeCoverflowTransform(-1);

  assert.equal(center.scale, 1);
  assert.equal(center.opacity, 1);
  assert.equal(center.rotateY, 0);
  assert.equal(center.translateY, 0);
  assert.ok(center.zIndex > right.zIndex);

  assert.equal(right.scale, left.scale);
  assert.equal(right.opacity, left.opacity);
  assert.equal(right.rotateY, -left.rotateY);
  assert.ok(right.scale < 1 && right.scale >= 0.85);
});
