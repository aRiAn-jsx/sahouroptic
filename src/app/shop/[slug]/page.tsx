import {catalog} from "@/lib/database";
import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { ProductDetail } from "@/components/shop/ProductDetail";
import { ProductCard } from "@/components/shop/ProductCard";
import interior from "@/components/ui/interior.module.css";




export async function generateMetadata({ params }: PageProps<"/shop/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const PRODUCTS=catalog().products;
  const p = PRODUCTS.find(item=>item.slug===slug);
  return p ? { title: p.name, description: p.description } : {};
}

async function ProductPageContent({ params }: Pick<PageProps<"/shop/[slug]">, "params">) {
  const { slug } = await params;
  const PRODUCTS=catalog().products;
  const product = PRODUCTS.find(item=>item.slug===slug);
  if (!product) notFound();
  const related = PRODUCTS.filter((p) => p.category === product.category && p.slug !== product.slug).slice(0, 4);

  return (
    <div className={interior.page}>
      <div className={interior.shell}>
        <ProductDetail product={product} />
        {related.length > 0 && (
          <section className="pt-10 sm:pt-16" aria-labelledby="related-products">
            <h2 id="related-products" className={interior.sectionTitle}>محصولات مشابه</h2>
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-5">
              {related.map((p) => (
                <ProductCard key={p.slug} product={p} optical />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}

export default function ProductPage({ params }: PageProps<"/shop/[slug]">) {
  return (
    <Suspense fallback={<div className="min-h-svh" />}>
      <ProductPageContent params={params} />
    </Suspense>
  );
}
