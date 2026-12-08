/* eslint-disable @typescript-eslint/no-explicit-any */
// Type Garden engine — a framework-free port of Akshat Agarwal's Type Garden
// (type-garden.vercel.app). As you type, stems and roses grow out of the letters:
// space cuts the stems, backspace withers, enter clears (or calls onEnter).

type Pt = [number, number];
import type { RoseRenderer as Roses3D } from "./rose3d";

export interface GardenPalette {
  bg: string;
  flower: string;
  stem: string;
  line: string;
  text: string;
}

export const BLUSH_PAPER: GardenPalette = {
  bg: "#F3EADF",
  flower: "#E06C84",
  stem: "#4F6B45",
  line: "#FFDDE3",
  text: "#2A1E20",
};

export const Y2K_PINK: GardenPalette = {
  bg: "#F7E9F0",
  flower: "#FF5FA8",
  stem: "#3E8F5A",
  line: "#FFE1F0",
  text: "#2A1E20",
};

/** Silver stems and hot-pink blooms, for the plum intro stage and the chrome card. */
export const CHROME_PINK: GardenPalette = {
  bg: "#1A0614",
  flower: "#FF4FA3",
  stem: "#B9B3C6",
  line: "#FFD1E6",
  text: "#FF8CC6",
};

export interface GardenOptions {
  palette?: GardenPalette;
  /** "chrome" fills each letter with a Y2K chrome gradient instead of a flat colour. */
  textStyle?: "solid" | "chrome";
  /** Twinkling four-point stars around some of the roses. */
  sparkles?: boolean;
  /** Render the roses as real 3D blooms (WebGL, loaded lazily). Falls back to the 2D roses until ready or if WebGL is unavailable. */
  roses3d?: boolean;
  font?: string;
  density?: number;
  boil?: boolean;
  recoil?: number;
  interactive?: boolean;
  caret?: boolean;
  hideText?: boolean;
  flies?: boolean;
  transparent?: boolean;
  scale?: number;
  onEnter?: () => void;
  onUserType?: () => void;
}

interface Backend {
  fill: (p: Pt[], col: string) => void;
  stroke: (p: Pt[], col: string, w: number) => void;
  rect: (x: number, y: number, w: number, h: number, col: string) => void;
  text: (ch: string, x: number, y: number, S: number, col: string) => void;
}

const SENT = String.fromCharCode(0x200b); // kept in the hidden field so Backspace on an empty field still reports

export class Garden {
  canvas: HTMLCanvasElement;
  input: HTMLInputElement | null;
  o: Required<Omit<GardenOptions, "onEnter" | "onUserType">> & Pick<GardenOptions, "onEnter" | "onUserType">;
  g: CanvasRenderingContext2D;
  letters: any[] = [];
  uid = 1;
  cache: Record<string, number> = {};
  Sd = 0;
  St = 0;
  wrapped = false;
  t0 = performance.now();
  lastKey = 0;
  rand: () => number = Math.random;
  W = 0;
  H = 0;
  dpr = 1;
  cx = 0;
  cy = 0;
  ctx_ = 0;
  cty = 0;
  fa: Record<number, number[]> = {};
  mx: number | null = null;
  my = 0;
  flies: any[] = [];
  perch: any[] = [];
  cc: any;
  _now: number | null = null;
  _fl = 0;
  lt = 0;
  raf = 0;
  running = true;
  touch = false;
  ptype = "mouse";
  composing = false;
  iv = SENT;
  _kd = false;
  autoT: number | null = null;
  tookOver = false;
  vv: VisualViewport | null = null;
  vvMax = 0;
  vvW = 0;
  kbWas = false;
  ro: ResizeObserver | null = null;
  private off: (() => void)[] = [];
  private still = false;
  private r3: Roses3D | null = null;
  private r3on = false;
  private gone = false;

  constructor(canvas: HTMLCanvasElement, input: HTMLInputElement | null, opts: GardenOptions = {}) {
    this.canvas = canvas;
    this.input = input;
    this.o = {
      palette: BLUSH_PAPER,
      font: '"Playfair Display",Georgia,serif',
      density: 1,
      boil: true,
      recoil: 20,
      interactive: true,
      caret: true,
      hideText: false,
      flies: true,
      transparent: false,
      scale: 1,
      textStyle: "solid",
      sparkles: false,
      roses3d: false,
      ...opts,
    };
    this.g = canvas.getContext("2d")!;
    this.touch = matchMedia("(pointer: coarse)").matches;

    const on = (t: EventTarget, ev: string, fn: any, o?: any) => {
      t.addEventListener(ev, fn, o);
      this.off.push(() => t.removeEventListener(ev, fn, o));
    };

    this.ro = new ResizeObserver(() => this.resize());
    this.ro.observe(canvas);
    this.resize();

    on(window, "keydown", (e: KeyboardEvent) => this.key(e));
    on(window, "pointermove", (e: PointerEvent) => this.setPointer(e));
    on(document, "pointerleave", () => (this.mx = null));
    on(document, "mouseout", (e: MouseEvent) => { if (!e.relatedTarget) this.mx = null; });
    on(window, "pointerdown", (e: PointerEvent) => { this.ptype = e.pointerType || "mouse"; }, true);
    const up = (e: PointerEvent) => { if (e.pointerType && e.pointerType !== "mouse") this.mx = null; };
    on(window, "pointerup", up);
    on(window, "pointercancel", up);
    on(canvas, "pointerdown", (e: PointerEvent) => {
      this.setPointer(e);
      if (this.o.flies && this.mx != null) this.spawnFly(this.mx, this.my);
      if (!this.o.interactive || !this.input) return;
      const touch = e.pointerType && e.pointerType !== "mouse";
      if (touch) { if (e.cancelable) e.preventDefault(); }
      else this.input.focus({ preventScroll: true });
    });
    // touch: the tap's click opens the keyboard
    on(canvas, "click", () => {
      if (this.o.interactive && this.input && this.ptype !== "mouse") this.input.focus({ preventScroll: true });
    });

    const fld = this.input;
    if (fld) {
      fld.value = SENT;
      on(fld, "input", () => this.inputDiff(fld));
      on(fld, "compositionstart", () => { this.composing = true; });
      on(fld, "compositionend", () => {
        this.composing = false;
        setTimeout(() => { if (!this.composing) this.inputDiff(fld); }, 0);
      });
    }
    this.vv = window.visualViewport || null;
    if (this.vv && this.touch && this.o.interactive) {
      const f = () => this.syncVV();
      on(this.vv, "resize", f);
      on(this.vv, "scroll", f);
      this.syncVV();
    }

    if ("fonts" in document) {
      document.fonts.load(`700 100px ${this.o.font}`).then(() => { this.cache = {}; this.layout(true); }).catch(() => {});
    }

    if (this.o.roses3d) {
      import("./rose3d")
        .then((m) => {
          if (this.gone) return;
          this.r3 = m.createRoseRenderer();
          if (this.still) this.renderStill();
        })
        .catch(() => {});
    }

    const loop = () => { this.raf = requestAnimationFrame(loop); if (this.running) this.frame(); };
    loop();
    if (this.o.interactive && !this.touch && this.input) setTimeout(() => this.input?.focus({ preventScroll: true }), 50);
  }

