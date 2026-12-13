"use client";
import { createContext, useContext } from "react";
import type { Catalog } from "./catalog";
const Context = createContext<Catalog | null>(null);
export function CatalogProvider({
  value,
  children,
}: {
  value: Catalog;
  children: React.ReactNode;
}) {
  return <Context.Provider value={value}>{children}</Context.Provider>;
}
export const useCatalog = () => useContext(Context)!;
