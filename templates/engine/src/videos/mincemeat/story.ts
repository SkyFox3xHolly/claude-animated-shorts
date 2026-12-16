// Operation Mincemeat, 30 s at 30 fps (900 frames), 1080 x 1920. Our script, written to the reference formula:
// paradox hook -> setting -> escalation -> "You see," mechanism -> ironic payoff. Every line is shown literally.
// Five places in one three.js world, far apart: BEACH (Huelva, dawn), HQ (German staff room), OFFICE (London,
// night), SEA (HMS Seraph, night), SICILY (landing beach, day). Shots: held cameras with short ease-out bursts,
// 6-frame dissolves between places (never a hard cut), low lenses, a dutch tilt on the panic beat.
import { LightName } from "./lights";

export const FPS = 30;
export const TOTAL = 900;
export type V3 = [number, number, number];

export const BEACH: V3 = [0, 0, 0];
export const HQ: V3 = [-300, 0, 0];
export const OFFICE: V3 = [300, 0, 0];
export const SEA: V3 = [0, 0, -400];
export const SICILY: V3 = [0, 0, 400];
export const add = (a: V3, x: number, y: number, z: number): V3 => [a[0] + x, a[1] + y, a[2] + z];

/** voice script, one line per beat, with the frame each line starts on (3.8 words/s, voice from frame 2) */
export const SCRIPT: [number, string][] = [
  [2, "In 1943, Britain won a battle with a soldier who was already dead."],
  [114, "Everyone knew the Allies would invade Sicily. Even Hitler."],
  [188, "So British spies took a body, made him Major William Martin, and chained a briefcase to his wrist."],
  [334, "Inside: secret letters. The target? Greece."],
  [394, "A submarine slipped him into the sea off Spain."],
  [474, "Fishermen found him at dawn, and the letters went straight to Berlin."],
  [594, "You see, his pockets held theatre tickets, a love letter, an unpaid bill."],
  [700, "Nobody fakes something that boring."],
  [754, "Hitler moved his troops to Greece."],
  [824, "And Sicily fell to a man who never fired a shot."],
];

// ---------------- camera keys ----------------
/** e: easing INTO this key from the previous one: "out" = burst that settles (reference move), "lin" = slow drift,
 *  "io" = soft both ends */
export type Key = { f: number; pos: V3; look: V3; fov?: number; roll?: number; e?: "out" | "lin" | "io" };
export type ShotDef = { id: number; a: number; b: number; place: V3; light: LightName; keys: Key[]; sunAz?: number; sunEl?: number;
  focus?: (f: number) => V3 | null; cInf?: number };

const K = (place: V3, f: number, p: V3, l: V3, fov = 38, roll = 0, e: Key["e"] = "lin"): Key =>
  ({ f, pos: add(place, ...p), look: add(place, ...l), fov, roll, e });

/** Martin lying on the sand: soles at MX, body along +x */
export const MARTIN_BEACH: V3 = [-1.0, 0.27, 1.2];
export const MARTIN_TABLE: V3 = add(OFFICE, -1.05, 1.14, 0);