  destroy() {
    this.gone = true;
    this.r3?.dispose();
    this.r3 = null;
    cancelAnimationFrame(this.raf);
    this.cancelAuto();
    this.ro?.disconnect();
    this.off.forEach((f) => f());
    this.off = [];
  }

  // ---------- public API ----------
  setRunning(v: boolean) { this.running = v; if (v) { this.lt = performance.now(); this.still = false; } }
  /** Paints one motionless frame (no wobble, no sparkles) and keeps it painted across resizes. For reduced motion. */
  renderStill() {
    this.still = true;
    this.running = false;
    this.layout(true);
    const { boil, sparkles } = this.o;
    this.o.boil = false; this.o.sparkles = false;
    this.paint(performance.now());
    this.o.boil = boil; this.o.sparkles = sparkles;
  }
  setInteractive(v: boolean) { this.o.interactive = v; if (!v) this.input?.blur(); }
  clear() { this.cancelAuto(); this.still = false; this.letters = []; this.layout(); }
  get autoTyping() { return this.autoT != null; }
  cancelAuto() { if (this.autoT != null) clearTimeout(this.autoT); this.autoT = null; }
  typeText(text: string, ms = 140, onProgress?: (done: number, total: number) => void): Promise<void> {
    this.cancelAuto();
    const chars = [...text];
    let i = 0;
    return new Promise((res) => {
      const step = () => {
        if (i >= chars.length) { this.autoT = null; res(); return; }
        const ch = chars[i++], now = performance.now();
        this.lastKey = now;
        this.add(ch, now);
        onProgress?.(i, chars.length);
        const next = chars[i];
        this.autoT = window.setTimeout(step, next === " " || ch === " " ? ms * 1.7 : ms * (0.7 + Math.random() * 0.6));
      };
      this.autoT = window.setTimeout(step, ms);
    });
  }
  /** Places text fully grown, as if typed long ago. */
  fillInstant(text: string) {
    this.cancelAuto();
    this.letters = [];
    const past = performance.now() - 60000;
    for (const ch of text) this.add(ch, past);
    this.layout(true);
  }
  focus() { this.input?.focus({ preventScroll: true }); }

  private setPointer(e: PointerEvent) {
    const r = this.canvas.getBoundingClientRect();
    this.mx = e.clientX - r.left;
    this.my = e.clientY - r.top;
  }
  /** The visitor started typing. Interrupting the auto-type withers it so their words start fresh. */
  private userTook(): boolean {
    const wasAuto = this.autoT != null;
    if (wasAuto) {
      this.cancelAuto();
      const now = performance.now();
      for (const l of this.letters) if (!l.dead) l.dead = now;
      this.layout();
    }
    if (!this.tookOver) { this.tookOver = true; this.o.onUserType?.(); }
    return wasAuto;
  }

  // ---------- butterflies ----------
  spawnFly(cx: number, cy: number) {
    if (this.flies.length >= 6) { const o = this.flies.find((f) => f.st !== "leave"); if (o) this.flyOff(o); }
    const taken = new Set(this.flies.filter((f) => f.st !== "leave").map((f) => f.pid));
    let best: any = null, bd = 1e9;
    for (const p of this.perch) { if (taken.has(p.id)) continue; const d = Math.hypot(p.x - cx, p.y - cy); if (d < bd) { bd = d; best = p; } }
    const left = cx < this.W / 2, sz = Math.max(9, this.Sd * 0.09);
    this.flies.push({ x: left ? -40 : this.W + 40, y: cy + (Math.random() - 0.5) * this.H * 0.4, vx: 0, vy: 0,
      st: best ? "fly" : "wander", pid: best ? best.id : null, hx: cx, hy: cy, t0: performance.now(), ph: Math.random() * 6, sz, seed: Math.random() * 100, ang: 0 });
  }
  flyOff(f: any) { f.st = "leave"; f.pid = null; f.ex = f.x < this.W / 2 ? -80 : this.W + 80; f.ey = f.y - this.H * 0.3; }
  drawFlies(B: Backend, now: number, C: any) {
    const dt = Math.min(48, now - (this._fl || now)); this._fl = now;
    const byId: Record<number, any> = {}; for (const p of this.perch) byId[p.id] = p;
    this.flies = this.flies.filter((f) => {
      const t = (now - f.t0) / 1000;
      let tx = 0, ty = 0;
      if (f.st === "sit" || f.st === "fly") {
        const p = byId[f.pid];
        if (!p) this.flyOff(f);
        else { tx = p.x + p.R * 0.05; ty = p.y - p.R * 0.55; }
      }
      if (f.st === "wander") {
        tx = f.hx + Math.sin(t * 1.3 + f.seed) * 70; ty = f.hy + Math.sin(t * 2.1 + f.seed) * 40;
        if (t > 3.5) this.flyOff(f);
      }
      if (f.st === "leave") { tx = f.ex; ty = f.ey; }
      if (f.st === "sit") {
        f.x += (tx - f.x) * 0.35; f.y += (ty - f.y) * 0.35; f.ang *= 0.85;
        f.ph += dt * 0.004;
        const burst = Math.sin((now / 1000) * 0.9 + f.seed) > 0.75;
        f.open = burst ? 0.2 + 0.8 * Math.abs(Math.cos((now / 1000) * 9 + f.seed)) : 0.25 + 0.15 * Math.sin(f.ph);
      } else {
        const dx = tx - f.x, dy = ty - f.y, d = Math.hypot(dx, dy) || 1, sp = f.st === "leave" ? 0.42 : Math.min(0.34, 0.06 + d * 0.0016);
        const flut = Math.sin(t * 7 + f.seed) * 0.12, wob = Math.cos(t * 4.3 + f.seed) * 0.1;
        const ax = ((dx / d) * sp + wob) - f.vx, ay = ((dy / d) * sp + flut) - f.vy;
        f.vx += (ax * 0.06 * dt) / 16; f.vy += (ay * 0.06 * dt) / 16;
        f.x += f.vx * dt; f.y += f.vy * dt + Math.sin(t * 13 + f.seed) * 0.6;
        f.ang += (Math.max(-0.5, Math.min(0.5, f.vx * 1.4)) - f.ang) * 0.1;
        f.open = Math.abs(Math.cos(t * 17 + f.seed));
        if (f.st === "fly" && d < 5) { f.st = "sit"; f.ph = 0; }
        if (f.st === "leave" && (f.x < -60 || f.x > this.W + 60 || f.y < -60)) return false;
      }
      this.butterfly(B, f.x, f.y, f.sz, f.ang, f.open, C);
      return true;
    });
  }
  butterfly(B: Backend, x: number, y: number, s: number, ang: number, o: number, C: any) {
    const ca = Math.cos(ang), sa = Math.sin(ang), T = (px: number, py: number): Pt => [x + (px * ca - py * sa) * s, y + (px * sa + py * ca) * s];
    const wing = (cx: number, cy: number, rx: number, ry: number, a: number, side: number) => {
      const pts: Pt[] = [], c = Math.cos(a), sn = Math.sin(a);
      for (let k = 0; k < 22; k++) {
        const th = (k / 22) * Math.PI * 2, r = 1 + 0.08 * Math.sin(th * 3), lx = Math.cos(th) * rx * r, ly = Math.sin(th) * ry * r;
        pts.push(T(side * (cx + lx * c - ly * sn) * (0.12 + 0.88 * o), cy + lx * sn + ly * c));
      }
      return pts;
    };
    for (const sd of [-1, 1]) {
      B.fill(wing(0.46, 0.28, 0.36, 0.3, 0.5 * sd * sd, sd), C.text);
      B.fill(wing(0.55, -0.32, 0.55, 0.36, -0.55, sd), C.text);
      if (o > 0.35) B.fill(wing(0.66, -0.4, 0.13, 0.11, 0, sd), C.red);
    }
    const body: Pt[] = []; for (let k = 0; k < 18; k++) { const th = (k / 18) * Math.PI * 2; body.push(T(Math.cos(th) * 0.08, Math.sin(th) * 0.48)); }
    B.fill(body, C.blue);
    const lw = Math.max(0.8, s * 0.05);
    B.stroke([T(0, -0.42), T(-0.14, -0.72), T(-0.24, -0.86)], C.blue, lw);
    B.stroke([T(0, -0.42), T(0.14, -0.72), T(0.24, -0.86)], C.blue, lw);
  }
  faceTurn(e: any, x: number, y: number) {
    let wx = 0, wy = 0;
    const A = this.near();
    if (A) {
      const dx = A[0] - x, dy = A[1] - y, d = Math.hypot(dx, dy), reach = 300;
      if (d < reach && d > 0.001) {
        const w = 1 - d / reach, s = w * w * (3 - 2 * w) * Math.min(1, d / 40);
        wx = (dx / d) * s; wy = (dy / d) * s;
      }
    }
    const c = this.fa[e.id] || [0, 0];
    c[0] += (wx - c[0]) * 0.09; c[1] += (wy - c[1]) * 0.09;
    this.fa[e.id] = c;
    return c;
  }
  near(): Pt | null { return this.mx != null ? [this.mx, this.my] : null; }

