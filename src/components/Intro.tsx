"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import TypeGarden from "./garden/TypeGarden";
import { CHROME_PINK, type Garden } from "./garden/engine";
import { site } from "@/content/site";
import styles from "./Intro.module.css";

type Phase = "idle" | "playing" | "leaving" | "gone";

export const REPLAY_EVENT = "garden:replay";

export default function Intro() {
  const [phase, setPhase] = useState<Phase>("idle");
  const [took, setTook] = useState(false);
  const [run, setRun] = useState(0);
  const timer = useRef<number | null>(null);
  const garden = useRef<Garden | null>(null);
  const root = useRef<HTMLDivElement>(null);

  // While the intro covers the page, keep keyboard focus and screen readers out of the invisible page behind it.
  useEffect(() => {
    const el = root.current;
    if (phase !== "playing" || !el?.parentElement) return;
    const behind = [...el.parentElement.children].filter((c): c is HTMLElement => c !== el && c instanceof HTMLElement && !c.inert);
    behind.forEach((c) => (c.inert = true));
    return () => behind.forEach((c) => (c.inert = false));
  }, [phase]);

  const finish = useCallback(() => {
    if (timer.current) clearTimeout(timer.current);
    garden.current?.setInteractive(false);
    try { sessionStorage.setItem("intro-seen", "1"); } catch {}
    setPhase("leaving");
    document.documentElement.dataset.intro = "done";
    timer.current = window.setTimeout(() => setPhase("gone"), 1100);
  }, []);

  // Decide on mount: the inline script in <head> already chose whether the intro plays.
  useEffect(() => {
    const playing = document.documentElement.dataset.intro === "playing";
    // eslint-disable-next-line react-hooks/set-state-in-effect -- reads a value set before hydration
    setPhase(playing ? "playing" : "gone");
    const replay = () => {
      if (timer.current) clearTimeout(timer.current);
      window.scrollTo({ top: 0 });
      document.documentElement.dataset.intro = "playing";
      setTook(false);
      setRun((n) => n + 1);
      setPhase("playing");
    };
    window.addEventListener(REPLAY_EVENT, replay);
    return () => {
      window.removeEventListener(REPLAY_EVENT, replay);
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);

  const onReady = useCallback(
    (g: Garden) => {
      garden.current = g;
      // type the name, let the roses bloom for a moment, then open the card
      g.typeText(site.introText, 150).then(() => {
        if (g.tookOver) return;
        timer.current = window.setTimeout(finish, 2000);
      });
    },
    [finish]
  );

  if (phase === "gone") return null;

  return (
    <div ref={root} className={`${styles.intro} ${phase === "leaving" ? styles.leaving : ""}`} data-phase={phase}>
      <div className={`${styles.stage} paper`}>
        {(phase === "playing" || phase === "leaving") && (
          <TypeGarden
            key={run}
            onReady={onReady}
            label="Type to grow a garden. Press Enter to open the card."
            fontVar="--font-code"
            options={{
              transparent: true,
              palette: CHROME_PINK,
              textStyle: "chrome",
              sparkles: true,
              roses3d: true,
              onEnter: finish,
              onUserType: () => {
                if (timer.current) clearTimeout(timer.current);
                setTook(true);
              },
            }}
          />
        )}
        <div className={`${styles.scan} scanlines`} aria-hidden="true" />
        <span className={`${styles.boot} label`} aria-hidden="true">
          precious_os 2003 · booting {site.introText}.exe
        </span>
      </div>

      {phase === "leaving" && <div className={styles.flash} aria-hidden="true" />}

      <div className={styles.footer}>
        <div className={styles.hints}>
          {took ? (
            <>
              <span className={styles.fine}>keep typing</span>
              <span className={styles.coarse}>keep tapping</span>
              <span>space cuts</span>
              <span>backspace withers</span>
              <span className={styles.strong}>enter opens the card</span>
            </>
          ) : (
            <>
              <span className={styles.fine}>type to grow your own</span>
              <span className={styles.coarse}>tap to type your own</span>
              <span className={styles.fine}>click for butterflies</span>
            </>
          )}
        </div>
        <button type="button" className={`${styles.skip} chrome-btn chrome-btn--pink`} onClick={finish}>
          open the card ♡
        </button>
      </div>
    </div>
  );
}
