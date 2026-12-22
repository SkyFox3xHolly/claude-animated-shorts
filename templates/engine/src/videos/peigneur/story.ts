// "The Lake That Vanished" (Lake Peigneur, Louisiana, 20 November 1980), ~69 s, flat characters in a 3D toon world.
// Thread: "the craziest part is what the lake gave back" (open loop) -> the fisherman in his red boat, the pizza-sized hole,
// the numbered barges (planted) -> the rig sinks in 10 ft of water -> "Wait. How?" -> the salt mine, the sugar cube ->
// whirlpool -> empty lake -> the sea pours in -> pop. pop. pop. -> the fisherman's line never touches the bottom any more.
// Voice: ElevenLabs Liam, one calm take, pauses tightened, x1.1. Times = seconds of the tightened voice (words.ts).
import { LightName } from "./lights";

export const FPS = 30;
export const SPEED = 1.1;
export const fr = (s: number) => Math.round((s * FPS) / SPEED);
export const TOTAL = fr(75.0) + 30;
export type V3 = [number, number, number];

export const LAKE: V3 = [0, 0, 0];        // the lake (radius R, water level WL), its shores, the rig, the canal
export const DECK: V3 = [0, 0, 500];      // steel deck close-up: the drill hole and the pizza
export const COFFEE: V3 = [120, 0, 500];  // a cup of coffee, a sugar cube
export const CUT: V3 = [600, 0, 0];       // cutaway of the ground: lake, mud, rock, salt mine
export const MINE: V3 = [900, 0, 0];      // the salt gallery
export const SHAFT: V3 = [900, 0, 400];   // the mine cage
export const DEEP: V3 = [1200, 0, 0];     // the bottom of the new lake
export const add = (a: V3, x: number, y: number, z: number): V3 => [a[0] + x, a[1] + y, a[2] + z];

export const R = 46, WL = -1;             // lake radius, normal water level (the shore is at y = 0)
export const DK = 2.0;                    // rig deck height
export const SIGN: V3 = [-3.6, 0, 47.9];  // depth sign on the south shore
export const TREE1: V3 = [10.4, 0, 48.6];   // the tree the fisherman ties his boat to
export const BOAT0: V3 = [-6, WL, 34];    // where he fishes
export const POPS = [64.49, 64.86, 65.23].map((s) => fr(s) - 1);

export type Key = { f: number; pos: V3; look: V3; fov?: number; roll?: number; e?: "out" | "lin" | "io" | "cut" };
export type ShotDef = { k: string; id: number; a: number; b: number; place: V3; light: LightName; keys: Key[]; sunAz?: number; sunEl?: number;
  cInf?: number; focus?: (f: number) => V3 | null; track?: (f: number) => V3 | null };
const K = (place: V3, s: number, p: V3, l: V3, fov = 38, roll = 0, e: Key["e"] = "lin"): Key =>
  ({ f: fr(s), pos: add(place, ...p), look: add(place, ...l), fov, roll, e });