  // ---------- math ----------
  h(n: number) { const x = Math.sin(n) * 43758.5453; return x - Math.floor(x); }
  spr(t: number, k = 7, w = 16) { if (t <= 0) return 0; return 1 - Math.exp(-t * k) * Math.cos(t * w); }
  eo(t: number) { if (t <= 0) return 0; if (t >= 1) return 1; return 1 - Math.pow(1 - t, 3); }
  rng(seed: number) {
    let s = seed | 0;
    return () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  bez(a: Pt, b: Pt, c: Pt, d: Pt, n: number) {
    const P: Pt[] = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      P.push([u * u * u * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c[0] + t * t * t * d[0], u * u * u * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c[1] + t * t * t * d[1]]);
    }
    return P;
  }
  at(P: Pt[], u: number): [Pt, number] {
    const n = P.length; const i = Math.min(n - 2, Math.max(1, Math.round(u * (n - 1))));
    return [P[i], Math.atan2(P[i + 1][1] - P[i - 1][1], P[i + 1][0] - P[i - 1][0])];
  }
  jit(id: number, f: number, amp: number) {
    if (!amp) return [0, 0, 0];
    return [(this.h(id * 1.37 + f * 7.13) * 2 - 1) * amp, (this.h(id * 2.71 + f * 3.11) * 2 - 1) * amp, (this.h(id * 5.3 + f * 1.7) * 2 - 1) * 0.035];
  }
  path(c: CanvasRenderingContext2D, p: Pt[], closed: boolean) {
    const n = p.length; if (n < 2) return;
    const m = (a: Pt, b: Pt): Pt => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    if (closed) {
      const s = m(p[n - 1], p[0]); c.moveTo(s[0], s[1]);
      for (let i = 0; i < n; i++) { const q = m(p[i], p[(i + 1) % n]); c.quadraticCurveTo(p[i][0], p[i][1], q[0], q[1]); }
      c.closePath();
    } else {
      c.moveTo(p[0][0], p[0][1]);
      for (let i = 1; i < n - 1; i++) { const q = m(p[i], p[i + 1]); c.quadraticCurveTo(p[i][0], p[i][1], q[0], q[1]); }
      c.lineTo(p[n - 1][0], p[n - 1][1]);
    }
  }
  backend(g: CanvasRenderingContext2D): Backend {
    return {
      fill: (p, col) => { g.beginPath(); this.path(g, p, true); g.fillStyle = col; g.fill(); },
      stroke: (p, col, w) => { g.beginPath(); this.path(g, p, false); g.strokeStyle = col; g.lineWidth = w; g.lineCap = "round"; g.lineJoin = "round"; g.stroke(); },
      rect: (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); },
      text: (ch, x, y, S, col) => {
        g.font = `700 ${S}px ${this.o.font}`; g.textAlign = "center"; g.textBaseline = "alphabetic";
        if (this.o.textStyle === "chrome") {
          // sky-to-silver top, hard horizon, pink-mauve bottom: classic Y2K chrome
          const top = y - S * 0.78, gr = g.createLinearGradient(x, top, x, y + S * 0.08);
          gr.addColorStop(0, "#FFFFFF"); gr.addColorStop(0.18, "#F1EDF5"); gr.addColorStop(0.44, "#ADA5BC");
          gr.addColorStop(0.5, "#3B2A40"); gr.addColorStop(0.57, "#9A5F86"); gr.addColorStop(0.8, "#FFC1DF"); gr.addColorStop(1, "#FFFFFF");
          g.lineJoin = "round"; g.lineWidth = Math.max(1.5, S * 0.03); g.strokeStyle = col; g.strokeText(ch, x, y);
          g.fillStyle = gr; g.fillText(ch, x, y);
          g.lineWidth = Math.max(0.8, S * 0.008); g.strokeStyle = "rgba(255,255,255,0.9)"; g.strokeText(ch, x, y);
        } else { g.fillStyle = col; g.fillText(ch, x, y); }
      },
    };
  }
  vine(base: Pt, dir: number, len: number, amp: number, waves: number, ph: number, bend: number, n = 40) {
    const P: Pt[] = [[base[0], base[1]]], step = len / n; let x = base[0], y = base[1];
    for (let i = 1; i <= n; i++) {
      const u = i / n, a = dir + bend * u + amp * Math.sin(u * Math.PI * waves + ph) * Math.min(1, u * 3);
      x += Math.cos(a) * step; y += Math.sin(a) * step; P.push([x, y]);
    }
    return P;
  }
  curl(P: Pt[], sign: number, rad: number) {
    const n = P.length, e = P[n - 1], a = Math.atan2(e[1] - P[n - 2][1], e[0] - P[n - 2][0]);
    const c = [e[0] - Math.sin(a) * sign * rad, e[1] + Math.cos(a) * sign * rad];
    const a0 = Math.atan2(e[1] - c[1], e[0] - c[0]);
    for (let i = 1; i <= 14; i++) { const u = i / 14, t = a0 + sign * u * Math.PI * 1.6, rr = rad * (1 - 0.5 * u); P.push([c[0] + Math.cos(t) * rr, c[1] + Math.sin(t) * rr]); }
    return P;
  }
  weave(r: () => number, startLayer: number) {
    const cuts: number[] = []; const nc = 1 + Math.floor(r() * 3);
    for (let i = 0; i < nc; i++) cuts.push(0.15 + r() * 0.7);
    cuts.sort((a, b) => a - b);
    const segs: { u0: number; u1: number; layer: number }[] = []; let u0 = 0, layer = startLayer;
    for (const c of cuts) {
      if (c <= u0) continue;
      segs.push({ u0, u1: c, layer });
      if (r() < 0.3) { const g = 0.02 + r() * 0.03; u0 = Math.min(0.98, c + g); } else u0 = c;
      layer = 1 - layer;
    }
    segs.push({ u0, u1: 1, layer });
    return segs;
  }
  layerAt(segs: any[], u: number) { for (const s of segs) if (u >= s.u0 && u <= s.u1) return s.layer; return segs[segs.length - 1].layer; }

  // ---------- layout ----------
  resize() {
    const c = this.canvas, r = c.getBoundingClientRect(), d = window.devicePixelRatio || 1;
    if (!r.width || !r.height) return;
    this.W = r.width; this.H = r.height; this.dpr = d;
    c.width = Math.round(r.width * d); c.height = Math.round(r.height * d);
    this.layout(true);
    if (this.still) this.renderStill();
  }
  mw(ch: string) {
    if (this.cache[ch] != null) return this.cache[ch];
    this.g.font = `700 100px ${this.o.font}`;
    let w = this.g.measureText(ch).width / 100;
    if (ch === " ") w *= 1.4;
    return (this.cache[ch] = w);
  }
  // sets tx/ty/tw on letters; keeps headroom for the garden above and below the type
  layoutCore(A: any[], W: number, H: number, prevWrapped: boolean) {
    const maxW = W * 0.8, S0 = H * 0.28 * this.o.scale, LH = 2.1;
    const ws = A.map((l) => this.mw(l.ch));
    const words: any[] = []; let cur: any = null;
    A.forEach((l, i) => {
      if (l.ch === " ") { if (cur) { words.push(cur); cur = null; } words.push({ sp: true, idx: [i] }); }
      else { if (!cur) cur = { idx: [] }; cur.idx.push(i); }
    });
    if (cur) words.push(cur);
    const lineW = (li: number[], S: number) => { let e = li.length; while (e > 0 && A[li[e - 1]].ch === " ") e--; let w = 0; for (let k = 0; k < e; k++) w += ws[li[k]]; return w * S; };
    const wrap = (S: number) => {
      const lines: number[][] = [[]]; let lw = 0;
      for (const w of words) {
        const ww = w.idx.reduce((s: number, i: number) => s + ws[i], 0) * S;
        if (!w.sp && lw > 0 && lw + ww > maxW) { lines.push([]); lw = 0; }
        lines[lines.length - 1].push(...w.idx); lw += ww;
      }
      return lines;
    };
    let lines = [A.map((_, i) => i)];
    const unit = lineW(lines[0], 1);
    let S = unit > 0 ? Math.min(S0, maxW / unit) : S0;
    const multi = words.filter((w) => !w.sp).length > 1;
    let wrapped = multi && (S < H * 0.1 || (prevWrapped && S < H * 0.14));
    if (wrapped) {
      let lo = H * 0.03, hi = H * 0.15;
      for (let k = 0; k < 22; k++) {
        const mid = (lo + hi) / 2, ls = wrap(mid);
        const ok = ls.every((li) => lineW(li, mid) <= maxW) && ls.length * LH * mid <= H * 0.82;
        if (ok) lo = mid; else hi = mid;
      }
      S = lo; lines = wrap(S);
      if (lines.length < 2) wrapped = false;
    }
    const n = lines.length, lh = LH * S;
    lines.forEach((li, k) => {
      let x = W / 2 - lineW(li, S) / 2;
      const y = H / 2 + (k - (n - 1) / 2) * lh + 0.33 * S;
      li.forEach((i) => { const l = A[i], w = ws[i] * S; l.tx = x + w / 2; l.ty = y; l.tw = w; l.line = k; x += w; });
    });
    return { S, wrapped, n };
  }
  layout(snap?: boolean) {
    if (!this.W) return;
    const A = this.letters.filter((l) => !l.dead);
    const res = this.layoutCore(A, this.W, this.H, this.wrapped);
    this.wrapped = res.wrapped;
    A.forEach((l) => { if (l.x == null) { l.x = l.tx; l.y = l.ty; } });
    const S = res.S, last = A[A.length - 1];
    this.St = S;
    this.ctx_ = last ? last.tx + last.tw / 2 + 0.07 * S : this.W / 2;
    this.cty = last ? last.ty - 0.33 * S : this.H / 2;
    if (snap || !this.Sd) { this.Sd = S; this.cx = this.ctx_; this.cy = this.cty; A.forEach((l) => { l.x = l.tx; l.y = l.ty; }); }
  }

  // ---------- phone: keyboard + visible area ----------
  syncVV() {
    const vv = this.vv; if (!vv) return;
    const w = Math.round(vv.width);
    if (this.vvW !== w) { this.vvW = w; this.vvMax = 0; }
    this.vvMax = Math.max(this.vvMax, vv.height);
    const kb = this.vvMax - vv.height > 120, de = document.documentElement;
    de.style.setProperty("--tg-top", vv.offsetTop + "px");
    de.style.setProperty("--tg-h", vv.height + "px");
    if (kb) de.setAttribute("data-kb", ""); else de.removeAttribute("data-kb");
    if (!kb && this.kbWas && document.activeElement === this.input) this.input?.blur();
    this.kbWas = kb;
  }
  wither(now: number) {
    const A = this.letters.filter((l) => !l.dead), last = A[A.length - 1];
    if (!last) return;
    last.dead = now;
    const pv = A[A.length - 2];
    if (pv && pv.ch !== " ") { pv.cut = null; pv.endEls = null; pv.tb = now; }
    this.layout();
  }
  // phone keyboards often skip key events and write into the field instead: mirror the field and apply the difference
  inputDiff(el: HTMLInputElement) {
    if (!this.o.interactive || this._kd) { this.iv = this.composing ? el.value : SENT; if (!this.composing) el.value = SENT; return; }
    const old = this.iv == null ? SENT : this.iv, cur = el.value;
    let p = 0; while (p < old.length && p < cur.length && old[p] === cur[p]) p++;
    let dels = old.length - p;
    if (p === 0 && old[0] === SENT && old.length > 1) dels -= 1;
    const now = performance.now(); this.lastKey = now;
    const added = cur.slice(p).replace(SENT, "");
    const wasAuto = dels > 0 || added ? this.userTook() : false;
    if (!wasAuto) for (let i = 0; i < dels; i++) this.wither(now);
    for (const ch of added) {
      if (ch.charCodeAt(0) === 10) this.enter(); else this.add(ch, now);
    }
    if (this.composing) this.iv = cur; else { el.value = SENT; this.iv = SENT; }
  }

  // ---------- input ----------
  key(e: KeyboardEvent) {
    if (!this.o.interactive) return;
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const t = e.target as HTMLElement | null;
    if (t && t !== this.input && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable)) return;
    if (t && (t.tagName === "BUTTON" || t.tagName === "A") && (e.key === "Enter" || e.key === " ")) return;
    if (e.key !== "Backspace" && e.key !== "Enter" && e.key.length !== 1) return;
    const now = performance.now();
    const wasAuto = this.userTook();
    if (e.key === "Backspace") { e.preventDefault(); this.mark(); if (!wasAuto) this.wither(now); return; }
    if (e.key === "Enter") { e.preventDefault(); this.mark(); this.enter(); return; }
    e.preventDefault(); this.mark();
    this.add(e.key, now);
  }
  enter() {
    if (this.o.onEnter) this.o.onEnter();
    else { this.letters = []; this.layout(); }
  }
  mark() { this.lastKey = performance.now(); this._kd = true; setTimeout(() => { this._kd = false; }, 0); }
  add(ch: string, now: number) {
    const A = this.letters.filter((l) => !l.dead), last = A[A.length - 1];
    if (ch === " ") {
      if (last && last.ch !== " ") { last.cut = now; this.genEnd(last, now - last.birth); }
      this.letters.push({ ch: " ", id: this.uid++, birth: now, els: [] });
      this.layout(); return;
    }
    const same = last && last.ch !== " ";
    const l: any = { ch, id: this.uid++, birth: now, tb: now, ws: same ? last.ws : Math.floor(this.rand() * 1e9), wi: same ? last.wi + 1 : 0, prev: same ? last : null };
    this.gen(l);
    this.letters.push(l);
    this.layout();
  }

  // ---------- growth ----------
  wordParams(ws: number) {
    const r = this.rng(ws * 7 + 13), dens = this.o.density;
    return { roseP: 0.3 + r() * 0.3, leafy: (0.6 + r() * 0.8) * dens, dens, lean: (r() - 0.5) * 0.6, big: 0.85 + r() * 0.45, curvy: 0.8 + r() * 0.6, bridgeP: Math.min(0.95, (0.45 + r() * 0.35) * dens), w: 0.5 };
  }
  grow(r: () => number, E: any[], nid: () => number, p: any, o: any): Pt[] {
    const tip = o.tip || (r() < p.roseP ? "rose" : r() < 0.45 ? "fan" : r() < 0.6 ? "leaf" : "curl");
    let P: Pt[] = o.pts || this.vine(o.base, o.dir, o.len, (0.35 + r() * 0.45) * p.curvy, 1 + r() * 1.6, r() * 6.28, (r() - 0.5) * 1.2, 40);
    if (tip === "curl") P = this.curl(P, r() < 0.5 ? -1 : 1, 0.05 + r() * 0.05);
    const segs = this.weave(r, o.layer0 != null ? o.layer0 : r() < 0.5 ? 0 : 1);
    const dur = Math.max(320, (o.len || 0.8) * 620);
    const thorns = []; const nt = Math.floor(r() * 2.5);
    for (let i = 0; i < nt; i++) thorns.push({ u: 0.15 + r() * 0.65, s: r() < 0.5 ? -1 : 1 });
    E.push({ t: "stem", id: nid(), pts: P, segs, d0: o.d0, dur, w: o.depth ? 0.82 : 1, thorns });
    const nl = Math.floor(r() * 2.8 * p.leafy);
    let sd = r() < 0.5 ? -1 : 1;
    for (let i = 0; i < nl; i++) {
      const u = 0.25 + r() * 0.6, [q, a] = this.at(P, u); sd = -sd;
      E.push({ t: "leaf", id: nid(), x: q[0], y: q[1], a: a + sd * (0.55 + r() * 0.5), L: (0.14 + r() * 0.2) * (o.depth ? 0.8 : 1), bend: (r() - 0.5) * 1.2, layer: this.layerAt(segs, u), d0: o.d0 + dur * u });
    }
    const [tp, ta] = this.at(P, 1), td = o.d0 + dur * 0.8, tl = this.layerAt(segs, 1);
    if (tip === "rose") {
      const R = (0.13 + r() * 0.15) * p.big * (o.depth ? 0.75 : 1);
      // legibility: a rose sitting over the letter body mostly goes behind it
      const over = tp[1] > -0.78 && tp[1] < 0.05 && Math.abs(tp[0]) < p.w * 0.5;
      const layer = over ? (r() < 0.22 ? 1 : 0) : r() < 0.6 ? 1 : tl;
      E.push({ t: "rose", id: nid(), x: tp[0], y: tp[1], R, rot: (r() - 0.5) * 1.0, ph1: r() * 6.28, ph2: r() * 6.28, turns: 1.8 + r() * 1, layer, d0: td });
      if (r() < 0.2) {
        const oo = ta + (r() < 0.5 ? 1 : -1) * 1.3;
        E.push({ t: "rose", id: nid(), x: tp[0] + Math.cos(oo) * R * 1.4, y: tp[1] + Math.sin(oo) * R * 1.4, R: R * (0.6 + r() * 0.3), rot: (r() - 0.5) * 1.2, ph1: r() * 6.28, ph2: r() * 6.28, turns: 1.8 + r(), layer, d0: td + 120 });
      }
    } else if (tip === "fan") {
      const spread = 0.6 + r() * 0.3;
      for (let j = 0; j < 2; j++) E.push({ t: "leaf", id: nid(), x: tp[0], y: tp[1], a: ta + (j - 0.5) * spread, L: 0.2 + r() * 0.2, bend: (j - 0.5) * 0.8, layer: tl, d0: td + j * 60 });
    } else if (tip === "leaf") {
      E.push({ t: "leaf", id: nid(), x: tp[0], y: tp[1], a: ta + (r() - 0.5) * 0.3, L: 0.16 + r() * 0.16, bend: r() - 0.5, layer: tl, d0: td });
    }
    if (!o.depth && r() < 0.3) {
      const u = 0.35 + r() * 0.35, [q, a] = this.at(P, u);
      this.grow(r, E, nid, p, { base: q, dir: a + (r() < 0.5 ? -1 : 1) * (0.7 + r() * 0.4), len: (o.len || 0.8) * (0.35 + r() * 0.2), d0: o.d0 + dur * u, depth: 1, layer0: this.layerAt(segs, u) });
    }
    return P;
  }
  gen(l: any) {
    const r = this.rng((l.ws ^ Math.imul(l.wi + 1, 2654435761)) + Math.floor(this.rand() * 1e6));
    const p = this.wordParams(l.ws), E: any[] = []; let k0 = 0; const nid = () => l.id * 100 + k0++;
    const w = this.mw(l.ch), inX = () => (r() - 0.5) * w * 0.7; p.w = w;
    const nUp = 1 + (r() < 0.45 * p.dens ? 1 : 0);
    for (let i = 0; i < nUp; i++) {
      this.grow(r, E, nid, p, { base: [inX(), -r() * 0.3], dir: -Math.PI / 2 + p.lean * 0.5 + (r() - 0.5) * 0.7, len: 0.6 + r() * 0.5, d0: 40 + i * 130, tip: l.wi === 0 && i === 0 ? "rose" : null });
    }
    if (r() < 0.4 * p.dens) this.grow(r, E, nid, p, { base: [inX(), -0.1 - r() * 0.35], dir: Math.PI / 2 + (r() - 0.5) * 0.8, len: 0.35 + r() * 0.35, d0: 160 });
    if (l.prev && r() < p.bridgeP) {
      const px = -(this.mw(l.prev.ch) + w) / 2;
      const a: Pt = [inX(), -0.05 - r() * 0.55], b: Pt = [px + (r() - 0.5) * 0.25, -0.05 - r() * 0.55];
      const bulge = (r() < 0.55 ? -1 : 1) * (0.4 + r() * 0.4), dx = b[0] - a[0];
      let P = this.bez(a, [a[0] + dx * 0.15, a[1] + bulge], [b[0] - dx * 0.15, b[1] + bulge * 0.9], b, 40);
      if (r() < 0.45) P = P.slice(0, Math.floor(P.length * (0.7 + r() * 0.2)));
      this.grow(r, E, nid, p, { pts: P, len: Math.abs(dx) + Math.abs(bulge), d0: 90, tip: r() < 0.5 ? "curl" : r() < 0.5 ? "leaf" : "rose" });
    }
    if (l.wi === 0) this.grow(r, E, nid, p, { base: [-w * 0.3, -0.15 - r() * 0.4], dir: Math.PI + (r() - 0.5) * 1.2, len: 0.45 + r() * 0.3, d0: 120, tip: "curl" });
    l.els = E;
    l.endEls = null;
    const T: any[] = [], tr = this.rng(l.id * 977 + Math.floor(this.rand() * 1e6));
    this.grow(tr, T, () => l.id * 100 + 90 + T.length, p, { base: [w * 0.25, -0.1 - tr() * 0.45], dir: (tr() - 0.5) * 1.4, len: 0.45 + tr() * 0.25, d0: 0, tip: "curl", depth: 1 });
    l.tend = T.filter((e) => e.t === "stem").slice(0, 1);
  }
  genEnd(l: any, rel: number) {
    const r = this.rng(l.ws + l.wi * 31 + Math.floor(this.rand() * 1e6)), p = this.wordParams(l.ws), E: any[] = [];
    let k0 = 50; const nid = () => l.id * 100 + k0++;
    const w = this.mw(l.ch), n = 1 + Math.floor(r() * 2.5); p.w = w;
    for (let i = 0; i < n; i++) {
      const dir = -Math.PI / 2 + 0.6 + (i - (n - 1) / 2) * 0.9 + (r() - 0.5) * 0.4;
      this.grow(r, E, nid, p, { base: [(r() - 0.2) * w * 0.6, -r() * 0.5], dir, len: 0.4 + r() * 0.45, d0: rel + 40 + i * 90, depth: 1, tip: i === 0 || r() < 0.5 ? "rose" : "fan" });
    }
    l.endEls = E;
  }

  strokeRange(B: Backend, P: Pt[], a: number, b: number, col: string, w: number) {
    const n = P.length - 1, ia = a * n, ib = b * n;
    const lerp = (t: number): Pt => { const i = Math.min(n - 1, Math.floor(t)), f = t - i; return [P[i][0] + (P[i + 1][0] - P[i][0]) * f, P[i][1] + (P[i + 1][1] - P[i][1]) * f]; };
    const pts = [lerp(ia)];
    for (let i = Math.floor(ia) + 1; i < ib; i++) pts.push(P[i]);
    pts.push(lerp(ib));
    if (pts.length >= 2) B.stroke(pts, col, w);
  }
  thorn(B: Backend, P: Pt[], u: number, s: number, S: number) {
    const [p, a] = this.at(P, u), d = a + s * 2.3, L = S * 0.045;
    B.stroke([p, [p[0] + Math.cos(d) * L, p[1] + Math.sin(d) * L]], this.cc.blue, S * 0.022);
  }
  leaf(B: Backend, bx: number, by: number, a: number, L: number, bend: number) {
    if (L < 0.5) return;
    const ca = Math.cos(a), sa = Math.sin(a), px = -sa, py = ca;
    const ax = (u: number): Pt => { const b = Math.sin(Math.PI * u) * bend * 0.15 * L; return [bx + ca * u * L + px * b, by + sa * u * L + py * b]; };
    const hw = (u: number) => L * 0.18 * Math.sin(Math.PI * Math.pow(u, 0.8));
    const N = 12, s1: Pt[] = [], s2: Pt[] = [];
    for (let i = 0; i <= N; i++) { const u = i / N, c = ax(u), w = hw(u); s1.push([c[0] + px * w, c[1] + py * w]); s2.push([c[0] - px * w, c[1] - py * w]); }
    const tip = ax(1), base = ax(0);
    B.fill([base, ...s1.slice(1, N), tip, tip, ...s2.slice(1, N).reverse(), base], this.cc.blue);
    if (L > 6) { const v: Pt[] = []; for (let i = 0; i <= 8; i++) v.push(ax(0.08 + (0.72 * i) / 8)); B.stroke(v, this.cc.vein, Math.max(0.8, L * 0.03)); }
  }
  rose(B: Backend, cx: number, cy: number, R: number, rot: number, e: any, a: number, tl: number[] | null) {
    const cr = Math.cos(rot), sr = Math.sin(rot);
    const tm = tl ? Math.hypot(tl[0], tl[1]) : 0, ux = tm ? tl![0] / tm : 0, uy = tm ? tl![1] / tm : 0, sq = -0.28 * tm;
    const T = (x: number, y: number, z = 0): Pt => {
      let dx = x * cr - y * sr, dy = x * sr + y * cr;
      if (tm) { const k = (dx * ux + dy * uy) * sq; dx += k * ux + tl![0] * R * z; dy += k * uy + tl![1] * R * z; }
      return [cx + dx, cy + dy];
    };
    // petals, back to front: [cx, cy, rx, ry, angle, depth, edge]
    const P = [
      [0, -0.36, 0.56, 0.54, 0, 0, 0],
      [-0.5, -0.06, 0.6, 0.6, -0.35, 0, 0],
      [0.52, -0.06, 0.6, 0.6, 0.35, 0, 0],
      [-0.42, 0.3, 0.62, 0.48, 0.2, 0.12, 1],
      [0.47, 0.3, 0.62, 0.48, -0.2, 0.12, 1],
      [0.05, 0.42, 0.56, 0.38, 0, 0.14, 0],
    ];
    const ax0 = 0, ay0 = 0.5, lw = Math.max(0.8, R * 0.045), st = 85;
    P.forEach((q, i) => {
      const s = this.spr((a - i * st) / 1000, 8, 14); if (s <= 0.001) return;
      const open = (1 - Math.min(1, s)) * (q[0] < 0 ? 0.5 : -0.5), ang = q[4] + open, ca = Math.cos(ang), sa = Math.sin(ang);
      const pt = (th: number) => {
        const rr = 1 + 0.08 * Math.sin(3 * th + e.ph1 + i) + 0.04 * Math.sin(5 * th + e.ph2);
        const lx = Math.cos(th) * q[2] * rr, ly = Math.sin(th) * q[3] * rr;
        const px = q[0] + lx * ca - ly * sa, py = q[1] + lx * sa + ly * ca;
        return T((ax0 + (px - ax0) * s) * R, (ay0 + (py - ay0) * s) * R, q[5]);
      };
      const pts: Pt[] = []; for (let k = 0; k < 26; k++) pts.push(pt((k / 26) * Math.PI * 2));
      B.fill(pts, this.cc.red);
      if (q[6] && R >= 12 && s > 0.4) {
        const arc: Pt[] = []; for (let k = 0; k <= 14; k++) arc.push(pt(Math.PI * (1.18 + (0.64 * k) / 14)));
        this.strokeRange(B, arc, 0, Math.min(1, (s - 0.4) / 0.5), this.cc.line, lw * 0.8);
      }
    });
    const fr = this.eo((a - P.length * st - 80) / 520);
    if (fr > 0 && R > 3) {
      const sp: Pt[] = [], scl: Pt[] = [];
      const turns = R < 20 ? Math.min(e.turns, 1.3) : R < 32 ? e.turns * 0.8 : e.turns;
      for (let i = 0; i <= 70; i++) { const u = i / 70, th = e.ph1 + u * turns * Math.PI * 2, rr = R * (0.08 + 0.57 * u); sp.push(T(Math.cos(th) * rr * 1.05, Math.sin(th) * rr * 0.72 - 0.12 * R, 0.34 - 0.24 * u)); }
      this.strokeRange(B, sp, 0, fr, this.cc.line, lw);
      if (R >= 14) {
        for (let i = 0; i <= 36; i++) { const u = i / 36; scl.push(T((-0.72 + 1.5 * u) * R, 0.36 * R + 0.16 * R * Math.abs(Math.sin(u * Math.PI * 3)), 0.18)); }
        this.strokeRange(B, scl, 0, fr, this.cc.line, lw);
      }
    }
  }

  // ---------- render ----------
  frame() {
    const now = performance.now(), dt = Math.min(64, now - (this.lt || now)); this.lt = now;
    const k = 1 - Math.exp(-dt / 80);
    this.Sd += (this.St - this.Sd) * k;
    this.cx += (this.ctx_ - this.cx) * k; this.cy += (this.cty - this.cy) * k;
    for (const l of this.letters) if (!l.dead && l.tx != null) { l.x += (l.tx - l.x) * k; l.y += (l.ty - l.y) * k; }
    this.letters = this.letters.filter((l) => !(l.dead && now - l.dead > 300));
    this.paint(now);
  }
  colors() {
    const p = this.o.palette;
    return { red: p.flower, blue: p.stem, line: p.line, text: p.text, vein: p.bg };
  }
  paint(now: number) {
    const g = this.g, d = this.dpr;
    if (!this.W) return;
    g.setTransform(d, 0, 0, d, 0, 0);
    if (this.o.transparent) g.clearRect(0, 0, this.W, this.H);
    else { g.fillStyle = this.o.palette.bg; g.fillRect(0, 0, this.W, this.H); }
    const B = this.backend(g), C = this.colors();
    const st = { letters: this.letters, S: this.Sd, C, boil: this.o.boil, recoil: this.o.recoil, speed: 1, wither: 260, face: true };
    this.r3on = !!this.r3?.ok;
    this.render(B, now, st);
    this.r3on = false;
    if (this.o.flies) this.drawFlies(B, now, C);
    if (this.o.caret) {
      const S = this.Sd, on = now - this.lastKey < 500 || Math.floor(now / 530) % 2 === 0, hf = this.eo((now - this.t0) / 600);
      if (on && hf > 0) { const h = 0.8 * S * hf, w = Math.max(2, S * 0.03); B.rect(this.cx - w / 2, this.cy - h / 2, w, h, C.text); }
    }
  }
  render(B: Backend, now: number, st: any) {
    const S = st.S, L = st.letters, act = L.filter((l: any) => !l.dead), sp = st.speed || 1;
    this.cc = st.C; this._now = now; if (st.face) this.perch = [];
    if (st.face) for (const l of L) {
      let tx = 0, ty = 0;
      const A = !l.dead && l.ch !== " " ? this.near() : null;
      if (A) {
        const dx = A[0] - l.x, dy = A[1] - (l.y - S * 0.6), d = Math.hypot(dx, dy), reach = Math.max(260, S * 3.2);
        if (d < reach && d > 1) { const w = 1 - d / reach, s = w * w * (3 - 2 * w); tx = (dx / d) * s; ty = (dy / d) * s; }
      }
      const c = l.lean || (l.lean = [0, 0]);
      c[0] += (tx - c[0]) * 0.07; c[1] += (ty - c[1]) * 0.07;
    }
    const f = st.boil ? Math.floor(now / 120) : 0, amp = st.boil ? Math.max(0.8, S * 0.01) : 0;
    const kd = (l: any) => (l.dead ? 1 - this.eo((now - l.dead) / st.wither) : 1);
    const draw = (layer: number) => {
      for (const l of L) {
        if (l.ch === " " || !l.els) continue;
        const age = (now - l.birth) * sp, kk = kd(l);
        const each = (e: any) => { if (e.t === "stem") this.drawStem(B, e, l, age, kk, st, f, amp, layer); else if (e.layer === layer) this.drawEl(B, e, l, age, kk, st, f, amp); };
        l.els.forEach(each);
        if (l.endEls) l.endEls.forEach(each);
        const i = act.indexOf(l), nx = i >= 0 ? act[i + 1] : null;
        if (l.tend && (l.dead || !nx || nx.ch === " ")) {
          let fr = this.eo(((now - l.tb) * sp - 150) / 450);
          if (l.cut != null) fr *= 1 - this.eo(((now - l.cut) * sp) / 150) * Math.min(0.85, st.recoil / (0.6 * S));
          for (const e of l.tend) this.drawStem(B, e, l, age, kk, st, f, amp, layer, fr * kk);
        }
      }
    };
    const roses = () => { if (this.r3on) this.r3!.flush(this.g, this.W, this.H, this.dpr); };
    draw(0);
    roses();
    if (!this.o.hideText) for (const l of L) if (l.ch !== " " && !l.dead) B.text(l.ch, l.x, l.y, S, st.C.text);
    draw(1);
    roses();
    if (this.o.sparkles) this.drawSparkles(B, now);
  }
  // twinkling four-point stars beside roughly a third of the open roses
  drawSparkles(B: Backend, now: number) {
    for (const p of this.perch) {
      if (this.h(p.id * 3.17) > 0.5) continue;
      const k = this.h(p.id * 7.7), ph = now / 1000 * (1.4 + k) + k * 6.28, tw = Math.max(0, Math.sin(ph));
      if (tw < 0.05) continue;
      const a = k * 6.28, d = p.R * (1.05 + this.h(p.id * 1.9) * 0.5);
      const x = p.x + Math.cos(a) * d, y = p.y + Math.sin(a) * d, r = Math.max(6, p.R * 0.55) * tw;
      const star = (s: number): Pt[] => {
        const pts: Pt[] = [];
        for (let i = 0; i < 8; i++) { const t = (i / 8) * Math.PI * 2 + ph * 0.3, rr = i % 2 ? s * 0.22 : s; pts.push([x + Math.cos(t) * rr, y + Math.sin(t) * rr]); }
        return pts;
      };
      B.fill(star(r), "#FFFFFF");
      B.fill(star(r * 0.45), this.cc.line);
    }
  }
  wpt(st: any, l: any, x: number, y: number): Pt {
    if (l.birth != null && this._now != null) {
      const t = ((this._now - l.birth) * (st.speed || 1)) / 1000;
      if (t > 0 && t < 2.5) {
        const hh = Math.max(0, (l.y - y) / st.S), dmp = Math.exp(-t * 3.2), dir = l.id % 2 ? 1 : -1;
        x += st.S * 0.07 * hh * dmp * Math.sin(t * 11) * dir;
        y += st.S * 0.035 * hh * dmp * Math.sin(t * 11 + 1.2);
      }
    }
    if (st.face && l.lean) {
      const hh = Math.min(2.5, Math.max(0, (l.y - y) / st.S)), f = hh * hh * 0.5 + hh * 0.5;
      x += l.lean[0] * st.S * 0.1 * f;
      y += l.lean[1] * st.S * 0.05 * f;
    }
    return [x, y];
  }
  drawStem(B: Backend, e: any, l: any, age: number, kk: number, st: any, f: number, amp: number, layer: number, frO?: number) {
    const S = st.S, fr = frO != null ? frO : this.eo((age - e.d0) / e.dur) * kk; if (fr <= 0) return;
    const j = this.jit(e.id, f, amp);
    const P = e.pts.map((p: Pt) => this.wpt(st, l, l.x + p[0] * S + j[0], l.y + p[1] * S + j[1]));
    for (const sg of e.segs) {
      if (sg.layer !== layer) continue;
      const b = Math.min(sg.u1, fr); if (b <= sg.u0) continue;
      this.strokeRange(B, P, sg.u0, b, st.C.blue, S * 0.022 * (e.w || 1));
    }
    for (const th of e.thorns) if (fr > th.u && this.layerAt(e.segs, th.u) === layer) this.thorn(B, P, th.u, th.s, S);
  }
  drawEl(B: Backend, e: any, l: any, age: number, kk: number, st: any, f: number, amp: number) {
    const S = st.S, j = this.jit(e.id, f, amp), wx = (x: number, y: number) => this.wpt(st, l, l.x + x * S + j[0], l.y + y * S + j[1]);
    if (e.t === "leaf") {
      const sc = this.spr((age - e.d0) / 1000, 7, 15) * kk; if (sc <= 0) return;
      const p = wx(e.x, e.y); this.leaf(B, p[0], p[1], e.a + j[2], e.L * S * sc, e.bend);
    } else if (e.t === "rose") {
      const a = age - e.d0; if (a < 0) return;
      if (kk <= 0.001) return;
      const p = wx(e.x, e.y), tl = st.face ? this.faceTurn(e, p[0], p[1]) : null;
      if (st.face && !l.dead && a > 700) this.perch.push({ id: e.id, x: p[0], y: p[1], R: e.R * S * kk });
      if (this.r3on) this.r3!.add({ x: p[0], y: p[1], R: e.R * S * kk, rot: e.rot + j[2], a, lx: tl ? tl[0] : 0, ly: tl ? tl[1] : 0, ph1: e.ph1, ph2: e.ph2 });
      else this.rose(B, p[0], p[1], e.R * S * kk, e.rot + j[2] + (tl ? tl[0] * 0.22 : 0), e, a, tl);
    }
  }
}
