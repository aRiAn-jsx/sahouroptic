"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ChevronLeft, ChevronRight, ShieldCheck, X } from "lucide-react";
import { ALBUMS, GALLERY, type AlbumId, type GalleryItem } from "@/lib/content";
import { faNum } from "@/lib/format";
import { GlassesSVG } from "../GlassesSVG";

const PAGE = 18;

const RATIO = { square: "aspect-square", tall: "aspect-[3/4]", wide: "aspect-[4/3]" };

export function GalleryBrowser({ initialAlbum }: { initialAlbum?: AlbumId }) {
  const [album, setAlbum] = useState<AlbumId | "all">(initialAlbum ?? "all");
  const [shown, setShown] = useState(PAGE);
  const [open, setOpen] = useState<number | null>(null);
  const sentinel = useRef<HTMLDivElement>(null);

  const list = useMemo(() => (album === "all" ? GALLERY : GALLERY.filter((g) => g.album === album)), [album]);
  const visible = list.slice(0, shown);
  const more = shown < list.length;

  // progressive loading: the next page arrives as the visitor nears the end
  useEffect(() => {
    const el = sentinel.current;
    if (!el || !more) return;
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setShown((s) => s + PAGE), { rootMargin: "400px" });
    io.observe(el);
    return () => io.disconnect();
  }, [more, album]);

  const pick = (a: AlbumId | "all") => {
    setAlbum(a);
    setShown(PAGE);
  };

  const step = useCallback((d: number) => setOpen((i) => (i === null ? i : (i + d + list.length) % list.length)), [list.length]);

  useEffect(() => {
    if (open === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(null);
      // RTL: left arrow goes forward
      if (e.key === "ArrowLeft") step(1);
      if (e.key === "ArrowRight") step(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, step]);

  const counts = useMemo(() => Object.fromEntries(ALBUMS.map((a) => [a.id, GALLERY.filter((g) => g.album === a.id).length])), []);

  return (
    <div>
      <div className="-mx-5 mb-8 flex gap-2 overflow-x-auto px-5 pb-2">
        {(["all", ...ALBUMS.map((a) => a.id)] as (AlbumId | "all")[]).map((a) => (
          <button
            key={a}
            onClick={() => pick(a)}
            className={`relative shrink-0 rounded-full border px-5 py-2.5 text-sm transition ${album === a ? "border-transparent text-canvas" : "border-line text-mute hover:text-fg"}`}
          >
            {album === a && <motion.span layoutId="album-pill" className="absolute inset-0 rounded-full bg-fg" />}
            <span className="relative font-bold">
              {a === "all" ? "همه" : ALBUMS.find((x) => x.id === a)!.fa}{" "}
              <span className="font-normal opacity-60">{faNum(a === "all" ? GALLERY.length : counts[a])}</span>
            </span>
          </button>
        ))}
      </div>

      {album === "before-after" && (
        <p className="mb-6 flex items-center gap-2 rounded-2xl bg-olive/10 p-4 text-sm text-iris">
          <ShieldCheck className="size-5 shrink-0" /> تصاویر قبل و بعد فقط با رضایت‌نامه‌ی کتبی مراجع و بدون نمایش هویت منتشر می‌شوند.
        </p>
      )}

      <div className="columns-2 gap-3 md:columns-3 lg:columns-4">
        {visible.map((g, i) => (
          <motion.button
            key={g.id}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: (i % PAGE) * 0.02 }}
            onClick={() => setOpen(i)}
            className={`group relative mb-3 grid w-full break-inside-avoid place-items-center overflow-hidden rounded-3xl ${RATIO[g.ratio]}`}
            style={{ background: g.tone }}
            aria-label={g.alt}
          >
            <Tile item={g} />
            <span className="absolute inset-x-3 bottom-3 translate-y-2 rounded-full bg-canvas/85 px-3 py-1.5 text-right text-[11px] opacity-0 backdrop-blur transition group-hover:translate-y-0 group-hover:opacity-100">
              {g.title}
            </span>
            {g.consent && <span className="absolute left-3 top-3 rounded-full bg-canvas/85 px-2 py-0.5 text-[10px] text-iris">با رضایت‌نامه</span>}
          </motion.button>
        ))}
      </div>

      <div ref={sentinel} className="h-px" />
      <div className="mt-8 flex flex-col items-center gap-3 text-sm text-mute">
        <p>
          نمایش {faNum(visible.length)} از {faNum(list.length)} تصویر
        </p>
        {more && (
          <button onClick={() => setShown((s) => s + PAGE)} className="rounded-full border border-line px-6 py-3 font-bold text-fg">
            تصاویر بیشتر
          </button>
        )}
      </div>

      <AnimatePresence>
        {open !== null && list[open] && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[80] flex flex-col bg-fg/90 p-4 backdrop-blur-md"
            onClick={() => setOpen(null)}
            role="dialog"
            aria-label={list[open].title}
          >
            <div className="flex items-center justify-between text-canvas">
              <p className="text-sm">
                {list[open].title} <span className="opacity-60">· {faNum(open + 1)} / {faNum(list.length)}</span>
              </p>
              <button onClick={() => setOpen(null)} aria-label="بستن" className="rounded-full p-2 hover:bg-canvas/10">
                <X className="size-6" />
              </button>
            </div>
            <div className="relative flex flex-1 items-center justify-center" onClick={(e) => e.stopPropagation()}>
              <button onClick={() => step(-1)} aria-label="قبلی" className="absolute right-0 z-10 grid size-12 place-items-center rounded-full bg-canvas/10 text-canvas hover:bg-canvas/20">
                <ChevronRight className="size-6" />
              </button>
              <motion.div
                key={list[open].id}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                drag="x"
                dragConstraints={{ left: 0, right: 0 }}
                onDragEnd={(_, info) => Math.abs(info.offset.x) > 80 && step(info.offset.x < 0 ? 1 : -1)}
                className={`grid w-full max-w-3xl place-items-center overflow-hidden rounded-3xl ${RATIO[list[open].ratio]} max-h-[75svh]`}
                style={{ background: list[open].tone }}
              >
                <Tile item={list[open]} big />
              </motion.div>
              <button onClick={() => step(1)} aria-label="بعدی" className="absolute left-0 z-10 grid size-12 place-items-center rounded-full bg-canvas/10 text-canvas hover:bg-canvas/20">
                <ChevronLeft className="size-6" />
              </button>
            </div>
            <p className="pt-3 text-center text-xs text-canvas/60">{list[open].alt}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/** stand-in artwork until real photos are uploaded through the admin panel */
function Tile({ item, big }: { item: GalleryItem; big?: boolean }) {
  if (item.album === "before-after" && item.look) {
    return (
      <div className="grid size-full grid-cols-2">
        <div className="grid place-items-center border-l border-canvas/60 bg-fg/5">
          <span className="text-xs text-mute">قبل</span>
        </div>
        <div className="relative grid place-items-center">
          <GlassesSVG config={item.look} className={big ? "w-4/5" : "w-11/12"} />
          <span className="absolute bottom-2 text-xs text-mute">بعد</span>
        </div>
      </div>
    );
  }
  return item.look ? (
    <GlassesSVG config={item.look} className={`${big ? "w-2/3" : "w-3/4"} drop-shadow-[0_16px_18px_rgba(60,66,40,0.2)] transition duration-700 group-hover:scale-110`} />
  ) : null;
}
