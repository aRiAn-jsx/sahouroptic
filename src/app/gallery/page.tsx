import type { Metadata } from "next";
import { Suspense } from "react";
import { GalleryBrowser } from "@/components/gallery/GalleryBrowser";
import { PageHero } from "@/components/ui/PageHero";
import { ALBUMS, type AlbumId } from "@/lib/content";

export const metadata: Metadata = {
  title: "گالری تصاویر",
  description: "گالری تصاویر عینک ساهور: فریم‌ها، عینک آفتابی، کودکان، فضای مجموعه و نمونه‌های قبل و بعد.",
};

async function GalleryFromParams({ searchParams }: Pick<PageProps<"/gallery">, "searchParams">) {
  const { album } = await searchParams;
  const initial = ALBUMS.find((a) => a.id === album)?.id as AlbumId | undefined;
  return <GalleryBrowser key={initial ?? "all"} initialAlbum={initial} />;
}

export default function GalleryPage({ searchParams }: PageProps<"/gallery">) {
  return (
    <>
      <PageHero kicker="GALLERY" title={<>گالری <span className="prism-text">تصاویر</span></>} sub="آلبوم‌ها را مرور کنید؛ تصاویر با اسکرول به‌تدریج بارگذاری می‌شوند." />
      <section className="mx-auto max-w-7xl px-5">
        <p className="mb-6 rounded-2xl border border-dashed border-line p-3 text-xs text-mute">
          تصاویر فعلی طرح‌های نمایشی‌اند و پس از راه‌اندازی پنل ادمین با عکس‌های واقعی جایگزین می‌شوند.
        </p>
        <Suspense fallback={<div className="h-[60vh]" />}>
          <GalleryFromParams searchParams={searchParams} />
        </Suspense>
      </section>
    </>
  );
}
