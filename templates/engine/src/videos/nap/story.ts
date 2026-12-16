// "Napoleon vs the Rabbits" (July 1807, after Tilsit): our ~69 s short in the flat-characters-in-a-3D-toon-world style.
// Script formula: paradox hook -> "You see," setting -> escalation -> "Wait...?" -> everyday analogy (duck pond) ->
// mechanism -> payoff -> callback twist. Voice: ElevenLabs (calm storytelling take) sped up x1.1; fr(s) maps a voice
// time (s, before the speed-up) to a video frame, so every action lands on its word.
// Places, far apart in one world: PARK (the chateau lawn and the hunting field), TILSIT (the raft on the river),
// FARM, POND (today), WATERLOO (dusk).
import { LightName } from "./lights";

export const FPS = 30;
export const SPEED = 1.1;
export const fr = (s: number) => Math.round((s * FPS) / SPEED);
export const TOTAL = fr(76.1) + 15;
export type V3 = [number, number, number];

export const PARK: V3 = [0, 0, 0];
export const TILSIT: V3 = [400, 0, 0];
export const FARM: V3 = [-400, 0, 0];
export const POND: V3 = [0, 0, 400];
export const WATERLOO: V3 = [0, 0, -400];
export const add = (a: V3, x: number, y: number, z: number): V3 => [a[0] + x, a[1] + y, a[2] + z];

// fixed marks in the PARK
export const NAP_SPOT: V3 = [0, 0, 4];            // where Napoleon stands when the rabbits charge
export const TABLE: V3 = [-14, 0, 6];             // the picnic table
export const CARRIAGE: V3 = [15, 0, 10];          // the imperial carriage (long axis along x, door on +z)
export const CAGES: V3[] = Array.from({ length: 8 }, (_, i) => { const a = Math.PI * (0.12 + 0.76 * (i / 7)); return [Math.cos(a) * -13, 0, -Math.sin(a) * 9 - 2] as V3; });
export const OPEN_AT = fr(32.0);

export type Key = { f: number; pos: V3; look: V3; fov?: number; roll?: number; e?: "out" | "lin" | "io" | "cut" };
export type ShotDef = { id: number; a: number; b: number; place: V3; light: LightName; keys: Key[]; sunAz?: number; sunEl?: number;
  cInf?: number; focus?: (f: number) => V3 | null; track?: (f: number) => V3 | null };
const K = (place: V3, f: number, p: V3, l: V3, fov = 38, roll = 0, e: Key["e"] = "lin"): Key =>
  ({ f, pos: add(place, ...p), look: add(place, ...l), fov, roll, e });

/** Napoleon walking out (shot 6) and running to the carriage (shot 14): x along the field */
export const napWalkX = (f: number) => -9 + 9 * Math.min(1, Math.max(0, (f - fr(29.44)) / (fr(31.7) - fr(29.44))));
export const napRun = (f: number) => {
  const u = Math.min(1, Math.max(0, (f - fr(64.3)) / (fr(65.9) - fr(64.3))));
  return { x: 2 + (CARRIAGE[0] - 1.6 - 2) * u, z: 4 + (CARRIAGE[2] + 1.4 - 4) * u, inside: f >= fr(65.95) };
};

