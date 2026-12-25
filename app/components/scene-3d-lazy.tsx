'use client';

import dynamic from 'next/dynamic';
import { useEffect, useState } from 'react';

const Scene3D = dynamic(() => import('./scene-3d'), { ssr: false, loading: () => null });

/** The canvas is heavy, so it waits until the text is on screen and the page is idle. */
export default function Scene3DLazy() {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    if (!('requestIdleCallback' in window)) {
      const t = setTimeout(() => setReady(true), 200);
      return () => clearTimeout(t);
    }
    const id = requestIdleCallback(() => setReady(true), { timeout: 800 });
    return () => cancelIdleCallback(id);
  }, []);
  return ready ? <Scene3D /> : null;
}
