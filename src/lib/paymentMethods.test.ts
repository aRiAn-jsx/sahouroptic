import test from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { join } from "node:path";
import {
  INSTALLMENT_PROVIDERS,
  PAYMENT_METHODS,
  calculateInstallmentAmount,
  getDefaultPaymentMethod,
  isPaymentMethodSelectable,
} from "./paymentMethods";

test("calculateInstallmentAmount divides total cleanly into monthly installments", () => {
  assert.equal(calculateInstallmentAmount(12_000_000, 4), 3_000_000);
  assert.equal(calculateInstallmentAmount(11_200_000, 4), 2_800_000);
  assert.equal(calculateInstallmentAmount(5_900_000, 4), 1_475_000);
  assert.equal(calculateInstallmentAmount(100, 3), 34);
  assert.equal(calculateInstallmentAmount(0, 4), 0);
  assert.equal(calculateInstallmentAmount(-5000, 4), 0);
});

test("SnappPay and TorobPay are configured as coming-soon 4-installment providers", () => {
  assert.equal(PAYMENT_METHODS.length, 3);
  assert.equal(INSTALLMENT_PROVIDERS.length, 2);

  const snapp = PAYMENT_METHODS.find((m) => m.id === "snapppay");
  const torob = PAYMENT_METHODS.find((m) => m.id === "torobpay");

  assert.ok(snapp);
  assert.equal(snapp.comingSoon, true);
  assert.equal(snapp.available, false);
  assert.equal(snapp.installments, 4);

  assert.ok(torob);
  assert.equal(torob.comingSoon, true);
  assert.equal(torob.available, false);
  assert.equal(torob.installments, 4);
});

test("only active payment methods can be selected and default is sahour-direct", () => {
  assert.equal(getDefaultPaymentMethod(), "sahour-direct");
  assert.equal(isPaymentMethodSelectable("sahour-direct"), true);
  assert.equal(isPaymentMethodSelectable("snapppay"), false);
  assert.equal(isPaymentMethodSelectable("torobpay"), false);
});

test("all 4 official brand logo assets (SnappPay, TorobPay, Neshan, Balad) exist on disk", () => {
  const logos = [
    "/assets/aistudio/____-___b33896e0.webp",
    "/assets/aistudio/___-___4693fa67.webp",
    "/assets/aistudio/neshan-icon_951afcf7.png",
    "/assets/aistudio/Balad-Logo-1030x1030_f86a59c2.webp",
  ];
  for (const src of logos) {
    assert.ok(existsSync(join(process.cwd(), "public", src)), `Missing brand logo on disk: ${src}`);
  }
});
