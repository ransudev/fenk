// Real 3D roses for the Type Garden. The engine queues each bloom it would have drawn
// in 2D (screen position, radius, age, lean) and this renderer draws them as layered,
// cupped chrome-candy petals in one offscreen WebGL canvas, which is then composited
// into the garden's 2D canvas at the right depth (behind or in front of the letters).
// Loaded lazily (dynamic import) so three.js never blocks the intro's first frame.

import * as THREE from "three";

export interface RoseDraw {
  /** screen px */
  x: number;
  y: number;
  /** bloom radius in px (already scaled by wither) */
  R: number;
  /** in-plane rotation, radians, screen space (clockwise positive) */
  rot: number;
  /** ms since this rose started growing */
  a: number;
  /** smoothed lean toward the pointer, screen space, |v| <= 1 */
  lx: number;
  ly: number;
  /** stable per-rose randomness */
  ph1: number;
  ph2: number;
}

// ---------- petal geometry ----------
// A petal grows along +Y from its base at the origin, width along X. Its inner face
// looks toward -Z (the flower's axis); edges cup inward, outer petals roll back at the tip.
function petalGeometry(width: number, cup: number, curl: number, roll: number, ripple: number) {
  const NU = 14, NV = 14;
  const pos: number[] = [], col: number[] = [], idx: number[] = [];
  for (let j = 0; j <= NV; j++) {
    const v = j / NV;
    // narrow claw at the base, broadest around 70%, rounded crown
    const w = width * (0.16 + 0.84 * Math.sin((Math.PI / 2) * Math.min(1, v / 0.68)));
    for (let i = 0; i <= NU; i++) {
      const u = (i / NU) * 2 - 1;
      const x = u * w;
      const crown = 1 - 0.42 * u * u * Math.pow(v, 2.4);
      const wav = ripple * Math.sin(u * 7.0 + 1.3) * Math.pow(v, 4);
      const y = v * crown + wav * 0.4;
      let z = -cup * u * u * w;
      z += curl * Math.pow(Math.max(0, v - 0.5), 2) * 2.2;
      z += roll * Math.pow(Math.abs(u), 3) * Math.pow(v, 2.5);
      z += wav;
      pos.push(x, y, z);
      // darker, deeper colour in the heart of the bloom, bright lip
      const k = 0.42 + 0.58 * Math.min(1, Math.pow(v / 0.75, 0.8));
      col.push(k, k, k);
    }
  }
  for (let j = 0; j < NV; j++)
    for (let i = 0; i < NU; i++) {
      const a = j * (NU + 1) + i, b = a + 1, c = a + NU + 1, d = c + 1;
      idx.push(a, c, b, b, c, d);
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

// a small furled bud for the very centre, darker at its base
function core() {
  const g = new THREE.SphereGeometry(1, 20, 14);
  const p = g.attributes.position, col: number[] = [];
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i), a = Math.atan2(p.getZ(i), p.getX(i));
    const tw = 1 + 0.12 * Math.sin(a * 3 + y * 4); // twisted, petal-ish lobes
    p.setXYZ(i, p.getX(i) * 0.13 * tw, (y + 1) * 0.15, p.getZ(i) * 0.13 * tw);
    const k = 0.45 + 0.55 * ((y + 1) / 2);
    col.push(k, k, k);
  }
  g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  g.computeVertexNormals();
  return g;
}

// ---------- bloom structure ----------
// v: geometry variant, n: petals in the ring, off: ring phase (fraction of a turn),
// r0: distance from the axis, h: height, a0/a1: closed/open tilt, L: length, sx: width scale,
// d: delay before the ring starts growing (ms), tone: colour index
interface Ring { v: number; n: number; off: number; r0: number; h: number; a0: number; a1: number; L: number; sx: number; d: number; tone: number }
const RINGS: Ring[] = [
  { v: 2, n: 5, off: 0.0, r0: 0.13, h: 0.0, a0: 0.18, a1: 1.28, L: 0.94, sx: 1.0, d: 0, tone: 0 },
  { v: 1, n: 5, off: 0.5, r0: 0.1, h: 0.03, a0: 0.06, a1: 0.82, L: 0.84, sx: 1.0, d: 90, tone: 1 },
  { v: 1, n: 4, off: 0.25, r0: 0.07, h: 0.06, a0: 0.0, a1: 0.46, L: 0.68, sx: 0.95, d: 180, tone: 2 },
  { v: 0, n: 3, off: 0.6, r0: 0.03, h: 0.08, a0: -0.14, a1: 0.1, L: 0.52, sx: 0.9, d: 270, tone: 3 },
  // the furled heart that closes the centre
  { v: 3, n: 1, off: 0, r0: 0, h: 0.06, a0: 0, a1: 0, L: 1, sx: 1, d: 200, tone: 3 },
];
const PETALS = RINGS.flatMap((r) =>
  Array.from({ length: r.n }, (_, k) => ({ ...r, phi: ((k + r.off) / r.n) * Math.PI * 2, d: r.d + k * 22, k })),
);

