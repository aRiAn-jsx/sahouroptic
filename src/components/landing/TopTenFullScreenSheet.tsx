"use client";

import { useRef, type RefObject } from "react";
import { X } from "lucide-react";
import { ProductShowcase } from "./ProductShowcase";
import type { ShowroomProduct } from "./productsData";
import styles from "./landing.module.css";

export function TopTenFullScreenSheet({ dialog, products, active, onPreview, onAdd }: {
  dialog: RefObject<HTMLDialogElement | null>;
  products: ShowroomProduct[];
  active: number;
  onPreview: (index: number) => void;
  onAdd: (product: ShowroomProduct) => void;
}) {
  const swipeStart = useRef<number | null>(null);

  return (
    <dialog ref={dialog} id="top-ten-sheet" data-collection className={styles.sheet} aria-labelledby="collection-title" onClick={(event) => {
      if (event.target === event.currentTarget) dialog.current?.close();
    }}>
      <div className={styles.sheetContent}>
        <div
          className={styles.sheetHeading}
          onTouchStart={(event) => { swipeStart.current = event.touches[0].clientY; }}
          onTouchCancel={() => { swipeStart.current = null; }}
          onTouchEnd={(event) => {
            const start = swipeStart.current;
            swipeStart.current = null;
            if (start !== null && event.changedTouches[0].clientY - start > 60) dialog.current?.close();
          }}
        >
          <div>
            <p className={styles.kicker} lang="en">Sahour Optic</p>
            <h2 id="collection-title">ده فریم منتخب</h2>
          </div>
          <button type="button" onClick={() => dialog.current?.close()} aria-label="بستن مجموعه"><X size={24} /></button>
        </div>
        <ProductShowcase products={products} active={active} onPreview={onPreview} onAdd={onAdd} />
      </div>
    </dialog>
  );
}
