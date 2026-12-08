"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { site } from "@/content/site";
import { REPLAY_EVENT } from "../Intro";
import { Icon } from "../chrome/Bits";
import s from "./ControlStrip.module.css";

/** The page as a playlist: every section is a "track", named like a file on a 2003 desktop. */
const TRACKS = [
  { id: "top", label: "home", file: "home.exe" },
  { id: "about", label: "about", file: "about_me.txt" },
  { id: "projects", label: "projects", file: "projects.zip" },
  { id: "skills", label: "skills", file: "tech_charms.dll" },
  { id: "experience", label: "experience", file: "experience.log" },
  { id: "links", label: "say hi", file: "say_hi.msg" },
];

const pad = (n: number) => String(n + 1).padStart(2, "0");

/**
 * Navigation as a chrome MP3 player. The LCD shows the section you're in as the track
 * "now playing", the transport buttons skip to the previous or next section, and the
 * playlist drawer lists every section. Hidden while the intro plays.
 */
export default function ControlStrip() {
  const [active, setActive] = useState(0);
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLElement>(null);

  // follow the section that fills most of the viewport
  useEffect(() => {
    const seen = new Map<string, number>();
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) seen.set(e.target.id, e.isIntersecting ? e.intersectionRatio : 0);
        let best = -1;
        let max = 0;
        TRACKS.forEach((t, i) => {
          const r = seen.get(t.id) ?? 0;
          if (r > max) [best, max] = [i, r];
        });
        if (best >= 0) setActive(best);
      },
      { threshold: [0, 0.15, 0.3, 0.5, 0.75], rootMargin: "-20% 0px -30% 0px" }
    );
    TRACKS.forEach((t) => {
      const el = document.getElementById(t.id);
      if (el) io.observe(el);
    });
    return () => io.disconnect();
  }, []);

  // close the playlist on Escape or a click elsewhere
  useEffect(() => {
    if (!open) return;
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    const click = (e: PointerEvent) => {
      if (root.current && !root.current.contains(e.target as Node)) setOpen(false);
    };
    window.addEventListener("keydown", key);
    window.addEventListener("pointerdown", click);
    return () => {
      window.removeEventListener("keydown", key);
      window.removeEventListener("pointerdown", click);
    };
  }, [open]);

  const go = useCallback((i: number) => {
    const t = TRACKS[(i + TRACKS.length) % TRACKS.length];
    const el = document.getElementById(t.id);
    if (!el) return;
    const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollIntoView({ behavior: smooth ? "smooth" : "auto", block: "start" });
    history.replaceState(null, "", t.id === "top" ? location.pathname : `#${t.id}`);
  }, []);

  const now = TRACKS[active];
  const prev = TRACKS[(active - 1 + TRACKS.length) % TRACKS.length];
  const next = TRACKS[(active + 1) % TRACKS.length];

  return (
    <nav ref={root} className={s.player} aria-label="Sections" data-open={open ? "1" : undefined}>
      <a href="#top" className={s.disc} data-spec aria-label={`${site.name}, back to top`}>
        <span className={s.discInner} aria-hidden="true" />
      </a>

      <div className={s.screen}>
        <span className={s.screenTop} aria-hidden="true">
          <span>now playing</span>
          <span>
            {pad(active)}/{pad(TRACKS.length - 1)}
          </span>
        </span>
        <span className={s.track}>
          <span className="sr-only">Current section: </span>
          <span className={s.trackText}>
            {pad(active)} &middot; {now.file}
          </span>
        </span>
        <span className={s.eq} aria-hidden="true">
          <i />
          <i />
          <i />
          <i />
          <i />
        </span>
      </div>

      <div className={s.transport}>
        <button type="button" className={s.btn} data-spec onClick={() => go(active - 1)} aria-label={`Previous section: ${prev.label}`}>
          <Icon name="prev" size={16} />
        </button>
        <button type="button" className={s.btn} data-spec onClick={() => go(active + 1)} aria-label={`Next section: ${next.label}`}>
          <Icon name="next" size={16} />
        </button>
        <button type="button" className={`${s.btn} ${s.listBtn}`} data-spec aria-expanded={open} aria-controls="playlist" onClick={() => setOpen((o) => !o)}>
          <Icon name="list" size={16} />
          <span className="sr-only">All sections</span>
        </button>
      </div>

      <div id="playlist" className={s.playlist} hidden={!open}>
        <p className={`${s.plHead} label`} aria-hidden="true">
          playlist &middot; {site.cardTitle}
        </p>
        <ol className={s.plList}>
          {TRACKS.map((t, i) => (
            <li key={t.id}>
              <a
                href={`#${t.id}`}
                className={s.plItem}
                aria-current={i === active ? "true" : undefined}
                onClick={(e) => {
                  e.preventDefault();
                  setOpen(false);
                  go(i);
                }}
              >
                <span className={s.plNum}>{pad(i)}</span>
                <span className={s.plName}>{t.file}</span>
                <span className={s.plLabel}>{t.label}</span>
              </a>
            </li>
          ))}
        </ol>
        <button
          type="button"
          className={s.plReplay}
          onClick={() => {
            setOpen(false);
            window.dispatchEvent(new Event(REPLAY_EVENT));
          }}
        >
          <Icon name="replay" size={15} />
          replay intro
        </button>
      </div>
    </nav>
  );
}
