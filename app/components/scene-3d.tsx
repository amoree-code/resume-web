'use client';

import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { usePathname } from 'next/navigation';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment, Lightformer } from '@react-three/drei';
import { Color, Fog, type InstancedMesh } from 'three';
import { CAMERA_Z, FOV, TileField, tileGeometry } from '@/lib/tile-field';

const subscribeTheme = (cb: () => void) => {
  const o = new MutationObserver(cb);
  o.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  return () => o.disconnect();
};
const isLight = () => document.documentElement.dataset.theme === 'light';

function Tiles({ still, light }: { still: boolean; light: boolean }) {
  const stars = useRef<InstancedMesh>(null);
  const crosses = useRef<InstancedMesh>(null);
  const invalidate = useThree((s) => s.invalidate);
  const [field] = useState(() => {
    const compact = window.innerWidth < 860;
    return new TileField(compact ? 170 : 280, compact);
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

function hasWebGL() {
  try {
    return !!document.createElement('canvas').getContext('webgl2');
  } catch {
    return false;
  }
}

export default function Scene3D() {
  const light = useSyncExternalStore(subscribeTheme, isLight, () => false);
  const pathname = usePathname();
  const [ok] = useState(hasWebGL);
  const [still] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  if (!ok) return null;

  return (
    <Canvas
      dpr={[1, 1.5]}
      frameloop={still ? 'demand' : 'always'}
      camera={{ position: [0, 0, CAMERA_Z], fov: FOV, near: 0.1, far: 90 }}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
    >
      <ambientLight intensity={light ? 0.9 : 0.5} />
      <directionalLight position={[-6, 9, 12]} intensity={light ? 2.4 : 2} color="#fff3d6" />
      <directionalLight position={[9, -5, 7]} intensity={0.9} color="#5fd8ff" />
      {/* lit by local shapes only: nothing is downloaded */}
      <Environment frames={1} resolution={128}>
        <color attach="background" args={['#0b1c66']} />
        <Lightformer intensity={5} position={[0, 6, 6]} scale={[12, 2.5, 1]} color="#fff6e0" />
        <Lightformer intensity={3} position={[-8, 1, 5]} rotation-y={Math.PI / 3} scale={[2, 9, 1]} color="#8fb8ff" />
        <Lightformer intensity={3} position={[8, -1, 5]} rotation-y={-Math.PI / 3} scale={[2, 9, 1]} color="#ffd98a" />
      </Environment>
      <Atmosphere light={light} />
      {/* a new page has new shapes: rebuild the swarm for it */}
      <Tiles key={pathname} still={still} light={light} />
    </Canvas>
  );
}
