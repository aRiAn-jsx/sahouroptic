import { useEffect, type RefObject } from "react";
import type { MotionValue } from "motion/react";
import { FRAME_PARTS } from "./FrameAnatomy";

export function partAt(progress: number) {
  return Math.max(0, Math.min(FRAME_PARTS.length - 1, Math.floor((progress - .285) / .11)));
}

function stepProgress(index: number) {
  return index < 0 ? .225 : FRAME_PARTS[index]?.progress ?? .82;
}

export function useAnatomyScroll(
  stage: RefObject<HTMLElement | null>,
  progress: MotionValue<number>,
  jumpTo: (value: number) => void,
) {
  useEffect(() => {
    const element = stage.current;
    if (!element) return;

    let lastWheel = -Infinity;
    let wheelDirection = 0;
    let wheelClaimed = false;
    let touch: { x: number; y: number; part: number; stepped: boolean } | undefined;
    let destination: { index: number; time: number } | undefined;

    function activePart() {
      const value = progress.get();
      return value >= .29 && value < .75 ? partAt(value) : undefined;
    }

    function wheel(event: WheelEvent) {
      if (event.ctrlKey || event.defaultPrevented || Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return;

      const direction = Math.sign(event.deltaY);
      if (event.timeStamp - lastWheel > 155 || direction !== wheelDirection) wheelClaimed = false;
      lastWheel = event.timeStamp;
      wheelDirection = direction;

      if (wheelClaimed) {
        event.preventDefault();
        return;
      }

      const index = activePart();
      if (index === undefined || !event.cancelable || Math.abs(event.deltaY) < 3) return;
      const current = destination && event.timeStamp - destination.time < 400 ? destination.index : index;
      const next = current + direction;
      event.preventDefault();
      wheelClaimed = true;
      destination = { index: next, time: event.timeStamp };
      jumpTo(stepProgress(next));
    }

    function touchStart(event: TouchEvent) {
      const index = activePart();
      const point = event.touches[0];
      touch = index !== undefined && event.touches.length === 1
        ? { x: point.clientX, y: point.clientY, part: index, stepped: false }
        : undefined;
    }

    function touchMove(event: TouchEvent) {
      if (!touch || event.touches.length !== 1 || !event.cancelable) return;
      const point = event.touches[0];
      const delta = touch.y - point.clientY;
      if (Math.abs(delta) < 8 || Math.abs(delta) <= Math.abs(point.clientX - touch.x)) return;
      event.preventDefault();
      if (touch.stepped || Math.abs(delta) < 28) return;
      touch.stepped = true;
      jumpTo(stepProgress(touch.part + Math.sign(delta)));
    }

    function touchEnd() { touch = undefined; }

    element.addEventListener("wheel", wheel, { passive: false });
    element.addEventListener("touchstart", touchStart, { passive: true });
    element.addEventListener("touchmove", touchMove, { passive: false });
    element.addEventListener("touchend", touchEnd);
    element.addEventListener("touchcancel", touchEnd);
    return () => {
      element.removeEventListener("wheel", wheel);
      element.removeEventListener("touchstart", touchStart);
      element.removeEventListener("touchmove", touchMove);
      element.removeEventListener("touchend", touchEnd);
      element.removeEventListener("touchcancel", touchEnd);
    };
  }, [jumpTo, progress, stage]);
}
