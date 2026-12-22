import { Color, ExtrudeGeometry, InstancedMesh, Matrix4, Quaternion, Shape, Vector3, Euler } from 'three';
import {
  FORMATIONS, emptyLayout, fillLayout, noise, wallGrid,
  type Formation, type FormationName, type Layout,
} from './formations';
import { clamp01, dwell, smooth, stickyProgress } from './stage';

export const CAMERA_Z = 20;
export const FOV = 35;
const WORLD_H = 2 * CAMERA_Z * Math.tan((FOV * Math.PI) / 360);

// Interlocking star and cross, one cell wide. Shapes share edges, so they tile with no gaps.
function starShape() {
  const s = new Shape();
  for (let i = 0; i < 16; i++) {
    const r = i % 2 ? 0.3827 : 0.5;
    const a = (i * Math.PI) / 8;
    s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r);
  }
  return s;
}
function crossShape() {
  const s = new Shape();
  const arm = [[0, -0.5], [-0.1464, -0.3536], [-0.1464, -0.1464], [-0.3536, -0.1464]];
  for (let q = 0; q < 4; q++)
    arm.forEach(([x, y], i) => {
      const [px, py] = [[x, y], [y, -x], [-x, -y], [-y, x]][q];
      s[q || i ? 'lineTo' : 'moveTo'](px, py);
    });
  return s;
}
export function tileGeometry(kind: 'star' | 'cross') {
  const g = new ExtrudeGeometry(kind === 'star' ? starShape() : crossShape(), {
    depth: 0.12, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.035, bevelOffset: -0.035, bevelSegments: 3,
  });
  g.translate(0, 0, -0.08);
  return g;
}

const GLAZE = {
  lapis: ['#1238c4', '#1a4ae0', '#0d2da3', '#2a5cf0'],
  deep: ['#0a2488', '#0e2f9e', '#091f74'],
  gold: '#f5b521',
  turquoise: '#19b8b4',
  cream: '#fbf1d8',
};

type Stop = { name: FormationName; box: HTMLElement; section: number };
type Slot = { layout: Layout; w: number; h: number; name: FormationName | null };

export type FieldInput = {
  time: number;
  dt: number;
  still: boolean;
  pointer: { x: number; y: number; on: boolean };
  shock: { x: number; y: number; at: number };
  born: number;
};

const V = () => new Vector3();
const tmpA = V(), tmpB = V(), cA = V(), cB = V(), axis = V(), one = V();
const spinA = new Quaternion(), spinB = new Quaternion(), qa = new Quaternion(), qb = new Quaternion(), qt = new Quaternion();
const euler = new Euler();
const m4 = new Matrix4();

export class TileField {
  readonly count: number;
  private pos: Float32Array;
  private quat: Float32Array;
  private size: Float32Array;
  private rnd: Float32Array;
  private slots = new Map<string, Slot>();
  private stops: Stop[] = [];
  private sections: HTMLElement[] = [];
  private started = false;
  private lastKey = '';
  private last = V();

  constructor(readonly n: number, readonly compact: boolean) {
    this.count = n * 2;
    this.pos = new Float32Array(this.count * 3);
    this.quat = new Float32Array(this.count * 4);
    this.size = new Float32Array(this.count);
    this.rnd = Float32Array.from({ length: this.count }, (_, t) => noise(t, 3));
  }

  /** Each [data-scene] lists its shapes; its [data-box] says where on screen they stand. */
  collect() {
    this.sections = [...document.querySelectorAll<HTMLElement>('[data-scene]')];
    this.stops = this.sections.flatMap((el, section) => {
      const box = el.querySelector<HTMLElement>('[data-box]') ?? el;
      return el.dataset.scene!.split(' ').map((name) => ({ name: name as FormationName, box, section }));
    });
  }

