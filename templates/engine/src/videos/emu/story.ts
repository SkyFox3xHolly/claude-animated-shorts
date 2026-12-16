// "The Great Emu War" (Western Australia, November 1932): our ~69 s short in the flat-characters-in-a-3D-toon-world style.
// Script formula: paradox hook -> "You see," setting -> escalation (day one, day two, the truck) -> "Wait, ...?" ->
// everyday analogy (chickens in a yard) -> mechanism (lookouts, scatter) -> payoff (quote) -> callback twist (coat of arms).
// Voice: ElevenLabs Liam, one calm take, pauses tightened, sped up x1.1. Times below are seconds of the tightened voice
// (audio/emu/words.json); fr(s) maps them to video frames so every action lands on its word.
import { LightName } from "./lights";

export const FPS = 30;
export const SPEED = 1.1;
export const fr = (s: number) => Math.round((s * FPS) / SPEED);
export const TOTAL = fr(75.96) + 18;
export type V3 = [number, number, number];

export const FARM: V3 = [0, 0, 0];        // wheat paddock, farmhouse, windmill, the gun camp
export const DAM: V3 = [400, 0, 0];       // the dam ambush
export const PLAIN: V3 = [0, 0, 400];     // furrowed field for the truck chase
export const HQ: V3 = [-400, 0, 0];       // Department of Defence door
export const YARD: V3 = [0, 0, -400];     // a backyard today
export const ARMS: V3 = [400, 0, 400];    // the coat of arms on a sandstone wall
export const add = (a: V3, x: number, y: number, z: number): V3 => [a[0] + x, a[1] + y, a[2] + z];

// fixed marks
export const CAMP: V3 = [6, 0, 6];             // gun camp in the FARM (gun on its bipod at CAMP, crates behind)
export const HOUSE: V3 = [-12, 0, -10];        // farmhouse
export const BOARD: V3 = [-6.5, 0, -2];        // wheat price board
export const MOUND: V3 = [21, 0, -9];          // termite mound of the lookout emu (open dirt, right of the wheat)
export const FLOCK: V3 = [25, 0, -8];          // where the fifty emus graze on day one
export const T = {
  lost: 5.32, birds: 6.66, see: 7.10, grow: 10.69, crashed: 13.28, eat: 15.88, help: 18.22, meredith: 19.54, soldiers: 20.57,
  guns: 21.41, bullets: 22.56, easy: 23.85, huge: 25.48, fly: 26.62, day1: 27.04, spot: 28.26, fire: 30.24, split: 31.36,
  day2: 33.39, ambush: 36.22, fires: 37.30, jams: 38.88, bolts: 40.06, chase: 41.51, run: 42.78, bumpy: 45.40, keepup: 47.62,
  wait: 48.20, think: 50.92, runAt: 54.20, noGroup: 55.50, twenty: 56.53, lookout: 60.95, gunsOut: 62.06, scattered: 62.95,
  after: 63.61, home: 67.03, said: 67.59, tough: 69.41, today: 72.20, arms: 74.21, isnt: 75.53,
};
/** the truck: arrives at the camp (shot 7), is chased in the PLAIN (shots 14-15), drives away at sunset (18) */
export const truckArrive = (f: number) => Math.min(1, Math.max(0, (f - fr(18.61)) / (fr(19.5) - fr(18.61))));
export const chaseX = (f: number) => (f - fr(42.11)) / FPS * 9;     // truck speed in the chase: 9 m/s (~32 km/h)
export const emuChaseX = (f: number) => (f - fr(42.11)) / FPS * 13.5; // emus: ~50 km/h, pull away
export const GUN_FLASHES = Array.from({ length: 12 }, (_, i) => fr(37.06) + Math.round(i * ((fr(38.3) - fr(37.06)) / 11)));

export type Key = { f: number; pos: V3; look: V3; fov?: number; roll?: number; e?: "out" | "lin" | "io" | "cut" };
export type ShotDef = { id: number; a: number; b: number; place: V3; light: LightName; keys: Key[]; sunAz?: number; sunEl?: number;
  cInf?: number; focus?: (f: number) => V3 | null; track?: (f: number) => V3 | null };
