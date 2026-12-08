"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";

// ---------- geometry ----------

/** A puffy heart: the outline extruded with a deep, many-step bevel so it reads as an inflated charm. */
function useHeartGeometry() {
  return useMemo(() => {
    const h = new THREE.Shape();
    h.moveTo(25, 25);
    h.bezierCurveTo(25, 25, 20, 0, 0, 0);
    h.bezierCurveTo(-30, 0, -30, 35, -30, 35);
    h.bezierCurveTo(-30, 55, -10, 77, 25, 95);
    h.bezierCurveTo(60, 77, 80, 55, 80, 35);
    h.bezierCurveTo(80, 35, 80, 0, 50, 0);
    h.bezierCurveTo(35, 0, 25, 25, 25, 25);
    const g = new THREE.ExtrudeGeometry(h, { depth: 6, bevelEnabled: true, bevelThickness: 16, bevelSize: 12, bevelSegments: 18, curveSegments: 48 });
    g.rotateZ(Math.PI); // point down, without flipping the faces inside out
    g.center();
    g.scale(1 / 120, 1 / 120, 1 / 120);
    g.computeVertexNormals();
    return g;
  }, []);
}

/** Four-point star with a fat bevel. */
function useStarGeometry() {
  return useMemo(() => {
    const s = new THREE.Shape();
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + Math.PI / 2;
      const r = i % 2 === 0 ? 1 : 0.3;
      if (i === 0) s.moveTo(Math.cos(a) * r, Math.sin(a) * r);
      else s.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.1, bevelEnabled: true, bevelThickness: 0.28, bevelSize: 0.2, bevelSegments: 10, curveSegments: 4 });
    g.center();
    g.computeVertexNormals();
    return g;
  }, []);
}

// ---------- layout ----------

/** Desktop and tablet: hanging at the far right. Phones (photo on the right): on the left, smaller. */
function useLayout() {
  const { viewport, size } = useThree();
  const top = viewport.height / 2;
  if (size.width > 760) {
    const len = viewport.height * 0.4;
    return { x: viewport.width * 0.4, top, len, size: Math.min(viewport.height * 0.15, viewport.width * 0.085) };
  }
  const len = viewport.height * 0.2;
  return { x: -viewport.width * 0.3, top, len, size: Math.min(viewport.height * 0.085, viewport.width * 0.17) };
}

function revealed() {
  return document.documentElement.dataset.intro !== "playing";
}

const LINK = 0.15; // spacing between chain links, world units

/**
 * A pink chrome heart on a silver chain, hung from above the hero like a phone charm.
 * It swings as a damped pendulum, gets a nudge whenever the pointer sweeps past,
 * turns slowly on its chain to catch the light, and drops in once the intro is done.
 */
function Charm({ still }: { still: boolean }) {
  const L = useLayout();
  const heartGeo = useHeartGeometry();
  const starGeo = useStarGeometry();
  const pivot = useRef<THREE.Group>(null);
  const heart = useRef<THREE.Group>(null);
  const star = useRef<THREE.Mesh>(null);
  const sim = useRef({ a: 0.18, v: 0, px: 0, lastPx: 0, born: -1, drop: 1 });

  // the canvas ignores the pointer (the page under it stays clickable), so listen on the window
  useEffect(() => {
    const move = (e: PointerEvent) => {
      sim.current.px = (e.clientX / window.innerWidth) * 2 - 1;
    };
    // scrolling knocks the charm too, so it swings as the page moves under it
    let lastY = window.scrollY;
    const scroll = () => {
      const dy = window.scrollY - lastY;
      lastY = window.scrollY;
      sim.current.v = THREE.MathUtils.clamp(sim.current.v + dy * 0.004, -2.5, 2.5);
    };
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("scroll", scroll, { passive: true });
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("scroll", scroll);
    };
  }, []);

  const n = Math.max(4, Math.round(L.len / LINK));
  const links = useMemo(() => Array.from({ length: n }, (_, i) => i), [n]);

  useFrame((state, dt) => {
    const p = pivot.current, h = heart.current;
    if (!p || !h || still) return;
    const S = sim.current, t = state.clock.elapsedTime;
    const d = Math.min(dt, 1 / 30);

    // pendulum: spring back to rest, light damping, a push from pointer sweeps, a little breeze
    const sweep = (S.px - S.lastPx) / Math.max(d, 1e-3);
    S.lastPx = S.px;
    const acc = -7.5 * S.a - 0.9 * S.v + sweep * 0.035 + Math.sin(t * 0.9) * 0.08;
    S.v += acc * d;
    S.a = THREE.MathUtils.clamp(S.a + S.v * d, -0.6, 0.6);
    p.rotation.z = S.a;

    // drop in from above on a soft spring once the intro hands over
    if (S.born < 0 && revealed()) S.born = t;
    if (S.born >= 0) {
      const k = t - S.born;
      S.drop = Math.exp(-k * 3.2) * Math.cos(k * 5);
    }
    p.position.y = L.top + 0.15 + S.drop * (L.len + 1.5);

    h.rotation.y = Math.sin(t * 0.55) * 0.95;
    h.rotation.x = Math.sin(t * 0.8) * 0.06;
    if (star.current) {
      star.current.rotation.z = t * 0.6;
      star.current.rotation.y = Math.sin(t * 0.9 + 1) * 0.8;
    }
  });

  const hs = L.size;
  const end = -n * LINK;
  return (
    <group ref={pivot} position={[L.x, L.top + 0.15 + (still ? 0 : L.len + 1.5), 0]} rotation={[0, 0, still ? 0.12 : 0.18]}>
      {links.map((i) => (
        <mesh key={i} position={[0, -i * LINK - LINK / 2, 0]} rotation={[0, i % 2 ? Math.PI / 2 : 0, Math.PI / 2]}>
          <torusGeometry args={[0.062, 0.017, 12, 28]} />
          <meshPhysicalMaterial color="#f4f0f8" metalness={1} roughness={0.1} envMapIntensity={1.3} />
        </mesh>
      ))}
      {/* the bail and the heart, which turns on the chain */}
      <group ref={heart} position={[0, end, 0]}>
        <mesh position={[0, -0.06, 0]} rotation={[0, Math.PI / 2, 0]}>
          <torusGeometry args={[0.07, 0.02, 12, 28]} />
          <meshPhysicalMaterial color="#f4f0f8" metalness={1} roughness={0.1} envMapIntensity={1.3} />
        </mesh>
        <mesh geometry={heartGeo} scale={hs} position={[0, -0.12 - hs * 0.46, 0]}>
          <meshPhysicalMaterial color="#ff86c2" metalness={1} roughness={0.06} clearcoat={1} clearcoatRoughness={0.03} envMapIntensity={1.45} />
        </mesh>
        <mesh ref={star} geometry={starGeo} scale={hs * 0.2} position={[hs * 0.42, -0.1, hs * 0.18]}>
          <meshPhysicalMaterial color="#ffffff" metalness={1} roughness={0.06} envMapIntensity={1.4} />
        </mesh>
      </group>
    </group>
  );
}