  paint(stars: InstancedMesh, crosses: InstancedMesh, w: number, h: number) {
    const { cols } = wallGrid(this.n, w, h);
    const color = new Color();
    for (let i = 0; i < this.n; i++) {
      const c = i % cols;
      const r = Math.floor(i / cols);
      const d = (c + r) % 4;
      const e = (((c - r) % 4) + 4) % 4;
      const star = d === 0 && e === 0 ? GLAZE.gold : d === 2 && e === 2 ? GLAZE.turquoise : d === 2 && e === 0 ? GLAZE.cream
        : GLAZE.lapis[Math.floor(noise(i, 7) * 4)];
      stars.setColorAt(i, color.set(star));
      crosses.setColorAt(i, color.set(noise(i, 8) > 0.93 ? GLAZE.turquoise : GLAZE.deep[Math.floor(noise(i, 6) * 3)]));
    }
    stars.instanceColor!.needsUpdate = true;
    crosses.instanceColor!.needsUpdate = true;
  }

  private slot(index: number, w: number, h: number) {
    const { name } = this.stops[index];
    const key = `${index}`;
    let s = this.slots.get(key);
    if (!s) this.slots.set(key, (s = { layout: emptyLayout(this.n), w: 0, h: 0, name: null }));
    if (Math.abs(s.w - w) > 0.05 || Math.abs(s.h - h) > 0.05) {
      fillLayout(s.layout, FORMATIONS[name], this.n, w, h, this.compact);
      s.w = w;
      s.h = h;
    }
    return s.layout;
  }

