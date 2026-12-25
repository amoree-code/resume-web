'use client';

import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { usePathname } from 'next/navigation';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Color, DoubleSide, Fog, Mesh, MeshBasicMaterial, PlaneGeometry, PMREMGenerator, Scene, type InstancedMesh } from 'three';
import { CAMERA_Z, FOV, TileField, tileGeometry } from '@/lib/tile-field';

const subscribeTheme = (cb: () => void) => {
  const o = new MutationObserver(cb);
  o.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  return () => o.disconnect();
};
// upright phones stack shape over text; everything wider puts them side by side
const UPRIGHT = '(max-width: 859px) and (orientation: portrait)';
const subscribeUpright = (cb: () => void) => {
  const q = window.matchMedia(UPRIGHT);
  q.addEventListener('change', cb);
  return () => q.removeEventListener('change', cb);
};
const isUpright = () => window.matchMedia(UPRIGHT).matches;
const isLight = () => document.documentElement.dataset.theme === 'light';

function Tiles({ still, light, upright }: { still: boolean; light: boolean; upright: boolean }) {
  const stars = useRef<InstancedMesh>(null);
  const crosses = useRef<InstancedMesh>(null);
  const invalidate = useThree((s) => s.invalidate);
  const [field] = useState(() => {
    const phone = Math.min(window.innerWidth, window.innerHeight) < 600;
    return new TileField(upright || phone ? 170 : 280, upright);
  });
  const star = useMemo(() => tileGeometry('star'), []);
  const cross = useMemo(() => tileGeometry('cross'), []);
  const input = useRef({
    pointer: { x: 0, y: 0, on: false },
    shock: { x: 0, y: 0, at: -10 },
    born: -1,
    now: 0,
  });

  useEffect(() => {
    field.collect();
    const box = document.querySelector('[data-box]')?.getBoundingClientRect();
    if (stars.current && crosses.current && box) field.paint(stars.current, crosses.current, box.width, box.height);
    const st = input.current;
    const move = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      st.pointer = { x: e.clientX, y: e.clientY, on: true };
    };
    const leave = () => { st.pointer.on = false; };
    const down = (e: PointerEvent) => { st.shock = { x: e.clientX, y: e.clientY, at: st.now }; };
    const redraw = () => invalidate();
    window.addEventListener('pointermove', move, { passive: true });
    window.addEventListener('pointerdown', down, { passive: true });
    document.documentElement.addEventListener('pointerleave', leave);
    window.addEventListener('scroll', redraw, { passive: true });
    window.addEventListener('resize', redraw);
    invalidate();
    return () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerdown', down);
      document.documentElement.removeEventListener('pointerleave', leave);
      window.removeEventListener('scroll', redraw);
      window.removeEventListener('resize', redraw);
    };
  }, [field, invalidate]);

  useFrame(({ clock }, delta) => {
    if (!stars.current || !crosses.current) return;
    const st = input.current;
    st.now = still ? 0 : clock.elapsedTime;
    if (st.born < 0) st.born = st.now;
    field.update(stars.current, crosses.current, {
      time: st.now, dt: Math.min(delta, 0.05), still, pointer: st.pointer, shock: st.shock, born: st.born,
    });
  });

  const glaze = (
    <meshPhysicalMaterial roughness={0.34} metalness={0.05} clearcoat={1} clearcoatRoughness={0.12} envMapIntensity={light ? 1.15 : 0.95} />
  );
  return (
    <>
      <instancedMesh ref={stars} args={[star, undefined, field.n]} frustumCulled={false}>{glaze}</instancedMesh>
      <instancedMesh ref={crosses} args={[cross, undefined, field.n]} frustumCulled={false}>{glaze}</instancedMesh>
    </>
  );
}

function Atmosphere({ light }: { light: boolean }) {
  const scene = useThree((s) => s.scene);
  const invalidate = useThree((s) => s.invalidate);
  useEffect(() => {
    // only the far end of the tunnel is deep enough to reach the fog
    const fog = new Fog(new Color(light ? '#e3ecfb' : '#0a1a5c'), 26, 62);
    Object.assign(scene, { fog });
    invalidate();
  }, [scene, light, invalidate]);
  return null;
}

// [intensity, position, scale, color]: a few glowing panels are all the tiles reflect
const PANELS: [number, [number, number, number], [number, number], string][] = [
  [5, [0, 6, 6], [12, 2.5], '#fff6e0'],
  [3, [-8, 1, 5], [2, 9], '#8fb8ff'],
  [3, [8, -1, 5], [2, 9], '#ffd98a'],
];

/** Reflections, drawn once from local shapes: nothing is downloaded. */
function Reflections() {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  const invalidate = useThree((s) => s.invalidate);
  useEffect(() => {
    const room = new Scene();
    room.background = new Color('#0b1c66');
    const plane = new PlaneGeometry();
    const panels = PANELS.map(([intensity, at, [w, h], color]) => {
      const material = new MeshBasicMaterial({ color: new Color(color).multiplyScalar(intensity), side: DoubleSide, toneMapped: false });
      const panel = new Mesh(plane, material);
      panel.position.set(...at);
      panel.scale.set(w, h, 1);
      panel.lookAt(0, 0, 0);
      room.add(panel);
      return material;
    });
    const pmrem = new PMREMGenerator(gl);
    const map = pmrem.fromScene(room);
    Object.assign(scene, { environment: map.texture });
    invalidate();
    pmrem.dispose();
    plane.dispose();
    panels.forEach((m) => m.dispose());
    return () => {
      Object.assign(scene, { environment: null });
      map.dispose();
    };
  }, [gl, scene, invalidate]);
  return null;
}

const SAMPLE = 40; // frames

/** Slow graphics card: draw fewer pixels instead of dropping frames. */
function AdaptiveResolution({ onSlow }: { onSlow: () => void }) {
  const seen = useRef({ frames: 0, time: 0 });
  useFrame((_, delta) => {
    const s = seen.current;
    if (delta > 0.25) return; // the tab was in the background
    s.frames++;
    s.time += delta;
    if (s.frames < SAMPLE) return;
    if (s.time / s.frames > 1 / 48) onSlow();
    s.frames = 0;
    s.time = 0;
  });
  return null;
}

function hasWebGL() {
  try {
    return !!document.createElement('canvas').getContext('webgl2');
  } catch {
    return false;
  }
}

export default function Scene3D() {
  const light = useSyncExternalStore(subscribeTheme, isLight, () => false);
  const upright = useSyncExternalStore(subscribeUpright, isUpright, () => false);
  const pathname = usePathname();
  const [ok] = useState(hasWebGL);
  const [dpr, setDpr] = useState(() => Math.min(window.devicePixelRatio, 1.5));
  const [still] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  if (!ok) return null;

  return (
    <Canvas
      dpr={dpr}
      frameloop={still ? 'demand' : 'always'}
      camera={{ position: [0, 0, CAMERA_Z], fov: FOV, near: 0.1, far: 90 }}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
    >
      <ambientLight intensity={light ? 0.9 : 0.5} />
      <directionalLight position={[-6, 9, 12]} intensity={light ? 2.4 : 2} color="#fff3d6" />
      <directionalLight position={[9, -5, 7]} intensity={0.9} color="#5fd8ff" />
      <Reflections />
      {!still && <AdaptiveResolution onSlow={() => setDpr((d) => Math.min(d, Math.max(0.75, d - 0.25)))} />}
      <Atmosphere light={light} />
      {/* a new page, or a turned phone, has new shapes: rebuild the swarm for it */}
      <Tiles key={`${pathname}${upright}`} still={still} light={light} upright={upright} />
    </Canvas>
  );
}
