"use client";

import { useEffect } from "react";

/**
 * Page-wide, render-free effects:
 *  - scroll reveals: every [data-reveal] element gets data-in when it scrolls into view
 *  - specular chrome: [data-spec] elements get --mx/--my as the pointer moves over them,
 *    so the highlight band on chrome buttons and type follows the cursor.
 */
export default function ChromeEffects() {
  useEffect(() => {
    const root = document.documentElement;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // ---- reveals ----
    let io: IntersectionObserver | null = null;
    if (!reduce && "IntersectionObserver" in window) {
      root.dataset.reveal = "on";
      io = new IntersectionObserver(
        (entries) => {
          for (const e of entries) {
            if (e.isIntersecting) {
              (e.target as HTMLElement).dataset.in = "";
              io?.unobserve(e.target);
            }
          }
        },
        { rootMargin: "0px 0px -12% 0px", threshold: 0.08 }
      );
      document.querySelectorAll("[data-reveal]").forEach((el) => io!.observe(el));
    }

    // ---- specular ----
    let raf = 0;
    let last: PointerEvent | null = null;
    const apply = () => {
      raf = 0;
      if (!last) return;
      const el = (last.target as Element | null)?.closest?.("[data-spec]") as HTMLElement | null;
      if (!el) return;
      const r = el.getBoundingClientRect();
      el.style.setProperty("--mx", ((last.clientX - r.left) / r.width).toFixed(3));
      el.style.setProperty("--my", ((last.clientY - r.top) / r.height).toFixed(3));
    };
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      last = e;
      if (!raf) raf = requestAnimationFrame(apply);
    };
    if (!reduce) window.addEventListener("pointermove", move, { passive: true });

    return () => {
      io?.disconnect();
      delete root.dataset.reveal;
      window.removeEventListener("pointermove", move);
      cancelAnimationFrame(raf);
    };
  }, []);

  return null;
}