export const SHOTS: ShotDef[] = [
  // 1 hook: "Napoleon conquered half of Europe, but he once lost a battle to a bunch of rabbits."
  { id: 1, a: 0, b: fr(5.7), place: PARK, light: "day", sunAz: 70, sunEl: 38, cInf: 12, keys: [
    K(PARK, 0, [0.15, 1.25, 7.4], [0, 1.25, 4], 36),
    K(PARK, fr(3.0), [0.15, 1.25, 7.1], [0, 1.25, 4], 35),
    K(PARK, fr(3.45), [3.2, 2.6, 10.5], [-0.5, 0.6, 1], 44, -0.06, "out"),
    K(PARK, fr(5.7), [3.0, 2.5, 10.1], [-0.5, 0.6, 1], 44, -0.07),
  ] },
  // 2 "You see, it's July 1807. Napoleon has just made peace with Russia, and he's the most powerful man on Earth."
  { id: 2, a: fr(5.7), b: fr(13.04), place: TILSIT, light: "golden", sunAz: 30, sunEl: 12, cInf: 0, keys: [
    K(TILSIT, fr(5.7), [26, 7, 24], [0, 2, 0], 42),
    K(TILSIT, fr(9.2), [20, 5, 19], [0, 2, 0], 40, 0, "io"),
    K(TILSIT, fr(9.6), [4.2, 1.9, 7.2], [0, 1.6, 0.8], 40, 0.03, "out"),
    K(TILSIT, fr(10.7), [4.0, 1.9, 6.8], [0, 1.6, 0.8], 40, 0.03),
    K(TILSIT, fr(11.0), [-0.2, 0.75, 3.3], [-0.6, 1.7, 0.6], 40, -0.05, "out"),
    K(TILSIT, fr(13.04), [-0.2, 0.78, 3.0], [-0.6, 1.7, 0.6], 39, -0.06),
  ] },
  // 3 "To celebrate, his right-hand man Berthier plans the perfect day: a big picnic, then a royal rabbit hunt."
  { id: 3, a: fr(13.04), b: fr(20.1), place: PARK, light: "day", sunAz: 75, sunEl: 40, cInf: 10, keys: [
    K(PARK, fr(13.04), [-9.5, 1.7, 13.5], [-13.5, 1.3, 6.5], 40),
    K(PARK, fr(17.0), [-10.2, 1.65, 12.6], [-13.5, 1.3, 6.5], 39),
    K(PARK, fr(17.35), [-12.6, 1.55, 8.6], [-14, 0.95, 6.1], 40, 0.04, "out"),
    K(PARK, fr(18.4), [-12.7, 1.5, 8.4], [-14, 0.95, 6.1], 40, 0.04),
    K(PARK, fr(18.65), [-5.6, 1.7, 15.6], [-8.5, 1.6, 11.2], 38, -0.04, "out"),
    K(PARK, fr(20.1), [-5.8, 1.7, 15.2], [-8.5, 1.6, 11.2], 38, -0.045),
  ] },
  // 4 "There's just one problem. There are no wild rabbits around."
  { id: 4, a: fr(20.1), b: fr(23.95), place: PARK, light: "day", sunAz: 60, sunEl: 40, cInf: 0, keys: [
    K(PARK, fr(20.1), [2, 1.4, 16], [-1, 1.2, -6], 46),
    K(PARK, fr(21.7), [2, 1.4, 15.2], [-1, 1.2, -6], 46),
    K(PARK, fr(22.0), [0.8, 1.6, 4.4], [0, 1.45, 1.5], 40, 0.03, "out"),
    K(PARK, fr(23.95), [0.75, 1.6, 4.1], [0, 1.45, 1.5], 39, 0.04),
  ] },
  // 5a "So Berthier buys hundreds of them from local farmers,"
  { id: 5, a: fr(23.95), b: fr(27.6), place: FARM, light: "day", sunAz: 70, sunEl: 40, cInf: 10, keys: [
    K(FARM, fr(23.95), [4.5, 1.6, 7.5], [0, 1.1, 0], 42),
    K(FARM, fr(25.1), [4.2, 1.6, 7.0], [0, 1.1, 0], 41),
    K(FARM, fr(25.3), [3.4, 1.75, 5.6], [0.2, 1.25, 0], 40, -0.03, "out"),
    K(FARM, fr(27.6), [3.3, 1.75, 5.3], [0.2, 1.25, 0], 39, -0.035),
  ] },
  // 5b "and hides them in cages around a field."
  { id: 6, a: fr(27.6), b: fr(29.42), place: PARK, light: "day", sunAz: 70, sunEl: 40, cInf: 0, keys: [
    K(PARK, fr(27.6), [-14, 2.2, 6], [-4, 0.6, -6], 42),
    K(PARK, fr(29.42), [-11, 2.4, 7], [2, 0.6, -6], 42, 0, "io"),
  ] },
  // 6 "Napoleon walks out, gun in hand. The cages open."
  { id: 7, a: fr(29.42), b: fr(33.0), place: PARK, light: "day", sunAz: 80, sunEl: 40, cInf: 0,
    track: (f) => (f < fr(31.75) ? [PARK[0] + napWalkX(f), 1.05, PARK[2] + 4] : null), keys: [
    K(PARK, fr(29.42), [-8.5, 1.2, 10.5], [-9, 1.05, 4], 40),
    K(PARK, fr(31.75), [-0.6, 1.2, 10.3], [0, 1.05, 4], 40, 0, "io"),
    K(PARK, fr(31.9), [1.5, 3.2, 13], [0, 0.6, -4], 44, 0.03, "out"),
    K(PARK, fr(33.0), [1.5, 3.1, 12.6], [0, 0.6, -4], 44, 0.035),
  ] },
  // 7 "And instead of running away, the rabbits run straight at him."
  { id: 8, a: fr(33.0), b: fr(36.7), place: PARK, light: "day", sunAz: 110, sunEl: 35, cInf: 9, keys: [
    K(PARK, fr(33.0), [-0.8, 0.35, -0.5], [0, 0.3, -9], 44, 0.04),
    K(PARK, fr(34.9), [-0.8, 0.35, 0.2], [0, 0.3, -9], 44, 0.04),
    K(PARK, fr(35.3), [0.5, 0.9, 8.4], [0, 1.0, 4], 40, -0.06, "out"),
    K(PARK, fr(36.7), [0.48, 0.92, 8.0], [0, 1.0, 4], 39, -0.07),
  ] },
  // 8a "At first, everyone laughs."
  { id: 9, a: fr(36.7), b: fr(38.95), place: PARK, light: "day", sunAz: 75, sunEl: 40, cInf: 10, keys: [
    K(PARK, fr(36.7), [-11.6, 1.5, 11.2], [-14, 1.3, 6.5], 40),
    K(PARK, fr(38.95), [-11.8, 1.5, 10.6], [-14, 1.3, 6.5], 39),
  ] },
  // 8b "Then a few hundred more show up."
  { id: 10, a: fr(38.95), b: fr(41.05), place: PARK, light: "day", sunAz: 70, sunEl: 40, cInf: 0, keys: [
    K(PARK, fr(38.95), [2.4, 2.8, 10.5], [0, 0.4, 2], 44),
    K(PARK, fr(41.05), [2.2, 4.4, 11.5], [0, 0.2, 1], 48, 0, "io"),
  ] },
  // 9 "They climb his boots. They jump at his legs. His men try to shoo them away. Nothing works."
  { id: 11, a: fr(41.05), b: fr(46.94), place: PARK, light: "day", sunAz: 80, sunEl: 38, cInf: 12, keys: [
    K(PARK, fr(41.05), [0.3, 0.45, 6.4], [0, 0.45, 4], 42),
    K(PARK, fr(42.1), [0.3, 0.5, 6.2], [0, 0.55, 4], 42),
    K(PARK, fr(42.3), [0.5, 0.95, 6.9], [0, 0.95, 4], 44, 0.03, "out"),
    K(PARK, fr(43.6), [0.5, 0.95, 6.7], [0, 0.95, 4], 44, 0.03),
    K(PARK, fr(43.8), [2.2, 1.7, 9.6], [0, 1.1, 3.8], 44, -0.04, "out"),
    K(PARK, fr(45.6), [2.1, 1.7, 9.2], [0, 1.1, 3.8], 44, -0.04),
    K(PARK, fr(45.8), [0.4, 1.35, 7.0], [0, 1.25, 4], 40, 0.05, "out"),
    K(PARK, fr(46.94), [0.4, 1.35, 6.7], [0, 1.25, 4], 39, 0.06),
  ] },
  // 10 "Wait, why would a rabbit attack an emperor?"
  { id: 12, a: fr(46.94), b: fr(49.82), place: PARK, light: "day", sunAz: 80, sunEl: 38, cInf: 16,
    focus: () => [PARK[0] + 0.2, 0.3, PARK[2] + 6.2], keys: [
    K(PARK, fr(46.94), [0.25, 0.35, 7.6], [0.2, 0.35, 6.2], 38),
    K(PARK, fr(49.82), [0.25, 0.35, 7.4], [0.2, 0.35, 6.2], 37),
  ] },
  // 11 "Think about it: ever opened a bag of bread at a duck pond? The ducks don't run away. They swarm you."
  { id: 13, a: fr(49.82), b: fr(55.9), place: POND, light: "day", sunAz: 60, sunEl: 40, cInf: 10, keys: [
    K(POND, fr(49.82), [3, 1.6, 7], [0, 1.2, 1], 42),
    K(POND, fr(51.0), [2.6, 1.55, 6.4], [0, 1.2, 1], 41),
    K(POND, fr(51.2), [0.9, 1.45, 4.2], [0.1, 1.2, 2], 38, 0.03, "out"),
    K(POND, fr(53.0), [0.9, 1.45, 4.0], [0.1, 1.2, 2], 38, 0.03),
    K(POND, fr(53.2), [5.5, 2.4, 8], [0, 0.6, 1], 44, -0.03, "out"),
    K(POND, fr(55.9), [5.2, 2.3, 7.4], [0, 0.6, 1], 44, -0.04),
  ] },
  // 12 "These were farm rabbits. They'd never been hunted, only fed. And nobody had fed them that day."
  { id: 14, a: fr(55.9), b: fr(61.82), place: FARM, light: "day", sunAz: 70, sunEl: 40, cInf: 12, keys: [
    K(FARM, fr(55.9), [9.5, 1.5, 4.5], [6, 0.8, -2], 42),
    K(FARM, fr(59.3), [9.2, 1.45, 4.0], [6, 0.8, -2], 41),
    K(FARM, fr(59.6), [6.9, 0.7, 0.4], [6, 0.35, -1.6], 40, -0.03, "out"),
    K(FARM, fr(61.82), [6.85, 0.7, 0.25], [6, 0.35, -1.6], 39, -0.035),
  ] },
  // 13 "So Napoleon, the greatest general alive, runs back to his carriage, and some of the rabbits jump in after him."
  { id: 15, a: fr(61.82), b: fr(68.22), place: PARK, light: "day", sunAz: 60, sunEl: 32, cInf: 0,
    track: (f) => { if (f >= fr(66.0)) return null; const r = napRun(f); return [PARK[0] + r.x + 0.8, 1.1, PARK[2] + r.z]; }, keys: [
    K(PARK, fr(61.82), [2.2, 1.4, 9.2], [0.5, 1.2, 4], 42),
    K(PARK, fr(64.3), [2.6, 1.4, 9.4], [2, 1.1, 4], 42),
    K(PARK, fr(65.95), [9.5, 1.6, 18.5], [15, 1.4, 10], 44, 0, "io"),
    K(PARK, fr(66.3), [14.0, 1.6, 15.4], [15, 1.6, 10.6], 40, 0.04, "out"),
    K(PARK, fr(68.22), [14.0, 1.6, 15.1], [15, 1.6, 10.6], 39, 0.045),
  ] },
  // 14 "Everyone who saw it was sworn to secrecy."
  { id: 16, a: fr(68.22), b: fr(71.02), place: PARK, light: "day", sunAz: 75, sunEl: 35, cInf: 8, keys: [
    K(PARK, fr(68.22), [-10.2, 1.6, 12.6], [-13.5, 1.4, 6.8], 40),
    K(PARK, fr(71.02), [-10.5, 1.6, 12.0], [-13.5, 1.4, 6.8], 39),
  ] },
  // 15 "Eight years later, he lost at Waterloo. But at least the British didn't follow him into his carriage."
  { id: 17, a: fr(71.02), b: TOTAL, place: WATERLOO, light: "dusk", sunAz: 30, sunEl: 6, cInf: 6, keys: [
    K(WATERLOO, fr(71.02), [-9, 2.2, 12], [-1, 1.4, 1], 42),
    K(WATERLOO, fr(73.2), [-7.5, 2.0, 11], [0, 1.4, 1], 41, 0, "io"),
    K(WATERLOO, fr(73.5), [-0.4, 1.7, 9.8], [0.9, 1.3, 0.8], 44, 0.03, "out"),
    K(WATERLOO, TOTAL, [-0.38, 1.7, 9.3], [0.9, 1.3, 0.8], 43, 0.04),
  ] },
];
export const FLASH_AT = fr(5.7);

