"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { ChromeHeart } from "./Bits";
import s from "./HeroCanvas.module.css";

/** CSS/SVG stand-in: shown while three.js loads, and kept when WebGL is unavailable. */
function Fallback() {
  return (
    <div className={s.fallback} aria-hidden="true">
      <div className={s.charm}>
        <span className={s.chain} />
        <ChromeHeart className={s.heart} />
      </div>
    </div>
  );
}

// three.js is large: load it in its own chunk, in the browser only, after the page's HTML is up.
const HeroScene = dynamic(() => import("./HeroScene"), { ssr: false, loading: () => <Fallback /> });

function hasWebGL() {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

export default function HeroCanvas() {
  const box = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<"pending" | "gl" | "fallback">("pending");
  const [still, setStill] = useState(false);
  const [active, setActive] = useState(true);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    // eslint-disable-next-line react-hooks/set-state-in-effect -- browser-only capability checks
    setStill(reduce.matches);
    setMode(hasWebGL() ? "gl" : "fallback");
    const onChange = () => setStill(reduce.matches);
    reduce.addEventListener("change", onChange);

    // stop rendering frames while the hero is scrolled out of view
    // (both the hero being on screen and the tab being visible are required)
    const el = box.current;
    let inView = true;
    const sync = () => setActive(inView && document.visibilityState === "visible");
    let io: IntersectionObserver | null = null;
    if (el && "IntersectionObserver" in window) {
      io = new IntersectionObserver(([e]) => {
        inView = e.isIntersecting;
        sync();
      }, { threshold: 0 });
      io.observe(el);
    }
    const onVis = sync;
    document.addEventListener("visibilitychange", onVis);
    return () => {
      reduce.removeEventListener("change", onChange);
      io?.disconnect();
      document.removeEventListener("visibilitychange", onVis);
    };
  }, []);

  return (
    <div ref={box} className={s.box} data-scene={mode} data-active={active ? "1" : "0"}>
      {mode === "gl" ? <HeroScene active={active} still={still} /> : <Fallback />}
    </div>
  );
}