  update(stars: InstancedMesh, crosses: InstancedMesh, input: FieldInput) {
    if (!this.stops.length) return;
    const { time, still, pointer, shock } = input;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const k = WORLD_H / vh;

    // where are we between shapes? every section moves the state with its own edges only
    const rects = this.sections.map((el) => el.getBoundingClientRect());
    let state = 0;
    rects.forEach((r, i) => {
      // a shape that surrounds the page must be gone before the next heading arrives
      const early = i > 0 && this.stops.some((s) => s.section === i - 1 && FORMATIONS[s.name].still);
      if (i) state += early ? clamp01((vh * 1.25 - r.top) / (vh * 0.4)) : clamp01((vh * 0.92 - r.top) / (vh * 0.8));
      const shapes = this.stops.filter((s) => s.section === i).length;
      if (shapes > 1) state += dwell(stickyProgress(r, vh) * (shapes - 1));
    });
    if (still) state = Math.round(state);
    const ia = Math.min(this.stops.length - 1, Math.floor(state));
    const ib = Math.min(this.stops.length - 1, ia + 1);
    const f = state - ia;

    const place = (index: number, centre: Vector3, spin: Quaternion) => {
      const stop = this.stops[index];
      const box = stop.box.getBoundingClientRect();
      centre.set((box.left + box.width / 2 - vw / 2) * k, -(box.top + box.height / 2 - vh / 2) * k, 0);
      const sec = rects[stop.section];
      const local = clamp01((vh - sec.top) / (sec.height + vh));
      const form: Formation = FORMATIONS[stop.name];
      spin.setFromEuler(euler.set(...(form.spin?.(time, local, this.compact) ?? [0, 0, 0])));
      return { layout: this.slot(index, box.width * k, box.height * k), form, local };
    };
    const A = place(ia, cA, spinA);
    const B = place(ib, cB, spinB);

    // ride along with the page, so shapes never lag behind and drift over the text
    const lead = f < 0.5 ? cA : cB;
    const key = f < 0.5 ? `${ia}` : `${ib}`;
    const rideX = key === this.lastKey ? lead.x - this.last.x : 0;
    const rideY = key === this.lastKey ? lead.y - this.last.y : 0;
    this.lastKey = key;
    this.last.copy(lead);

    const px = (pointer.x - vw / 2) * k;
    const py = -(pointer.y - vh / 2) * k;
    const sx = (shock.x - vw / 2) * k;
    const sy = -(shock.y - vh / 2) * k;
    const age = time - shock.at;
    const shocking = !still && age >= 0 && age < 2.4;
    const push = !still && pointer.on && !(f < 0.5 ? A.form.still : B.form.still);
    const follow = still || !this.started ? 1 : 1 - Math.exp(-input.dt * 9);
    const life = time - input.born;

    for (let t = 0; t < this.count; t++) {
      const p3 = t * 3;
      const p4 = t * 4;
      const rnd = this.rnd[t];
      const e = smooth(f * 1.5 - rnd * 0.5);

      tmpA.fromArray(A.layout.pos, p3);
      if (!still || A.form.still) A.form.live?.(tmpA, time, A.local);
      tmpA.applyQuaternion(spinA).add(cA);
      qa.fromArray(A.layout.quat, p4).premultiply(spinA);
      let size = A.layout.scale[t];

      if (e > 0) {
        tmpB.fromArray(B.layout.pos, p3);
        if (!still || B.form.still) B.form.live?.(tmpB, time, B.local);
        tmpB.applyQuaternion(spinB).add(cB);
        qb.fromArray(B.layout.quat, p4).premultiply(spinB);
        tmpA.lerp(tmpB, e);
        qa.slerp(qb, e);
        size += (B.layout.scale[t] - size) * e;
        // tumble while in flight
        const air = Math.sin(e * Math.PI);
        if (air > 0.001) {
          const a = rnd * Math.PI * 2;
          tmpA.x += Math.cos(a) * air * 1.6;
          tmpA.y += Math.sin(a) * air * 1.6;
          tmpA.z += (rnd - 0.6) * air * 6;
          qa.multiply(qt.setFromAxisAngle(axis.set(Math.cos(a), Math.sin(a), 0.3).normalize(), e * Math.PI * 2));
          // phones have no empty side to fly through, so tiles shrink as they pass the text
          size *= 1 - air * (this.compact ? 0.68 : 0.25);
        }
      }

      if (push) {
        const dx = tmpA.x - px;
        const dy = tmpA.y - py;
        const g = Math.exp(-(dx * dx + dy * dy) / 3.2);
        if (g > 0.01) {
          tmpA.z += g * 1.5;
          qa.premultiply(qt.setFromAxisAngle(axis.set(-dy, dx, 0.0001).normalize(), g * 0.8));
        }
      }
      if (shocking) {
        const d = Math.hypot(tmpA.x - sx, tmpA.y - sy) - age * 11;
        const g = Math.exp(-(d * d) / 1.4 - age * 1.5);
        if (g > 0.01) {
          tmpA.z += g * 3;
          qa.multiply(qt.setFromAxisAngle(axis.set(1, 0, 0), g * 2.4));
        }
      }
      // opening: tiles fly out of the dark and lock into place
      if (!still && life < 3.2) {
        const q = clamp01((life - 0.15 - rnd * 1.3) / 1.5);
        const o = 1 - (1 - q) ** 4;
        if (o < 1) {
          tmpB.set((noise(t, 11) - 0.5) * 34, (noise(t, 12) - 0.5) * 24, -14 - noise(t, 13) * 34);
          tmpA.lerp(tmpB, 1 - o);
          qa.multiply(qt.setFromAxisAngle(axis.set(rnd - 0.5, 0.6, 0.3).normalize(), (1 - o) * 7));
        }
      }

      if (Math.abs(tmpA.z - this.pos[p3 + 2]) > 30) this.pos.set([tmpA.x, tmpA.y, tmpA.z], p3);
      this.pos[p3] += rideX;
      this.pos[p3 + 1] += rideY;
      this.pos[p3] += (tmpA.x - this.pos[p3]) * follow;
      this.pos[p3 + 1] += (tmpA.y - this.pos[p3 + 1]) * follow;
      this.pos[p3 + 2] += (tmpA.z - this.pos[p3 + 2]) * follow;
      this.size[t] += (size - this.size[t]) * follow;
      qb.fromArray(this.quat, p4);
      if (follow < 1) qa.copy(qb.slerp(qa, follow));
      qa.toArray(this.quat, p4);

      tmpA.fromArray(this.pos, p3);
      m4.compose(tmpA, qa, one.setScalar(Math.max(this.size[t], 0.0001)));
      if (t < this.n) stars.setMatrixAt(t, m4);
      else crosses.setMatrixAt(t - this.n, m4);
    }
    this.started = true;
    stars.instanceMatrix.needsUpdate = true;
    crosses.instanceMatrix.needsUpdate = true;
  }
}
