import { LENSES } from "@/lib/options";
import { CATEGORIES, getProduct } from "@/lib/products";

const selection = [
  { slug: "zeiss-titanium-round", image: "/images/frames/round.webp", shape: "گرد", tone: "#C7C4B9" },
  { slug: "fila-polarized-aviator", image: "/images/frames/aviator.webp", shape: "خلبانی", tone: "#CCD4CF" },
  { slug: "giorgio-valenti-matte-brown", image: "/images/landing/brown.webp", shape: "مستطیلی", tone: "#D7CBBF" },
  { slug: "sergio-martin-gold-geometric", image: "/images/landing/gold.webp", shape: "شش‌ضلعی", tone: "#D1CCB9" },
  { slug: "rossi-black-geometric-sun", image: "/images/landing/black-sun.webp", shape: "هندسی", tone: "#BFC1BA" },
  { slug: "elderado-black-geometric", image: "/images/frames/square.webp", shape: "هندسی", tone: "#D0CDC5" },
  { slug: "vincenzo-cateye-navy-crystal", image: "/images/landing/navy.webp", shape: "گربه‌ای", tone: "#C6CDD5" },
  { slug: "fila-tr-light-rectangle", image: "/images/landing/rectangle.webp", shape: "مستطیلی", tone: "#CED2DA" },
  { slug: "focus-blue-control-panto", image: "/images/landing/ivory.webp", shape: "پنتو", tone: "#DDD4C5" },
  { slug: "rossi-tortoise-round-sun", image: "/images/home-2/atelier-assembled.webp", shape: "گرد", tone: "#D6C7B7" },
] as const;

export type ShowroomProduct = ReturnType<typeof getShowroomProducts>[number];

export function getShowroomProducts() {
  return selection.map((entry) => {
    const product = getProduct(entry.slug);
    if (!product) throw new Error(`Missing landing product: ${entry.slug}`);
    return {
      ...entry,
      name: product.name,
      category: CATEGORIES[product.category].fa,
      material: product.material,
      size: product.size,
      lens: product.look ? LENSES[product.look.lens].fa : undefined,
      description: product.description,
      price: product.price,
      oldPrice: product.oldPrice,
      inStock: product.inStock,
    };
  });
}

export function modelNumber(position: number) {
  return String(position + 1).padStart(2, "0");
}
