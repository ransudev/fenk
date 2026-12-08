import { site } from "@/content/site";
import IdCard from "../card/IdCard";
import { ChromeButterfly, ChromeDaisy, ChromeHeart, Sparkle } from "../chrome/Bits";
import s from "./About.module.css";

function TickerItems({ hidden = false }: { hidden?: boolean }) {
  const Wrap = hidden ? "div" : "dl";
  const K = hidden ? "span" : "dt";
  const V = hidden ? "span" : "dd";
  return (
    <Wrap className={s.track} aria-hidden={hidden || undefined}>
      {site.about.currently.map((c) => (
        <div key={c.key} className={s.item}>
          <K className={s.key}>{c.key}</K>
          <V className={s.value}>{c.value}</V>
        </div>
      ))}
    </Wrap>
  );
}

export default function About() {
  const [lead, ...rest] = site.about.paragraphs;
  return (
    <section id="about" className={s.about} aria-labelledby="about-title">
      <div className={s.spread}>
        <h2 id="about-title" className={s.title} data-reveal>
          <span className="chrome-text chrome-text--ink">{site.about.heading.split(" ")[0]}</span>{" "}
          <em>{site.about.heading.split(" ").slice(1).join(" ")}</em>
          <span className={`sticker ${s.sticker}`} aria-hidden="true">
            02 &middot; about_me.txt
          </span>
          <ChromeButterfly className={`deco ${s.fly}`} pink />
          <Sparkle className={`twinkle ${s.tw}`} />
        </h2>

        <blockquote className={s.quote} data-reveal style={{ "--reveal-delay": "0.1s" } as React.CSSProperties}>
          <span className={s.quoteMark} aria-hidden="true">
            &ldquo;
          </span>
          <p>{lead}</p>
        </blockquote>

        <div className={s.body} data-reveal style={{ "--reveal-delay": "0.2s" } as React.CSSProperties}>
          {rest.map((p) => (
            <p key={p}>{p}</p>
          ))}
          <p className={`label ${s.sig}`}>
            — {site.cardTitle} <span aria-hidden="true">♡</span>
          </p>
        </div>

        <div className={s.cardZone} data-reveal style={{ "--reveal-delay": "0.15s" } as React.CSSProperties}>
          <div className={s.pool} aria-hidden="true" />
          <ChromeDaisy className={s.orbA} />
          <ChromeHeart className={s.heart} />
          <div className={s.card}>
            <IdCard />
          </div>
        </div>
      </div>

      <div className={s.ticker} aria-label="Currently">
        <div className={s.belt}>
          <TickerItems />
          <TickerItems hidden />
        </div>
      </div>
    </section>
  );
}
