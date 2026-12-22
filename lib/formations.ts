import { Euler, Quaternion, Vector3 } from 'three';

// Every shape the tile swarm can take. A formation places `2n` tiles (n stars, then n
// crosses) in world units around the centre of an empty DOM box of size w × h.

export type Layout = { pos: Float32Array; quat: Float32Array; scale: Float32Array };
export type FormationName =
  | 'wall' | 'chart' | 'pulse' | 'mirror' | 'stack'
  | 'solve' | 'frame'
  | 'globe' | 'minaret' | 'tunnel' | 'medallion' | 'gate';

export type Formation = {
  fill: (n: number, w: number, h: number, put: Put, compact: boolean) => void;
  /** whole-shape rotation; `local` is how far its section has scrolled, 0 → 1 */
  spin?: (time: number, local: number, compact: boolean) => [number, number, number];
  /** per-tile movement on top of the resting place */
  live?: (p: Vector3, time: number, local: number) => void;
  /** the pointer pushes tiles, unless the shape surrounds the viewer */
  still?: boolean;
};

type Put = (
  t: number,
  x: number, y: number, z: number,
  nx: number, ny: number, nz: number,
  scale: number,
  roll?: number,
) => void;

const Z = new Vector3(0, 0, 1);

export function emptyLayout(n: number): Layout {
  return {
    pos: new Float32Array(n * 6),
    quat: new Float32Array(n * 8),
    scale: new Float32Array(n * 2),
  };
}

export function fillLayout(out: Layout, f: Formation, n: number, w: number, h: number, compact: boolean) {
  const normal = new Vector3();
  const q = new Quaternion();
  const r = new Quaternion();
  out.scale.fill(0);
  f.fill(n, w, h, (t, x, y, z, nx, ny, nz, scale, roll = 0) => {
    out.pos.set([x, y, z], t * 3);
    q.setFromUnitVectors(Z, normal.set(nx, ny, nz).normalize());
    if (roll) q.multiply(r.setFromEuler(new Euler(0, 0, roll)));
    out.quat.set([q.x, q.y, q.z, q.w], t * 4);
    out.scale[t] = scale;
  }, compact);
}

// repeatable noise, so a tile always scatters the same way
export const noise = (i: number, salt = 0) => {
  const x = Math.sin(i * 127.1 + salt * 311.7) * 43758.5453;
  return x - Math.floor(x);
};

export function wallGrid(n: number, w: number, h: number) {
  const cols = Math.max(1, Math.round(Math.sqrt((n * w) / h)));
  const rows = Math.ceil(n / cols);
  return { cols, rows, pitch: Math.max(w / cols, h / rows) };
}

const BARS = [0.36, 0.52, 0.44, 0.68, 0.58, 0.84, 1];
const TUNNEL_LENGTH = 66;
const TUNNEL_NEAR = 24;

export const TUNNEL_TRAVEL = 150;

