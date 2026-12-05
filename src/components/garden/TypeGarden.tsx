"use client";

import { useEffect, useRef } from "react";
import { Garden, type GardenOptions } from "./engine";

interface Props {
  className?: string;
  options?: GardenOptions;
  /** Render a hidden text field so phone keyboards can type into the garden. */
  withInput?: boolean;
  label?: string;
  /** CSS custom property holding the font family for the letters. */
  fontVar?: string;
  onReady?: (g: Garden) => void;
}

export default function TypeGarden({ className, options, withInput = true, label = "Type to grow a garden", fontVar = "--font-playfair", onReady }: Props) {
  const cv = useRef<HTMLCanvasElement>(null);
  const inp = useRef<HTMLInputElement>(null);
  const opts = useRef(options);
  const ready = useRef(onReady);
  useEffect(() => {
    opts.current = options;
    ready.current = onReady;
  });

  useEffect(() => {
    if (!cv.current) return;
    const v = getComputedStyle(document.documentElement).getPropertyValue(fontVar).trim();
    const o = opts.current || {};
    const g = new Garden(cv.current, withInput ? inp.current : null, {
      ...o,
      font: o.font || `${v || '"Playfair Display"'}, Georgia, serif`,
      // always call the latest callbacks
      onEnter: o.onEnter ? () => opts.current?.onEnter?.() : undefined,
      onUserType: () => opts.current?.onUserType?.(),
    });
    ready.current?.(g);
    return () => g.destroy();
  }, [withInput, fontVar]);

  return (
    <>
      <canvas ref={cv} className={className} style={{ display: "block", width: "100%", height: "100%", touchAction: "none" }} aria-hidden="true" />
      {withInput && (
        <input
          ref={inp}
          aria-label={label}
          autoCapitalize="off"
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          style={{ position: "fixed", left: 0, top: 0, width: 1, height: 1, margin: 0, padding: 0, border: 0, opacity: 0, fontSize: 16, color: "transparent", background: "transparent", caretColor: "transparent", pointerEvents: "none" }}
        />
      )}
    </>
  );
}
