"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { site } from "@/content/site";
import type { Garden } from "../garden/engine";
import CardBack from "./CardBack";
import CardFront from "./CardFront";
import s from "./card.module.css";

// invisible letters the bouquet grows from; fewer letters = a tighter, fuller cluster
const BOUQUET = "ros";

export default function IdCard() {
  const [flipped, setFlipped] = useState(false);
  const garden = useRef<Garden | null>(null);
  const idle = useRef<number | null>(null);
  const tilt = useRef<HTMLDivElement>(null);

  // pointer tilt + holographic foil shift (written straight to CSS vars, no re-render)
  const setTilt = (mx: number, my: number, on: boolean) => {
    const el = tilt.current;
    if (!el) return;
    el.style.setProperty("--mx", mx.toFixed(3));
    el.style.setProperty("--my", my.toFixed(3));
    el.style.setProperty("--rx", on ? `${((0.5 - my) * 16).toFixed(2)}deg` : "0deg");
    el.style.setProperty("--ry", on ? `${((mx - 0.5) * 16).toFixed(2)}deg` : "0deg");
    el.dataset.tilting = on ? "1" : "";
  };
  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse" && e.buttons === 0) return; // touch: only while dragging
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const r = e.currentTarget.getBoundingClientRect();
    setTilt((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height, true);
  };
  const onLeave = () => setTilt(0.5, 0.5, false);

  const onGarden = useCallback((g: Garden) => {
    garden.current = g;
    g.fillInstant(BOUQUET);
    g.setRunning(false);
  }, []);

  // regrow the bouquet each time the back turns to face you; rest it when hidden
  useEffect(() => {
    const g = garden.current;
    if (!g) return;
    if (idle.current) clearTimeout(idle.current);
    if (flipped) {
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      g.clear();
      if (reduce) {
        // draw one still frame of the full bouquet, then stop: no growth, wobble or sparkles
        g.fillInstant(BOUQUET);
        g.renderStill();
      } else {
        g.setRunning(true);
        window.setTimeout(() => g.typeText(BOUQUET, 110), 350);
      }
    } else {
      idle.current = window.setTimeout(() => g.setRunning(false), 1000);
    }
  }, [flipped]);

  const toggle = () => setFlipped((f) => !f);

  return (
    <figure className={s.wrap}>
      <div className={s.scene} onPointerMove={onMove} onPointerLeave={onLeave} onPointerUp={(e) => e.pointerType !== "mouse" && onLeave()}>
        <div ref={tilt} className={s.tilt}>
          {/* pointer shortcut only; the flip button below is the keyboard and screen-reader path */}
          <div id="id-card" className={`${s.card} ${flipped ? s.flipped : ""}`} onClick={toggle}>
            <CardFront inactive={flipped} />
            <CardBack onGarden={onGarden} inactive={!flipped} />
          </div>
        </div>
      </div>
      <figcaption className={s.caption}>
        <span className={s.side}>{flipped ? "Back" : "Frontage"}</span>
        <button type="button" className={s.hint} aria-pressed={flipped} aria-controls="id-card" onClick={toggle}>
          <svg className={s.hintIcon} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
            <path d="M4 12a8 8 0 0 1 13.7-5.6M20 4v4.5h-4.5M20 12a8 8 0 0 1-13.7 5.6M4 20v-4.5h4.5" />
          </svg>
          click to flip<span className="sr-only"> the card</span>
        </button>
        {/* On narrow screens the card's printed text is too small to read, so repeat it at a readable size.
            Screen readers already get it from the card itself. */}
        <dl className={s.details} aria-hidden="true">
          <div><dt>Name</dt><dd>{site.name}</dd></div>
          <div><dt>Major</dt><dd>{site.major}</dd></div>
          <div><dt>University</dt><dd>{site.university}</dd></div>
          <div><dt>Class of</dt><dd>{site.classOf}</dd></div>
        </dl>
      </figcaption>
    </figure>
  );
}