export const FORMATIONS: Record<FormationName, Formation> = {
  // hero: a glazed wall that crumbles toward the headline
  wall: {
    fill(n, w, h, put, compact) {
      const { cols, rows, pitch } = wallGrid(n, w, h);
      for (let i = 0; i < n; i++) {
        const c = i % cols;
        const r = Math.floor(i / cols);
        for (let kind = 0; kind < 2; kind++) {
          const x = (c - (cols - 1) / 2 + kind * 0.5) * pitch;
          const y = (r - (rows - 1) / 2 + kind * 0.5) * pitch;
          const u = compact ? (y + h / 2) / h : (x + w / 2) / w;
          const keep = u * 3.2 > noise(i, kind) + 0.12;
          const bend = x / (w / 2);
          const loose = Math.max(0, 0.42 - u) * noise(i, 5 + kind);
          put(i + kind * n, x, y, bend * bend * 0.9 + loose * 9, -bend * 0.22, 0, 1,
            keep ? pitch * (0.93 - loose) : 0, loose * 3);
        }
      }
    },
    spin: (time, _l, compact) => [compact ? -0.12 : 0.03, (compact ? 0 : -0.3) + Math.sin(time * 0.35) * 0.05, 0],
    live(p, time) {
      p.z += Math.sin(p.x * 0.75 + time * 0.9) * Math.cos(p.y * 0.6 - time * 0.6) * 0.34;
    },
  },

  // dashboards: a bar chart
  chart: {
    fill(n, w, h, put) {
      const sum = BARS.reduce((a, b) => a + b, 0);
      const rows = Math.floor(n / (3 * sum));
      const pitch = Math.min(w / 21, h / rows);
      let i = 0;
      BARS.forEach((bar, b) => {
        const x0 = (b - 3) * 2.9 * pitch;
        const count = Math.round(bar * rows);
        for (let r = 0; r < count; r++)
          for (let side = 0; side < 3 && i < n; side++, i++)
            for (let kind = 0; kind < 2; kind++) {
              const y = (r + kind * 0.5 - rows / 2) * pitch;
              const s = pitch * 0.95;
              if (side < 2) put(i + kind * n, x0 + (side - 0.5 + (kind ? 0.5 * (side ? -1 : 1) : 0)) * pitch, y, pitch * 0.5, 0, 0, 1, s);
              else put(i + kind * n, x0 + pitch, y, 0, 1, 0, 0, s);
            }
      });
    },
    spin: (time) => [0.16, -0.5 + Math.sin(time * 0.5) * 0.12, 0],
  },

  // real-time: a signal rippling outward
  pulse: {
    fill(n, w, h, put) {
      const K = Math.sqrt((2 * n) / Math.PI);
      const p = Math.min(w, h) / 2 / (K + 0.5);
      let t = 0;
      for (let k = 0; t < 2 * n; k++) {
        const count = Math.max(1, Math.floor(2 * Math.PI * k));
        for (let j = 0; j < count && t < 2 * n; j++, t++) {
          const a = (j / count) * Math.PI * 2;
          // spread both tile kinds over all rings
          const id = t % 2 ? n + (t - 1) / 2 : t / 2;
          put(id, Math.cos(a) * k * p, Math.sin(a) * k * p, 0, 0, 0, 1, p * 0.98, a);
        }
      }
    },
    spin: (time) => [-0.95, 0, time * 0.12],
    live(p, time) {
      const r = Math.hypot(p.x, p.y);
      p.z += Math.sin(r * 2.1 - time * 3.4) * 0.75 * Math.exp(-r * 0.12);
    },
  },

  // Arabic-first: two open pages, one set left to right, one right to left
  mirror: {
    fill(n, w, h, put) {
      const cols = 11;
      const pitch = Math.min(w / (cols * 2 + 1), h / 31);
      const half = Math.floor(n / 2);
      for (let page = 0; page < 2; page++) {
        const dir = page ? 1 : -1;
        let line = 0;
        let i = 0;
        while (i < half) {
          const len = Math.min(half - i, 5 + Math.floor(noise(line, 9) * 5.9));
          for (let c = 0; c < len; c++, i++)
            for (let kind = 0; kind < 2; kind++) {
              const out = (cols - c - kind * 0.5) * pitch;
              const y = (14 - line * 1.55 - kind * 0.5) * pitch;
              const a = 0.42;
              put(page * half + i + kind * n, dir * out * Math.cos(a), y, out * Math.sin(a), -dir * Math.sin(a), 0, Math.cos(a), pitch * 0.95);
            }
          line++;
        }
      }
    },
    spin: (time) => [0.12, Math.sin(time * 0.55) * 0.3, 0],
    live(p, time) {
      p.z += Math.sin(Math.abs(p.x) * 1.4 - time * 2.2) * 0.14;
    },
  },

  // problem solving: loose pieces find their place, hold, and come apart again
  solve: {
    fill(n, w, h, put) {
      const side = Math.floor(Math.sqrt(n));
      const pitch = (Math.min(w, h) * 0.8) / side;
      for (let i = 0; i < side * side; i++)
        for (let kind = 0; kind < 2; kind++)
          put(i + kind * n, ((i % side) - (side - 1) / 2 + kind * 0.5) * pitch, (Math.floor(i / side) - (side - 1) / 2 + kind * 0.5) * pitch, 0, 0, 0, 1, pitch * 0.96);
    },
    spin: (time) => [0.18, Math.sin(time * 0.4) * 0.35, 0],
    live(p, time) {
      const a = noise(p.x * 3.1 + p.y * 7.7, 4) * Math.PI * 2;
      const wave = Math.sin(time * 0.9 - (p.x + p.y) * 0.12) * 1.5 - 0.35;
      const loose = wave > 0 ? Math.min(1, wave) ** 2 : 0;
      // outer pieces travel further, and none leaves the box by much
      const far = loose * Math.hypot(p.x, p.y) * 0.32;
      p.x += Math.cos(a) * far;
      p.y += Math.sin(a) * far;
      p.z += Math.sin(a * 3) * far * 2.4;
    },
  },

  // design to production: a page layout, its blocks lifted off the sheet
  frame: {
    fill(n, w, h, put) {
      const W = Math.min(w, h * 1.3) * 0.96;
      const H = W / 1.3;
      const lift = (u: number, v: number) => {
        if (v < 0.11) return 0.2;
        if (v < 0.17) return -1;
        if (u < 0.2) return 0.5;
        if (u < 0.26) return -1;
        if (v < 0.48) return (u - 0.26) % 0.25 < 0.2 ? 1.3 : -1;
        return v < 0.54 ? -1 : 0.8;
      };
      let cells: [number, number, number][] = [];
      let pitch = Math.sqrt((W * H) / n) * 0.6;
      for (; ; pitch *= 1.03) {
        cells = [];
        const cols = Math.floor(W / pitch);
        const rows = Math.floor(H / pitch);
        for (let r = 0; r < rows; r++)
          for (let c = 0; c < cols; c++) {
            const z = lift((c + 0.5) / cols, (r + 0.5) / rows);
            if (z >= 0) cells.push([(c - (cols - 1) / 2) * pitch, ((rows - 1) / 2 - r) * pitch, z]);
          }
        if (cells.length <= n) break;
      }
      cells.forEach(([x, y, z], i) => {
        for (let kind = 0; kind < 2; kind++) put(i + kind * n, x + kind * 0.5 * pitch, y - kind * 0.5 * pitch, z, 0, 0, 1, pitch * (kind ? 0.8 : 0.96));
      });
    },
    spin: (time) => [0.14, -0.42 + Math.sin(time * 0.5) * 0.16, 0],
    live(p, time) {
      p.z += Math.sin(time * 1.2 + p.z * 3) * 0.12 * p.z;
    },
  },

  // full stack: interface, API and database as three floors
  stack: {
    fill(n, w, h, put) {
      const per = Math.floor(n / 3);
      const side = Math.ceil(Math.sqrt(per));
      const pitch = (Math.min(w, h) * 0.62) / side;
      for (let i = 0; i < per * 3; i++) {
        const floor = Math.floor(i / per);
        const k = i % per;
        for (let kind = 0; kind < 2; kind++) {
          const x = ((k % side) - (side - 1) / 2 + kind * 0.5) * pitch;
          const z = (Math.floor(k / side) - (side - 1) / 2 + kind * 0.5) * pitch;
          put(i + kind * n, x, (floor - 1) * Math.min(w, h) * 0.36, z, 0, 1, 0, pitch * 0.96);
        }
      }
    },
    spin: (time) => [0.42, 0.78 + time * 0.16, 0],
    live(p, time) {
      p.y += Math.sin(time * 1.3 + p.y * 0.9) * 0.16;
    },
  },

  globe: {
    fill(n, w, h, put) {
      const R = Math.min(w, h) * 0.36;
      const s = Math.sqrt((4 * Math.PI * R * R) / (2 * n)) * 1.02;
      for (let t = 0; t < 2 * n; t++) {
        const id = t % 2 ? n + (t - 1) / 2 : t / 2;
        const y = 1 - ((t + 0.5) / n);
        const r = Math.sqrt(Math.max(0, 1 - y * y));
        const a = t * 2.399963;
        put(id, Math.cos(a) * r * R, y * R, Math.sin(a) * r * R, Math.cos(a) * r, y, Math.sin(a) * r, s);
      }
    },
    spin: (time, local) => [0.3, time * 0.18 + local * 2, 0.18],
  },

  // the spiral minaret of Samarra
  minaret: {
    fill(n, w, h, put, compact) {
      const R0 = Math.min(w * 0.44, h * 0.36);
      const H = h * 0.9;
      const turns = compact ? 4 : 6;
      const a = 0.39;
      const lanes = 2;
      const steps = Math.floor(n / lanes);
      const pitch = (2 * Math.PI * turns * R0 * 0.61) / steps;
      for (let i = 0; i < steps * lanes; i++)
        for (let kind = 0; kind < 2; kind++) {
          const u = (Math.floor(i / lanes) + kind * 0.5) / steps;
          const t = (1 - Math.sqrt(Math.max(0, 1 - 4 * a * 0.61 * u))) / (2 * a);
          const r = R0 * (1 - 0.78 * t);
          const ang = t * turns * Math.PI * 2;
          const y = -H / 2 + t * H + ((i % lanes) + kind * 0.5 - 0.5) * pitch * 0.92;
          put(i + kind * n, Math.cos(ang) * r, y, Math.sin(ang) * r, Math.cos(ang), 0.24, Math.sin(ang), pitch * 0.95);
        }
    },
    spin: (time, local) => [0.2, time * 0.1 + local * 5, 0],
  },

  // projects: a tiled passage the viewer flies through
  tunnel: {
    fill(n, w, h, put) {
      const R = Math.hypot(w, h) * 0.47;
      const around = 20;
      const rings = Math.ceil((2 * n) / around);
      for (let t = 0; t < 2 * n; t++) {
        const id = t % 2 ? n + (t - 1) / 2 : t / 2;
        const ring = Math.floor(t / around);
        const a = ((t % around) / around) * Math.PI * 2 + ring * 0.157;
        put(id, Math.cos(a) * R, Math.sin(a) * R, -(ring / rings) * TUNNEL_LENGTH,
          -Math.cos(a), -Math.sin(a), 0.25, ((2 * Math.PI * R) / around) * 0.86, a);
      }
    },
    spin: (_t, local) => [0, 0, local * 1.6],
    live(p, time, local) {
      const z = p.z + local * TUNNEL_TRAVEL + time * 0.7;
      p.z = (((z % TUNNEL_LENGTH) + TUNNEL_LENGTH) % TUNNEL_LENGTH) - TUNNEL_LENGTH + TUNNEL_NEAR;
    },
    still: true,
  },

  // education: a rosette whose rings turn against each other
  medallion: {
    fill(n, w, h, put) {
      const K = Math.floor((Math.sqrt(1 + 2 * n) - 1) / 2);
      const p = Math.min(w, h) / 2 / (K + 0.6);
      let t = 0;
      for (let k = 1; k <= K; k++)
        for (let j = 0; j < 8 * k && t < 2 * n; j++, t++) {
          const a = (j / (8 * k)) * Math.PI * 2;
          const id = t % 2 ? n + (t - 1) / 2 : t / 2;
          put(id, Math.cos(a) * k * p, Math.sin(a) * k * p, Math.cos((k / K) * Math.PI * 3) * 0.5, 0, 0, 1, p * (k % 3 ? 0.84 : 1.02), a);
        }
    },
    spin: (time) => [Math.sin(time * 0.4) * 0.25 - 0.25, Math.cos(time * 0.3) * 0.3, 0],
    live(p, time) {
      const r = Math.hypot(p.x, p.y);
      const a = time * 0.16 * (Math.round(r * 2.2) % 2 ? 1 : -1);
      const c = Math.cos(a);
      const s = Math.sin(a);
      const x = p.x * c - p.y * s;
      p.y = p.x * s + p.y * c;
      p.x = x;
    },
  },

  // contact: the gate, with the invitation standing in its opening
  gate: {
    fill(n, w, h, put, compact) {
      const openW = compact ? w * 0.9 : Math.min(w * 0.56, h * 0.98);
      const springY = compact ? h * 0.16 : h * 0.12;
      const inside = (x: number, y: number) =>
        Math.abs(x) < openW / 2 &&
        (y < springY || (x / (openW / 2)) ** 2 + ((y - springY) / (h * 0.24)) ** 2 < 1);
      let cells: [number, number][] = [];
      let pitch = Math.sqrt((w * h) / n) * 0.5;
      // the finest grid whose cells outside the opening still fit the swarm
      for (; ; pitch *= 1.03) {
        cells = [];
        const cols = Math.ceil(w / pitch) + 1;
        const rows = Math.ceil(h / pitch);
        for (let r = 0; r < rows; r++)
          for (let c = 0; c < cols; c++) {
            const x = (c - (cols - 1) / 2) * pitch;
            const y = -h / 2 + (r + 0.5) * pitch;
            const merlon = r === rows - 1 && Math.floor(Math.abs(c - (cols - 1) / 2) / 1.5) % 2 === 1;
            if (!inside(x, y) && !merlon) cells.push([x, y]);
          }
        if (cells.length <= n) break;
      }
      cells.forEach(([x, y], i) => {
        for (let kind = 0; kind < 2; kind++) {
          const px = x + kind * 0.5 * pitch;
          const py = y + kind * 0.5 * pitch;
          put(i + kind * n, px, py, 0, 0, 0, 1, inside(px, py) ? 0 : pitch * 0.94);
        }
      });
    },
    spin: (time) => [0, Math.sin(time * 0.3) * 0.04, 0],
    live(p, time) {
      p.z += Math.sin(p.x * 0.5 + p.y * 0.8 - time * 1.1) * 0.22;
    },
  },
};