// ---------- the studio the chrome reflects ----------

const DOME_VERT = /* glsl */ `
  varying vec3 vDir;
  void main() {
    vDir = normalize(position);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;
// Classic Y2K chrome sky: white zenith, lilac haze, a hard dark horizon, then a hot-pink floor.
const DOME_FRAG = /* glsl */ `
  varying vec3 vDir;
  void main() {
    float h = vDir.y;
    vec3 zenith = vec3(1.0, 0.99, 1.0);
    vec3 haze = vec3(0.82, 0.76, 0.92);
    vec3 dusk = vec3(0.40, 0.24, 0.46);
    vec3 horizon = vec3(0.05, 0.0, 0.04);
    vec3 pink = vec3(1.0, 0.3, 0.64);
    vec3 floorDeep = vec3(0.36, 0.0, 0.2);
    vec3 c;
    if (h > 0.0) {
      c = mix(dusk, haze, smoothstep(0.02, 0.24, h));
      c = mix(c, zenith, smoothstep(0.32, 0.85, h));
      c = mix(horizon, c, smoothstep(0.0, 0.04, h));
    } else {
      c = mix(pink, floorDeep, smoothstep(-0.06, -0.7, h));
      c = mix(horizon, c, smoothstep(0.0, -0.05, h));
    }
    gl_FragColor = vec4(c * 1.1, 1.0);
  }
`;

function Dome() {
  return (
    <mesh scale={40} rotation={[0.12, 0, 0.22]}>
      <sphereGeometry args={[1, 64, 32]} />
      <shaderMaterial vertexShader={DOME_VERT} fragmentShader={DOME_FRAG} side={THREE.BackSide} depthWrite={false} />
    </mesh>
  );
}

function Studio() {
  return (
    <Environment resolution={512} frames={1}>
      <Dome />
      <Lightformer form="rect" intensity={5} color="#ffffff" position={[-2, 5, 4]} scale={[5, 1.6, 1]} />
      <Lightformer form="rect" intensity={3} color="#ffffff" position={[-5, 0, 3]} scale={[0.4, 6, 1]} />
      <Lightformer form="rect" intensity={2} color="#fff0f7" position={[5, 1, 2]} scale={[0.3, 5, 1]} />
      <Lightformer form="ring" intensity={3} color="#ff4fa3" position={[3, -2, 3]} scale={2} />
      <Lightformer form="circle" intensity={2} color="#c9b6ff" position={[-3, -2, -4]} scale={2.4} />
    </Environment>
  );
}

export default function HeroScene({ active, still }: { active: boolean; still: boolean }) {
  return (
    <Canvas
      dpr={[1, 1.75]}
      camera={{ position: [0, 0, 10], fov: 30 }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      frameloop={active && !still ? "always" : "demand"}
      style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
      aria-hidden="true"
    >
      <Studio />
      <Charm still={still} />
    </Canvas>
  );
}
