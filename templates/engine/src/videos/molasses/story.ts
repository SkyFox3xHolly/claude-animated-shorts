// "The Great Molasses Flood" (Boston, 15 January 1919): our ~68 s short in the flat-characters-in-a-3D-toon-world style.
// Thread: hook "the wave wasn't even the worst part" (open loop) -> the leaking tank, the kids with buckets, the brown paint
// (planted) -> burst -> "Wait... what was?" -> honey in the fridge -> the street sets like cement (reveal) -> court ->
// callback: the leaks they painted brown, the smell on hot summer days (old Tommy, the kid with the bucket, sniffs and smiles).
// Voice: ElevenLabs Liam, one calm take, pauses tightened, x1.1. Times = seconds of the tightened voice (audio/molasses/words.json).
import { LightName } from "./lights";

export const FPS = 30;
export const SPEED = 1.1;
export const fr = (s: number) => Math.round((s * FPS) / SPEED);
export const TOTAL = fr(74.63) + 24;
export type V3 = [number, number, number];

export const STREET: V3 = [0, 0, 0];      // Commercial Street, North End: houses, the tank, the elevated railway, the firehouse, the harbour
export const KITCHEN: V3 = [0, 0, 400];   // a kitchen today (the honey)
export const COURT: V3 = [400, 0, 0];     // the courtroom
export const add = (a: V3, x: number, y: number, z: number): V3 => [a[0] + x, a[1] + y, a[2] + z];

// fixed marks (STREET is at the origin)
export const TANK: V3 = [36, 0, -24];     // tank centre: 27 m wide (90 ft), 15 m tall (50 ft)
export const TANK_R = 13.7, TANK_H = 15;
export const RAIL_Z = 6.5, RAIL_Y = 6.2;  // elevated railway deck along the street (south side)
export const FIRE: V3 = [14, 0, 16];      // firehouse "ENGINE 31", on the harbour side
export const CRUSH_X = -8;                // the wooden house that gets flattened (north side)
export const BENT_X = 2;                  // the railway span that bends
export const SHOP: V3 = [-14, 0, -7.2];   // shop front with the calendar and the thermometer
export const T = {
  wave: 1.82, run: 5.15, worst: 7.98, see: 8.55, tank: 10.71, fifty: 11.21, million: 14.05, leaked: 17.0, kids: 18.17, candy: 20.06,
  complained: 21.99, fixed: 23.27, notTank: 23.92, color: 24.93, painted: 25.65, leaks: 27.71, jan: 28.66, rivets: 30.19,
  popping: 30.98, gunshots: 31.78, burst: 33.06, flattened: 34.62, bent: 35.83, railway: 36.89, pushed: 37.61, sea: 39.18,
  wait: 39.58, what: 41.85, honey: 43.15, fridge: 43.71, warm: 44.08, pours: 44.83, cold: 45.43, glue: 46.56, mild: 47.58,
  spread: 49.89, chilled: 51.14, minutes: 52.10, cement: 53.67, people: 54.30, stuck: 55.74, rescuers: 56.68, sank: 57.08,
  knees: 57.80, court: 59.42, anarchists: 60.81, judge: 61.72, blamedT: 62.17, tankJ: 62.68, after: 63.09, engineer: 66.33,
  signature: 66.80, those: 67.68, brown: 68.56, decades: 69.22, hot: 70.80, smelled: 73.25, end: 73.89,
};
/** rivets popping one by one up the seam (shot "rivets") */
export const POPS = Array.from({ length: 9 }, (_, i) => fr(30.3) + Math.round(i * 5.2 + (i % 3) * 1.5));

export type Key = { f: number; pos: V3; look: V3; fov?: number; roll?: number; e?: "out" | "lin" | "io" | "cut" };
export type ShotDef = { k: string; id: number; a: number; b: number; place: V3; light: LightName; keys: Key[]; sunAz?: number; sunEl?: number;
  cInf?: number; focus?: (f: number) => V3 | null; track?: (f: number) => V3 | null };
const K = (place: V3, s: number, p: V3, l: V3, fov = 38, roll = 0, e: Key["e"] = "lin"): Key =>
  ({ f: fr(s), pos: add(place, ...p), look: add(place, ...l), fov, roll, e });
const S = STREET, KI = KITCHEN, CO = COURT;
const tx = TANK[0], tz = TANK[2], tr = TANK_R;

