"use client";

import { useRef, useState } from "react";
import { site } from "@/content/site";
import { Icon } from "../chrome/Bits";
import s from "./Contact.module.css";

/** The links, styled as a 2003 messenger buddy list. Email gets a copy button. */
export default function BuddyList() {
  const [toast, setToast] = useState("");
  const timer = useRef<number | null>(null);

  const copy = async (text: string) => {
    let ok = false;
    try {
      await navigator.clipboard.writeText(text);
      ok = true;
    } catch {
      // older browsers / blocked clipboard permission: copy through a temporary selection
      try {
        const ta = document.createElement("textarea");
        ta.value = text;
        ta.setAttribute("readonly", "");
        ta.style.cssText = "position:fixed;opacity:0;pointer-events:none";
        document.body.appendChild(ta);
        ta.select();
        ok = document.execCommand("copy");
        ta.remove();
      } catch {}
    }
    setToast(ok ? `copied ${text} ♡` : "couldn't copy: long-press the address instead");
    if (timer.current) clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setToast(""), 2600);
  };

  return (
    <div className={s.window}>
      <div className={s.titlebar}>
        <span className={s.lights} aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
        <span className="label">buddy list — {site.cardTitle}</span>
      </div>
      <div className={s.windowBody}>
        <p className={`label ${s.groupTitle}`}>
          <Icon name="chevron-down" size={14} /> online ({site.links.length})
        </p>
        <ul className={s.buddies}>
          {site.links.map((l) => {
            const email = l.href.startsWith("mailto:") ? l.href.slice(7) : "";
            return (
              <li key={l.label} className={s.buddy}>
                <a
                  className={s.buddyLink}
                  data-spec
                  href={l.href}
                  target={l.href.startsWith("http") ? "_blank" : undefined}
                  rel="noreferrer"
                >
                  <span className={s.online} aria-hidden="true" />
                  <span className={`label ${s.buddyLabel}`}>{l.label}</span>
                  <span className={s.buddyValue}>{l.value}</span>
                  <span className={s.arrow}>
                    <Icon name="arrow-up-right" size={18} />
                  </span>
                  {l.href.startsWith("http") && <span className="sr-only"> (opens in a new tab)</span>}
                </a>
                {email && (
                  <button type="button" className={`chrome-btn ${s.copy}`} data-spec onClick={() => copy(email)}>
                    <Icon name={toast.startsWith("copied") ? "check" : "copy"} size={15} />
                    <span className={s.copyText}>copy</span>
                    <span className="sr-only"> email address</span>
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      </div>
      <p className={`${s.toast} ${toast ? s.toastOn : ""}`} role="status" aria-live="polite">
        {toast}
      </p>
    </div>
  );
}
