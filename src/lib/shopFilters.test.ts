import test from "node:test";
import assert from "node:assert/strict";
import { PRODUCTS, type CategoryId } from "./products";
import { filterShopProducts, getAvailableFacets } from "./shopFilters";

test("skin type filter NEVER shows on 'all' or eyewear categories", () => {
  const categories: (CategoryId | "all")[] = ["all", "optical", "sunglasses"];

  for (const cat of categories) {
    const facets = getAvailableFacets(PRODUCTS, cat);
    assert.equal(facets.showSkinTypes, false, `showSkinTypes should be false for ${cat}`);
    assert.deepEqual(facets.skinTypes, [], `skinTypes should be empty for ${cat}`);
  }
});

test("every offered brand, gender, and frame shape facet matches at least one real product", () => {
  const categories: (CategoryId | "all")[] = ["all", "optical", "sunglasses"];

  for (const cat of categories) {
    const facets = getAvailableFacets(PRODUCTS, cat);

    for (const brand of facets.brands) {
      const matched = filterShopProducts(PRODUCTS, {
        cat,
        discountedOnly: false,
        saleOnly: false,
        query: "",
        genders: [],
        shapes: [],
        brands: [brand],
        skins: [],
        maxPrice: facets.maxPrice,
        inStock: false,
      });
      assert.ok(matched.length >= 1, `Brand ${brand} in ${cat} must match at least 1 product`);
    }

    for (const shape of facets.shapes) {
      const matched = filterShopProducts(PRODUCTS, {
        cat,
        discountedOnly: false,
        saleOnly: false,
        query: "",
        genders: [],
        shapes: [shape],
        brands: [],
        skins: [],
        maxPrice: facets.maxPrice,
        inStock: false,
      });
      assert.ok(matched.length >= 1, `Shape ${shape} in ${cat} must match at least 1 product`);
    }

    for (const gender of facets.genders) {
      const matched = filterShopProducts(PRODUCTS, {
        cat,
        discountedOnly: false,
        saleOnly: false,
        query: "",
        genders: [gender],
        shapes: [],
        brands: [],
        skins: [],
        maxPrice: facets.maxPrice,
        inStock: false,
      });
      assert.ok(matched.length >= 1, `Gender ${gender} in ${cat} must match at least 1 product`);
    }
  }
});

test("optical and sunglasses categories split the 8 new eyewear models accurately", () => {
  const optical = filterShopProducts(PRODUCTS, {
    cat: "optical",
    discountedOnly: false,
    saleOnly: false,
    query: "",
    genders: [],
    shapes: [],
    brands: [],
    skins: [],
    maxPrice: 20_000_000,
    inStock: false,
  });
  const sunglasses = filterShopProducts(PRODUCTS, {
    cat: "sunglasses",
    discountedOnly: false,
    saleOnly: false,
    query: "",
    genders: [],
    shapes: [],
    brands: [],
    skins: [],
    maxPrice: 20_000_000,
    inStock: false,
  });
  assert.equal(optical.length, 3);
  assert.equal(sunglasses.length, 5);
  assert.equal(getAvailableFacets(PRODUCTS, "optical").showGenders, true);
  assert.equal(getAvailableFacets(PRODUCTS, "sunglasses").showGenders, true);
});
