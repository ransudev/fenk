"use client";

import { useEffect, useRef } from "react";
import { ChromeButterfly, ChromeDaisy, ChromeHeart, ChromeStar, Sparkle } from "../chrome/Bits";
import s from "./ScrollWorld.module.css";

type Kind = "star" | "heart" | "fly" | "daisy" | "spark";
type Item = {
  k: Kind;
  x: number; // left edge, % of viewport width
  y: number; // where in the vertical loop it starts, 0..1
  d: number; // depth: scroll speed relative to the page (<1 far behind, >1 rushing past in front)
  w: number; // width, px
  r: number; // resting tilt, deg
  spin: number; // extra turn per 1000px scrolled, deg
  pink?: boolean;
  desk?: boolean; // desktop only
};

// far layer: small, slow, drifting behind the content
const BACK: Item[] = [
  { k: "star", x: 4, y: 0.08, d: 0.25, w: 34, r: 12, spin: 40, pink: true },
  { k: "spark", x: 18, y: 0.55, d: 0.15, w: 22, r: 0, spin: 90 },
  { k: "heart", x: 92, y: 0.3, d: 0.4, w: 46, r: -14, spin: -30, pink: false },
  { k: "fly", x: 80, y: 0.78, d: 0.32, w: 58, r: 10, spin: 20, pink: true },
  { k: "daisy", x: 2, y: 0.62, d: 0.45, w: 52, r: 0, spin: 120, pink: true, desk: true },
  { k: "spark", x: 70, y: 0.12, d: 0.2, w: 18, r: 0, spin: -80, desk: true },
  { k: "star", x: 56, y: 0.92, d: 0.35, w: 28, r: -20, spin: -60, desk: true },
  { k: "heart", x: 34, y: 0.4, d: 0.22, w: 26, r: 18, spin: 30, desk: true },
  { k: "spark", x: 95, y: 0.6, d: 0.28, w: 20, r: 0, spin: 70 },
  { k: "daisy", x: 88, y: 0.02, d: 0.5, w: 40, r: 0, spin: -110, desk: true },
  { k: "fly", x: 10, y: 0.3, d: 0.55, w: 44, r: -16, spin: -25, desk: true },
];

// near layer: big, out of focus, rushing past the camera at the edges of the screen
const FRONT: Item[] = [
  { k: "heart", x: -4, y: 0.2, d: 1.7, w: 130, r: -18, spin: 50, pink: true },
  { k: "star", x: 90, y: 0.65, d: 1.5, w: 120, r: 14, spin: -70 },
  { k: "fly", x: 88, y: 0.05, d: 1.9, w: 150, r: 12, spin: 30, desk: true },
  { k: "daisy", x: -3, y: 0.85, d: 1.6, w: 110, r: 0, spin: 140, pink: true, desk: true },
];

function Shape({ it }: { it: Item }) {
  switch (it.k) {
    case "star":
      return <ChromeStar pink={it.pink} />;
    case "heart":
      return <ChromeHeart pink={it.pink ?? true} />;
    case "fly":
      return <ChromeButterfly pink={it.pink} />;
    case "daisy":
      return <ChromeDaisy pink={it.pink} />;
    default:
      return <Sparkle />;
  }
}

const wrap = (v: number, m: number) => ((v % m) + m) % m;

/**
 * The page as a little world you travel through. Chrome charms float at two depths:
 * a far layer that drifts slowly behind the content and a near layer that rushes past
 * the camera, both lagging slightly behind the real scroll so the motion feels floaty.
 * It also publishes how far you've scrolled out of the hero (--hp on #top) and how fast
 * you're scrolling (--vel on every [data-vel] element) so other pieces can react.
 */
export default function ScrollWorld() {
  const back = useRef<HTMLDivElement>(null);
  const front = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const els = [
      ...Array.from(back.current?.children ?? []).map((el, i) => ({ el: el as HTMLElement, it: BACK[i], near: false })),
      ...Array.from(front.current?.children ?? []).map((el, i) => ({ el: el as HTMLElement, it: FRONT[i], near: true })),
    ];
    const hero = document.getElementById("top");
    let velEls = Array.from(document.querySelectorAll<HTMLElement>("[data-vel]"));

    let cur = window.scrollY;
    let target = cur;
    let vel = 0;
    let px = 0, py = 0, cpx = 0, cpy = 0;
    let vh = window.innerHeight;
    let raf = 0;

    const draw = () => {
      for (const { el, it, near } of els) {
        const span = vh + it.w * 2;
        const y = wrap(it.y * span - cur * it.d, span) - it.w;
        const x = cpx * it.d * 18;
        const stretch = near ? 1 + Math.min(Math.abs(vel) / 60, 0.45) : 1;
        el.style.transform = `translate3d(${x.toFixed(1)}px, ${(y + cpy * it.d * 12).toFixed(1)}px, 0) rotate(${(it.r + (cur / 1000) * it.spin).toFixed(1)}deg) scaleY(${stretch.toFixed(3)})`;
      }
      if (hero) {
        const hp = Math.min(Math.max(cur / Math.max(hero.offsetHeight, 1), 0), 1);
        hero.style.setProperty("--hp", hp.toFixed(4));
      }
      const v = Math.max(-1, Math.min(1, vel / 40)).toFixed(3);
      for (const el of velEls) el.style.setProperty("--vel", v);
    };

    const tick = () => {
      raf = 0;
      const prev = cur;
      cur += (target - cur) * 0.12;
      if (Math.abs(target - cur) < 0.3) cur = target;
      vel += (cur - prev - vel) * 0.25;
      cpx += (px - cpx) * 0.08;
      cpy += (py - cpy) * 0.08;
      draw();
      const moving = cur !== target || Math.abs(vel) > 0.05 || Math.abs(px - cpx) > 0.002 || Math.abs(py - cpy) > 0.002;
      if (moving) raf = requestAnimationFrame(tick);
      else if (vel !== 0) {
        vel = 0;
        draw();
      }
    };
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };

    const onScroll = () => {
      target = window.scrollY;
      kick();
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      px = e.clientX / window.innerWidth - 0.5;
      py = e.clientY / window.innerHeight - 0.5;
      kick();
    };
    const onResize = () => {
      vh = window.innerHeight;
      velEls = Array.from(document.querySelectorAll<HTMLElement>("[data-vel]"));
      draw();
    };

    draw();
    if (reduce) return;
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("resize", onResize);
      cancelAnimationFrame(raf);
    };
  }, []);

  const render = (items: Item[]) =>
    items.map((it, i) => (
      <div key={i} className={`${s.item} ${it.desk ? s.desk : ""}`} style={{ left: `${it.x}%`, width: it.w }}>
        <Shape it={it} />
      </div>
    ));

  return (
    <>
      <div ref={back} className={`${s.layer} ${s.back}`} aria-hidden="true">
        {render(BACK)}
      </div>
      <div ref={front} className={`${s.layer} ${s.front}`} aria-hidden="true">
        {render(FRONT)}
      </div>
    </>
  );
}
