import test from "node:test";
import assert from "node:assert/strict";
import { ALL_NAV_ROUTES, HEADER_NAV, MOBILE_UTILITY_NAV, isRouteActive } from "./navigation";

const EXPECTED_ROUTES = [
  "/",
  "/shop",
  "/configurator",
  "/services",
  "/gallery",
  "/blog",
  "/about",
  "/contact",
  "/booking",
  "/booking/manage",
  "/wishlist",
  "/cart",
];

test("HEADER_NAV + MOBILE_UTILITY_NAV cover every active site route without /home-2", () => {
  const hrefs = ALL_NAV_ROUTES.map((item) => item.href);
  assert.equal(hrefs.length, EXPECTED_ROUTES.length);
  assert.equal(new Set(hrefs).size, EXPECTED_ROUTES.length);
  assert.equal(hrefs.includes("/home-2"), false, "/home-2 must not be in header navigation");
  for (const route of EXPECTED_ROUTES) {
    assert.ok(hrefs.includes(route), `Missing route in navigation: ${route}`);
  }
  assert.equal(HEADER_NAV.length, 8);
  assert.equal(MOBILE_UTILITY_NAV.length, 4);
});

test("isRouteActive distinguishes root, nested, and dynamic routes accurately", () => {
  assert.equal(isRouteActive("/", "/", true), true);
  assert.equal(isRouteActive("/shop", "/", true), false);
  assert.equal(isRouteActive("/shop/lindberg-air-titanium-morten", "/shop"), true);
  assert.equal(isRouteActive("/blog/choosing-frame-shape", "/blog"), true);
  assert.equal(isRouteActive("/booking/manage", "/booking", true), false);
  assert.equal(isRouteActive("/booking/manage", "/booking/manage", true), true);
});
