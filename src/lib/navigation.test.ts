import test from "node:test";
import assert from "node:assert/strict";
import { ALL_NAV_ROUTES, HEADER_NAV, MOBILE_UTILITY_NAV, isRouteActive } from "./navigation";

const EXPECTED_ROUTES = [
  "/",
  "/home-2",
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

test("HEADER_NAV + MOBILE_UTILITY_NAV cover every site route with unique hrefs", () => {
  const hrefs = ALL_NAV_ROUTES.map((item) => item.href);
  assert.equal(hrefs.length, EXPECTED_ROUTES.length);
  assert.equal(new Set(hrefs).size, EXPECTED_ROUTES.length);
  for (const route of EXPECTED_ROUTES) {
    assert.ok(hrefs.includes(route), `Missing route in navigation: ${route}`);
  }
  assert.equal(HEADER_NAV.length, 9);
  assert.equal(MOBILE_UTILITY_NAV.length, 4);
});

test("isRouteActive distinguishes root, nested, and dynamic routes accurately", () => {
  assert.equal(isRouteActive("/", "/", true), true);
  assert.equal(isRouteActive("/shop", "/", true), false);
  assert.equal(isRouteActive("/home-2", "/home-2", true), true);
  assert.equal(isRouteActive("/shop/lindberg-air-titanium-morten", "/shop"), true);
  assert.equal(isRouteActive("/blog/choosing-frame-shape", "/blog"), true);
  assert.equal(isRouteActive("/booking/manage", "/booking", true), false);
  assert.equal(isRouteActive("/booking/manage", "/booking/manage", true), true);
});
