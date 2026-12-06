import type { Metadata } from "next";
import Image from "next/image";
import { Suspense } from "react";
import { ArrowDown, Images } from "lucide-react";
import { GalleryBrowser } from "@/components/gallery/GalleryBrowser";
import styles from "@/components/gallery/gallery.module.css";
import interior from "@/components/ui/interior.module.css";
import surface from "@/components/ui/light-reflection.module.css";
import { ALBUMS } from "@/lib/content";

export const metadata: Metadata = {
  title: "گالری تصاویر",
  description: "گالری تصاویر عینک ساهور: فریم‌ها، عینک آفتابی، کودکان، فضای مجموعه و نمونه‌های قبل و بعد.",
};

async function GalleryFromParams({ searchParams }: Pick<PageProps<"/gallery">, "searchParams">) {
  const { album } = await searchParams;
  const initial = ALBUMS.find((item) => item.id === album)?.id;
  return <GalleryBrowser key={initial ?? "all"} initialAlbum={initial} />;
}

export default function GalleryPage({ searchParams }: PageProps<"/gallery">) {
  return (
    <div className={interior.page}>
      <div className={interior.shell}>
        <section className={styles.hero} aria-labelledby="gallery-title">
          <div className={styles.heroCopy}>
            <h1 id="gallery-title">گالری <span>ساهور</span></h1>
            <p>فریم‌ها و مدل‌های عینک را در آلبوم‌های ساهور از نزدیک ببینید.</p>
            <a href="#gallery-albums" className={styles.heroLink}>مرور آلبوم‌ها <ArrowDown size={17} aria-hidden="true" /></a>
          </div>
          <div className={styles.heroArt} aria-hidden="true">
            <span className={styles.heroGlass}>
              <span className={`${surface.reflection} ${surface.entrance}`} />
            </span>
            <Image src="/images/home-2/atelier-assembled.webp" alt="" fill sizes="(max-width: 760px) 90vw, 820px" fetchPriority="high" />
          </div>
        </section>
        <section id="gallery-albums" className={styles.albums} aria-labelledby="albums-heading">
          <div className={styles.albumsHeading}>
            <h2 id="albums-heading">آلبوم‌ها</h2>
            <p><Images size={17} aria-hidden="true" /> تصاویر آلبوم‌ها نمونه‌های نمایشی‌اند.</p>
          </div>
          <Suspense fallback={<div className={interior.placeholder} role="status" aria-label="در حال بارگذاری گالری" />}>
            <GalleryFromParams searchParams={searchParams} />
          </Suspense>
        </section>
      </div>
    </div>
  );
}