type Raw = Omit<ShotDef, "id">;
const RAW: Raw[] = [
  // "In 1919, a wave of syrup two stories high raced through Boston," low in the street, the brown wall comes round the bend
  { k: "hook", a: 0, b: fr(5.15), place: S, light: "day", sunAz: 120, sunEl: 26, cInf: 0, keys: [
    K(S, 0, [-50, 1.9, 2.6], [-22, 3.6, -0.6], 38),
    K(S, 1.6, [-50, 1.85, 2.5], [-22, 3.9, -0.6], 38),
    K(S, 5.15, [-53, 1.7, 2.4], [-30, 4.2, -0.4], 42, 0.02, "io"),
  ] },
  // "faster than a man could run." camera ahead of the runner, looking back along the street
  { k: "run", a: fr(5.15), b: fr(6.81), place: S, light: "day", sunAz: 120, sunEl: 26, cInf: 6,
    focus: (f) => add(S, runnerX(f), 1.2, 0.6), keys: [
    K(S, 5.15, [-64, 1.3, 2.0], [-50, 2.8, 0.2], 34),
    K(S, 6.81, [-67, 1.3, 2.0], [-53, 3.0, 0.2], 34, 0.03),
  ] },
  // "And the wave wasn't even the worst part." the goo stops; a bowler hat on the brown surface, a boot stuck in it
  { k: "worst", a: fr(6.81), b: fr(8.55), place: S, light: "day", sunAz: 120, sunEl: 24, cInf: 14, keys: [
    K(S, 6.81, [-20.5, 1.55, 3.6], [-22.2, 0.55, 1.0], 40, 0.03),
    K(S, 8.55, [-20.8, 1.45, 3.2], [-22.2, 0.55, 1.0], 38, 0.04),
  ] },
  // "You see, Boston had a giant steel tank, fifty feet tall, full of molasses." (1918: grey steel)
  { k: "tank", a: fr(8.55), b: fr(13.65), place: S, light: "day", sunAz: 95, sunEl: 32, cInf: 0, keys: [
    K(S, 8.55, [22, 1.5, 3.5], [tx - 4, 4.5, tz + 6], 50),
    K(S, 10.9, [23, 1.5, 2.5], [tx - 4, 5.5, tz + 6], 50, 0, "io"),
    K(S, 11.15, [tx - 9, 1.3, tz + tr + 6.5], [tx - 6, 3, tz + tr], 52, 0.02, "out"),
    K(S, 12.3, [tx - 9.2, 1.3, tz + tr + 6.8], [tx - 6, 13.5, tz + tr], 56, 0.02, "io"),
    K(S, 13.65, [tx - 9.4, 1.3, tz + tr + 7.0], [tx - 6, 15.0, tz + tr], 56, 0.02),
  ] },
  // "Almost nine million liters of it." aerial: the tank by the harbour, the steamer pumping molasses in
  { k: "million", a: fr(13.65), b: fr(15.78), place: S, light: "day", sunAz: 95, sunEl: 32, cInf: 0, keys: [
    K(S, 13.65, [tx - 14, 44, -78], [tx - 2, 0, 12], 46),
    K(S, 15.78, [tx - 13, 41, -74], [tx - 2, 0, 12], 45),
  ] },
  // "And from day one, it leaked." close on a seam: brown drips run down the grey steel
  { k: "leak", a: fr(15.78), b: fr(17.42), place: S, light: "day", sunAz: 95, sunEl: 32, cInf: 12, keys: [
    K(S, 15.78, [tx - 4.5, 2.2, tz + tr + 2.6], [tx - 3.2, 1.8, tz + tr - 0.4], 40),
    K(S, 17.42, [tx - 4.4, 2.1, tz + tr + 2.3], [tx - 3.2, 1.6, tz + tr - 0.4], 39, 0.03),
  ] },
  // "So much that kids came with buckets to scoop free candy off the walls."
  { k: "kids", a: fr(17.42), b: fr(21.57), place: S, light: "day", sunAz: 95, sunEl: 32, cInf: 10, keys: [
    K(S, 17.42, [tx - 5.2, 1.0, tz + tr + 7.0], [tx - 3.5, 1.0, tz + tr - 0.4], 42),
    K(S, 19.5, [tx - 5.0, 1.0, tz + tr + 6.2], [tx - 3.5, 1.0, tz + tr - 0.4], 41, 0, "io"),
    K(S, 19.7, [tx - 3.2, 0.95, tz + tr + 2.4], [tx - 3.6, 0.95, tz + tr + 0.3], 40, 0.03, "out"),
    K(S, 21.57, [tx - 3.2, 0.95, tz + tr + 2.2], [tx - 3.6, 0.95, tz + tr + 0.3], 39, 0.035),
  ] },
  // "The neighbors complained."
  { k: "neighbors", a: fr(21.57), b: fr(22.58), place: S, light: "day", sunAz: 95, sunEl: 32, cInf: 8, keys: [
    K(S, 21.57, [tx - 10, 1.5, tz + tr + 11.5], [tx - 10, 1.5, tz + tr + 6.5], 42),
    K(S, 22.58, [tx - 10, 1.5, tz + tr + 11.0], [tx - 10, 1.5, tz + tr + 6.5], 41),
  ] },
  // "So the company fixed it. Not the tank."  Arthur Jell, bowler and moustache, strolls past the leak
  { k: "jell", a: fr(22.58), b: fr(24.76), place: S, light: "day", sunAz: 95, sunEl: 32, cInf: 10, keys: [
    K(S, 22.58, [tx - 6.4, 1.5, tz + tr + 6.2], [tx - 5.6, 1.4, tz + tr + 1.2], 42),
    K(S, 24.76, [tx - 6.3, 1.5, tz + tr + 5.8], [tx - 5.6, 1.4, tz + tr + 1.2], 41, -0.03),
  ] },
  // "The color. They painted it brown, so nobody could see the leaks."
  { k: "paint", a: fr(24.76), b: fr(28.13), place: S, light: "day", sunAz: 95, sunEl: 32, cInf: 0, keys: [
    K(S, 24.76, [tx - 22, 2.4, 2.5], [tx - 4, 7.0, tz + 4], 52),
    K(S, 26.9, [tx - 21, 2.4, 1.5], [tx - 4, 7.0, tz + 4], 51, 0, "io"),
    K(S, 27.1, [tx - 7.4, 1.45, tz + tr + 3.8], [tx - 5.8, 1.25, tz + tr + 0.9], 40, 0.03, "out"),
    K(S, 28.13, [tx - 7.3, 1.45, tz + tr + 3.5], [tx - 5.8, 1.25, tz + tr + 0.9], 39, 0.035),
  ] },
  // "Then, on January fifteenth," winter noon, the shop with its calendar
  { k: "jan", a: fr(28.13), b: fr(29.95), place: S, light: "day", sunAz: 70, sunEl: 22, cInf: 8, keys: [
    K(S, 28.13, [SHOP[0] + 0.2, 1.7, SHOP[2] + 5.2], [SHOP[0] - 0.2, 1.9, SHOP[2]], 44),
    K(S, 29.95, [SHOP[0] + 0.2, 1.75, SHOP[2] + 4.5], [SHOP[0] - 0.1, 2.0, SHOP[2]], 42),
  ] },
  // "the rivets started popping like gunshots." the seam, rivets flying off one by one
  { k: "rivets", a: fr(29.95), b: fr(32.39), place: S, light: "day", sunAz: 70, sunEl: 22, cInf: 12, keys: [
    K(S, 29.95, [tx - 6.0, 1.6, tz + tr + 3.4], [tx - 5.0, 3.4, tz + tr - 0.6], 42, 0.03),
    K(S, 32.39, [tx - 6.0, 1.5, tz + tr + 2.9], [tx - 5.0, 3.9, tz + tr - 0.6], 40, 0.05),
  ] },
  // "And the tank burst open."
  { k: "burst", a: fr(32.39), b: fr(33.88), place: S, light: "day", sunAz: 70, sunEl: 22, cInf: 0, keys: [
    K(S, 32.39, [6, 9, 8], [tx - 2, 6, tz + 4], 54),
    K(S, 33.88, [4, 9.5, 9], [tx - 2, 6, tz + 4], 56),
  ] },
  // "The brown wave flattened houses,"
  { k: "houses", a: fr(33.88), b: fr(35.83), place: S, light: "day", sunAz: 70, sunEl: 22, cInf: 0, keys: [
    K(S, 33.88, [CRUSH_X - 13, 4.5, 5], [CRUSH_X + 5, 3.0, -10], 50),
    K(S, 35.83, [CRUSH_X - 14, 4.8, 5.5], [CRUSH_X + 4, 2.6, -10], 52),
  ] },
  // "bent the steel of the railway,"
  { k: "rail", a: fr(35.83), b: fr(37.45), place: S, light: "day", sunAz: 70, sunEl: 22, cInf: 0, keys: [
    K(S, 35.83, [BENT_X + 3, 1.8, RAIL_Z + 15], [BENT_X, 5.2, RAIL_Z], 46),
    K(S, 37.45, [BENT_X + 3.5, 1.8, RAIL_Z + 15.5], [BENT_X, 4.8, RAIL_Z], 47),
  ] },
  // "and pushed a fire station toward the sea."
  { k: "fire", a: fr(37.45), b: fr(39.58), place: S, light: "day", sunAz: 70, sunEl: 22, cInf: 0, keys: [
    K(S, 37.45, [FIRE[0] - 3, 14, FIRE[2] - 21], [FIRE[0] + 1, 2.5, FIRE[2] + 3], 46),
    K(S, 39.58, [FIRE[0] - 3.5, 14.5, FIRE[2] - 22], [FIRE[0] + 2, 2.5, FIRE[2] + 5], 47),
  ] },
  // "Wait. If the wave wasn't the worst part... what was?" Tommy on a crate stack above the brown sea
  { k: "wait", a: fr(39.58), b: fr(42.75), place: S, light: "day", sunAz: 70, sunEl: 22, cInf: 12, keys: [
    K(S, 39.58, [-15.6, 4.6, 6.4], [-19.8, 1.8, 0.8], 44),
    K(S, 42.75, [-16.2, 4.3, 5.6], [-19.8, 2.0, 0.8], 41, 0.03),
  ] },
  // "Ever put honey in the fridge? Warm, it pours. Cold, it turns to glue."
  { k: "honey", a: fr(42.75), b: fr(46.97), place: KI, light: "day", sunAz: 60, sunEl: 30, cInf: 12, keys: [
    K(KI, 42.75, [0.5, 1.5, 2.6], [-0.35, 1.2, -1.0], 44),
    K(KI, 44.0, [0.45, 1.45, 2.3], [-0.3, 1.15, -1.0], 43, 0, "io"),
    K(KI, 44.15, [0.35, 1.2, -0.25], [0.0, 1.08, -1.3], 40, 0.02, "out"),
    K(KI, 45.3, [0.33, 1.2, -0.3], [0.0, 1.06, -1.3], 40, 0.02),
    K(KI, 45.45, [0.95, 1.22, -0.35], [0.7, 1.15, -1.3], 40, -0.03, "out"),
    K(KI, 46.97, [0.93, 1.22, -0.42], [0.7, 1.18, -1.3], 39, -0.035),
  ] },
  // "That day was mild, for January." sun on the shop front, the thermometer
  { k: "mild", a: fr(46.97), b: fr(48.83), place: S, light: "day", sunAz: 70, sunEl: 22, cInf: 10, keys: [
    K(S, 46.97, [SHOP[0] + 2.6, 2.0, SHOP[2] + 3.4], [SHOP[0] + 2.0, 2.1, SHOP[2]], 40),
    K(S, 48.83, [SHOP[0] + 2.5, 2.0, SHOP[2] + 3.0], [SHOP[0] + 2.0, 2.1, SHOP[2]], 39),
  ] },
  // "But as the molasses spread out, the winter air chilled it." aerial over the brown sheet, cold mist
  { k: "spread", a: fr(48.83), b: fr(51.85), place: S, light: "day", sunAz: 70, sunEl: 22, cInf: 0, keys: [
    K(S, 48.83, [-68, 13, 9], [-12, 0, -1], 46),
    K(S, 51.85, [-64, 11.5, 8], [-12, 0, -1], 46),
  ] },
  // "In minutes, the streets set like cement." a rescuer's stick stays upright in it
  { k: "cement", a: fr(51.85), b: fr(54.3), place: S, light: "day", sunAz: 70, sunEl: 22, cInf: 12, keys: [
    K(S, 51.85, [-23.4, 1.35, 4.4], [-25.4, 0.95, 0.9], 42),
    K(S, 54.3, [-23.6, 1.3, 3.9], [-25.4, 0.95, 0.9], 40, 0.03),
  ] },
  // "People who survived the wave were stuck inside it."
  { k: "stuck", a: fr(54.3), b: fr(56.68), place: S, light: "day", sunAz: 70, sunEl: 22, cInf: 8, keys: [
    K(S, 54.3, [-31, 2.1, 6.5], [-28, 0.9, 0], 42),
    K(S, 56.68, [-31.3, 2.0, 6.0], [-28, 0.9, 0], 41),
  ] },
  // "Rescuers sank to their knees trying to reach them."
  { k: "rescue", a: fr(56.68), b: fr(59.21), place: S, light: "day", sunAz: 70, sunEl: 22, cInf: 6, keys: [
    K(S, 56.68, [-44, 1.6, 2.4], [-35, 0.9, 0.2], 40),
    K(S, 59.21, [-43, 1.6, 2.2], [-35, 0.9, 0.2], 39),
  ] },
  // "In court, the company blamed anarchists."
  { k: "court", a: fr(59.21), b: fr(61.48), place: CO, light: "day", sunAz: 60, sunEl: 35, cInf: 8, keys: [
    K(CO, 59.21, [0.2, 1.7, 7.2], [-3.2, 1.6, 0.6], 46),
    K(CO, 60.6, [0.0, 1.7, 6.6], [-3.2, 1.6, 0.6], 45, 0, "io"),
    K(CO, 60.75, [-1.4, 1.6, 4.6], [-2.6, 1.5, 1.2], 40, 0.03, "out"),
    K(CO, 61.48, [-1.4, 1.6, 4.3], [-2.6, 1.5, 1.2], 39, 0.035),
  ] },
  // "The judge blamed the tank."
  { k: "judge", a: fr(61.48), b: fr(63.09), place: CO, light: "day", sunAz: 60, sunEl: 35, cInf: 10, keys: [
    K(CO, 61.48, [1.2, 1.6, 4.2], [1.0, 2.3, -2.2], 40),
    K(CO, 62.4, [1.1, 1.6, 3.9], [1.0, 2.3, -2.2], 39, 0, "io"),
    K(CO, 62.55, [2.7, 1.55, 2.0], [2.9, 1.0, 0.2], 40, -0.03, "out"),
    K(CO, 63.09, [2.7, 1.55, 1.9], [2.9, 1.0, 0.2], 39, -0.035),
  ] },
  // "After that, every big building in Massachusetts needed a real engineer's signature." the stamp on the plans
  { k: "stamp", a: fr(63.09), b: fr(67.49), place: CO, light: "day", sunAz: 60, sunEl: 40, cInf: 12, keys: [
    K(CO, 63.09, [5.6, 2.1, 4.4], [6.8, 0.9, 2.2], 40),
    K(CO, 65.9, [5.8, 2.0, 4.0], [6.8, 0.9, 2.2], 40, 0, "io"),
    K(CO, 66.1, [6.6, 1.8, 3.4], [6.8, 0.92, 2.3], 38, 0.02, "out"),
    K(CO, 67.49, [6.6, 1.75, 3.25], [6.8, 0.92, 2.3], 37, 0.025),
  ] },
  // "And those leaks they painted brown?" summer: the tank is long gone; a brown stain on the old wall, golden light
  { k: "those", a: fr(67.49), b: fr(68.97), place: S, light: "golden", sunAz: 150, sunEl: 14, cInf: 10, keys: [
    K(S, 67.49, [-24.5, 1.4, 3.6], [-24.5, 1.6, -6.8], 42),
    K(S, 68.97, [-24.5, 1.45, 3.1], [-24.5, 1.7, -6.8], 40),
  ] },
  // "For decades, people swore that on hot summer days, the whole neighborhood still smelled of molasses."
  { k: "smell", a: fr(68.97), b: TOTAL, place: S, light: "golden", sunAz: 150, sunEl: 14, cInf: 10, keys: [
    K(S, 68.97, [-36, 4.5, 6.5], [-20, 2.0, -3], 46),
    K(S, 71.3, [-33, 3.2, 5.5], [-21, 1.6, -3], 44, 0, "io"),
    K(S, 71.5, [-22.3, 1.3, -0.2], [-22.6, 1.1, -4.6], 42, 0.02, "out"),
    K(S, 75.5, [-22.35, 1.28, -1.3], [-22.6, 1.15, -4.6], 38, 0.03),
  ] },
];
export const SHOTS: ShotDef[] = RAW.map((r, i) => ({ ...r, id: i + 1 }) as ShotDef);
export const shotK = (id: number) => SHOTS[id - 1].k;
export const FLASH_AT = fr(8.55);

