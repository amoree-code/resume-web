'use client';

import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Float, MeshDistortMaterial, Points, PointMaterial } from '@react-three/drei';
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import type { Group, Points as ThreePoints } from 'three';

// three.js cannot parse the oklch theme tokens, so the two palettes live here.
const PALETTES = {
  dark: { main: '#e8905f', second: '#6fb3b8', third: '#b48cff', star: '#f3d9cb', opacity: 1 },
  light: { main: '#c4622f', second: '#2f8b91', third: '#7d55d6', star: '#8a5a44', opacity: 0.55 },
};

const subscribeTheme = (onChange: () => void) => {
  const o = new MutationObserver(onChange);
  o.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  return () => o.disconnect();
};
const readTheme = () => (document.documentElement.dataset.theme === 'light' ? 'light' : 'dark');

// How far the camera travels between the top and the bottom of the page.
const DEPTH = 34;

type Palette = (typeof PALETTES)['dark'];

// Deterministic scatter: render stays pure.
const noise = (n: number) => {
  const x = Math.sin(n * 12.9898) * 43758.5453;
  return x - Math.floor(x);
};

function Stars({ color }: { color: string }) {
  const ref = useRef<ThreePoints>(null);
  const positions = useMemo(() => {
    const a = new Float32Array(900 * 3);
    for (let i = 0; i < 900; i++) {
      a[i * 3] = (noise(i + 1) - 0.5) * 30;
      a[i * 3 + 1] = 8 - noise(i + 1001) * (DEPTH + 16);
      a[i * 3 + 2] = -noise(i + 2001) * 16;
    }
    return a;
  }, []);
  useFrame((_, d) => {
    if (ref.current) ref.current.rotation.y = Math.sin((ref.current.userData.t += d * 0.05)) * 0.08;
  });
  return (
    <Points ref={ref} positions={positions} userData={{ t: 0 }}>
      <PointMaterial transparent color={color} size={0.045} sizeAttenuation depthWrite={false} />
    </Points>
  );
}

function Spinner({
  position,
  speed = 0.2,
  children,
}: {
  position: [number, number, number];
  speed?: number;
  children: React.ReactNode;
}) {
  const ref = useRef<Group>(null);
  useFrame((_, d) => {
    if (!ref.current) return;
    ref.current.rotation.x += d * speed * 0.6;
    ref.current.rotation.y += d * speed;
  });
  return (
    <Float speed={1.6} floatIntensity={1.1} rotationIntensity={0.3}>
      <group position={position}>
        <group ref={ref}>{children}</group>
      </group>
    </Float>
  );
}

function World({ p, narrow, still }: { p: Palette; narrow: boolean; still: boolean }) {
  const rig = useRef<Group>(null);
  const pointer = useRef({ x: 0, y: 0 });
  const side = narrow ? 1.3 : 4.2;

  useEffect(() => {
    const move = (e: PointerEvent) => {
      pointer.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener('pointermove', move);
    return () => window.removeEventListener('pointermove', move);
  }, []);

  // reduced motion renders on demand, so scrolling has to ask for the frame
  const invalidate = useThree((state) => state.invalidate);
  useEffect(() => {
    const redraw = () => invalidate();
    window.addEventListener('scroll', redraw, { passive: true });
    return () => window.removeEventListener('scroll', redraw);
  }, [invalidate]);

  useFrame(({ camera }) => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const progress = max > 0 ? window.scrollY / max : 0;
    camera.position.y += (-progress * DEPTH - camera.position.y) * (still ? 1 : 0.07);
    camera.position.x += (pointer.current.x * 0.7 - camera.position.x) * 0.04;
    if (rig.current) rig.current.rotation.y += (pointer.current.x * 0.06 - rig.current.rotation.y) * 0.04;
  });

  const solid = { roughness: 0.18, metalness: 0.55, transparent: true, opacity: p.opacity * (narrow ? 0.45 : 0.85) };
  const wire = { wireframe: true, transparent: true, opacity: 0.35 * p.opacity };

  return (
    <group ref={rig}>
      <Stars color={p.star} />

      {/* hero: liquid orb inside two orbit rings */}
      <Spinner position={[side, 0.2, -1]} speed={0.18}>
        <mesh>
          <icosahedronGeometry args={[1.5, 24]} />
          <MeshDistortMaterial color={p.main} distort={0.42} speed={1.8} {...solid} />
        </mesh>
        <mesh rotation={[1.2, 0.3, 0]}>
          <torusGeometry args={[2.3, 0.018, 8, 160]} />
          <meshBasicMaterial color={p.second} transparent opacity={0.7 * p.opacity} />
        </mesh>
        <mesh rotation={[0.2, 1.1, 0]}>
          <torusGeometry args={[2.7, 0.012, 8, 160]} />
          <meshBasicMaterial color={p.third} transparent opacity={0.5 * p.opacity} />
        </mesh>
      </Spinner>

      <Spinner position={[-side - 3.6, -7.5, -5]} speed={0.25}>
        <mesh>
          <torusKnotGeometry args={[1.1, 0.34, 180, 24]} />
          <meshStandardMaterial color={p.third} {...solid} />
        </mesh>
      </Spinner>
      <Spinner position={[side + 1, -12, -4]}>
        <mesh>
          <icosahedronGeometry args={[2.2, 1]} />
          <meshBasicMaterial color={p.second} {...wire} />
        </mesh>
        <mesh>
          <octahedronGeometry args={[0.9]} />
          <meshStandardMaterial color={p.second} {...solid} />
        </mesh>
      </Spinner>
      <Spinner position={[-side - 2, -19, -3]} speed={0.3}>
        <mesh>
          <dodecahedronGeometry args={[1.2]} />
          <meshStandardMaterial color={p.main} flatShading {...solid} />
        </mesh>
      </Spinner>
      <Spinner position={[side + 3.5, -26, -6]} speed={0.15}>
        <mesh>
          <torusGeometry args={[2, 0.5, 24, 100]} />
          <meshBasicMaterial color={p.third} {...wire} />
        </mesh>
      </Spinner>
      <Spinner position={[0, -DEPTH - 1, -6]} speed={0.12}>
        <mesh>
          <sphereGeometry args={[3.4, 32, 32]} />
          <meshBasicMaterial color={p.main} {...wire} />
        </mesh>
      </Spinner>
    </group>
  );
}

export default function Scene3D() {
  const theme = useSyncExternalStore(subscribeTheme, readTheme, () => 'dark' as const);
  const p = PALETTES[theme];
  const [{ narrow, still }] = useState(() => ({
    narrow: window.matchMedia('(max-width: 720px)').matches,
    still: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  }));

  return (
    <Canvas
      camera={{ position: [0, 0, 8], fov: 45 }}
      dpr={[1, 1.6]}
      gl={{ alpha: true, antialias: true }}
      frameloop={still ? 'demand' : 'always'}
    >
      <ambientLight intensity={0.7} />
      <directionalLight position={[4, 5, 6]} intensity={1.6} />
      <pointLight position={[-6, -4, 3]} intensity={40} color={p.second} />
      <pointLight position={[6, -16, 3]} intensity={40} color={p.third} />
      <World p={p} narrow={narrow} still={still} />
    </Canvas>
  );
}
