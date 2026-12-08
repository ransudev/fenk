"use client";

import { site } from "@/content/site";
import TypeGarden from "../garden/TypeGarden";
import { CHROME_PINK, type Garden } from "../garden/engine";
import Barcode from "./Barcode";
import Tribal from "./Tribal";
import s from "./card.module.css";

export default function CardBack({ onGarden, inactive = false }: { onGarden: (g: Garden) => void; inactive?: boolean }) {
  const { back } = site;
  return (
    <div className={`${s.face} ${s.back}`} inert={inactive}>
      <div className={`${s.holo} holo`} aria-hidden="true" />
      <div className={s.shine} aria-hidden="true" />

      <header className={s.top}>
        <span className={s.club}>{site.clubName}</span>
        <span className={s.idTitle}>Member Card</span>
      </header>

      <Tribal className={`${s.mark} ${s.markBack}`} />

      <div className={s.backTitle}>
        <div className={s.bouquet}>
          <TypeGarden
            withInput={false}
            onReady={onGarden}
            options={{ interactive: false, caret: false, hideText: true, flies: false, transparent: true, density: 1.5, scale: 1.25, palette: CHROME_PINK, sparkles: true }}
          />
        </div>
        <span className={`${s.the} glitter-text`}>{back.titleScript}</span>
        <span className={s.main}>{back.titleMain}</span>
        <span className={s.tag}>{back.tag}</span>
      </div>

      <div className={s.credits}>
        {back.credits.map((line, i) => (
          <p key={i}>
            {line.map((part, j) =>
              j % 2 === 0 ? (
                <span key={j}>
                  {j > 0 && " | "}
                  {part}{" "}
                </span>
              ) : (
                <b key={j}>{part}</b>
              )
            )}
          </p>
        ))}
      </div>

      <div className={s.band}>
        <span className={s.bandNote}>if found, please return to {site.name} ♡</span>
        <div className={s.code}>
          <Barcode className={s.barcode} text={site.name + "back"} />
          <span className={s.codeText}>
            <span>{site.major.toUpperCase()}</span>
            <span>{site.classOf.slice(-2)}</span>
          </span>
        </div>
      </div>
    </div>
  );
}
