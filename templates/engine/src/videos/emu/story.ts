// "The Great Emu War" (Western Australia, November 1932): our ~69 s short in the flat-characters-in-a-3D-toon-world style.
// Script formula: paradox hook -> "You see," setting -> escalation (day one, day two, the truck) -> "Wait, ...?" ->
// everyday analogy (chickens in a yard) -> mechanism (lookouts, scatter) -> payoff (quote) -> callback twist (coat of arms).
// Voice: ElevenLabs Liam, one calm take, pauses tightened, sped up x1.1. Times below are seconds of the tightened voice
// (audio/emu/words.json); fr(s) maps them to video frames so every action lands on its word.
import { LightName } from "./lights";

export const FPS = 30;
export const SPEED = 1.1;
export const fr = (s: number) => Math.round((s * FPS) / SPEED);
export const TOTAL = fr(77.75) + 20;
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
  birds: 5.06, weapon: 6.66, late: 9.39, see: 9.79, farms: 13.09, crashed: 15.51, eat: 17.25, help: 19.62, meredith: 21.23,
  soldiers: 22.25, guns: 23.2, bullets: 24.63, fly: 26.71, easy: 27.14, day1: 27.73, fifty: 28.35, fire: 30.29, gone: 32.03,
  day2: 34.10, ambush: 36.81, fires: 37.63, jams: 39.34, bolts: 40.54, truck: 41.79, run: 42.86, bumpy: 45.34, behind: 47.61,
  wait: 48.34, sneak: 51.32, sees: 53.47, runs: 55.08, secret: 56.12, lookout: 57.93, huge: 58.76, guard: 60.45, gunsOut: 61.66,
  warned: 62.57, after: 63.46, home: 66.83, said: 67.38, tough: 68.46, andLook: 70.38, today: 71.68, arms: 74.31, kangaroo: 75.97, watch: 77.30,
};
/** the truck: arrives at the camp (shot 7), is chased in the PLAIN (shots 14-15), drives away at sunset (18) */
export const truckArrive = (f: number) => Math.min(1, Math.max(0, (f - fr(20.05)) / (fr(20.95) - fr(20.05))));
export const chaseX = (f: number) => (f - fr(42.23)) / FPS * 9;     // truck speed in the chase: 9 m/s (~32 km/h)
export const emuChaseX = (f: number) => (f - fr(42.23)) / FPS * 12; // emus: ~50 km/h, pull away
export const GUN_FLASHES = Array.from({ length: 12 }, (_, i) => fr(37.63) + Math.round(i * ((fr(38.95) - fr(37.63)) / 11)));

export type Key = { f: number; pos: V3; look: V3; fov?: number; roll?: number; e?: "out" | "lin" | "io" | "cut" };
export type ShotDef = { k: string; id: number; a: number; b: number; place: V3; light: LightName; keys: Key[]; sunAz?: number; sunEl?: number;
  cInf?: number; focus?: (f: number) => V3 | null; track?: (f: number) => V3 | null };
const K = (place: V3, s: number, p: V3, l: V3, fov = 38, roll = 0, e: Key["e"] = "lin"): Key =>
  ({ f: fr(s), pos: add(place, ...p), look: add(place, ...l), fov, roll, e });
const C = CAMP;

