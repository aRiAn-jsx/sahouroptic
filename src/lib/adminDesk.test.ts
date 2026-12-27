import test from "node:test";
import assert from "node:assert/strict";
import {
  ADMIN_NAV_GROUPS,
  ADMIN_SECTION_META,
  computeAdminStats,
  filterDeskRows,
  getStatusTone,
} from "./adminDesk";
import type { Ticket } from "./catalog";

test("ADMIN_NAV_GROUPS covers every section in ADMIN_SECTION_META without duplicates", () => {
  const grouped = ADMIN_NAV_GROUPS.flatMap((g) => [...g.items]);
  const unique = new Set(grouped);
  const allMetaKeys = Object.keys(ADMIN_SECTION_META);

  assert.equal(grouped.length, unique.size, "Navigation items must not repeat");
  assert.equal(grouped.length, allMetaKeys.length, "All sections must appear in navigation groups");
  for (const key of allMetaKeys) {
    assert.ok(unique.has(key as never), `Section ${key} missing from ADMIN_NAV_GROUPS`);
  }
});

test("computeAdminStats accurately aggregates ticket and catalog KPIs", () => {
  const tickets: Ticket[] = [
    { id: "ORD-1", kind: "orders", name: "علی", phone: "09120000001", details: "", status: "جدید", slot: null, created: 1, note: "" },
    { id: "ORD-2", kind: "orders", name: "سارا", phone: "09120000002", details: "", status: "انجام شد", slot: null, created: 2, note: "" },
    { id: "BK-1", kind: "bookings", name: "رضا", phone: "09120000003", details: "", status: "جدید", slot: "1405-01-01", created: 3, note: "" },
    { id: "BK-2", kind: "bookings", name: "مینا", phone: "09120000004", details: "", status: "لغو شد", slot: null, created: 4, note: "" },
  ];

  const stats = computeAdminStats(tickets, {
    products: [
      { inStock: true } as never,
      { inStock: false } as never,
      { inStock: true } as never,
    ],
    gallery: [{} as never, {} as never],
  });

  assert.deepEqual(stats, {
    newOrders: 1,
    totalOrders: 2,
    newBookings: 1,
    totalBookings: 2,
    totalProducts: 3,
    outOfStockProducts: 1,
    publishedGallery: 2,
  });
});

test("getStatusTone maps Persian statuses to semantic tones", () => {
  assert.equal(getStatusTone("جدید"), "amber");
  assert.equal(getStatusTone("تأیید شد"), "emerald");
  assert.equal(getStatusTone("موجود"), "emerald");
  assert.equal(getStatusTone("لغو شد"), "rose");
  assert.equal(getStatusTone("ناموجود"), "rose");
  assert.equal(getStatusTone("تماس گرفته شد"), "neutral");
});

test("filterDeskRows preserves original indices and filters by status and query", () => {
  const rows = [
    { id: "1", name: "ZEISS پنتو", status: "جدید" },
    { id: "2", name: "ROSSI آفتابی", status: "انجام شد" },
    { id: "3", name: "ZEISS آفتابی", status: "انجام شد" },
  ];

  const byQuery = filterDeskRows(rows, "zeiss", "");
  assert.deepEqual(
    byQuery.map((item) => item.index),
    [0, 2],
  );

  const byBoth = filterDeskRows(rows, "zeiss", "انجام شد");
  assert.deepEqual(
    byBoth.map((item) => item.index),
    [2],
  );
});