// ---------------- helpers ----------------
export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const t = clamp01(x); return t * t * (3 - 2 * t); };
export const easeOut = (x: number) => 1 - (1 - clamp01(x)) ** 3;
const glide = (u: number) => { const x = clamp01(u); return x * x * x * (x * (6 * x - 15) + 10); };
const ease = (e: Key["e"], u: number) => (e === "cut" ? (u >= 1 ? 1 : 0) : e === "out" ? easeOut(u) : e === "io" ? glide(u) : clamp01(u));
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
const lerp3 = (a: V3, b: V3, u: number): V3 => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)];

/** the man running from the wave (shots hook/run): x along the street, runs toward -x at 6.5 m/s */
export const runnerX = (f: number) => -28 - (Math.max(0, f - fr(1.0)) / FPS) * 5.5;

/** The wave, per shot: front position along x (it travels toward -x), height of the front, sheet level, chill 0..1.
 *  Each destruction shot sets the front so it reaches its building on the word. */
export type WaveState = { on: boolean; xf: number; hf: number; sheet: number; chill: number; wide: number };
export const waveAt = (k: string, f: number): WaveState => {
  const t = f / FPS, s = (v: number) => (fr(v) / FPS);
  const OFF: WaveState = { on: false, xf: 99, hf: 0, sheet: 0, chill: 0, wide: 0 };
  const moving = (x0: number, t0: number, v = 15, hf = 7.6): WaveState => ({ on: true, xf: x0 - (t - t0) * v, hf, sheet: 1.1, chill: 0, wide: 0.4 });
  switch (k) {
    case "hook": return moving(-6, s(1.0), 9.5, 8.2);
    case "run": return moving(-6, s(1.0), 9.5, 7.8);
    case "worst": return { on: true, xf: -95, hf: 0, sheet: 0.75, chill: 0.35, wide: 1 };
    case "burst": return { on: t > s(33.0), xf: 22 - Math.max(0, t - s(33.0)) * 9, hf: 8.5, sheet: 1.3, chill: 0, wide: 0 };
    case "houses": return moving(CRUSH_X + 6, s(34.4), 9, 7.4);
    case "rail": return moving(BENT_X + 7, s(35.8), 9, 7.0);
    case "fire": return { ...moving(FIRE[0] + 9, s(37.4), 8, 6.6), wide: 1 };
    case "wait": return { on: true, xf: -95, hf: 0, sheet: 0.95, chill: 0.05, wide: 1 };
    case "spread": return { on: true, xf: -95, hf: 0, sheet: 0.85, chill: smooth((t - s(50.4)) / (s(52.0) - s(50.4))), wide: 1 };
    case "cement": case "stuck": case "rescue": return { on: true, xf: -95, hf: 0, sheet: 0.75, chill: 1, wide: 1 };
    default: return OFF;
  }
};

