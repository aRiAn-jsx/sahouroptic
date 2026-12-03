import { useLayoutEffect, useState, type RefObject } from "react";
import type { MotionValue } from "motion/react";
import styles from "./ScrollExperience.module.css";

export function FrameLeader({
  stage,
  art,
  port,
  point,
  lift,
  active,
}: {
  stage: RefObject<HTMLElement | null>;
  art: RefObject<SVGSVGElement | null>;
  port: RefObject<HTMLSpanElement | null>;
  point: readonly [number, number];
  lift: MotionValue<string>;
  active: boolean;
}) {
  const [line, setLine] = useState<{ x: number; y: number; path: string }>();

  useLayoutEffect(() => {
    const stageElement = stage.current;
    const artElement = art.current;
    const portElement = port.current;
    if (!active || !stageElement || !artElement || !portElement) return;

    const align = () => {
      const matrix = artElement.getScreenCTM();
      if (!matrix) return;
      const bounds = stageElement.getBoundingClientRect();
      const terminal = portElement.getBoundingClientRect();
      const anchor = new DOMPoint(...point).matrixTransform(matrix);
      const x = anchor.x - bounds.left;
      const y = anchor.y - bounds.top;
      const endX = terminal.left + terminal.width / 2 - bounds.left;
      const endY = terminal.top + terminal.height / 2 - bounds.top;
      const stacked = getComputedStyle(portElement).getPropertyValue("--port-stacked").trim() === "1";
      const path = stacked
        ? `M ${x} ${y} C ${x} ${y - 34}, ${endX} ${endY + 41}, ${endX} ${endY}`
        : `M ${x} ${y} C ${x + 54} ${y}, ${endX - 58} ${endY}, ${endX} ${endY}`;

      setLine({ x, y, path });
    };

    const observer = new ResizeObserver(align);
    observer.observe(stageElement);
    if (portElement.parentElement) observer.observe(portElement.parentElement);
    const unsubscribe = lift.on("change", align);
    align();
    return () => {
      observer.disconnect();
      unsubscribe();
    };
  }, [active, art, lift, point, port, stage]);

  if (!active || !line) return null;
  return (
    <svg className={styles.leader} aria-hidden="true" focusable="false">
      <path d={line.path} />
      <circle cx={line.x} cy={line.y} r="9" className={styles.halo} />
      <circle cx={line.x} cy={line.y} r="3.5" className={styles.marker} />
    </svg>
  );
}
