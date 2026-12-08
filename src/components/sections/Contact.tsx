import { site } from "@/content/site";
import { ChromeButterfly, ChromeDaisy, ChromeHeart, ChromeStar, Drip, Sparkle } from "../chrome/Bits";
import HitCounter from "../y2k/HitCounter";
import BuddyList from "./BuddyList";
import ReplayButton from "./ReplayButton";
import s from "./Contact.module.css";

export default function Contact() {
  return (
    <section id="links" className={s.contact} aria-labelledby="contact-title">
      <Drip className={s.edge} />
      <div className={s.layout}>
        <div className={s.left} data-reveal>
          <h2 id="contact-title" className={s.title}>
            <span className="chrome-text chrome-text--xl chrome-text--pink">say</span>
            <span className="chrome-text chrome-text--xl">hi</span>
            <ChromeHeart className={s.heart} />
          </h2>
          <p className={s.away}>
            <span className={s.awayDot} aria-hidden="true" />
            {site.awayMessage}
            <span className="blink" aria-hidden="true">
              _
            </span>
          </p>
          <p className={s.note}>Internships, collabs, hackathon teams, or just a hello: my inbox is open.</p>
        </div>

        <div className={s.right} data-reveal style={{ "--reveal-delay": "0.12s" } as React.CSSProperties}>
          <BuddyList />
        </div>

        <ChromeButterfly className={`${s.deco} ${s.d1}`} />
        <ChromeStar className={`${s.deco} ${s.d2}`} pink />
        <ChromeDaisy className={`${s.deco} ${s.d3}`} pink />
        <Sparkle className={`twinkle ${s.d4}`} />
        <span className={`sticker ${s.sticker}`} aria-hidden="true">
          06 &middot; say_hi.msg
        </span>
      </div>

      <footer className={s.footer}>
        <HitCounter />
        <ReplayButton className="chrome-btn" />
        <p className={s.copyright}>
          © {site.year} {site.name} <span aria-hidden="true">♡</span> made with love, liquid chrome and too much coffee
        </p>
      </footer>
    </section>
  );
}
