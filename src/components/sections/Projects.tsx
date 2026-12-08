import Image from "next/image";
import { site } from "@/content/site";
import { ChromeHeart, ChromeStar, Icon, Sparkle } from "../chrome/Bits";
import s from "./Projects.module.css";

export default function Projects() {
  return (
    <section id="projects" className={s.projects} aria-labelledby="projects-title">
      <header className={s.head} data-reveal>
        <h2 id="projects-title" className={s.title}>
          <span className="chrome-text chrome-text--ink">projects</span>
          <span className={`sticker ${s.sticker}`} aria-hidden="true">
            03 &middot; projects.zip
          </span>
          <ChromeStar className={`deco ${s.decoStar}`} pink />
          <ChromeHeart className={`deco ${s.decoHeart}`} pink={false} />
          <Sparkle className={`twinkle ${s.tw}`} />
        </h2>
        <p className={s.intro}>
          <span className="label">{String(site.projects.length).padStart(2, "0")} channels</span> tuned to things I built. Hover a
          screen to make it melt.
        </p>
      </header>

      <ol className={s.list}>
        {site.projects.map((p, i) => {
          const n = String(i + 1).padStart(2, "0");
          return (
            <li key={p.name} className={s.row} data-reveal>
              <article className={s.article} aria-labelledby={`proj-${i}`}>
                <span className={s.num} aria-hidden="true" data-n={n}>
                  {n}
                </span>

                <div className={s.screen}>
                  <div className={s.glass}>
                    <Image
                      src={p.image}
                      alt={`Screenshot of ${p.name}`}
                      fill
                      sizes="(max-width: 900px) 92vw, 52vw"
                      unoptimized={p.image.endsWith(".svg")}
                    />
                  </div>
                </div>

                <div className={s.text}>
                  <h3 id={`proj-${i}`} className={s.name}>
                    {p.name}
                    <span className={s.year}>&rsquo;{p.year.slice(-2)}</span>
                  </h3>
                  <p className={s.blurb}>{p.blurb}</p>
                  <ul className={s.tech} aria-label="Built with">
                    {p.tech.map((t) => (
                      <li key={t} className="label">
                        {t}
                      </li>
                    ))}
                  </ul>
                  <div className={s.actions}>
                    {p.repo && (
                      <a className="chrome-btn" data-spec href={p.repo} target="_blank" rel="noreferrer">
                        view code<span className="sr-only"> for {p.name} (opens in a new tab)</span>
                      </a>
                    )}
                    {p.demo && (
                      <a className="chrome-btn chrome-btn--pink" data-spec href={p.demo} target="_blank" rel="noreferrer">
                        live demo <Icon name="arrow-up-right" size={16} />
                        <span className="sr-only"> of {p.name} (opens in a new tab)</span>
                      </a>
                    )}
                  </div>
                </div>
              </article>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
