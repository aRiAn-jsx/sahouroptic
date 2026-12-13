import type { Metadata } from "next";
import Link from "next/link";
import { ArrowDown, ArrowUpLeft } from "lucide-react";
import interior from "@/components/ui/interior.module.css";
import {catalog} from "@/lib/database";

import { faNum } from "@/lib/format";
import { PostArt } from "./PostArt";
import styles from "./journal.module.css";

export const metadata: Metadata = {
  title: "مجله‌ی عینک",
  description: "راهنمای خرید عینک، سلامت چشم، لنز و استایل؛ از اپتومتریست‌های عینک ساهور.",
};

export default function BlogPage() {
  const [first, ...rest] = catalog().posts;
  return (
    <div className={interior.page}>
      <div className={interior.shell}>
        <section className={`${styles.hero} ${interior.wideHero}`} aria-labelledby="journal-title">
          <div className={styles.heroCopy}>
            <h1 id="journal-title">مجلهٔ <span>ساهور</span></h1>
            <p>دانستنی‌های بینایی، راهنمای خرید و استایل</p>
            <a href="#journal-posts" className={interior.secondary}>مقاله‌ها <ArrowDown size={16} aria-hidden="true" /></a>
          </div>
          <Link href={`/blog/${first.slug}`} className={styles.feature}>
            <PostArt post={first} featured />
            <div className={styles.featureCopy}>
              <p>{first.category} · {faNum(first.read)} دقیقه مطالعه</p>
              <h2>{first.title}</h2>
              <span className={styles.read}>خواندن مقاله <ArrowUpLeft size={17} aria-hidden="true" /></span>
            </div>
          </Link>
        </section>
        <section id="journal-posts" className={styles.articles} aria-labelledby="recent-articles">
          <h2 id="recent-articles" className={interior.sectionTitle}>آخرین مقاله‌ها</h2>
          <div className={styles.cards}>
            {rest.map((post) => (
              <Link key={post.slug} href={`/blog/${post.slug}`} className={`${styles.card} ${interior.panel}`}>
                <PostArt post={post} />
                <div className={styles.cardCopy}>
                  <p>{post.category} · {post.date}</p>
                  <h3>{post.title}</h3>
                  <p className={styles.excerpt}>{post.excerpt}</p>
                  <span className={styles.read}>{faNum(post.read)} دقیقه مطالعه <ArrowUpLeft size={16} aria-hidden="true" /></span>
                </div>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
