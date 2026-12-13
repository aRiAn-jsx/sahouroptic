"use client";

import { useEffect, useRef } from "react";
import styles from "./landing.module.css";

type Speck = {
  x: number;
  y: number;
  dx: number;
  dy: number;
  vx: number;
  vy: number;
  size: number;
  light: boolean;
};

export function HeroParticles() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const hero = canvas?.parentElement;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !hero || !ctx) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const points: Speck[] = [];
    let pointer: { x: number; y: number } | null = null;
    let width = 0,
      height = 0,
      frame = 0,
      last = 0;

    // Integrate a damped spring in small steps, then sleep once the field settles.
    const draw = (now: number) => {
      frame = 0;
      const elapsed = Math.min(3, (now - last) * 0.06);
      last = now;
      const steps = Math.max(1, Math.ceil(elapsed));
      const dt = elapsed / steps;
      const damping = Math.pow(0.82, dt);
      const radius = Math.min(155, width * 0.29);
      let moving = false;
      ctx.clearRect(0, 0, width, height);

      for (const p of points) {
        const x = pointer ? p.x - pointer.x : 0;
        const y = pointer ? p.y - pointer.y : 0;
        const distance = Math.max(1, Math.hypot(x, y));
        const influence = pointer ? Math.max(0, 1 - distance / radius) : 0;
        const force = (radius * 0.42 * influence ** 2) / distance;
        const tx = (x - y * 0.38) * force;
        const ty = (y + x * 0.38) * force;

        for (let n = 0; n < steps; n++) {
          p.vx = (p.vx + (tx - p.dx) * 0.084 * dt) * damping;
          p.vy = (p.vy + (ty - p.dy) * 0.084 * dt) * damping;
          p.dx += p.vx * dt;
          p.dy += p.vy * dt;
        }
        if (
          Math.abs(tx - p.dx) +
            Math.abs(ty - p.dy) +
            Math.abs(p.vx) +
            Math.abs(p.vy) >
          0.04
        ) {
          moving = true;
        } else {
          p.dx = tx;
          p.dy = ty;
          p.vx = p.vy = 0;
        }
        ctx.fillStyle = p.light ? "#fffceb" : "#244436";
        ctx.globalAlpha = (p.light ? 0.36 : 0.21) + influence * 0.57;
        ctx.beginPath();
        ctx.arc(
          p.x + p.dx,
          p.y + p.dy,
          p.size + influence * 1.15,
          0,
          2 * Math.PI,
        );
        ctx.fill();
      }
      if (moving) frame = requestAnimationFrame(draw);
    };

    const wake = () => {
      if (frame) return;
      last = performance.now() - 16;
      frame = requestAnimationFrame(draw);
    };
    const resize = () => {
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      const scale = Math.min(window.devicePixelRatio, 2);
      canvas.width = width * scale;
      canvas.height = height * scale;
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
      points.length = 0;
      pointer = null;
      const spacing = Math.max(32, Math.sqrt((width * height) / 1200));
      for (let y = 0; y < height; y += spacing) {
        for (let x = 0; x < width; x += spacing) {
          points.push({
            x: x + Math.random() * spacing,
            y: y + Math.random() * spacing,
            dx: 0,
            dy: 0,
            vx: 0,
            vy: 0,
            size: 0.5 + Math.random() * 0.93,
            light: Math.random() > 0.3,
          });
        }
      }
      wake();
    };
    const move = (event: PointerEvent) => {
      if (reduced.matches || event.pointerType === "touch") return;
      const rect = canvas.getBoundingClientRect();
      pointer = { x: event.clientX - rect.left, y: event.clientY - rect.top };
      wake();
    };
    const clear = () => {
      if (!pointer) return;
      pointer = null;
      wake();
    };
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    reduced.addEventListener("change", resize);
    hero.addEventListener("pointermove", move);
    hero.addEventListener("pointerleave", clear);
    hero.addEventListener("pointercancel", clear);
    window.addEventListener("blur", clear);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      reduced.removeEventListener("change", resize);
      hero.removeEventListener("pointermove", move);
      hero.removeEventListener("pointerleave", clear);
      hero.removeEventListener("pointercancel", clear);
      window.removeEventListener("blur", clear);
    };
  }, []);

  return <canvas ref={ref} className={styles.particles} aria-hidden="true" />;
}
