"use client";

import { REPLAY_EVENT } from "../Intro";
import { Icon } from "../chrome/Bits";

export default function ReplayButton({ className }: { className?: string }) {
  return (
    <button type="button" className={className} onClick={() => window.dispatchEvent(new Event(REPLAY_EVENT))}>
      <Icon name="replay" size={16} />
      replay intro
    </button>
  );
}
