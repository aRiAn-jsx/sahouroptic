import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpLeft } from "lucide-react";
import { PageHero } from "@/components/ui/PageHero";
import { Reveal } from "@/components/ui/Reveal";
import { GlassesSVG } from "@/components/GlassesSVG";
import { POSTS } from "@/lib/posts";
import { faNum } from "@/lib/format";

export const metadata: Metadata = {
  title: "مجله‌ی عینک",
  description: "راهنمای خرید عینک، سلامت چشم، لنز و استایل؛ از اپتومتریست‌های عینک ساهور.",
};

export default function BlogPage() {
  const [first, ...rest] = POSTS;
  return (
    <>
      <PageHero kicker="JOURNAL" title={<>مجله‌ی <span className="prism-text">ساهور</span></>} sub="دانستنی‌های بینایی، راهنمای خرید و استایل — نوشته‌شده با دقت یک اپتومتریست." />
      <section className="mx-auto max-w-7xl space-y-5 px-5">
        <Reveal>
          <Link href={`/blog/${first.slug}`} className="group grid overflow-hidden rounded-[2.5rem] border border-line bg-panel lg:grid-cols-2">
            <div className="relative grid min-h-72 place-items-center bg-preview p-12">
              <GlassesSVG config={first.look} className="w-3/4 drop-shadow-[0_30px_30px_rgba(60,66,40,0.22)] transition duration-700 group-hover:scale-110 group-hover:-rotate-3" />
            </div>
            <div className="flex flex-col justify-center p-8 sm:p-12">
              <p className="text-xs text-iris">{first.category} · {first.date}</p>
              <h2 className="mt-4 text-3xl font-black leading-tight">{first.title}</h2>
              <p className="mt-4 leading-8 text-mute">{first.excerpt}</p>
              <span className="mt-8 flex items-center gap-2 text-sm font-bold">
                ادامه‌ی مطلب ({faNum(first.read)} دقیقه) <ArrowUpLeft className="size-4 transition group-hover:-translate-x-1" />
              </span>
            </div>
          </Link>
        </Reveal>
        <div className="grid gap-5 md:grid-cols-3">
          {rest.map((p, i) => (
            <Reveal key={p.slug} delay={i * 0.08}>
              <Link href={`/blog/${p.slug}`} className="group flex h-full flex-col overflow-hidden rounded-3xl border border-line bg-panel">
                <div className="grid h-48 place-items-center bg-preview p-10">
                  <GlassesSVG config={p.look} className="w-3/4 transition duration-700 group-hover:scale-110" />
                </div>
                <div className="flex flex-1 flex-col p-6">
                  <p className="text-xs text-mute">{p.category} · {p.date}</p>
                  <h3 className="mt-3 text-lg font-black leading-8">{p.title}</h3>
                  <p className="mt-2 line-clamp-2 text-sm leading-7 text-mute">{p.excerpt}</p>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>
    </>
  );
}