// two families: hot-pink candy chrome, and the occasional pearl-silver bloom with pink heart
const PINK = ["#e8007f", "#ff3d9c", "#ff6fb6", "#ffa6d2"].map((c) => new THREE.Color(c));
const PEARL = ["#d9cbe0", "#efe4f2", "#fbeef6", "#ff8cc6"].map((c) => new THREE.Color(c));

const MAX = 1400; // petals per variant per pass

function hash(n: number) { const x = Math.sin(n) * 43758.5453; return x - Math.floor(x); }
function spr(t: number, k = 8, w = 14) { return t <= 0 ? 0 : 1 - Math.exp(-t * k) * Math.cos(t * w); }
function eo(t: number) { return t <= 0 ? 0 : t >= 1 ? 1 : 1 - Math.pow(1 - t, 3); }

// a chrome studio sky: white zenith, blush haze, a dark horizon band and a hot-pink floor,
// with a couple of bright cards so every petal lip catches a highlight
function studio(renderer: THREE.WebGLRenderer) {
  const env = new THREE.Scene();
  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(10, 64, 32),
    new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      vertexShader: "varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }",
      fragmentShader: `
        varying vec3 vP;
        void main(){
          float y = vP.y;
          vec3 zen = vec3(1.0), haze = vec3(1.0,0.78,0.88), hor = vec3(0.16,0.03,0.12), flr = vec3(1.0,0.22,0.6);
          vec3 c = y > 0.0
            ? mix(hor, mix(haze, zen, smoothstep(0.25, 0.9, y)), smoothstep(0.0, 0.18, y))
            : mix(hor, flr, smoothstep(0.0, -0.45, y));
          gl_FragColor = vec4(c * 1.15, 1.0);
        }`,
    }),
  );
  env.add(dome);
  const card = (w: number, h: number, c: THREE.ColorRepresentation, k: number, p: [number, number, number]) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), side: THREE.DoubleSide }));
    m.position.set(...p);
    m.lookAt(0, 0, 0);
    env.add(m);
  };
  card(5, 2.2, "#ffffff", 5, [-4, 5, 6]);
  card(1.2, 6, "#ffffff", 3, [6, 1, 4]);
  card(4, 3, "#ff4fa3", 3, [2, -5, 5]);
  card(3, 3, "#c9b8ff", 2, [-6, -1, 2]);
  const pm = new THREE.PMREMGenerator(renderer);
  const rt = pm.fromScene(env, 0.015);
  pm.dispose();
  env.traverse((o) => {
    if (o instanceof THREE.Mesh) { o.geometry.dispose(); (o.material as THREE.Material).dispose(); }
  });
  return rt;
}

export class RoseRenderer {
  readonly canvas: HTMLCanvasElement;
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera = new THREE.OrthographicCamera(0, 1, 0, -1, 1, 80000);
  private meshes: THREE.InstancedMesh[] = [];
  private geos: THREE.BufferGeometry[] = [];
  private mat: THREE.MeshPhysicalMaterial;
  private envRT: THREE.WebGLRenderTarget;
  private queue: RoseDraw[] = [];
  private size = [0, 0, 0];
  private lost = false;
  // scratch
  private mR = new THREE.Matrix4();
  private mP = new THREE.Matrix4();
  private mT = new THREE.Matrix4();
  private mO = new THREE.Matrix4();
  private c = new THREE.Color();

