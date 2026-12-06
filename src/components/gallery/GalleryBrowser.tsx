"use client";

import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import { motion, useReducedMotion } from "motion/react";
import { ChevronLeft, ChevronRight, Maximize2, ShieldCheck, X } from "lucide-react";
import { ALBUMS, GALLERY, type AlbumId, type GalleryItem } from "@/lib/content";
import { faNum } from "@/lib/format";
import { GlassesSVG } from "../GlassesSVG";
import surface from "../ui/light-reflection.module.css";
import styles from "./gallery.module.css";

const PAGE = 18;
const FILTERS = [{ id: "all", fa: "همه" }, ...ALBUMS] as const;
const COUNTS = Object.fromEntries(FILTERS.map(({ id }) => [id, id === "all" ? GALLERY.length : GALLERY.filter((item) => item.album === id).length]));

export function GalleryBrowser({ initialAlbum }: { initialAlbum?: AlbumId }) {
  const [album, setAlbum] = useState<AlbumId | "all">(initialAlbum ?? "all");
  const [shown, setShown] = useState(PAGE);
  const [open, setOpen] = useState<number | null>(null);
  const sentinel = useRef<HTMLDivElement>(null);
  const opener = useRef<HTMLButtonElement>(null);
  const list = album === "all" ? GALLERY : GALLERY.filter((item) => item.album === album);
  const visible = list.slice(0, shown);
  const more = shown < list.length;
  const total = list.length;

  useEffect(() => {
    const element = sentinel.current;
    if (!element || !more || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) setShown(Math.min(shown + PAGE, total));
    }, { rootMargin: "300px" });
    observer.observe(element);
    return () => observer.disconnect();
  }, [more, total, shown]);

  function pick(id: typeof album) {
    if (id === album) return;
    setAlbum(id);
    setShown(PAGE);
  }

  function close() {
    setOpen(null);
    requestAnimationFrame(() => opener.current?.focus({ preventScroll: true }));
  }

  return (
    <div>
      <div className={styles.filters} role="group" aria-label="فیلتر آلبوم‌ها">
        {FILTERS.map(({ id, fa }) => (
          <button key={id} type="button" aria-pressed={album === id} onClick={() => pick(id)}>
            {fa} <span>{faNum(COUNTS[id])}</span>
          </button>
        ))}
      </div>
      {album === "before-after" && (
        <p className={styles.consent}><ShieldCheck size={19} aria-hidden="true" /> انتشار تصاویر واقعی قبل و بعد با رضایت کتبی و بدون نمایش هویت انجام می‌شود.</p>
      )}
      <div className={styles.grid}>
        {visible.map((item, index) => (
          <button key={item.id} type="button" className={styles.tile} data-ratio={item.ratio}
            style={{ "--tile-tone": item.tone, "--tile-delay": `${(index % 8) * 32}ms` } as CSSProperties}
            aria-haspopup="dialog" aria-label={item.alt}
            onClick={(event) => { opener.current = event.currentTarget; setOpen(index); }}>
            <span className={styles.tileImage} aria-hidden="true">
              <TileArt item={item} />
              <span className={surface.reflection} />
            </span>
            <span className={styles.tileCaption}>
              <span>{item.title}</span><Maximize2 size={16} aria-hidden="true" />
            </span>
          </button>
        ))}
      </div>
      <div ref={sentinel} />
      <div className={styles.loadMore}>
        <p role="status">نمایش {faNum(visible.length)} از {faNum(total)} تصویر</p>
        {more && <button type="button" onClick={() => setShown(Math.min(shown + PAGE, total))}>تصاویر بیشتر</button>}
      </div>
      {open !== null && (
        <GalleryLightbox item={list[open]} index={open} total={total} onClose={close}
          onStep={(direction) => setOpen((index) => index === null ? null : (index + direction + total) % total)} />
      )}
    </div>
  );
}

function GalleryLightbox({ item, index, total, onClose, onStep }: {
  item: GalleryItem; index: number; total: number; onClose: () => void; onStep: (direction: number) => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const reduced = useReducedMotion();
  useEffect(() => {
    const node = dialog.current;
    if (!node) return;
    node.showModal();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      node.close();
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  function navigate(event: KeyboardEvent<HTMLDialogElement>) {
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      event.preventDefault();
      onStep(event.key === "ArrowLeft" ? 1 : -1);
    }
  }

  return (
    <dialog ref={dialog} className={styles.dialog} aria-labelledby="gallery-image-title" onKeyDown={navigate}
      onCancel={(event) => { event.preventDefault(); onClose(); }}
      onClick={(event) => { if (event.currentTarget === event.target) onClose(); }}>
      <div className={styles.dialogPanel}>
        <div className={styles.dialogHeader}>
          <h2 id="gallery-image-title" aria-live="polite">{item.title}</h2>
          <button type="button" onClick={onClose} aria-label="بستن" autoFocus><X size={21} aria-hidden="true" /></button>
        </div>
        <div className={styles.dialogStage}>
          <motion.div key={item.id} className={styles.dialogImage} style={{ "--tile-tone": item.tone } as CSSProperties} data-ratio={item.ratio}
            initial={reduced ? false : { opacity: 0, scale: .975 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: reduced ? 0 : .27 }}
            drag="x" dragConstraints={{ left: 0, right: 0 }} dragMomentum={false}
            onDragEnd={(_, info) => { if (Math.abs(info.offset.x) > 65) onStep(info.offset.x < 0 ? 1 : -1); }}>
            <TileArt item={item} />
          </motion.div>
        </div>
        <div className={styles.dialogFooter}>
          <button type="button" onClick={() => onStep(-1)} aria-label="تصویر قبلی"><ChevronRight size={22} aria-hidden="true" /></button>
          <p>تصویر {faNum(index + 1)} از {faNum(total)}</p>
          <button type="button" onClick={() => onStep(1)} aria-label="تصویر بعدی"><ChevronLeft size={22} aria-hidden="true" /></button>
        </div>
      </div>
    </dialog>
  );
}

function TileArt({ item }: { item: GalleryItem }) {
  if (!item.look) return null;

  const frame = <GlassesSVG config={item.look} className={styles.frame} />;
  if (item.album !== "before-after") return frame;

  return (
    <span className={styles.comparison}>
      <span>قبل</span>
      <span>{frame}<span>بعد</span></span>
    </span>
  );
}
