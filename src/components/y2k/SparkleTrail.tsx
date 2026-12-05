"use client";

import { useEffect, useRef } from "react";
import s from "./y2k.module.css";

const COLORS = ["#ff4fa3", "#ffffff", "#9ad8ff", "#c9b6ff", "#ffd34f"];
const MAX = 80;

interface P { x: number; y: number; vx: number; vy: number; r: number; life: number; t: number; c: string; rot: number }

// Little four-point stars that follow the cursor (or a finger). Off under prefers-reduced-motion.
export default function SparkleTrail() {
  const cv = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const c = cv.current;
    if (!c || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const g = c.getContext("2d")!;
    const ps: P[] = [];
    let raf = 0, last = 0, lx = -1, ly = -1, W = 0, H = 0;

    const size = () => {
      const d = window.devicePixelRatio || 1;
      W = window.innerWidth; H = window.innerHeight;
      c.width = Math.round(W * d); c.height = Math.round(H * d);
      g.setTransform(d, 0, 0, d, 0, 0);
    };
    size();

    const spawn = (x: number, y: number) => {
      const dist = lx < 0 ? 99 : Math.hypot(x - lx, y - ly);
      if (dist < 9) return;
      lx = x; ly = y;
      const n = Math.min(3, 1 + Math.floor(dist / 30));
      for (let i = 0; i < n; i++) {
        if (ps.length >= MAX) ps.shift();
        ps.push({ x: x + (Math.random() - 0.5) * 10, y: y + (Math.random() - 0.5) * 10, vx: (Math.random() - 0.5) * 0.6, vy: 0.2 + Math.random() * 0.6,
          r: 3 + Math.random() * 6, life: 600 + Math.random() * 600, t: 0, c: COLORS[Math.floor(Math.random() * COLORS.length)], rot: Math.random() * Math.PI });
      }
      if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); }
    };

    const star = (p: P, k: number) => {
      const r = p.r * (k < 0.2 ? k / 0.2 : 1 - (k - 0.2) / 0.8 * 0.6);
      g.save();
      g.translate(p.x, p.y); g.rotate(p.rot);
      g.globalAlpha = 1 - k;
      g.beginPath();
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2, rr = i % 2 ? r * 0.28 : r;
        if (i) g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); else g.moveTo(rr, 0);
      }
      g.closePath();
      g.fillStyle = p.c;
      g.shadowColor = p.c === "#ffffff" ? "#ff8cc6" : p.c;
      g.shadowBlur = 6;
      g.fill();
      g.restore();
    };

    const tick = (now: number) => {
      const dt = Math.min(48, now - last); last = now;
      g.clearRect(0, 0, W, H);
      for (let i = ps.length - 1; i >= 0; i--) {
        const p = ps[i];
        p.t += dt;
        if (p.t >= p.life) { ps.splice(i, 1); continue; }
        p.x += p.vx * dt * 0.06; p.y += p.vy * dt * 0.06; p.rot += dt * 0.002;
        star(p, p.t / p.life);
      }
      raf = ps.length ? requestAnimationFrame(tick) : 0;
    };

    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" && e.buttons === 0 && e.type === "pointermove") return;
      spawn(e.clientX, e.clientY);
    };
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerdown", move, { passive: true });
    window.addEventListener("resize", size);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerdown", move);
      window.removeEventListener("resize", size);
    };
  }, []);

  return <canvas ref={cv} className={s.trail} aria-hidden="true" />;
}
