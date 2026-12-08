import Image from "next/image";
import { site } from "@/content/site";
import HeroCanvas from "../chrome/HeroCanvas";
import { ChromeButterfly, ChromeDaisy, ChromeHeart, ChromeStar, Drip, Icon, Sparkle, SpinBadge } from "../chrome/Bits";
import Barcode from "../card/Barcode";
import Tape from "../y2k/Tape";
import s from "./Hero.module.css";

/**
 * One word of the chrome name, built in three printed layers: a hot-pink outline knocked
 * out of register behind, a stepped plum extrusion, and the reflective chrome face on top.
 */
function ChromeWord({ text, pink = false, className = "" }: { text: string; pink?: boolean; className?: string }) {
  return (
    <span className={`${s.word} ${pink ? s.pinkWord : ""} ${className}`}>
      <span className={s.echo} aria-hidden="true">
        {text}
      </span>
      <span className={s.depth} aria-hidden="true">
        {text}
      </span>
      <span className={`${s.face} chrome-text chrome-text--xl ${pink ? "chrome-text--pink" : ""}`}>{text}</span>
    </span>
  );
}

const delay = (d: string) => ({ "--rise-delay": d }) as React.CSSProperties;

export default function Hero() {
  const [first, ...rest] = site.name.split(" ");
  const last = rest.pop() ?? "";
  const middle = rest.join(" ");
  const yy = site.classOf.slice(-2);
  const badge = `${site.major} • ${site.university} • class of ’${yy} • `;

  return (
    <section id="top" className={s.hero} aria-labelledby="hero-name">
      {/* printed textures under everything */}
      <div className={s.foil} aria-hidden="true" />
      <div className={s.dots} aria-hidden="true" />
      <span className={s.ghost} aria-hidden="true">
        {site.cardTitle}
      </span>

      <div className={s.stage}>
        <span className={`${s.tag} rise`} style={delay("0.05s")}>
          <span className={s.dot} aria-hidden="true" />
          <span className="label">{site.cardTitle}</span>
        </span>

        {/* the photo, framed like a 2003 image viewer */}
        <figure className={`${s.photo} rise`} style={delay("0.18s")}>
          <div className={s.photoBar} aria-hidden="true">
            <span className="label">me_{site.year}.jpg</span>
            <span className={s.lights}>
              <i />
              <i />
              <i />
            </span>
          </div>
          <div className={s.photoImg}>
            <Image src={site.photo} alt={`Photo of ${first}`} fill sizes="(max-width: 760px) 56vw, 340px" priority unoptimized={site.photo.endsWith(".svg")} />
            <span className={s.photoShine} aria-hidden="true" />
          </div>
          <figcaption className={s.caption}>
            {site.photoCaption}
            <ChromeHeart className={s.capHeart} />
          </figcaption>
          <Barcode text={site.name} className={s.barcode} />
          <ChromeButterfly className={s.butterfly} />
        </figure>

        <h1 id="hero-name" className={s.name}>
          <span className={`${s.row1} rise`} style={delay("0.3s")}>
            <ChromeWord text={first} />
            <Sparkle className={`${s.spark} ${s.sp1}`} />
          </span>{" "}
          <span className={`${s.row2} rise`} style={delay("0.42s")}>
            {middle && <ChromeWord text={middle} pink />}{" "}
            <span className={`${s.last} glitter-text`}>{last}</span>
          </span>
        </h1>

        {/* the introduction, as a pop-up window */}
        <div className={`${s.win} rise`} style={delay("0.6s")}>
          <div className={s.winBar} aria-hidden="true">
            <span className="label">welcome.txt</span>
            <span className={s.lights}>
              <i />
              <i />
              <i />
            </span>
          </div>
          <div className={s.winBody}>
            <p className={s.hello}>
              hi, i&rsquo;m {first.toLowerCase()} <ChromeHeart className={s.helloHeart} />
            </p>
            <p className={s.intro}>
              A {site.major.toLowerCase()} student at {site.university}, class of &rsquo;{yy}. {site.heroIntro}
            </p>
            <div className={s.actions}>
              <a href="#projects" className="chrome-btn chrome-btn--pink" data-spec>
                see my work
                <Icon name="arrow-down" size={16} />
              </a>
              <a href="#links" className="chrome-btn" data-spec>
                say hi
              </a>
            </div>
          </div>
          <ChromeDaisy className={s.daisy} />
        </div>

        <SpinBadge id="hero-badge" text={badge} className={`${s.badge} rise`} style={delay("0.75s")} />

        <ChromeStar className={`${s.star} ${s.st1}`} pink />
        <ChromeStar className={`${s.star} ${s.st2}`} />
        <Sparkle className={`${s.spark} ${s.sp2}`} />
        <Sparkle className={`${s.spark} ${s.sp3}`} />
        <Sparkle className={`${s.spark} ${s.sp4}`} />
      </div>

      {/* a chrome heart charm swinging on its chain, in real 3D */}
      <HeroCanvas />

      <Drip className={s.edge} />
      <div className={s.tapeWrap}>
        <Tape items={[site.name, site.cardTitle, site.major, site.university, `class of ’${yy}`]} tone="pink" tilt={-2.5} />
      </div>
    </section>
  );
}
