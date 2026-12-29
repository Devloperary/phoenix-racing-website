// Procedural textures for the 3D scenes: every surface map is computed here, no image files.
// Each one packs R,G = slope, B = height, A = spare noise, and tiles in both directions.
// The work is cut into slices so the loading screen keeps moving while it runs, and both scenes share the results.
import * as THREE from "three";

export type TextureName = "grain" | "asphalt" | "weave" | "brushed" | "peel";
export type Textures = Record<TextureName, THREE.DataTexture>;
type Pixel = (u: number, v: number) => [height: number, spare: number];

const TAU = Math.PI * 2;
const mod = (a: number, n: number) => ((a % n) + n) % n;
const ease = (t: number) => t * t * (3 - 2 * t);
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));

function hash(x: number, y: number, seed: number) {
  let h = (x * 374761393 + y * 668265263 + seed * 1442695041) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

// The random numbers of one tiling grid, worked out once: they are asked for millions of times.
const grids = new Map<string, Float32Array>();
function grid(px: number, py: number, seed: number, kind: "slope" | "point") {
  const key = `${kind} ${px} ${py} ${seed}`;
  let g = grids.get(key);
  if (!g) {
    const n = kind === "slope" ? 2 : 3;
    g = new Float32Array(px * py * n);
    for (let j = 0, o = 0; j < py; j++)
      for (let i = 0; i < px; i++, o += n) {
        const h = hash(i, j, seed);
        if (n === 2) g.set([Math.cos(h * TAU), Math.sin(h * TAU)], o);
        else g.set([h, hash(i, j, seed + 7), hash(i, j, seed + 13)], o);
      }
    grids.set(key, g);
  }
  return g;
}

// tiling gradient noise, about 0..1
function noise(x: number, y: number, px: number, py: number, t: Float32Array) {
  const i = Math.floor(x);
  const j = Math.floor(y);
  const fx = x - i;
  const fy = y - j;
  const u = ease(fx);
  const v = ease(fy);
  const a = mod(i, px);
  const b = mod(i + 1, px);
  const r = mod(j, py) * px;
  const s = mod(j + 1, py) * px;
  const g = (o: number, dx: number, dy: number) => t[o] * dx + t[o + 1] * dy;
  const top = g((r + a) * 2, fx, fy) * (1 - u) + g((r + b) * 2, fx - 1, fy) * u;
  const low = g((s + a) * 2, fx, fy - 1) * (1 - u) + g((s + b) * 2, fx - 1, fy - 1) * u;
  return 0.5 + 0.72 * (top * (1 - v) + low * v);
}

// several octaves of it; q lets one direction be finer than the other
function fbm(p: number, octaves: number, seed: number, q = p) {
  const layers = Array.from({ length: octaves }, (_, i) => ({ p: p << i, q: q << i, a: 0.5 ** (i + 1), t: grid(p << i, q << i, seed + i, "slope") }));
  const norm = layers.reduce((s, l) => s + l.a, 0);
  return (u: number, v: number) => {
    let sum = 0;
    for (const l of layers) sum += l.a * noise(u * l.p, v * l.q, l.p, l.q, l.t);
    return sum / norm;
  };
}

// distance to the nearest and second nearest random point, and an id for the nearest: packed stones
function cells(u: number, v: number, p: number, t: Float32Array): [number, number, number] {
  const x = u * p;
  const y = v * p;
  const i = Math.floor(x);
  const j = Math.floor(y);
  let d1 = 9;
  let d2 = 9;
  let id = 0;
  for (let a = -1; a < 2; a++)
    for (let b = -1; b < 2; b++) {
      const o = (mod(j + b, p) * p + mod(i + a, p)) * 3;
      const dx = i + a + t[o] - x;
      const dy = j + b + t[o + 1] - y;
      const d = dx * dx + dy * dy;
      if (d < d1) {
        d2 = d1;
        d1 = d;
        id = t[o + 2];
      } else if (d < d2) d2 = d;
    }
  return [Math.sqrt(d1), Math.sqrt(d2), id];
}

const rest = () => new Promise<void>((r) => setTimeout(r));

async function bake(n: number, strength: number, pixel: Pixel) {
  const h = new Float32Array(n * n);
  const e = new Float32Array(n * n);
  const d = new Uint8Array(n * n * 4);
  const byte = (v: number) => Math.max(0, Math.min(255, 127.5 + 127.5 * v));
  let t = performance.now();
  const breathe = async () => {
    if (performance.now() - t < 30) return;
    await rest();
    t = performance.now();
  };
  for (let j = 0; j < n; j++) {
    for (let i = 0; i < n; i++) [h[j * n + i], e[j * n + i]] = pixel(i / n, j / n);
    await breathe();
  }
  for (let j = 0; j < n; j++) {
    for (let i = 0; i < n; i++) {
      const o = (j * n + i) * 4;
      d[o] = byte((h[j * n + mod(i - 1, n)] - h[j * n + ((i + 1) % n)]) * strength);
      d[o + 1] = byte((h[mod(j - 1, n) * n + i] - h[((j + 1) % n) * n + i]) * strength);
      d[o + 2] = h[j * n + i] * 255;
      d[o + 3] = e[j * n + i] * 255;
    }
    if (j % 16 === 0) await breathe();
  }
  const tex = new THREE.DataTexture(d, n, n);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.magFilter = THREE.LinearFilter;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.generateMipmaps = true;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

const RECIPES: Record<TextureName, (small: boolean) => Promise<THREE.DataTexture>> = {
  // rubber, foam and powder coat
  grain: () => {
    const fine = fbm(48, 2, 3);
    const broad = fbm(6, 3, 9);
    return bake(256, 5, (u, v) => [fine(u, v), broad(u, v)]);
  },
  // track surface: stones packed in bitumen
  asphalt: (small) => {
    const p = small ? 40 : 80;
    const bendX = fbm(9, 2, 21);
    const bendY = fbm(9, 2, 22);
    const grit = fbm(p, 2, 5);
    const stones = grid(p, p, 1, "point");
    return bake(small ? 512 : 1024, 3, (u, v) => {
      const [a, b, id] = cells(u + 0.012 * bendX(u, v), v + 0.012 * bendY(u, v), p, stones);
      const stone = Math.min(1, (b - a) * 2.2);
      return [clamp01(stone * (0.35 + 0.65 * id) * 0.75 + 0.25 * grit(u, v)), id];
    });
  },
  // harness webbing and seat cloth
  weave: () => {
    const spare = fbm(8, 2, 2);
    return bake(128, 2.4, (u, v) => {
      const x = u * 16;
      const y = v * 16;
      const over = (Math.floor(x) + Math.floor(y)) % 2;
      const a = Math.abs(Math.sin(Math.PI * (over ? x : y)));
      const b = 0.55 + 0.45 * Math.abs(Math.sin(Math.PI * (over ? y : x)));
      return [a * b, spare(u, v)];
    });
  },
  // tool marks on aluminium: noise stretched along one axis
  brushed: () => {
    const marks = fbm(3, 3, 4, 96);
    const spare = fbm(5, 3, 8);
    return bake(256, 1.6, (u, v) => [marks(u, v), spare(u, v)]);
  },
  // the slow ripple in the reflections of real gloss paint
  peel: () => {
    const waves = Array.from({ length: 26 }, (_, i) => {
      const a = hash(i, 1, 3) * TAU;
      const f = 5 + hash(i, 2, 3) * 11;
      return [Math.round(Math.cos(a) * f), Math.round(Math.sin(a) * f), hash(i, 3, 3) * TAU];
    });
    const spare = fbm(4, 3, 12);
    return bake(256, 9, (u, v) => {
      let h = 0;
      for (const [x, y, q] of waves) h += Math.sin(TAU * (x * u + y * v) + q);
      return [0.5 + h / 26, spare(u, v)];
    });
  },
};

const done = new Map<TextureName, Promise<THREE.DataTexture>>();

export async function loadTextures(names: TextureName[], small: boolean) {
  const out = {} as Textures;
  for (const n of names) {
    if (!done.has(n)) done.set(n, RECIPES[n](small));
    out[n] = await done.get(n)!;
  }
  return out;
}