// ---------------- helpers ----------------
export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const t = clamp01(x); return t * t * (3 - 2 * t); };
export const easeOut = (x: number) => 1 - (1 - clamp01(x)) ** 3;
const glide = (u: number) => { const x = clamp01(u); return x * x * x * (x * (6 * x - 15) + 10); };
const ease = (e: Key["e"], u: number) => (e === "cut" ? (u >= 1 ? 1 : 0) : e === "out" ? easeOut(u) : e === "io" ? glide(u) : clamp01(u));
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
const lerp3 = (a: V3, b: V3, u: number): V3 => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)];

export type Cam = { pos: V3; look: V3; fov: number; roll: number };
export const camAt = (id: number, f: number): Cam => {
  const c = camKeys(id, f), tr = SHOTS[id - 1].track?.(f);
  return tr ? { ...c, look: tr } : c;
};
const camKeys = (id: number, f: number): Cam => {
  const k = SHOTS[id - 1].keys;
  if (f <= k[0].f) return { pos: k[0].pos, look: k[0].look, fov: k[0].fov ?? 38, roll: k[0].roll ?? 0 };
  for (let i = 1; i < k.length; i++) if (f <= k[i].f) {
    if (k[i].e === "cut" && f < k[i].f) { const p = k[i - 1]; return { pos: p.pos, look: p.look, fov: p.fov ?? 38, roll: p.roll ?? 0 }; }
    // "out" bursts run over the 10 frames before their key (peak speed at the start, settling on the key)
    if (k[i].e === "out") {
      const start = Math.max(k[i - 1].f, k[i].f - 10);
      const u = f < start ? 0 : easeOut((f - start) / (k[i].f - start));
      const p = k[i - 1];
      return { pos: lerp3(p.pos, k[i].pos, u), look: lerp3(p.look, k[i].look, u), fov: lerp(p.fov ?? 38, k[i].fov ?? 38, u), roll: lerp(p.roll ?? 0, k[i].roll ?? 0, u) };
    }
    const u = ease(k[i].e, (f - k[i - 1].f) / (k[i].f - k[i - 1].f));
    return { pos: lerp3(k[i - 1].pos, k[i].pos, u), look: lerp3(k[i - 1].look, k[i].look, u),
      fov: lerp(k[i - 1].fov ?? 38, k[i].fov ?? 38, u), roll: lerp(k[i - 1].roll ?? 0, k[i].roll ?? 0, u) };
  }
  const l = k[k.length - 1];
  return { pos: l.pos, look: l.look, fov: l.fov ?? 38, roll: l.roll ?? 0 };
};
export const KICKS: [number, number][] = [[fr(32.0), 0.12], [fr(35.36), 0.2], [fr(45.72), 0.15], [fr(65.95), 0.2]];
export const kickAt = (f: number) => {
  let s = 0;
  for (const [k, a] of KICKS) { const d = f - k; if (d >= 0 && d < 7) s += a * (1 - d / 7) * (d % 2 ? -1 : 1); }
  return s;
};
/** hard cuts between shots (no overlap) except place changes, which crossfade over 6 frames */
export const layersAt = (f: number): { id: number; alpha: number }[] => {
  const s = SHOTS.find((x) => f >= x.a && f < x.b) ?? SHOTS[SHOTS.length - 1];
  const prev = SHOTS[s.id - 2];
  if (prev && prev.place !== s.place && f < s.a + 6) return [{ id: prev.id, alpha: 1 }, { id: s.id, alpha: smooth((f - s.a + 1) / 7) }];
  return [{ id: s.id, alpha: 1 }];
};