export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 115, place: BEACH, light: "dawn", sunAz: 120, sunEl: 10, cInf: 14, keys: [
    K(BEACH, 0, [0.95, 0.95, 3.7], [0.45, 0.32, 1.25], 34),
    K(BEACH, 70, [0.7, 0.92, 3.5], [0.3, 0.32, 1.25], 34),
    K(BEACH, 86, [0.3, 1.6, 7.2], [0.1, 0.5, 0.8], 40, 0, "out"),
    K(BEACH, 115, [0.2, 1.65, 7.5], [0.1, 0.5, 0.75], 40),
  ] },
  { id: 2, a: 109, b: 190, place: HQ, light: "hq", sunAz: -60, cInf: 10, keys: [
    K(HQ, 109, [0.3, 2.7, 3.2], [0, 1.0, -0.7], 38),
    K(HQ, 158, [0.25, 2.55, 2.9], [0, 1.05, -0.8], 38),
    K(HQ, 170, [0.35, 1.75, 0.35], [0, 1.65, -1.9], 34, 0.09, "out"),
    K(HQ, 190, [0.3, 1.73, 0.25], [0, 1.65, -1.9], 33, 0.1),
  ] },
  { id: 3, a: 184, b: 336, place: OFFICE, light: "office", sunAz: 70, sunEl: 40, cInf: 12, keys: [
    K(OFFICE, 184, [0.15, 2.0, 4.8], [0, 1.2, 0], 40),
    K(OFFICE, 236, [0.1, 1.95, 4.2], [0, 1.22, 0], 39),
    K(OFFICE, 248, [0.0, 1.8, 3.3], [-0.05, 1.35, 0], 38, 0, "out"),
    K(OFFICE, 286, [0.05, 1.8, 3.1], [-0.05, 1.35, 0], 38),
    K(OFFICE, 300, [-0.25, 1.5, 2.45], [-0.38, 1.08, 0.05], 34, -0.05, "out"),
    K(OFFICE, 336, [-0.24, 1.48, 2.35], [-0.38, 1.08, 0.05], 33, -0.05),
  ] },
  { id: 4, a: 330, b: 396, place: OFFICE, light: "office", sunAz: 70, sunEl: 40, cInf: 18, keys: [
    K(OFFICE, 330, [-0.35, 1.45, 2.3], [-0.4, 1.15, 0], 36),
    K(OFFICE, 352, [-0.42, 1.6, 2.1], [-0.45, 1.4, 0], 36, 0, "out"),
    K(OFFICE, 396, [-0.42, 1.6, 2.0], [-0.45, 1.42, 0], 35),
  ] },
  { id: 5, a: 390, b: 476, place: SEA, light: "night", sunAz: -35, sunEl: 25, cInf: 8, keys: [
    K(SEA, 390, [-11, 2.4, 13.5], [-0.5, 1.9, 0.4], 34),
    K(SEA, 436, [-9.8, 2.3, 12.2], [-0.4, 1.8, 0.5], 34),
    K(SEA, 450, [-4.5, 1.6, 8.5], [-0.3, 1.0, 1.6], 34, 0, "out"),
    K(SEA, 476, [-4.3, 1.6, 8.2], [-0.3, 0.95, 1.6], 34),
  ] },
  { id: 6, a: 470, b: 596, place: BEACH, light: "dawn", sunAz: 110, sunEl: 11, cInf: 12, keys: [
    K(BEACH, 470, [-2.6, 1.15, 6.4], [-0.2, 0.75, 1.0], 38),
    K(BEACH, 538, [-2.2, 1.1, 6.0], [-0.1, 0.8, 1.0], 38),
    K(BEACH, 560, [-1.6, 0.9, 5.2], [6, 7.5, -12], 44, 0.06, "out"),
    K(BEACH, 596, [-1.6, 0.9, 5.2], [7, 9, -14], 44, 0.06),
  ] },
  { id: 7, a: 590, b: 756, place: HQ, light: "hq", sunAz: -60, cInf: 10, keys: [
    K(HQ, 590, [0.2, 1.55, 2.5], [0, 1.3, -0.4], 38),
    K(HQ, 690, [0.15, 1.5, 2.2], [0, 1.3, -0.5], 37),
    K(HQ, 704, [0.6, 1.72, 0.4], [0.1, 1.62, -1.9], 32, 0, "out"),
    K(HQ, 756, [0.55, 1.7, 0.3], [0.1, 1.62, -1.9], 31),
  ] },
  { id: 8, a: 750, b: 828, place: HQ, light: "hq", sunAz: -60, cInf: 22, keys: [
    K(HQ, 750, [-1.55, 1.12, 0.85], [0.2, 0.92, -0.25], 34),
    K(HQ, 828, [-0.6, 1.16, 0.95], [0.9, 0.92, -0.3], 34),
  ] },
  { id: 9, a: 822, b: 900, place: SICILY, light: "day", sunAz: 60, sunEl: 35, cInf: 8, keys: [
    K(SICILY, 822, [0.6, 1.2, -6.5], [0, 1.0, 4], 40),
    K(SICILY, 868, [0.5, 1.2, -5.9], [0, 1.05, 4], 40),
    K(SICILY, 882, [1.5, 3.6, -9.5], [0, 1.0, 3], 44, 0, "out"),
    K(SICILY, 900, [1.55, 3.7, -9.8], [0, 1.0, 3], 44),
  ] },
];

// ---------------- helpers ----------------
export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const t = clamp01(x); return t * t * (3 - 2 * t); };
export const easeOut = (x: number) => 1 - (1 - clamp01(x)) ** 3;
const ease = (e: Key["e"], u: number) => (e === "out" ? easeOut(u) : e === "io" ? smooth(u) : clamp01(u));
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
const lerp3 = (a: V3, b: V3, u: number): V3 => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)];

export type Cam = { pos: V3; look: V3; fov: number; roll: number };
export const camAt = (id: number, f: number): Cam => {
  const k = SHOTS[id - 1].keys;
  if (f <= k[0].f) return { pos: k[0].pos, look: k[0].look, fov: k[0].fov ?? 38, roll: k[0].roll ?? 0 };
  for (let i = 1; i < k.length; i++) if (f <= k[i].f) {
    const u = ease(k[i].e, (f - k[i - 1].f) / (k[i].f - k[i - 1].f));
    return { pos: lerp3(k[i - 1].pos, k[i].pos, u), look: lerp3(k[i - 1].look, k[i].look, u),
      fov: lerp(k[i - 1].fov ?? 38, k[i].fov ?? 38, u), roll: lerp(k[i - 1].roll ?? 0, k[i].roll ?? 0, u) };
  }
  const l = k[k.length - 1];
  return { pos: l.pos, look: l.look, fov: l.fov ?? 38, roll: l.roll ?? 0 };
};

/** which shots are on screen: one, or two during a 6-frame dissolve (the later shot fades in over the earlier) */
export const layersAt = (f: number): { id: number; alpha: number }[] => {
  const on = SHOTS.filter((s) => f >= s.a && f < s.b);
  if (on.length < 2) return on.map((s) => ({ id: s.id, alpha: 1 }));
  const [x, y] = on.sort((p, q) => p.a - q.a);
  return [{ id: x.id, alpha: 1 }, { id: y.id, alpha: smooth((f - y.a) / (x.b - y.a)) }];
};

// ---------------- voice sync ----------------
/** The choreography above is written on a draft clock (old frames). The recorded voice (Kokoro, bm_george, speed 1.34)
 *  sets the real line starts; video frame -> draft frame is piecewise linear between the line starts, so every
 *  action stays on its word. Pairs: [draft frame, video frame]. */
export const WARP: [number, number][] = [[0, 0], [2, 2], [114, 132], [188, 220], [334, 363], [394, 437], [474, 507], [594, 604], [700, 715], [754, 772], [824, 824], [900, 900]];
export const draftFrame = (v: number) => {
  for (let i = 1; i < WARP.length; i++) if (v <= WARP[i][1]) {
    const [a0, b0] = WARP[i - 1], [a1, b1] = WARP[i];
    return a0 + ((v - b0) * (a1 - a0)) / Math.max(1e-6, b1 - b0);
  }
  return v;
};
