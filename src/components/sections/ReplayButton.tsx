"use client";

import { REPLAY_EVENT } from "../Intro";

export default function ReplayButton({ className }: { className?: string }) {
  return (
    <button type="button" className={className} onClick={() => window.dispatchEvent(new Event(REPLAY_EVENT))}>
      ↺ replay intro
    </button>
  );
}