const L = LAKE;
type Raw = Omit<ShotDef, "id">;
/** two-key shot */
const S2 = (k: string, a: number, b: number, place: V3, light: LightName, p0: V3, l0: V3, p1: V3, l1: V3, fov: [number, number], o: Partial<Raw> & { roll?: [number, number] } = {}): Raw => {
  const { roll = [0, 0], ...rest } = o;
  return { k, a: a === 0 ? 0 : fr(a), b: b > 74.9 ? TOTAL : fr(b), place, light, cInf: 0, keys: [K(place, a, p0, l0, fov[0], roll[0]), K(place, Math.min(b, 76), p1, l1, fov[1], roll[1])], ...rest };
};
const RAW: Raw[] = [
  // "In 1980," the whirlpool from the air, barges and trees going round
  S2("hook", 0, 1.3, L, "storm", [6, 34, 47], [0, -7, 2], [4, 29, 41], [0, -9, 1], [50, 48], { roll: [0.05, 0.02] }),
  // "a hole the size of a pizza" the 14-inch hole in the steel deck; a pizza drops on it: exactly the same size
  S2("pizza", 1.3, 3.02, DECK, "day", [0.22, 1.5, 1.5], [-0.13, 0.06, -0.12], [0.16, 1.32, 1.3], [-0.1, 0.06, -0.08], [48, 45], { cInf: 10, sunAz: 60, sunEl: 42 }),
  // "swallowed an entire lake." low over the water, down into the funnel
  S2("swallow", 3.02, 4.78, L, "storm", [-17, 5.5, 27], [2, -9, -3], [-10, 2.5, 19], [2, -13, -3], [54, 58], { roll: [-0.06, -0.1] }),
  // "And the craziest part is what the lake gave back." quiet water; something bubbles up in front of the fisherman
  S2("tease", 4.78, 7.16, L, "golden", [-8.6, 1.3, 43.2], [-5.1, -0.1, 34.2], [-8.3, 1.1, 42.2], [-5.0, -0.1, 34.2], [44, 42], { cInf: 8, sunAz: 150, sunEl: 13 }),
  // "You see, this lake in Louisiana was only ten feet deep." the sign, the lake behind it
  S2("sign", 7.16, 10.2, L, "day", [-2.4, 1.7, 56.2], [-3.9, 1.0, 46], [-2.7, 1.65, 54.6], [-3.9, 1.2, 46], [42, 40], { sunAz: 200, sunEl: 40, cInf: 4 }),
  // "Perfect for fishing." he pulls one out
  S2("fish", 10.2, 11.3, L, "day", [-7.4, 0.6, 40.2], [-5.35, 0.3, 34], [-7.2, 0.55, 39.6], [-5.35, 0.35, 34], [46, 45], { cInf: 8, sunAz: 60 }),
  // "And, apparently, perfect for an oil rig." the camera rises: 45 m of steel right behind him
  { k: "rig", a: fr(11.3), b: fr(13.86), place: L, light: "day", cInf: 0, sunAz: 60, sunEl: 34, keys: [
    K(L, 11.3, [-8.4, 0.2, 41.5], [-5.2, 0.6, 33], 46), K(L, 12.4, [-8.6, 0.1, 42.3], [-4.6, 1.6, 33], 48, 0, "io"), K(L, 13.2, [-8.8, -0.2, 43.4], [-3.2, 13.5, 14], 62, 0, "io"), K(L, 13.86, [-8.8, -0.2, 43.7], [-3.1, 14, 14], 62)] },
  // "But one morning, the drill got stuck. The crew pulled."
  S2("stuck", 13.86, 16.6, L, "day", [4.2, DK + 1.7, 7.4], [0, DK + 1.35, 0], [3.5, DK + 1.55, 6.4], [0, DK + 1.15, 0], [48, 46], { cInf: 8, sunAz: 70, sunEl: 28 }),
  // "And pulled." the weight gauge goes into the red
  S2("gauge", 16.6, 17.46, L, "day", [-1.7, DK + 1.7, 8.0], [-1.9, DK + 1.4, 4.6], [-1.75, DK + 1.68, 7.6], [-1.9, DK + 1.4, 4.6], [47, 45], { cInf: 14, sunAz: 40, sunEl: 34 }),
  // "Then the whole rig started to lean." from the water, looking up
  S2("lean", 17.46, 19.55, L, "day", [-15, 0.2, 33], [2, 15.5, 0], [-15.5, 0.0, 34], [4, 15.5, 0], [58, 60], { sunAz: 70, sunEl: 26, roll: [0, 0.03] }),
  // "So they ran for the shore," down the pier, the tower leaning behind them
  { k: "run", a: fr(19.55), b: fr(21.92), place: L, light: "day", cInf: 3, sunAz: 80, sunEl: 26, focus: (f) => [runX(f), 1.2, 0], track: (f) => [runX(f), 1.9, 0],
    keys: [K(L, 19.55, [7.0, 1.75, 0.55], [0, 1.9, 0], 50), K(L, 21.92, [6.8, 1.65, 0.5], [0, 1.9, 0], 52, 0.03)] },
  // "and watched a hundred and fifty foot tower sink" straight down into the boiling water
  S2("sink", 21.92, 24.1, L, "storm", [31, 5.5, 42], [4.5, 9, 0], [30, 5, 40], [6.5, 4, 0], [54, 52], { sunAz: 80 }),
  // "into ten feet of water." the crew's faces
  S2("faces", 24.1, 24.9, L, "storm", [46.6, 1.5, -1.6], [50.8, 1.35, 1.0], [46.9, 1.45, -1.4], [50.8, 1.35, 1.0], [46, 44], { cInf: 6 }),
  // "Wait. How does a giant tower vanish in a shallow lake?" foreman and fisherman at the 10 FT sign, only a hard hat floating
  S2("wait", 24.9, 28.14, L, "day", [-1.6, 1.6, 56.8], [-2.35, 1.0, 48], [-1.8, 1.55, 56.0], [-2.35, 1.1, 48], [46, 45], { cInf: 6, sunAz: 200, sunEl: 40 }),
  // "Because under the lake, there was a salt mine." the cutaway: down through mud and rock to the white salt
  { k: "cut", a: fr(28.14), b: fr(30.78), place: CUT, light: "day", cInf: 0, sunAz: 40, sunEl: 40, keys: [
    K(CUT, 28.14, [3, 11, 40], [0, 5, 0], 46), K(CUT, 28.75, [2.5, 9, 39], [0, 3, 0], 46), K(CUT, 30.1, [0, -31, 34], [0, -33, 0], 46, 0, "io"), K(CUT, 30.78, [0, -32, 31], [0, -34, 0], 46)] },
  // "With about fifty people inside."
  S2("crowd", 30.78, 31.98, MINE, "mine", [-1.5, 2.6, 9.4], [0, 1.9, -8], [-1.0, 2.5, 8.2], [0, 1.9, -8], [52, 50], {}),
  // "And salt has one big problem." a miner knocks on a pillar: a chunk comes off
  S2("salt", 31.98, 33.88, MINE, "mine", [-1.0, 1.6, 5.0], [-2.55, 1.2, 0.2], [-1.2, 1.55, 4.3], [-2.55, 1.2, 0.2], [44, 42], { cInf: 8 }),
  // "Drop a sugar cube in hot coffee, and it's gone."
  S2("sugar", 33.88, 36.3, COFFEE, "day", [0.12, 0.44, 0.5], [0, 0.14, 0], [0.1, 0.4, 0.42], [0, 0.13, 0], [40, 38], { cInf: 14, sunAz: 60, sunEl: 40 }),
  // "Same thing here. The water melted the salt, so the hole got wider. And wider." the hole in the mine roof
  S2("melt", 36.3, 40.44, MINE, "mine", [3.2, 1.3, 2.5], [0, 5.6, -11], [3.6, 1.0, 5.5], [0, 5.0, -11], [56, 58], { roll: [0.02, 0.05] }),
  // "Down below, an electrician saw muddy water rushing at him."
  { k: "elec", a: fr(40.44), b: fr(43.6), place: MINE, light: "mine", cInf: 5, focus: () => add(MINE, 0, 1.3, 3), keys: [
    K(MINE, 40.44, [1.3, 1.6, 8.6], [0.2, 1.35, 0], 46), K(MINE, 42.0, [1.2, 1.55, 7.6], [0.2, 1.4, 0], 45, 0, "io"), K(MINE, 43.6, [1.1, 1.5, 6.6], [0.2, 1.35, 0], 44, 0.02)] },
  // "He flashed the lights three times."
  S2("flash", 43.6, 45.28, MINE, "mine", [5.0, 1.75, 6.9], [6.7, 1.5, 3.6], [5.1, 1.7, 6.6], [6.7, 1.5, 3.6], [44, 42], { cInf: 6 }),
  // "Get out! And every single miner made it." the cage goes up, the water stays below
  { k: "cage", a: fr(45.28), b: fr(47.8), place: SHAFT, light: "mine", cInf: 0, track: (f) => add(SHAFT, 0, cageY(f) + 1.2, 0),
    keys: [K(SHAFT, 45.28, [0.9, 1.0, 7.0], [0, 1.2, 0], 46), K(SHAFT, 47.8, [-0.6, 1.9, 6.2], [0, 1.2, 0], 46)] },
  // "Up above, the lake was spinning like a bathtub."
  S2("spin", 47.8, 50.49, L, "storm", [-40, 22, 36], [0, -7, 0], [-27, 25, 42], [0, -8, 0], [48, 46], { roll: [-0.05, 0] }),
  // "It swallowed the barges, a tugboat, even the trees."
  { k: "eat", a: fr(50.49), b: fr(53.7), place: L, light: "storm", cInf: 0, keys: [
    K(L, 50.49, [15, 4.5, 24], [0, -6, 0], 52, 0.05), K(L, 52.5, [13, 3.5, 21], [0, -7.5, 0], 52, 0.08), K(L, 52.62, [-6, 7, -20], [3, -2, -45], 52, 0, "cut"), K(L, 53.7, [-6, 6.6, -18.5], [3, -2.5, -43], 54, -0.03)] },
  // "One fisherman tied his boat to a tree, and jumped ashore."
  S2("tie", 53.7, 56.45, L, "storm", [4.4, 2.0, 57.4], [8.3, 1.3, 48.3], [4.7, 1.9, 56.6], [8.5, 1.3, 48.3], [48, 46], { cInf: 4, sunAz: 60 }),
  // "Then the tree went too."
  S2("treego", 56.45, 57.82, L, "storm", [3.6, 2.1, 58.0], [8.2, 2.2, 48], [3.4, 2.0, 58.4], [7.6, 1.6, 47], [52, 54], { sunAz: 60, roll: [0, 0.03] }),
  // "In three hours, the lake was empty."
  S2("empty", 57.82, 59.62, L, "storm", [20, 15, 55], [-2, -13, 0], [18, 13.5, 51], [-2, -13, 0], [54, 53], { sunAz: 95, sunEl: 28 }),
  // "So the canal started flowing backwards, and the sea poured in."
  { k: "canal", a: fr(59.62), b: fr(63.42), place: L, light: "storm", cInf: 0, sunAz: 80, sunEl: 26, keys: [
    K(L, 59.62, [-64, 6.5, 13], [-84, -1, 0], 48), K(L, 61.8, [-59, 6.0, 12], [-72, -1, 0], 48), K(L, 61.92, [-17, -7, 16], [-42, -8.5, 0], 52, 0, "cut"), K(L, 63.42, [-19, -8, 14.5], [-42, -8.5, 0], 52, -0.03)] },
  // "And two days later... pop. Pop. Pop. The barges came shooting back up, like corks."
  { k: "pop", a: fr(63.42), b: fr(68.16), place: L, light: "golden", cInf: 0, sunAz: 150, sunEl: 13, keys: [
    K(L, 63.42, [1, 5.5, 41], [0, -0.5, 6], 48), K(L, 65.75, [1, 5.0, 38], [0, 1.2, 6], 48), K(L, 65.87, [7, 1.0, 21], [0.5, 4.2, 3], 54, 0.03, "cut"), K(L, 68.16, [8, 0.9, 22.5], [0.5, 2.6, 3], 52, 0.04)] },
  // "Nobody could ever prove whose fault it was." foreman and miner point at each other
  S2("blame", 68.16, 70.35, L, "day", [0.4, 1.6, 55.0], [0.4, 1.1, 49], [0.4, 1.55, 54.2], [0.4, 1.15, 49], [46, 45], { cInf: 6, sunAz: 200, sunEl: 40 }),
  // "The evidence was underwater." the rig on the bottom, the pizza box beside it
  S2("deep", 70.35, 71.7, DEEP, "deep", [-2.2, 1.9, 10.5], [0.6, 2.6, -4], [-1.8, 1.8, 9.4], [0.6, 2.6, -4], [54, 52], {}),
  // "And that little ten foot lake? Today, it's the deepest in Louisiana." the sign repainted; his line never stops
  { k: "end", a: fr(71.7), b: TOTAL, place: L, light: "golden", cInf: 5, sunAz: 150, sunEl: 13, keys: [
    K(L, 71.7, [-2.5, 1.65, 54.0], [-3.65, 1.35, 47.9], 40), K(L, 72.95, [-2.7, 1.65, 53.4], [-3.65, 1.4, 47.9], 40), K(L, 73.07, [-7.5, 0.8, 40.6], [-5.4, 0.1, 34], 45, 0, "cut"), K(L, 76, [-7.2, 0.75, 39.8], [-5.4, 0.2, 34], 44, 0.02)] },
];
export const SHOTS: ShotDef[] = RAW.map((r, i) => ({ ...r, id: i + 1 }) as ShotDef);
export const shotK = (id: number) => SHOTS[id - 1].k;
export const FLASH_AT = fr(7.16);
/** light switch: three short blackouts on "three times" (5 frames each) */
const OFFS = [43.9, 44.32, 44.74].map(fr);
export const blackAt = (f: number) => (OFFS.some((o) => f >= o && f < o + 5) ? 0.8 : 0);

