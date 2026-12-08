import * as simpleIcons from "simple-icons";
import { site } from "@/content/site";
import { ChromeDaisy, Sparkle } from "../chrome/Bits";
import s from "./Skills.module.css";

type SimpleIcon = { title: string; hex: string; path: string };

/** Looks up a Simple Icons logo by slug ("python", "nextdotjs"…). Rendered on the server only. */
function logo(slug?: string): SimpleIcon | undefined {
  if (!slug) return undefined;
  const key = `si${slug.charAt(0).toUpperCase()}${slug.slice(1)}`;
  return (simpleIcons as unknown as Record<string, SimpleIcon | undefined>)[key];
}

const SAG = 56; // how far the chain droops in the middle, px

export default function Skills() {
  return (
    <section id="skills" className={s.skills} aria-labelledby="skills-title" data-vel>
      <header className={s.head} data-reveal>
        <h2 id="skills-title" className={s.title}>
          <span className="chrome-text chrome-text--ink">tech</span> <em>charms</em>
          <span className={`sticker ${s.sticker}`} aria-hidden="true">
            04 &middot; tech_charms.dll
          </span>
          <ChromeDaisy className={`deco ${s.decoDaisy}`} pink />
          <Sparkle className={`twinkle ${s.tw}`} />
        </h2>
        <p className={s.key}>
          Every bubble is a tool I use. <b>Bigger and fuller = more fluent</b>, out of 5.
        </p>
      </header>

      <div className={s.bracelets}>
        {site.skills.map((g, gi) => (
          <div key={g.group} className={s.bracelet} data-reveal style={{ "--reveal-delay": `${gi * 0.12}s` } as React.CSSProperties}>
            <h3 className={`label ${s.group}`}>{g.group}</h3>
            <svg className={s.chain} viewBox="0 0 1000 100" preserveAspectRatio="none" aria-hidden="true">
              <path d={`M0 8 Q500 ${8 + SAG * 2} 1000 8`} className={s.chainShadow} />
              <path d={`M0 6 Q500 ${6 + SAG * 2} 1000 6`} className={s.chainLink} />
            </svg>
            <ul className={s.charms} style={{ "--n": g.items.length } as React.CSSProperties}>
              {g.items.map((it, i) => {
                const icon = logo(it.icon);
                const n = g.items.length;
                const u = (i + 0.5) / n;
                const drop = SAG * 4 * u * (1 - u); // follow the curve of the chain
                return (
                  <li
                    key={it.name}
                    className={s.charm}
                    style={
                      {
                        "--drop": `${drop}px`,
                        "--lv": it.level,
                        "--sway": `${(i % 2 ? 1 : -1) * (2 + it.level * 0.4)}deg`,
                        "--delay": `${-(i * 0.7 + gi)}s`,
                      } as React.CSSProperties
                    }
                  >
                    <span className={s.bubble} aria-hidden="true">
                      <span className={s.liquid} />
                      {icon ? (
                        <svg viewBox="0 0 24 24" className={s.logo}>
                          <path d={icon.path} fill="currentColor" />
                        </svg>
                      ) : (
                        <span className={s.logoText}>{it.name.slice(0, 3)}</span>
                      )}
                    </span>
                    <span className={s.name}>{it.name}</span>
                    <span className={`label ${s.lv}`}>
                      <span aria-hidden="true">lv {it.level}/5</span>
                      <span className="sr-only">, {it.level} out of 5</span>
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