const K = (place: V3, s: number, p: V3, l: V3, fov = 38, roll = 0, e: Key["e"] = "lin"): Key =>
  ({ f: fr(s), pos: add(place, ...p), look: add(place, ...l), fov, roll, e });
const C = CAMP;

export const SHOTS: ShotDef[] = [
  // 1 "In 1932, Australia sent soldiers with machine guns to fight a war."
  { id: 1, a: 0, b: fr(4.82), place: FARM, light: "day", sunAz: 65, sunEl: 42, cInf: 10, keys: [
    K(FARM, 0, [C[0] + 2.6, 0.75, C[2] + 4.6], [C[0], 1.0, C[2] - 0.4], 40),
    K(FARM, 2.9, [C[0] + 2.3, 0.78, C[2] + 4.1], [C[0], 1.0, C[2] - 0.4], 39),
    K(FARM, 3.1, [C[0] + 0.9, 0.55, C[2] + 1.9], [C[0] - 0.2, 0.45, C[2]], 40, 0.04, "out"),
    K(FARM, 4.82, [C[0] + 0.85, 0.55, C[2] + 1.75], [C[0] - 0.2, 0.45, C[2]], 39, 0.045),
  ] },
  // 2 "And they lost." the three faces
  { id: 2, a: fr(4.82), b: fr(5.79), place: FARM, light: "day", sunAz: 65, sunEl: 42, cInf: 12, keys: [
    K(FARM, 4.82, [C[0] + 0.2, 1.55, C[2] + 3.2], [C[0] + 0.2, 1.45, C[2] + 0.6], 40),
    K(FARM, 5.79, [C[0] + 0.2, 1.55, C[2] + 3.0], [C[0] + 0.2, 1.45, C[2] + 0.6], 39),
  ] },
  // 3 "To a bunch of birds." heads pop up out of the wheat
  { id: 3, a: fr(5.79), b: fr(7.10), place: FARM, light: "day", sunAz: 60, sunEl: 40, cInf: 0, keys: [
    K(FARM, 5.79, [2, 1.3, -1.2], [-1, 1.1, -12], 44),
    K(FARM, 7.10, [2, 1.35, -1.6], [-1, 1.1, -12], 43),
  ] },
  // 4 "You see, after World War One, Australia gave its veterans land to grow wheat."
  { id: 4, a: fr(7.10), b: fr(11.37), place: FARM, light: "day", sunAz: 70, sunEl: 45, cInf: 0, keys: [
    K(FARM, 7.10, [-2, 4.5, 14], [-10, 1.5, -8], 44),
    K(FARM, 9.6, [-4, 3.2, 10], [-11, 1.4, -8], 42, 0, "io"),
    K(FARM, 9.9, [-8.2, 1.5, -1.5], [-9.6, 1.05, -6], 40, 0.03, "out"),
    K(FARM, 11.37, [-8.1, 1.5, -1.9], [-9.6, 1.0, -6], 39, 0.035),
  ] },
  // 5 "Then the Depression hit, wheat prices crashed,"
  { id: 5, a: fr(11.37), b: fr(13.92), place: FARM, light: "day", sunAz: 70, sunEl: 45, cInf: 12, keys: [
    K(FARM, 11.37, [BOARD[0] + 0.9, 1.45, BOARD[2] + 4.2], [BOARD[0] + 0.1, 1.2, BOARD[2]], 40),
    K(FARM, 13.92, [BOARD[0] + 0.85, 1.4, BOARD[2] + 3.8], [BOARD[0] + 0.1, 1.1, BOARD[2]], 39, -0.03),
  ] },
  // 6 "and twenty thousand emus showed up to eat whatever was left."
  { id: 6, a: fr(13.92), b: fr(17.06), place: FARM, light: "day", sunAz: 60, sunEl: 40, cInf: 0, keys: [
    K(FARM, 13.92, [-6, 6.5, 12], [-2, 0.5, -30], 46),
    K(FARM, 15.7, [-6, 5.2, 9], [-2, 0.5, -30], 46, 0, "io"),
    K(FARM, 15.9, [-1.2, 0.6, -2.6], [-1, 0.5, -7], 40, 0.03, "out"),
    K(FARM, 17.06, [-1.2, 0.6, -2.9], [-1, 0.5, -7], 39, 0.035),
  ] },
  // 7 "The farmers begged for help."
  { id: 7, a: fr(17.06), b: fr(18.61), place: HQ, light: "day", sunAz: 70, sunEl: 40, cInf: 8, keys: [
    K(HQ, 17.06, [1.2, 1.7, 9.6], [0, 2.0, 0], 44),
    K(HQ, 18.61, [1.1, 1.7, 9.0], [0, 2.0, 0], 43),
  ] },
  // 8 "So the army sends Major Meredith, two soldiers, two machine guns, and ten thousand bullets."
  { id: 8, a: fr(18.61), b: fr(23.85), place: FARM, light: "day", sunAz: 75, sunEl: 40, cInf: 8, keys: [
    K(FARM, 18.61, [C[0] + 9, 2.4, C[2] + 9], [C[0] - 2, 1.0, C[2] - 1], 44),
    K(FARM, 19.4, [C[0] + 8, 2.0, C[2] + 8], [C[0] - 1, 1.2, C[2] - 1], 42, 0, "io"),
    K(FARM, 19.6, [C[0] - 1.6, 1.45, C[2] + 2.9], [C[0] - 2.4, 1.35, C[2] + 0.4], 40, 0.03, "out"),
    K(FARM, 20.5, [C[0] - 1.6, 1.45, C[2] + 2.7], [C[0] - 2.4, 1.35, C[2] + 0.4], 40, 0.03),
    K(FARM, 20.7, [C[0] + 0.6, 1.4, C[2] + 3.4], [C[0] + 0.6, 1.25, C[2] + 0.2], 42, -0.03, "out"),
    K(FARM, 21.35, [C[0] + 0.6, 1.4, C[2] + 3.2], [C[0] + 0.6, 1.25, C[2] + 0.2], 42, -0.03),
    K(FARM, 21.55, [C[0] + 0.5, 1.25, C[2] + 3.3], [C[0] + 0.5, 0.6, C[2] - 0.4], 40, 0.04, "out"),
    K(FARM, 22.45, [C[0] + 0.5, 1.25, C[2] + 3.1], [C[0] + 0.5, 0.6, C[2] - 0.4], 40, 0.04),
    K(FARM, 22.65, [C[0] - 1.6, 0.95, C[2] + 0.6], [C[0] - 2.7, 0.5, C[2] - 1.6], 40, -0.04, "out"),
    K(FARM, 23.85, [C[0] - 1.6, 0.95, C[2] + 0.4], [C[0] - 2.7, 0.5, C[2] - 1.6], 39, -0.045),
  ] },
  // 9 "Easy, right?" Meredith grins
  { id: 9, a: fr(23.85), b: fr(24.61), place: FARM, light: "day", sunAz: 70, sunEl: 40, cInf: 12, keys: [
    K(FARM, 23.85, [C[0] - 1.9, 1.5, C[2] + 2.6], [C[0] - 2.4, 1.45, C[2] + 0.4], 40),
    K(FARM, 24.61, [C[0] - 1.9, 1.5, C[2] + 2.4], [C[0] - 2.4, 1.45, C[2] + 0.4], 39),
  ] },
  // 10 "The emus are huge. They can't even fly." low angle on one emu
  { id: 10, a: fr(24.61), b: fr(27.04), place: FARM, light: "day", sunAz: 60, sunEl: 40, cInf: 12, keys: [
    K(FARM, 24.61, [0.3, 0.35, -0.4], [0, 1.5, -3], 46, 0.05),
    K(FARM, 25.8, [0.3, 0.38, -0.6], [0, 1.5, -3], 46, 0.05),
    K(FARM, 25.95, [2.4, 1.0, -0.4], [0, 0.95, -3], 42, 0, "out"),
    K(FARM, 27.04, [2.3, 1.0, -0.6], [0, 0.95, -3], 41),
  ] },
  // 11 "Day one: the soldiers spot fifty emus. They open fire."
  { id: 11, a: fr(27.04), b: fr(30.67), place: FARM, light: "day", sunAz: 70, sunEl: 42, cInf: 0, keys: [
    K(FARM, 27.04, [C[0] + 3.4, 1.35, C[2] + 5.4], [C[0] + 3.4, 1.25, C[2] + 0.7], 40),
    K(FARM, 27.6, [C[0] + 3.4, 1.35, C[2] + 5.1], [C[0] + 3.4, 1.25, C[2] + 0.7], 40),
    K(FARM, 27.8, [C[0] - 0.6, 1.7, C[2] + 3.0], [FLOCK[0], 0.7, FLOCK[2]], 40, 0, "out"),
    K(FARM, 30.1, [C[0] - 0.4, 1.65, C[2] + 2.6], [FLOCK[0], 0.7, FLOCK[2]], 38),
    K(FARM, 30.25, [C[0] - 0.3, 1.6, C[2] + 2.3], [FLOCK[0], 0.7, FLOCK[2]], 36, 0, "out"),
    K(FARM, 30.67, [C[0] - 0.3, 1.6, C[2] + 2.2], [FLOCK[0], 0.7, FLOCK[2]], 36),
  ] },
  // 12 "And the emus split up and sprint in every direction." top view
  { id: 12, a: fr(30.67), b: fr(33.39), place: FARM, light: "day", sunAz: 60, sunEl: 50, cInf: 0, keys: [
    K(FARM, 30.67, [FLOCK[0], 3.6, FLOCK[2] + 6.5], [FLOCK[0], 0.6, FLOCK[2] - 1], 50),
    K(FARM, 33.39, [FLOCK[0], 4.4, FLOCK[2] + 8], [FLOCK[0], 0.6, FLOCK[2] - 1], 54),
  ] },
  // 13 "Day two: a thousand emus walk straight into an ambush."
  { id: 13, a: fr(33.39), b: fr(36.82), place: DAM, light: "day", sunAz: 70, sunEl: 40, cInf: 0, keys: [
    K(DAM, 33.39, [3.6, 1.4, 4.6], [3.0, 1.2, 1.5], 40),
    K(DAM, 34.05, [3.6, 1.4, 4.4], [3.0, 1.2, 1.5], 40),
    K(DAM, 34.25, [-1.2, 1.7, 5.4], [7, 0.6, -24], 44, 0, "out"),
    K(DAM, 36.82, [-1.0, 1.75, 4.8], [7, 0.6, -24], 43),
  ] },
  // 14 "The gun fires twelve times... and jams."
  { id: 14, a: fr(36.82), b: fr(39.43), place: DAM, light: "day", sunAz: 60, sunEl: 40, cInf: 12, keys: [
    K(DAM, 36.82, [2.2, 1.35, 4.6], [0.1, 1.0, 0.2], 40),
    K(DAM, 38.8, [2.1, 1.35, 4.3], [0.1, 1.0, 0.2], 39),
    K(DAM, 38.95, [1.3, 1.25, 3.3], [0.1, 1.1, 0.6], 38, 0.05, "out"),
    K(DAM, 39.43, [1.3, 1.25, 3.2], [0.1, 1.1, 0.6], 38, 0.055),
  ] },
  // 15 "So Meredith bolts a gun onto a truck to chase them."
  { id: 15, a: fr(39.43), b: fr(42.11), place: FARM, light: "day", sunAz: 70, sunEl: 40, cInf: 8, keys: [
    K(FARM, 39.43, [C[0] + 7.5, 1.6, C[2] + 5.5], [C[0] + 9, 1.4, C[2] + 1], 42),
    K(FARM, 41.2, [C[0] + 7.0, 1.6, C[2] + 5.0], [C[0] + 9, 1.4, C[2] + 1], 41),
    K(FARM, 41.4, [C[0] + 4.0, 2.4, C[2] + 9.0], [C[0] + 11, 1.0, C[2] + 1], 44, 0, "io"),
    K(FARM, 42.11, [C[0] + 4.0, 2.4, C[2] + 9.5], [C[0] + 13, 1.0, C[2] + 1], 44),
  ] },
  // 16 the chase: "the emus run at fifty kilometres an hour, the field is so bumpy..., and the truck can't keep up."
  { id: 16, a: fr(42.11), b: fr(48.20), place: PLAIN, light: "day", sunAz: 70, sunEl: 40, cInf: 0,
    track: (f) => [PLAIN[0] + chaseX(f) + 6, 1.0, PLAIN[2]], keys: [
    K(PLAIN, 42.11, [-6, 3.4, 5.5], [8, 1.0, 0], 46),
    K(PLAIN, 48.20, [-6, 3.4, 5.5], [8, 1.0, 0], 46),
  ] },
  // 17 "Wait, how do you lose a war to a bird that can't fly?"
  { id: 17, a: fr(48.20), b: fr(50.92), place: PLAIN, light: "day", sunAz: 75, sunEl: 35, cInf: 12, keys: [
    K(PLAIN, 48.20, [57.8, 1.5, 4.4], [57.4, 1.3, 0.0], 42),
    K(PLAIN, 50.92, [57.8, 1.5, 4.0], [57.4, 1.3, 0.0], 41, 0.03),
  ] },
  // 18 chickens: "Think about it: ever tried to catch chickens in a yard? You run at the group, ... twenty different ways."
  { id: 18, a: fr(50.92), b: fr(58.85), place: YARD, light: "day", sunAz: 60, sunEl: 45, cInf: 8, keys: [
    K(YARD, 50.92, [2.0, 1.1, 4.6], [0.4, 0.6, 0], 42),
    K(YARD, 53.8, [1.9, 1.1, 4.2], [0.4, 0.6, 0], 41),
    K(YARD, 54.0, [0.6, 2.4, 4.0], [0, 0.1, -0.6], 46, 0, "out"),
    K(YARD, 58.85, [0.6, 2.8, 4.6], [0, 0.1, -0.6], 50),
  ] },
  // 19 "That's what the emus did. Every flock had a lookout, and the second the guns came out, they scattered."
  { id: 19, a: fr(58.85), b: fr(63.61), place: FARM, light: "day", sunAz: 50, sunEl: 35, cInf: 10, keys: [
    K(FARM, 58.85, [MOUND[0] + 1.6, 1.3, MOUND[2] + 5.6], [MOUND[0], 2.7, MOUND[2]], 42, 0.03),
    K(FARM, 61.9, [MOUND[0] + 1.4, 1.35, MOUND[2] + 5.1], [MOUND[0], 2.75, MOUND[2]], 41, 0.035),
    K(FARM, 62.05, [MOUND[0] + 6, 7, MOUND[2] + 12], [MOUND[0], 0.5, MOUND[2] - 3], 46, 0, "out"),
    K(FARM, 63.61, [MOUND[0] + 6, 7.8, MOUND[2] + 13], [MOUND[0], 0.5, MOUND[2] - 3], 48),
  ] },
  // 20 "After six days and two thousand five hundred bullets, the army went home." (golden)
  { id: 20, a: fr(63.61), b: fr(67.59), place: FARM, light: "golden", sunAz: 10, sunEl: 8, cInf: 6, keys: [
    K(FARM, 63.61, [C[0] + 2.2, 1.2, C[2] + 5.6], [C[0] + 1.6, 0.9, C[2] + 2.4], 40),
    K(FARM, 65.8, [C[0] + 2.1, 1.2, C[2] + 5.3], [C[0] + 1.6, 0.9, C[2] + 2.4], 40),
    K(FARM, 66.4, [C[0] - 2, 1.8, C[2] + 6], [C[0] + 8, 1.0, C[2] - 3], 46, 0, "io"),
    K(FARM, 67.59, [C[0] - 2, 1.8, C[2] + 6.4], [C[0] + 10, 1.0, C[2] - 5], 46),
  ] },
  // 21 Meredith's quote (dusk)
  { id: 21, a: fr(67.59), b: fr(72.20), place: FARM, light: "dusk", sunAz: 20, sunEl: 6, cInf: 8,
    focus: () => add(FARM, C[0] - 5, 1.4, C[2] - 0.4), keys: [
    K(FARM, 67.59, [C[0] - 3.4, 1.4, C[2] + 3.6], [C[0] - 5, 1.35, C[2] - 0.4], 42),
    K(FARM, 69.3, [C[0] - 3.3, 1.4, C[2] + 3.2], [C[0] - 5, 1.35, C[2] - 0.4], 41),
    K(FARM, 69.5, [C[0] - 3.8, 1.5, C[2] + 1.6], [C[0] - 6.2, 1.0, C[2] - 6], 44, 0, "out"),
    K(FARM, 72.20, [C[0] - 3.8, 1.5, C[2] + 1.3], [C[0] - 6.2, 1.0, C[2] - 6], 43),
  ] },
  // 22 "And today, the emu is on Australia's coat of arms. The army isn't."
  { id: 22, a: fr(72.20), b: TOTAL, place: ARMS, light: "day", sunAz: 40, sunEl: 40, cInf: 6, keys: [
    K(ARMS, 72.20, [0, 3.0, 9], [0, 3.2, 0], 44),
    K(ARMS, 74.9, [0, 2.6, 7.4], [0, 2.9, 0], 42, 0, "io"),
    K(ARMS, 75.1, [1.6, 1.2, 4.2], [0.9, 1.3, 1.2], 40, 0.03, "out"),
    K(ARMS, 76.6, [1.55, 1.2, 4.0], [0.9, 1.3, 1.2], 40, 0.035),
  ] },
];
export const FLASH_AT = fr(7.10);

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
  const s = SHOTS[id - 1], c = camKeys(id, f), tr = s.track?.(f);
  if (!tr) return c;
  // tracking shots: the camera rides along at the same offset from the tracked point
  const k0 = s.keys[0], off: V3 = [k0.pos[0] - k0.look[0], k0.pos[1] - k0.look[1], k0.pos[2] - k0.look[2]];
  return { ...c, pos: [tr[0] + off[0], tr[1] + off[1], tr[2] + off[2]], look: tr };
};
const camKeys = (id: number, f: number): Cam => {
  const k = SHOTS[id - 1].keys;
  if (f <= k[0].f) return { pos: k[0].pos, look: k[0].look, fov: k[0].fov ?? 38, roll: k[0].roll ?? 0 };
  for (let i = 1; i < k.length; i++) if (f <= k[i].f) {
    if (k[i].e === "cut" && f < k[i].f) { const p = k[i - 1]; return { pos: p.pos, look: p.look, fov: p.fov ?? 38, roll: p.roll ?? 0 }; }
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
export const KICKS: [number, number][] = [[fr(13.28), 0.15], [fr(30.24), 0.2], ...GUN_FLASHES.map((g) => [g, 0.07] as [number, number]), [fr(38.88), 0.18], [fr(62.95), 0.12]];
export const kickAt = (f: number) => {
  let s = 0;
  for (const [k, a] of KICKS) { const d = f - k; if (d >= 0 && d < 7) s += a * (1 - d / 7) * (d % 2 ? -1 : 1); }
  return s;
};
/** hard cuts between shots, 6-frame crossfade on place changes */
export const layersAt = (f: number): { id: number; alpha: number }[] => {
  const s = SHOTS.find((x) => f >= x.a && f < x.b) ?? SHOTS[SHOTS.length - 1];
  const prev = SHOTS[s.id - 2];
  if (prev && prev.place !== s.place && f < s.a + 6) return [{ id: prev.id, alpha: 1 }, { id: s.id, alpha: smooth((f - s.a + 1) / 7) }];
  return [{ id: s.id, alpha: 1 }];
};
