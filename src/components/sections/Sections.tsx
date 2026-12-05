import Image from "next/image";
import * as simpleIcons from "simple-icons";
import { site } from "@/content/site";
import Sticker from "../card/Sticker";
import HitCounter from "../y2k/HitCounter";
import ReplayButton from "./ReplayButton";
import s from "./sections.module.css";

const POSTITS = [s.postYellow, s.postPink, s.postBlue, s.postGreen];
const TAPES = [s.tapePink, s.tapeBlue, s.tapeLilac];
const TILTS = [-1.6, 1.2, 1.4, -1.1];

/** A strip of washi tape; purely decorative. */
function Tape({ tone = 0, className = "" }: { tone?: number; className?: string }) {
  return <span className={`${s.tape} ${TAPES[tone % TAPES.length]} ${className}`} aria-hidden="true" />;
}

type SimpleIcon = { title: string; hex: string; path: string };

/** Looks up a Simple Icons logo by slug ("python", "nextdotjs"…). Rendered on the server only. */
function logo(slug?: string): SimpleIcon | undefined {
  if (!slug) return undefined;
  const key = `si${slug.charAt(0).toUpperCase()}${slug.slice(1)}`;
  return (simpleIcons as unknown as Record<string, SimpleIcon | undefined>)[key];
}

/** Hearts filled up to the level; the number is spelled out for screen readers. */
function Hearts({ level }: { level: number }) {
  return (
    <span className={s.hearts}>
      <span className="sr-only">{level} out of 5</span>
      <span aria-hidden="true">
        <span className={s.heartOn}>{"♥".repeat(level)}</span>
        <span className={s.heartOff}>{"♡".repeat(5 - level)}</span>
      </span>
    </span>
  );
}

export function About() {
  return (
    <section id="about" className={s.section}>
      <div className={s.notebook}>
        <Tape tone={0} className={s.tapeTop} />
        <Sticker kind="heart" className={`${s.sticker} ${s.stickerAbout}`} />
        <h2 className={s.cutout}>{site.about.heading}</h2>
        {site.about.paragraphs.map((p) => (
          <p key={p} className={s.ruled}>
            {p}
          </p>
        ))}
      </div>
      <dl className={s.postits}>
        {site.about.currently.map((c, i) => (
          <div key={c.key} className={`${s.postit} ${POSTITS[i % POSTITS.length]}`} style={{ "--tilt": `${TILTS[i % TILTS.length]}deg` } as React.CSSProperties}>
            <dt>{c.key}</dt>
            <dd>{c.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

export function Projects() {
  return (
    <section id="projects" className={`${s.section} ${s.wide}`}>
      <div className={s.headingRow}>
        <h2 className={s.cutout}>Projects</h2>
        <Sticker kind="butterfly" className={`${s.sticker} ${s.stickerInline}`} />
      </div>
      <ul className={s.polaroids}>
        {site.projects.map((p, i) => (
          <li key={p.name} style={{ "--tilt": `${TILTS[i % TILTS.length]}deg` } as React.CSSProperties}>
            <article className={s.polaroid}>
              <Tape tone={i} className={s.tapeCorner} />
              <div className={s.photo}>
                <Image src={p.image} alt={`Screenshot of ${p.name}`} fill sizes="(max-width: 700px) 92vw, 440px" unoptimized={p.image.endsWith(".svg")} />
              </div>
              <h3 className={s.caption}>
                {p.name} <span className={s.captionYear}>&rsquo;{p.year.slice(-2)}</span>
              </h3>
              <p className={s.blurb}>{p.blurb}</p>
              <ul className={s.labels} aria-label="Built with">
                {p.tech.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
              <div className={s.actions}>
                {p.repo && (
                  <a className={s.dymo} href={p.repo} target="_blank" rel="noreferrer">
                    View code
                  </a>
                )}
                {p.demo && (
                  <a className={s.penLink} href={p.demo} target="_blank" rel="noreferrer">
                    Live demo →
                  </a>
                )}
              </div>
            </article>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function Skills() {
  return (
    <section id="skills" className={`${s.section} ${s.wide}`}>
      <div className={s.headingRow}>
        <h2 className={s.cutout}>Tech stack</h2>
        <Sticker kind="star" className={`${s.sticker} ${s.stickerInline}`} />
      </div>
      <div className={s.stickerSheets}>
        {site.skills.map((g, gi) => (
          <div key={g.group} className={s.sheet}>
            <h3 className={s.sheetTitle}>{g.group}</h3>
            <ul className={s.skillStickers}>
              {g.items.map((it, i) => {
                const icon = logo(it.icon);
                return (
                  <li key={it.name} className={s.skillSticker} style={{ "--tilt": `${TILTS[(gi + i) % TILTS.length] * 2.2}deg` } as React.CSSProperties}>
                    <span className={s.logoDisc} aria-hidden="true">
                      {icon ? (
                        <svg viewBox="0 0 24 24" className={s.logo} style={{ color: `#${icon.hex}` }}>
                          <path d={icon.path} fill="currentColor" />
                        </svg>
                      ) : (
                        <span className={s.logoText}>{it.name.slice(0, 3)}</span>
                      )}
                    </span>
                    <span className={s.skillName}>{it.name}</span>
                    <Hearts level={it.level} />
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

export function Experience() {
  return (
    <section id="experience" className={s.section}>
      <div className={s.headingRow}>
        <h2 className={s.cutout}>Experience</h2>
        <Sticker kind="cherry" className={`${s.sticker} ${s.stickerInline}`} />
      </div>
      <ol className={s.cards}>
        {site.experience.map((e, i) => (
          <li key={e.title + e.date} style={{ "--tilt": `${TILTS[(i + 1) % TILTS.length] / 2}deg` } as React.CSSProperties}>
            <article className={s.indexCard}>
              <Tape tone={i} className={s.tapeTop} />
              <p className={s.cardMeta}>
                <span className={s.kind}>{e.kind}</span>
                <span className={s.stamp}>{e.date}</span>
              </p>
              <h3 className={s.cardTitle}>{e.title}</h3>
              <p className={s.org}>{e.org}</p>
              <ul className={s.points}>
                {e.points.map((pt) => (
                  <li key={pt}>{pt}</li>
                ))}
              </ul>
            </article>
          </li>
        ))}
      </ol>
    </section>
  );
}

export function Links() {
  return (
    <section id="links" className={s.section}>
      <div className={s.notepad}>
        <Tape tone={2} className={s.tapeTop} />
        <Sticker kind="xoxo" className={`${s.sticker} ${s.stickerLinks}`} />
        <h2 className={s.cutout}>Say hi</h2>
        <p className={s.away}>{site.awayMessage}</p>
        <ul className={s.linkList}>
          {site.links.map((l) => (
            <li key={l.label}>
              <span className={s.linkLabel}>{l.label}</span>
              <a className={s.penLink} href={l.href} target={l.href.startsWith("http") ? "_blank" : undefined} rel="noreferrer">
                {l.value}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function Footer() {
  return (
    <footer className={s.footer}>
      <HitCounter />
      <ReplayButton className="glossy-btn" />
      <p className={s.copy}>
        © {site.year} {site.name} ♡ made with love and too much coffee
      </p>
    </footer>
  );
}