/** the crew sprinting along the pier */
export const runX = (f: number) => 12 + ((f - fr(19.55)) / FPS) * 6.5;
export const cageY = (f: number) => { const t = Math.max(0, (f - fr(45.75)) / FPS); return 1.2 + 1.6 * t * t + 2.4 * t; };

/** the state of the lake, per shot: D = depth of the funnel, crater 0..1 = the bed has collapsed, lvl = water level, sheet = water visible */
export type Lake = { D: number; crater: number; lvl: number; water: boolean; muddy: boolean; spin: number };
export const lakeAt = (k: string, f: number): Lake => {
  const t = f / FPS, whirl = (D: number): Lake => ({ D, crater: 1, lvl: WL, water: true, muddy: true, spin: t * 1.15 });
  switch (k) {
    case "hook": return whirl(26);
    case "swallow": return whirl(28);
    case "sink": return { ...whirl(2 + 7 * smooth((f - fr(21.9)) / 50)), crater: 0.6 };
    case "faces": return whirl(9);
    case "spin": case "eat": case "tie": case "treego": return whirl(26);
    case "empty": return { D: 0, crater: 1, lvl: -31, water: true, muddy: true, spin: 0 };
    case "canal": return { D: 0, crater: 1, lvl: -20 + 2 * smooth((f - fr(61.9)) / 45), water: true, muddy: true, spin: 0 };
    default: return { D: 0, crater: 0, lvl: WL, water: true, muddy: false, spin: 0 };
  }
};
const hump = (r: number) => 1 / (1 + (r / 9) ** 2);
/** water height at radius r */
export const waterY = (W: Lake, r: number) => W.lvl - W.D * Math.max(0, hump(r) - hump(R));
/** lean 0..1 and drop (m) of the rig */
export const rigAt = (k: string, f: number) => {
  switch (k) {
    case "lean": return { lean: 0.13 * easeIn((f - fr(17.7)) / 55), drop: 0.5 * easeIn((f - fr(17.7)) / 55), on: true };
    case "run": return { lean: 0.14 + 0.1 * clamp01((f - fr(19.55)) / 64), drop: 0.6, on: true };
    case "sink": { const u = clamp01((f - fr(21.92)) / (fr(24.1) - fr(21.92))); return { lean: 0.24 + 0.06 * u, drop: 1 + 44 * u * u, on: true }; }
    case "rig": case "stuck": case "gauge": return { lean: 0, drop: 0, on: true };
    default: return { lean: 0, drop: 0, on: false };
  }
};
export const easeIn = (x: number) => { const u = Math.max(0, Math.min(1, x)); return u * u; };
/** a popping barge: height above the water (m) and tilt, d = seconds since its pop */
export const popArc = (d: number, h: number) => {
  if (d < 0) return { y: -9, tilt: 1.1 };
  const T = 1.05 * Math.sqrt(h / 5), u = d / T;
  if (u < 1) return { y: h * (1 - (2 * u - 1) ** 2) * (u < 0.5 ? 1 : 1), tilt: 1.15 * (1 - u) };
  const e = d - T; return { y: 0.7 * Math.exp(-2.2 * e) * Math.sin(7 * e) * -1, tilt: 0.14 * Math.exp(-1.6 * e) * Math.sin(5 * e) };
};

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
export const KICKS: [number, number][] = [[fr(2.3), 0.1], [fr(15.17), 0.14], [fr(16.19), 0.1], [fr(16.92), 0.12], [fr(18.5), 0.1], [fr(22.2), 0.16], [fr(23.6), 0.2],
  [fr(33.28), 0.1], [fr(39.04), 0.14], [fr(39.91), 0.18], [fr(45.32), 0.1], [fr(57.0), 0.16], ...POPS.map((p) => [p, 0.2] as [number, number]), [fr(66.9), 0.12]];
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
