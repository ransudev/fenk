import { site } from "@/content/site";
import { ChromeButterfly, Icon, Sparkle } from "../chrome/Bits";
import s from "./Experience.module.css";

export default function Experience() {
  return (
    <section id="experience" className={s.experience} aria-labelledby="exp-title">
      <div className={s.layout}>
        <h2 id="exp-title" className={s.title} data-reveal>
          <span className="chrome-text chrome-text--ink">work</span>{" "}
          <em className={s.titleRest}>experience</em>
          <span className={`sticker ${s.sticker}`} aria-hidden="true">
            05 &middot; experience.log
          </span>
          <ChromeButterfly className={`deco ${s.fly}`} />
          <Sparkle className={`twinkle ${s.tw}`} />
          <span className={`label ${s.titleNote}`}>
            newest first <Icon name="arrow-down" size={13} />
          </span>
        </h2>

        <ol className={s.cable}>
          {site.experience.map((e, i) => (
            <li key={e.title + e.date} className={s.entry} data-reveal style={{ "--reveal-delay": `${i * 0.08}s` } as React.CSSProperties}>
              <span className={s.node} aria-hidden="true" />
              <p className={s.meta}>
                <span className={`label ${s.kind}`}>{e.kind}</span>
                <span className={s.date}>{e.date}</span>
              </p>
              <h3 className={s.role}>{e.title}</h3>
              <p className={s.org}>@ {e.org}</p>
              <ul className={s.points}>
                {e.points.map((pt) => (
                  <li key={pt}>{pt}</li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
