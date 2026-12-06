"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronDown, Grid2X2 } from "lucide-react";
import { modelNumber, type ShowroomProduct } from "./productsData";
import styles from "./landing.module.css";

export function LeftGlassRail({ products, active, onSelect, onOpen }: {
  products: ShowroomProduct[];
  active: number;
  onSelect: (index: number) => void;
  onOpen: () => void;
}) {
  const listRef = useRef<HTMLDivElement>(null);
  const [atEnd, setAtEnd] = useState(false);

  function syncScrollState() {
    const el = listRef.current;
    if (!el) return;
    if (el.scrollHeight > el.clientHeight + 4) {
      setAtEnd(el.scrollTop + el.clientHeight >= el.scrollHeight - 4);
    } else if (el.scrollWidth > el.clientWidth + 4) {
      setAtEnd(el.scrollLeft + el.clientWidth >= el.scrollWidth - 4);
    } else {
      setAtEnd(false);
    }
  }

  function handleScrollArrow() {
    const el = listRef.current;
    if (!el) return;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const behavior: ScrollBehavior = reduceMotion ? "auto" : "smooth";

    if (el.scrollHeight > el.clientHeight + 4) {
      el.scrollTo({ top: atEnd ? 0 : el.scrollHeight, behavior });
    } else if (el.scrollWidth > el.clientWidth + 4) {
      el.scrollTo({ left: atEnd ? 0 : el.scrollWidth, behavior });
    }
  }

  useEffect(() => {
    const el = listRef.current;
    if (!el) return;
    const target = el.children[active] as HTMLElement | undefined;
    if (!target) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const behavior: ScrollBehavior = reduceMotion ? "auto" : "smooth";

    if (el.scrollHeight > el.clientHeight + 4) {
      const top = target.offsetTop;
      const bottom = top + target.offsetHeight;
      if (top < el.scrollTop) {
        el.scrollTo({ top, behavior });
      } else if (bottom > el.scrollTop + el.clientHeight) {
        el.scrollTo({ top: bottom - el.clientHeight, behavior });
      }
    } else if (el.scrollWidth > el.clientWidth + 4) {
      const left = target.offsetLeft;
      const right = left + target.offsetWidth;
      if (left < el.scrollLeft) {
        el.scrollTo({ left, behavior });
      } else if (right > el.scrollLeft + el.clientWidth) {
        el.scrollTo({ left: right - el.clientWidth, behavior });
      }
    }
  }, [active]);

  return (
    <div className={styles.rail} role="group" aria-label="انتخاب فریم">
      <button type="button" className={styles.collection} onClick={onOpen} aria-haspopup="dialog" aria-controls="top-ten-sheet">
        <Grid2X2 size={19} />
        <span lang="en">TOP 10</span>
      </button>
      <div
        ref={listRef}
        className={styles.railNumbers}
        dir="ltr"
        onScroll={syncScrollState}
      >
        {products.map((product, index) => (
          <button key={product.slug} type="button" aria-label={product.name} aria-pressed={index === active} onClick={() => onSelect(index)}>
            {modelNumber(index)}
          </button>
        ))}
      </div>
      {products.length > 5 && (
        <button
          type="button"
          className={styles.railScrollBtn}
          data-end={atEnd ? "true" : "false"}
          aria-label={atEnd ? "بازگشت به موارد ابتدایی" : "اسکرول به موارد بعدی"}
          onClick={handleScrollArrow}
        >
          <ChevronDown size={16} strokeWidth={2.2} aria-hidden="true" />
        </button>
      )}
    </div>
  );
}