  constructor() {
    this.canvas = document.createElement("canvas");
    this.renderer = new THREE.WebGLRenderer({ canvas: this.canvas, alpha: true, antialias: true, premultipliedAlpha: true, powerPreference: "high-performance" });
    this.renderer.setClearColor(0x000000, 0);
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.05;
    this.renderer.autoClear = false;
    this.canvas.addEventListener("webglcontextlost", () => { this.lost = true; });

    this.envRT = studio(this.renderer);
    this.scene.environment = this.envRT.texture;

    const key = new THREE.DirectionalLight(0xffffff, 1.4);
    key.position.set(-0.6, 1, 1.2);
    const rim = new THREE.DirectionalLight(0xff6fb6, 1.2);
    rim.position.set(1, -0.4, -0.6);
    this.scene.add(key, rim);

    this.mat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      vertexColors: true,
      metalness: 0.74,
      roughness: 0.12,
      clearcoat: 1,
      clearcoatRoughness: 0.04,
      iridescence: 0.35,
      iridescenceIOR: 1.35,
      iridescenceThicknessRange: [180, 420],
      envMapIntensity: 1.25,
      side: THREE.DoubleSide,
    });

    // bud (tight, upright), inner/middle (cupped), outer (wide, rolled back at the lip)
    this.geos = [
      petalGeometry(0.42, 0.55, 0.0, 0.0, 0.0),
      petalGeometry(0.5, 0.42, 0.06, 0.1, 0.006),
      petalGeometry(0.58, 0.24, 0.28, 0.16, 0.01),
      core(),
    ];
    for (const g of this.geos) {
      const m = new THREE.InstancedMesh(g, this.mat, MAX);
      m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      m.setColorAt(0, this.c.set(1, 1, 1));
      m.instanceColor!.setUsage(THREE.DynamicDrawUsage);
      m.frustumCulled = false;
      m.count = 0;
      this.meshes.push(m);
      this.scene.add(m);
    }
  }

  get ok() { return !this.lost; }

  add(d: RoseDraw) { if (d.R > 0.5) this.queue.push(d); }

  private resize(W: number, H: number, dpr: number) {
    const s = this.size;
    if (s[0] === W && s[1] === H && s[2] === dpr) return;
    this.size = [W, H, dpr];
    this.renderer.setPixelRatio(dpr);
    this.renderer.setSize(W, H, false);
    this.camera.left = 0; this.camera.right = W; this.camera.top = 0; this.camera.bottom = -H;
    this.camera.position.set(0, 0, 40000);
    this.camera.updateProjectionMatrix();
  }

  /** Draws every queued rose and composites them into `g` (whose transform is CSS px * dpr). */
  flush(g: CanvasRenderingContext2D, W: number, H: number, dpr: number) {
    const Q = this.queue;
    if (!Q.length || this.lost) { Q.length = 0; return; }
    this.resize(W, H, Math.min(dpr, 2));
    const cnt = [0, 0, 0, 0];
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    const { mR, mP, mT, mO, c } = this;

    Q.forEach((d, qi) => {
      const ext = d.R * 1.4;
      x0 = Math.min(x0, d.x - ext); y0 = Math.min(y0, d.y - ext);
      x1 = Math.max(x1, d.x + ext); y1 = Math.max(y1, d.y + ext);

      const pearl = hash(d.ph1 * 13.1 + d.ph2) < 0.2;
      const pal = pearl ? PEARL : PINK;
      const tone = 0.92 + hash(d.ph2 * 5.3) * 0.16;
      // the bloom faces the viewer, tipped up so you look into the cup, leaning toward the pointer
      mR.makeTranslation(d.x, -d.y + d.R * 0.18, Math.min(qi, 150) * 260)
        .multiply(mT.makeRotationY(d.lx * 0.6))
        .multiply(mT.makeRotationX(d.ly * 0.6))
        .multiply(mT.makeRotationZ(-d.rot))
        .multiply(mT.makeRotationX(0.92 + (hash(d.ph1) - 0.5) * 0.25))
        .multiply(mT.makeScale(d.R * 0.94, d.R * 0.94, d.R * 0.94));

      for (const p of PETALS) {
        const t = d.a - p.d;
        const s = spr(t / 1000);
        if (s <= 0.002) continue;
        const v = p.v, i = cnt[v];
        if (i >= MAX) continue;
        const open = eo((t - 120) / 1100);
        const jit = hash(d.ph1 * 3.7 + p.phi * 11 + p.k);
        const al = p.a0 + (p.a1 - p.a0) * open + (jit - 0.5) * 0.12;
        const L = p.L * (0.92 + jit * 0.16) * s;
        mP.makeRotationY(p.phi + d.ph1 + (jit - 0.5) * 0.25)
          .multiply(mT.makeTranslation(0, p.h, p.r0 * Math.min(1, s)))
          .multiply(mT.makeRotationX(al))
          .multiply(mT.makeScale(L * p.sx, L, L));
        mO.multiplyMatrices(mR, mP);
        this.meshes[v].setMatrixAt(i, mO);
        this.meshes[v].setColorAt(i, c.copy(pal[p.tone]).multiplyScalar(tone));
        cnt[v] = i + 1;
      }
    });

    for (let v = 0; v < this.meshes.length; v++) {
      const m = this.meshes[v];
      m.count = cnt[v];
      m.instanceMatrix.needsUpdate = true;
      if (m.instanceColor) m.instanceColor.needsUpdate = true;
    }
    Q.length = 0;

    // only render and copy the region the roses cover
    x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0));
    x1 = Math.min(W, Math.ceil(x1)); y1 = Math.min(H, Math.ceil(y1));
    const w = x1 - x0, h = y1 - y0;
    if (w <= 0 || h <= 0) return;
    const r = this.renderer;
    r.setScissorTest(true);
    r.setScissor(x0, H - y1, w, h);
    r.setViewport(0, 0, W, H);
    r.clear();
    r.render(this.scene, this.camera);
    r.setScissorTest(false);

    const k = this.size[2];
    g.save();
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.drawImage(this.canvas, x0 * k, y0 * k, w * k, h * k, x0 * dpr, y0 * dpr, w * dpr, h * dpr);
    g.restore();
  }

  dispose() {
    this.geos.forEach((g) => g.dispose());
    this.meshes.forEach((m) => m.dispose());
    this.mat.dispose();
    this.envRT.dispose();
    this.renderer.dispose();
    this.renderer.forceContextLoss();
  }
}

export function createRoseRenderer(): RoseRenderer | null {
  try {
    return new RoseRenderer();
  } catch {
    return null;
  }
}
