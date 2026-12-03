import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { GlassesSVG } from "@/components/GlassesSVG";
import { getPost, POSTS } from "@/lib/posts";
import { faNum, SITE } from "@/lib/format";

export function generateStaticParams() {
  return POSTS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/blog/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const p = getPost(slug);
  return p ? { title: p.title, description: p.excerpt } : {};
}

async function PostPageContent({ params }: Pick<PageProps<"/blog/[slug]">, "params">) {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) notFound();
  const others = POSTS.filter((p) => p.slug !== slug).slice(0, 2);

  return (
    <article className="mx-auto max-w-3xl px-5 pt-36">
      <Link href="/blog" className="text-sm text-mute hover:text-fg">→ بازگشت به مجله</Link>
      <p className="mt-8 text-xs text-iris">{post.category} · {post.date} · {faNum(post.read)} دقیقه مطالعه</p>
      <h1 className="mt-4 text-3xl font-black leading-tight sm:text-5xl">{post.title}</h1>
      <p className="mt-6 text-lg leading-9 text-mute">{post.excerpt}</p>
      <div className="my-12 grid place-items-center rounded-[2.5rem] border border-line bg-preview p-14">
        <GlassesSVG config={post.look} className="w-2/3 drop-shadow-[0_30px_30px_rgba(60,66,40,0.22)]" />
      </div>
      <div className="space-y-8">
        {post.body.map((b, i) => (
          <section key={i}>
            {b.h && <h2 className="mb-3 text-2xl font-black">{b.h}</h2>}
            <p className="text-[17px] leading-9 text-fg/85">{b.p}</p>
          </section>
        ))}
      </div>
      <div className="mt-14 rounded-3xl border border-line bg-panel p-8">
        <p className="font-black">سؤالی دارید؟</p>
        <p className="mt-2 text-sm leading-7 text-mute">
          برای مشاوره‌ی رایگان با کارشناسان {SITE.name} تماس بگیرید یا نوبت معاینه رزرو کنید.
        </p>
        <div className="mt-5 flex flex-wrap gap-3">
          <Link href="/booking" className="rounded-full bg-fg px-5 py-3 text-sm font-black text-canvas">رزرو نوبت</Link>
          <a href={SITE.whatsapp} target="_blank" rel="noopener" className="rounded-full border border-line px-5 py-3 text-sm font-bold">پرسش در واتس‌اپ</a>
        </div>
      </div>
      <div className="mt-16 grid gap-4 sm:grid-cols-2">
        {others.map((p) => (
          <Link key={p.slug} href={`/blog/${p.slug}`} className="rounded-3xl border border-line p-6 transition hover:border-fg/20">
            <p className="text-xs text-mute">{p.category}</p>
            <p className="mt-2 font-bold leading-7">{p.title}</p>
          </Link>
        ))}
      </div>
    </article>
  );
}

export default function PostPage({ params }: PageProps<"/blog/[slug]">) {
  return (
    <Suspense fallback={<div className="min-h-svh" />}>
      <PostPageContent params={params} />
    </Suspense>
  );
}
