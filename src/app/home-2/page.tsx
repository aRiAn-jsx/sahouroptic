import type { Metadata } from "next";
import { getProduct } from "@/lib/products";
import { FrameShowroom } from "./FrameShowroom";

export const metadata: Metadata = { title: "ویترین فریم‌های ساهور" };

const selection = [
  { slug: "zeiss-titanium-round", image: "round", label: "گرد تیتانیومی", english: "Titanium Round" },
  { slug: "elderado-black-geometric", image: "square", label: "مربعی مشکی", english: "Black Square" },
  { slug: "fila-polarized-aviator", image: "aviator", label: "آفتابی خلبانی", english: "Polarized Aviator" },
  { slug: "jessica-alba-cateye-rosegold", image: "cateye", label: "طبی گربه‌ای", english: "Rose Cat Eye" },
];

export default function HomeTwo() {
  const frames = selection.map((frame) => {
    const product = getProduct(frame.slug);
    if (!product) throw new Error(`Missing showroom product: ${frame.slug}`);
    return { ...frame, name: product.name, price: product.price, material: product.material, size: product.size, inStock: product.inStock };
  });
  return <FrameShowroom frames={frames} />;
}
