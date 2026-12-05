"use client";

import { useEffect, useState } from "react";
import { extras } from "@/content/site";
import s from "./y2k.module.css";

// Decorative hit counter: counterStart + this browser's own visits (kept in localStorage).
// A real, shared count needs a small backend (for example a KV store or a database row).
export default function HitCounter() {
  const [n, setN] = useState(extras.counterStart);

  useEffect(() => {
    let visits = 1;
    try {
      visits = Number(localStorage.getItem("y2k-visits") || "0") + 1;
      localStorage.setItem("y2k-visits", String(visits));
    } catch {}
    // eslint-disable-next-line react-hooks/set-state-in-effect -- reads browser storage after hydration
    setN(extras.counterStart + visits);
  }, []);

  const digits = String(n).padStart(6, "0").split("");
  return (
    <p className={s.counter}>
      you are visitor
      <span className={s.digits} aria-label={String(n)}>
        {digits.map((d, i) => (
          <span key={i} aria-hidden="true">
            {d}
          </span>
        ))}
      </span>
    </p>
  );
}
