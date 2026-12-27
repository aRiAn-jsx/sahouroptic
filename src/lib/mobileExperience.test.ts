import test from "node:test";
import assert from "node:assert/strict";
import { ALL_NAV_ROUTES } from "./navigation";
import {
  MOBILE_DOCK_TABS,
  MOBILE_SHEET_ROUTES,
  TWELVE_HOURS_MS,
  TWELVE_HOURS_SECONDS,
  computeCoverflowTransform,
  computeOfferDiscountPercent,
  computeTwelveHourCycleCountdown,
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
  assert.deepEqual(formatCountdownParts(TWELVE_HOURS_SECONDS), {
    hours: "۱۲",
    minutes: "۰۰",
    seconds: "۰۰",
  });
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

test("computeTwelveHourCycleCountdown counts down from 12h and resets to 12h at zero", () => {
  const t0 = 1_700_000_000_000;
  const fresh = computeTwelveHourCycleCountdown(t0, null);
  assert.equal(fresh.remainingSeconds, TWELVE_HOURS_SECONDS);
  assert.equal(fresh.nextEndMs, t0 + TWELVE_HOURS_MS);

  // 1 second elapsed -> 11:59:59
  const afterOneSec = computeTwelveHourCycleCountdown(t0 + 1000, fresh.nextEndMs);
  assert.equal(afterOneSec.remainingSeconds, TWELVE_HOURS_SECONDS - 1);
  assert.deepEqual(formatCountdownParts(afterOneSec.remainingSeconds), {
    hours: "۱۱",
    minutes: "۵۹",
    seconds: "۵۹",
  });

  // 1 second left -> 00:00:01
  const oneSecLeft = computeTwelveHourCycleCountdown(fresh.nextEndMs - 1000, fresh.nextEndMs);
  assert.equal(oneSecLeft.remainingSeconds, 1);

  // Reaches zero -> immediately wraps back to 12:00:00 for the next 12h cycle
  const atZero = computeTwelveHourCycleCountdown(fresh.nextEndMs, fresh.nextEndMs);
  assert.equal(atZero.remainingSeconds, TWELVE_HOURS_SECONDS);
  assert.equal(atZero.nextEndMs, fresh.nextEndMs + TWELVE_HOURS_MS);

  // Multi-cycle lapse -> rolls cleanly into current 12h window
  const lapsed = computeTwelveHourCycleCountdown(fresh.nextEndMs + TWELVE_HOURS_MS + 5000, fresh.nextEndMs);
  assert.equal(lapsed.remainingSeconds, TWELVE_HOURS_SECONDS - 5);
  assert.equal(lapsed.nextEndMs, fresh.nextEndMs + 2 * TWELVE_HOURS_MS);

  // Corrupted far-future timestamp -> clamped cleanly to a fresh 12h window
  const corrupted = computeTwelveHourCycleCountdown(t0, t0 + TWELVE_HOURS_MS * 5);
  assert.equal(corrupted.remainingSeconds, TWELVE_HOURS_SECONDS);
  assert.equal(corrupted.nextEndMs, t0 + TWELVE_HOURS_MS);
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