export type Cam = { pos: V3; look: V3; fov: number; roll: number };
export const camAt = (id: number, f: number): Cam => {
  const s = SHOTS[id - 1], c = camKeys(id, f), tr = s.track?.(f);
  if (!tr) return c;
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
export const KICKS: [number, number][] = [...POPS.map((p) => [p, 0.09] as [number, number]), [fr(33.06), 0.24], [fr(34.9), 0.14], [fr(36.0), 0.16],
  [fr(37.8), 0.12], [fr(62.5), 0.1], [fr(66.33), 0.16]];
export const kickAt = (f: number) => {
  let s = 0;
  for (const [k, a] of KICKS) { const d = f - k; if (d >= 0 && d < 7) s += a * (1 - d / 7) * (d % 2 ? -1 : 1); }
  return s;
};
/** hard cuts between shots, 6-frame crossfade on place changes */
export const layersAt = (f: number): { id: number; alpha: number }[] => {
  const s = SHOTS.find((x) => f >= x.a && f < x.b) ?? SHOTS[SHOTS.length - 1];
  const prev = SHOTS[s.id - 2];
  if (prev && (prev.place !== s.place || prev.light !== s.light) && f < s.a + 6) return [{ id: prev.id, alpha: 1 }, { id: s.id, alpha: smooth((f - s.a + 1) / 7) }];
  return [{ id: s.id, alpha: 1 }];
};
