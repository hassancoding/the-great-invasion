/** Sector generation for Riftlands. */

export type Phase = "menu" | "play" | "pause" | "dead" | "win" | "ad" | "achievements";
export type RunMode = "campaign" | "daily";

export type Kind = "graveling" | "legion" | "hulk" | "boss";

export interface Plat {
  x: number;
  y: number;
  w: number;
  h: number;
  well?: boolean;
  spike?: boolean;
  move?: number;
  baseY: number;
}

export interface Foe {
  kind: Kind;
  x: number;
  y: number;
  w: number;
  h: number;
  hp: number;
  max: number;
  vx: number;
  vy: number;
  hurt: number;
  cd: number;
  dead: boolean;
  dir: number;
}

export interface Sector {
  name: string;
  sky0: string;
  sky1: string;
  rock: string;
  grass: string;
  accent: string;
  length: number;
  plats: Plat[];
  foes: Foe[];
}

export interface Player {
  x: number;
  y: number;
  vx: number;
  vy: number;
  w: number;
  h: number;
  hp: number;
  max: number;
  face: number;
  on: boolean;
  jumps: number;
  dash: number;
  atk: number;
  atkKind: 0 | 1;
  inv: number;
  anim: number;
  coyote: number;
  buf: number;
}

export const W = 1280;
export const H = 720;
export const GRAV = 2200;
const NAMES = [
  "Halcyon Spire",
  "Verdant Scar",
  "Obsidian Depths",
  "Trade Isles",
  "Heart of the Rift",
];

const PAL = [
  { sky0: "#67b7ff", sky1: "#e7f6ff", rock: "#5c6b78", grass: "#3e9a4a", accent: "#f5c96a" },
  { sky0: "#1d8a62", sky1: "#b7f0c8", rock: "#3d5344", grass: "#1f7a3a", accent: "#d6ff6a" },
  { sky0: "#14081f", sky1: "#3a2158", rock: "#2a2438", grass: "#6a4a2a", accent: "#c084fc" },
  { sky0: "#0e4d6e", sky1: "#9ad7f0", rock: "#6a5438", grass: "#c4a15a", accent: "#7dd3fc" },
  { sky0: "#2a0610", sky1: "#7a2030", rock: "#3a2428", grass: "#8a3038", accent: "#fb7185" },
];

export function buildSector(i: number, seed = 0, daily = false): Sector {
  const pal = PAL[i]!;
  const plats: Plat[] = [];
  let x = 40;
  let y = 500;
  const hard = daily ? 1 : 0;
  const steps = 22 + i * 3 + hard * 2;
  const s = seed || 1;
  for (let n = 0; n < steps; n++) {
    const jitter = daily ? ((s >> (n % 8)) + n * 17 + i * 31) % 7 : 0;
    const w = 160 + ((n * 37 + i * 13 + jitter) % 5) * 28 - (daily ? 8 : 0);
    const gap = 78 + i * 16 + (n % 3) * 14 + (daily ? 12 + (jitter % 3) * 6 : 0);
    const dy = ((n * (3 + i) + i + jitter) % 5) - 2;
    y = Math.max(300, Math.min(540, y + dy * (28 + i * 2)));
    const spike = (i >= 2 && n % 7 === 4) || (daily && i >= 1 && n % 5 === 3);
    if (spike) {
      plats.push({ x: x + w + 8, y: 640, w: Math.max(40, gap - 24), h: 24, spike: true, baseY: 640 });
    }
    const move = (i === 3 && n % 4 === 2) || (daily && n % 5 === 1) ? 46 + (daily ? 10 : 0) : 0;
    plats.push({ x, y, w: Math.max(120, w), h: 28, move, baseY: y });
    x += w + gap;
  }
  const wellX = x + 40;
  plats.push({ x: wellX, y: 470, w: 320, h: 28, well: true, baseY: 470 });
  const foes: Foe[] = [];
  const stepGap = daily ? (i === 4 ? 2 : 3) : i === 4 ? 3 : 4;
  for (let n = 2; n < steps - 1; n += stepGap) {
    const p = plats[n];
    if (!p || p.spike || p.well) continue;
    const roll = (n + i * 5 + (seed % 9)) % 10;
    const kind: Kind =
      i === 4 && n > steps - 5
        ? "boss"
        : roll > 7 && i > 0
          ? "hulk"
          : roll > 4 && (i > 0 || daily)
            ? "legion"
            : "graveling";
    if (kind === "boss" && foes.some((f) => f.kind === "boss")) continue;
    foes.push(makeFoe(kind, p.x + p.w * 0.45, p.y, daily ? 1 : 0));
  }
  if (i === 4 && !foes.some((f) => f.kind === "boss")) {
    foes.push(makeFoe("boss", wellX - 180, 470, daily ? 1 : 0));
  }
  const name = daily && i === 0 ? `Daily Rift · ${NAMES[i]!}` : NAMES[i]!;
  return { name, ...pal, length: wellX + 360, plats, foes };
}

export function makeFoe(kind: Kind, x: number, platY: number, hard = 0): Foe {
  const spec = {
    graveling: { w: 42, h: 36, hp: 2 + hard, vx: 70 + hard * 12 },
    legion: { w: 46, h: 58, hp: 3 + hard, vx: 40 + hard * 8 },
    hulk: { w: 72, h: 70, hp: 7 + hard * 2, vx: 28 + hard * 6 },
    boss: { w: 110, h: 120, hp: 16 + hard * 4, vx: 0 },
  }[kind];
  return {
    kind,
    x,
    y: platY - spec.h,
    w: spec.w,
    h: spec.h,
    hp: spec.hp,
    max: spec.hp,
    vx: spec.vx,
    vy: 0,
    hurt: 0,
    cd: 0.6,
    dead: false,
    dir: -1,
  };
}

export function rects(a: { x: number; y: number; w: number; h: number }, b: { x: number; y: number; w: number; h: number }) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}