const L = MOUND;
type Raw = Omit<ShotDef, "id">;
const RAW: Raw[] = [
  // "In 1932, the Australian army went to war against twenty thousand birds." golden hour at the gun camp
  { k: "hook", a: 0, b: fr(5.49), place: FARM, light: "golden", sunAz: 160, sunEl: 10, cInf: 10, keys: [
    K(FARM, 0, [C[0] + 2.6, 0.7, C[2] + 4.8], [C[0], 1.05, C[2] - 0.4], 40),
    K(FARM, 3.3, [C[0] + 2.2, 0.75, C[2] + 4.2], [C[0], 1.05, C[2] - 0.4], 39),
    K(FARM, 3.5, [C[0] - 0.4, 1.2, C[2] + 4.6], [C[0] + 18, 0.8, C[2] - 16], 44, 0.03, "out"),
    K(FARM, 5.49, [C[0] - 0.5, 1.25, C[2] + 4.8], [C[0] + 18, 0.8, C[2] - 16], 43, 0.035),
  ] },
  // "The birds had a secret weapon." the black lookout on his termite mound, backlit by the low sun
  { k: "tease", a: fr(5.49), b: fr(7.22), place: FARM, light: "golden", sunAz: 150, sunEl: 12, cInf: 12, keys: [
    K(FARM, 5.49, [L[0] + 1.4, 2.1, L[2] + 7.0], [L[0], 2.3, L[2]], 40, 0.03),
    K(FARM, 7.22, [L[0] + 1.2, 2.2, L[2] + 5.8], [L[0], 2.5, L[2]], 37, 0.04),
  ] },
  // "And the army only found it when it was way too late." three confident faces (dramatic irony)
  { k: "faces", a: fr(7.22), b: fr(9.79), place: FARM, light: "golden", sunAz: 160, sunEl: 10, cInf: 12, keys: [
    K(FARM, 7.22, [C[0] + 0.2, 1.55, C[2] + 3.3], [C[0] + 0.2, 1.45, C[2] + 0.6], 40),
    K(FARM, 9.79, [C[0] + 0.2, 1.55, C[2] + 2.9], [C[0] + 0.2, 1.45, C[2] + 0.6], 38),
  ] },
  // "You see, after World War One, Australia gave its veterans farms."
  { k: "farm", a: fr(9.79), b: fr(13.55), place: FARM, light: "day", sunAz: 70, sunEl: 40, cInf: 0, keys: [
    K(FARM, 9.79, [-2, 4.5, 14], [-10, 1.5, -8], 44),
    K(FARM, 12.0, [-4, 3.2, 10], [-11, 1.4, -8], 42, 0, "io"),
    K(FARM, 12.2, [-8.2, 1.5, -1.5], [-9.6, 1.05, -6], 40, 0.03, "out"),
    K(FARM, 13.55, [-8.1, 1.5, -1.9], [-9.6, 1.0, -6], 39, 0.035),
  ] },
  // "Then the Depression hit, wheat prices crashed,"
  { k: "price", a: fr(13.55), b: fr(16.14), place: FARM, light: "day", sunAz: 70, sunEl: 40, cInf: 12, keys: [
    K(FARM, 13.55, [BOARD[0] + 0.9, 1.45, BOARD[2] + 4.2], [BOARD[0] + 0.1, 1.2, BOARD[2]], 40),
    K(FARM, 16.14, [BOARD[0] + 0.85, 1.4, BOARD[2] + 3.8], [BOARD[0] + 0.1, 1.1, BOARD[2]], 39, -0.03),
  ] },
  // "and the emus came to eat whatever was left."
  { k: "invade", a: fr(16.14), b: fr(18.48), place: FARM, light: "day", sunAz: 60, sunEl: 35, cInf: 0, keys: [
    K(FARM, 16.14, [-6, 6.5, 12], [-2, 0.5, -30], 46),
    K(FARM, 17.1, [-6, 5.5, 9.5], [-2, 0.5, -30], 46, 0, "io"),
    K(FARM, 17.3, [-3.2, 1.0, 2.6], [-1, 0.8, -3.0], 42, 0.03, "out"),
    K(FARM, 18.48, [-3.1, 1.0, 2.2], [-1, 0.8, -3.0], 41, 0.035),
  ] },
  // "The farmers begged for help."
  { k: "hq", a: fr(18.48), b: fr(20.05), place: HQ, light: "day", sunAz: 70, sunEl: 40, cInf: 8, keys: [
    K(HQ, 18.48, [1.2, 1.7, 9.6], [0, 2.0, 0], 44),
    K(HQ, 20.05, [1.1, 1.7, 9.0], [0, 2.0, 0], 43),
  ] },
  // "So the army sent Major Meredith, two soldiers, two machine guns, and ten thousand bullets."
  { k: "army", a: fr(20.05), b: fr(25.39), place: FARM, light: "day", sunAz: 75, sunEl: 40, cInf: 8, keys: [
    K(FARM, 20.05, [C[0] + 9, 2.4, C[2] + 9], [C[0] - 2, 1.0, C[2] - 1], 44),
    K(FARM, 20.85, [C[0] + 8, 2.0, C[2] + 8], [C[0] - 1, 1.2, C[2] - 1], 42, 0, "io"),
    K(FARM, 21.05, [C[0] - 1.6, 1.45, C[2] + 2.9], [C[0] - 2.4, 1.35, C[2] + 0.4], 40, 0.03, "out"),
    K(FARM, 22.0, [C[0] - 1.6, 1.45, C[2] + 2.7], [C[0] - 2.4, 1.35, C[2] + 0.4], 40, 0.03),
    K(FARM, 22.15, [C[0] + 0.6, 1.4, C[2] + 3.4], [C[0] + 0.6, 1.25, C[2] + 0.2], 42, -0.03, "out"),
    K(FARM, 22.95, [C[0] + 0.6, 1.4, C[2] + 3.2], [C[0] + 0.6, 1.25, C[2] + 0.2], 42, -0.03),
    K(FARM, 23.1, [C[0] + 0.5, 1.25, C[2] + 3.3], [C[0] + 0.5, 0.6, C[2] - 0.4], 40, 0.04, "out"),
    K(FARM, 24.4, [C[0] + 0.5, 1.25, C[2] + 3.1], [C[0] + 0.5, 0.6, C[2] - 0.4], 40, 0.04),
    K(FARM, 24.55, [C[0] - 1.6, 0.95, C[2] + 0.6], [C[0] - 2.7, 0.5, C[2] - 1.6], 40, -0.04, "out"),
    K(FARM, 25.39, [C[0] - 1.6, 0.95, C[2] + 0.4], [C[0] - 2.7, 0.5, C[2] - 1.6], 39, -0.045),
  ] },
  // "Against birds that can't even fly."
  { k: "huge", a: fr(25.39), b: fr(27.14), place: FARM, light: "day", sunAz: 60, sunEl: 40, cInf: 12, keys: [
    K(FARM, 25.39, [0.3, 0.35, -0.4], [0, 1.5, -3], 46, 0.05),
    K(FARM, 26.3, [0.3, 0.38, -0.6], [0, 1.5, -3], 46, 0.05),
    K(FARM, 26.45, [2.4, 1.0, -0.4], [0, 0.95, -3], 42, 0, "out"),
    K(FARM, 27.14, [2.3, 1.0, -0.6], [0, 0.95, -3], 41),
  ] },
  // "Easy."
  { k: "easy", a: fr(27.14), b: fr(27.73), place: FARM, light: "day", sunAz: 70, sunEl: 40, cInf: 12, keys: [
    K(FARM, 27.14, [C[0] - 1.9, 1.5, C[2] + 2.5], [C[0] - 2.4, 1.45, C[2] + 0.4], 40),
    K(FARM, 27.73, [C[0] - 1.9, 1.5, C[2] + 2.3], [C[0] - 2.4, 1.45, C[2] + 0.4], 39),
  ] },
  // "Day one: fifty emus. The soldiers open fire..."
  { k: "day1", a: fr(27.73), b: fr(30.73), place: FARM, light: "golden", sunAz: 120, sunEl: 14, cInf: 0, keys: [
    K(FARM, 27.73, [C[0] - 5.5, 1.35, C[2] + 7.2], [C[0] - 5.5, 1.25, C[2] + 2.5], 40),
    K(FARM, 28.2, [C[0] - 5.5, 1.35, C[2] + 6.9], [C[0] - 5.5, 1.25, C[2] + 2.5], 40),
    K(FARM, 28.4, [C[0] - 0.6, 1.7, C[2] + 3.0], [FLOCK[0], 0.7, FLOCK[2]], 40, 0, "out"),
    K(FARM, 30.15, [C[0] - 0.4, 1.65, C[2] + 2.6], [FLOCK[0], 0.7, FLOCK[2]], 38),
    K(FARM, 30.3, [C[0] - 0.3, 1.6, C[2] + 2.3], [FLOCK[0], 0.7, FLOCK[2]], 36, 0, "out"),
    K(FARM, 30.73, [C[0] - 0.3, 1.6, C[2] + 2.2], [FLOCK[0], 0.7, FLOCK[2]], 36),
  ] },
  // "and the emus are already gone, sprinting in every direction."
  { k: "scatter", a: fr(30.73), b: fr(34.10), place: FARM, light: "golden", sunAz: 120, sunEl: 14, cInf: 0, keys: [
    K(FARM, 30.73, [FLOCK[0] - 9, 2.6, FLOCK[2] + 9], [FLOCK[0], 0.6, FLOCK[2] - 2], 56),
    K(FARM, 34.10, [FLOCK[0] - 9.5, 2.9, FLOCK[2] + 9.5], [FLOCK[0], 0.6, FLOCK[2] - 2], 58),
  ] },
  // "Day two: a thousand emus walk straight into an ambush."
  { k: "day2", a: fr(34.10), b: fr(37.40), place: DAM, light: "day", sunAz: 70, sunEl: 35, cInf: 0, keys: [
    K(DAM, 34.10, [3.1, 1.35, 6.0], [3.1, 1.25, 1.1], 40),
    K(DAM, 34.7, [3.1, 1.35, 5.7], [3.1, 1.25, 1.1], 40),
    K(DAM, 34.9, [-1.2, 1.7, 5.4], [7, 0.6, -24], 44, 0, "out"),
    K(DAM, 37.40, [-1.0, 1.75, 4.8], [7, 0.6, -24], 43),
  ] },
  // "The gun fires twelve times... and jams."
  { k: "jam", a: fr(37.40), b: fr(39.73), place: DAM, light: "day", sunAz: 60, sunEl: 35, cInf: 12, keys: [
    K(DAM, 37.40, [2.2, 1.35, 4.6], [0.1, 1.0, 0.2], 40),
    K(DAM, 39.25, [2.1, 1.35, 4.3], [0.1, 1.0, 0.2], 39),
    K(DAM, 39.4, [1.3, 1.25, 3.3], [0.1, 1.1, 0.6], 38, 0.05, "out"),
    K(DAM, 39.73, [1.3, 1.25, 3.2], [0.1, 1.1, 0.6], 38, 0.055),
  ] },
  // "So Meredith bolts the gun onto a truck."
  { k: "bolt", a: fr(39.73), b: fr(42.23), place: FARM, light: "day", sunAz: 70, sunEl: 40, cInf: 8, keys: [
    K(FARM, 39.73, [C[0] + 7.5, 1.6, C[2] + 5.5], [C[0] + 9, 1.4, C[2] + 1], 42),
    K(FARM, 41.4, [C[0] + 7.0, 1.6, C[2] + 5.0], [C[0] + 9, 1.4, C[2] + 1], 41),
    K(FARM, 41.6, [C[0] + 4.0, 2.4, C[2] + 9.0], [C[0] + 11, 1.0, C[2] + 1], 44, 0, "io"),
    K(FARM, 42.23, [C[0] + 4.0, 2.4, C[2] + 9.5], [C[0] + 13, 1.0, C[2] + 1], 44),
  ] },
  // the chase
  { k: "chase", a: fr(42.23), b: fr(48.34), place: PLAIN, light: "day", sunAz: 70, sunEl: 35, cInf: 0,
    track: (f) => [PLAIN[0] + chaseX(f) + 2, 1.0, PLAIN[2] - 0.6], keys: [
    K(PLAIN, 42.23, [22, 1.8, 6.5], [0, 1.0, 0], 32),
    K(PLAIN, 48.34, [22, 1.8, 6.5], [0, 1.0, 0], 32),
  ] },
  // "Wait, how are birds this good at war?"
  { k: "wait", a: fr(48.34), b: fr(50.64), place: PLAIN, light: "day", sunAz: 75, sunEl: 30, cInf: 12, keys: [
    K(PLAIN, 48.34, [56.6, 1.5, 7.6], [56.6, 1.2, 0.0], 48),
    K(PLAIN, 50.64, [56.6, 1.5, 7.0], [56.6, 1.2, 0.0], 47, 0.03),
  ] },
  // chickens: "Ever tried to sneak up on chickens? One of them always sees you first, and the whole group runs."
  { k: "yard", a: fr(50.64), b: fr(55.53), place: YARD, light: "day", sunAz: 60, sunEl: 40, cInf: 8, keys: [
    K(YARD, 50.64, [2.0, 1.1, 4.6], [0.4, 0.6, 0], 42),
    K(YARD, 53.3, [1.9, 1.1, 4.2], [0.4, 0.6, 0], 41),
    K(YARD, 53.45, [0.2, 0.45, 1.5], [-0.2, 0.3, -0.4], 40, 0.04, "out"),
    K(YARD, 54.7, [0.2, 0.45, 1.4], [-0.2, 0.3, -0.4], 40, 0.04),
    K(YARD, 54.85, [0.6, 2.4, 4.0], [0, 0.1, -0.6], 46, 0, "out"),
    K(YARD, 55.53, [0.6, 2.6, 4.3], [0, 0.1, -0.6], 48),
  ] },
  // "That was the secret weapon. Every flock had a lookout: one huge black emu, standing guard."
  { k: "reveal", a: fr(55.53), b: fr(60.99), place: FARM, light: "golden", sunAz: 150, sunEl: 12, cInf: 12, keys: [
    K(FARM, 55.53, [L[0] + 3.5, 1.4, L[2] + 9], [L[0], 2.4, L[2]], 40),
    K(FARM, 57.7, [L[0] + 2.4, 1.3, L[2] + 6.5], [L[0], 2.6, L[2]], 38, 0, "io"),
    K(FARM, 57.9, [L[0] + 9, 6, L[2] + 16], [L[0] + 2, 0.5, L[2] - 6], 46, 0, "out"),
    K(FARM, 58.7, [L[0] + 9, 6.3, L[2] + 16.5], [L[0] + 2, 0.5, L[2] - 6], 46),
    K(FARM, 58.85, [L[0] + 1.6, 1.5, L[2] + 4.6], [L[0], 2.9, L[2]], 44, 0.05, "out"),
    K(FARM, 60.99, [L[0] + 1.5, 1.5, L[2] + 4.2], [L[0], 2.9, L[2]], 42, 0.055),
  ] },
  // "The second the guns came out, he warned the others."
  { k: "warn", a: fr(60.99), b: fr(63.46), place: FARM, light: "golden", sunAz: 150, sunEl: 12, cInf: 8, keys: [
    K(FARM, 60.99, [L[0] + 6.2, 1.5, L[2] + 7.6], [L[0] + 1.8, 1.6, L[2] + 1.0], 44),
    K(FARM, 62.3, [L[0] + 6.0, 1.5, L[2] + 7.2], [L[0] + 1.8, 1.6, L[2] + 1.0], 43),
    K(FARM, 62.45, [L[0] + 6, 7, L[2] + 12], [L[0], 0.5, L[2] - 3], 46, 0, "out"),
    K(FARM, 63.46, [L[0] + 6, 7.8, L[2] + 13], [L[0], 0.5, L[2] - 3], 48),
  ] },
  // "Six days and two thousand five hundred bullets later, the army went home."
  { k: "home", a: fr(63.46), b: fr(67.38), place: FARM, light: "golden", sunAz: 10, sunEl: 8, cInf: 6, keys: [
    K(FARM, 63.46, [C[0] + 2.2, 1.2, C[2] + 5.6], [C[0] + 1.6, 0.9, C[2] + 2.4], 40),
    K(FARM, 65.9, [C[0] + 2.1, 1.2, C[2] + 5.3], [C[0] + 1.6, 0.9, C[2] + 2.4], 40),
    K(FARM, 66.4, [C[0] - 2, 1.8, C[2] + 6], [C[0] + 8, 1.0, C[2] - 3], 46, 0, "io"),
    K(FARM, 67.38, [C[0] - 2, 1.8, C[2] + 6.4], [C[0] + 10, 1.0, C[2] - 5], 46),
  ] },
  // Meredith's quote (dusk)
  { k: "quote", a: fr(67.38), b: fr(70.38), place: FARM, light: "dusk", sunAz: 20, sunEl: 6, cInf: 8,
    focus: () => add(FARM, C[0] - 5, 1.4, C[2] - 0.4), keys: [
    K(FARM, 67.38, [C[0] - 3.4, 1.4, C[2] + 3.6], [C[0] - 5, 1.35, C[2] - 0.4], 42),
    K(FARM, 68.3, [C[0] - 3.3, 1.4, C[2] + 3.2], [C[0] - 5, 1.35, C[2] - 0.4], 41),
    K(FARM, 68.45, [C[0] - 3.8, 1.5, C[2] + 1.6], [C[0] - 6.2, 1.0, C[2] - 6], 44, 0, "out"),
    K(FARM, 70.38, [C[0] - 3.8, 1.5, C[2] + 1.3], [C[0] - 6.2, 1.0, C[2] - 6], 43),
  ] },
  // "And the lookout?" alone on his mound at dusk, looks at us
  { k: "andlook", a: fr(70.38), b: fr(71.68), place: FARM, light: "dusk", sunAz: 150, sunEl: 7, cInf: 12, keys: [
    K(FARM, 70.38, [L[0] + 1.2, 2.3, L[2] + 5.6], [L[0], 2.7, L[2]], 38),
    K(FARM, 71.68, [L[0] + 1.1, 2.4, L[2] + 4.9], [L[0], 2.8, L[2]], 36),
  ] },
  // "Today, an emu stands on Australia's coat of arms, right next to the kangaroo. Still keeping watch."
  { k: "arms", a: fr(71.68), b: TOTAL, place: ARMS, light: "golden", sunAz: 40, sunEl: 20, cInf: 6, keys: [
    K(ARMS, 71.68, [0, 3.0, 9.5], [0, 3.4, 0], 44),
    K(ARMS, 75.9, [0, 2.6, 7.4], [0, 2.9, 0], 42, 0, "io"),
    K(ARMS, 76.4, [0.4, 1.6, 5.0], [0.85, 1.75, 1.2], 44, 0.03, "out"),
    K(ARMS, 78.8, [0.45, 1.6, 4.5], [0.85, 1.7, 1.2], 41, 0.035),
  ] },
];
export const SHOTS: ShotDef[] = RAW.map((r, i) => ({ ...r, id: i + 1 }) as ShotDef);
export const shotK = (id: number) => SHOTS[id - 1].k;
export const FLASH_AT = fr(9.79);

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
export const KICKS: [number, number][] = [[fr(15.51), 0.15], [fr(30.29), 0.2], ...GUN_FLASHES.map((g) => [g, 0.07] as [number, number]), [fr(39.34), 0.18], [fr(62.57), 0.12]];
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
