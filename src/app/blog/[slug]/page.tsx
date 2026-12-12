import {catalog} from "@/lib/database";
import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, ArrowUpLeft } from "lucide-react";

import { faNum, SITE } from "@/lib/format";
import interior from "@/components/ui/interior.module.css";
import { PostArt } from "../PostArt";
import styles from "../journal.module.css";



export async function generateMetadata({ params }: PageProps<"/blog/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const POSTS=catalog().posts;
  const post = POSTS.find(item=>item.slug===slug);
  return post ? { title: post.title, description: post.excerpt } : {};
}

async function PostPageContent({ params }: Pick<PageProps<"/blog/[slug]">, "params">) {
  const { slug } = await params;
  const POSTS=catalog().posts;
  const post = POSTS.find(item=>item.slug===slug);
  if (!post) notFound();
  const others = POSTS.filter((p) => p.slug !== slug).slice(0, 2);

  return (
    <div className={interior.page}>
      <article className={interior.shell}>
        <header className={`${styles.postHero} ${interior.wideHero}`}>
          <div className={styles.postHeroCopy}>
            <Link href="/blog" className={interior.breadcrumb}><ArrowRight size={16} aria-hidden="true" /> بازگشت به مجله</Link>
            <p className={styles.meta}>{post.category} · {post.date} · {faNum(post.read)} دقیقه مطالعه</p>
            <h1>{post.title}</h1>
            <p className={styles.excerpt}>{post.excerpt}</p>
          </div>
          <PostArt post={post} featured />
        </header>
        <div className={styles.reading}>
          <nav className={`${styles.toc} ${interior.panel}`} aria-label="فهرست مقاله">
            <h2>در این مقاله</h2>
            <ul>
              {post.body.map(({ h }, index) => h && <li key={h}><a href={`#topic-${index}`}>{h}</a></li>)}
            </ul>
          </nav>
          <div className={styles.postBody}>
            {post.body.map(({ h, p }, index) => h ? (
              <section key={h} id={`topic-${index}`}><h2>{h}</h2><p>{p}</p></section>
            ) : <p key={index}>{p}</p>)}
            <section className={`${styles.consult} ${interior.panel}`}>
              <h2>سؤالی دارید؟</h2>
              <p>برای مشاورهٔ رایگان با کارشناسان {SITE.name} تماس بگیرید یا نوبت معاینه رزرو کنید.</p>
              <div className={interior.heroLinks}>
                <Link href="/booking" className={interior.primary}>رزرو نوبت</Link>
                <a href={SITE.whatsapp} target="_blank" rel="noopener" className={interior.secondary}>پرسش در واتس‌اپ</a>
              </div>
            </section>
          </div>
        </div>
        <section className={styles.articles} aria-labelledby="related-posts">
          <h2 id="related-posts" className={interior.sectionTitle}>مطالب مرتبط</h2>
          <div className={styles.related}>
            {others.map((other) => (
              <Link key={other.slug} href={`/blog/${other.slug}`} className={interior.panel}>
                <p>{other.category}</p><strong>{other.title}</strong><ArrowUpLeft size={17} aria-hidden="true" />
              </Link>
            ))}
          </div>
        </section>
      </article>
    </div>
  );
}

export default function PostPage({ params }: PageProps<"/blog/[slug]">) {
  return (
    <Suspense fallback={<div className={interior.placeholder} role="status" aria-label="در حال بارگذاری مقاله" />}>
      <PostPageContent params={params} />
    </Suspense>
  );
}
