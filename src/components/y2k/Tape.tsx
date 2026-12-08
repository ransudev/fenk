import { ChromeStar } from "../chrome/Bits";
import s from "./Tape.module.css";

/**
 * A strip of printed chrome tape that runs across a section boundary, its words scrolling
 * sideways. Purely decorative: everything it says is already on the page.
 */
export default function Tape({
  items,
  tone = "chrome",
  tilt = -3,
  speed = 38,
  reverse = false,
  className = "",
}: {
  items: string[];
  tone?: "chrome" | "pink" | "plum";
  tilt?: number;
  speed?: number;
  reverse?: boolean;
  className?: string;
}) {
  const run = (k: string) => (
    <span className={s.run} key={k}>
      {items.map((t, i) => (
        <span className={s.item} key={i}>
          {t}
          <ChromeStar className={s.star} pink={tone !== "pink"} />
        </span>
      ))}
    </span>
  );
  return (
    <div
      className={`${s.tape} ${s[tone]} ${className}`}
      style={{ "--tilt": `${tilt}deg`, "--dur": `${speed}s`, "--dir": reverse ? "reverse" : "normal" } as React.CSSProperties}
      aria-hidden="true"
      data-vel
    >
      <div className={s.track}>
        {run("a")}
        {run("b")}
      </div>
    </div>
  );
}
