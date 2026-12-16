// "The Gimli Glider" (Air Canada 143, 23 July 1983): our ~73 s short in the flat-characters-in-a-3D-toon-world
// style. Script (ours, the reference formula): paradox hook -> setting -> escalation -> snap -> "Luckily / Unluckily"
// -> "Wait, ...?" -> "You see," + everyday analogy (skis) -> payoff -> callback twist. Voice: ElevenLabs, sped up
// x1.12 (atempo); every action lands on its word: fr(s) = voice time s (seconds, before the speed-up) -> frame.
// Seven places in one three.js world, far apart: SKY (cruise over the clouds, golden), RAMP (Montreal apron, day),
// COCKPIT, CABIN, GIMLI (old air base turned race track, golden), SKI (snow slope, day), ROAD (prairie, dusk).
import { LightName } from "./lights";

export const FPS = 30;
export const SPEED = 1.12;
export const fr = (s: number) => Math.round((s * FPS) / SPEED);
export const TOTAL = fr(81.0) + 18;
export type V3 = [number, number, number];

export const SKY: V3 = [0, 0, 0];
export const RAMP: V3 = [1000, 0, 0];
export const COCKPIT: V3 = [-1000, 0, 0];
export const CABIN: V3 = [-1000, 0, 1000];
export const GIMLI: V3 = [0, 0, 1000];
export const SKI: V3 = [1000, 0, 1000];
export const ROAD: V3 = [0, 0, -1000];
export const add = (a: V3, x: number, y: number, z: number): V3 => [a[0] + x, a[1] + y, a[2] + z];

// ---------------- camera keys ----------------
/** e: easing INTO this key: "out" = burst that settles (reference move), "lin" = slow creep, "io" = soft both ends */
export type Key = { f: number; pos: V3; look: V3; fov?: number; roll?: number; e?: "out" | "lin" | "io" | "cut" };
export type ShotDef = { id: number; a: number; b: number; place: V3; light: LightName; keys: Key[]; sunAz?: number; sunEl?: number;
  cInf?: number; focus?: (f: number) => V3 | null; track?: (f: number) => V3 | null };
const K = (place: V3, f: number, p: V3, l: V3, fov = 38, roll = 0, e: Key["e"] = "lin"): Key =>
  ({ f, pos: add(place, ...p), look: add(place, ...l), fov, roll, e });

// ---------------- plane motion (main-gear ground point, metres; nose +x) ----------------
/** GIMLI: runway along x. The approach comes in from -x, touchdown at x = TD, stop at x = STOP. */
export const TD = -60, STOP = 150;
export const TOUCH = fr(65.0), FOLD = fr(66.5), HALT = fr(68.4);
/** the jet at Gimli for frame f: position, attitude, nose gear fold, sparks on */
export const gimliJet = (f: number) => {
  if (f < TOUCH) { // approach: high and fast, slipping (yaw + bank) from shot 14 on
    const t = (TOUCH - f) / FPS; // seconds before touchdown
    const x = TD - 70 * t, y = Math.min(200, 3.4 * t * t + 2.2 * t);
    const slip = f >= fr(59.6) ? Math.min(1, (f - fr(59.6)) / 30) * Math.max(0, Math.min(1, (TOUCH - 6 - f) / 25)) : 0;
    return { x, y, z: 0, yaw: -0.42 * slip, roll: 0.26 * slip, pitch: 0.06, fold: 0, sparks: false };
  }
  const t = (f - TOUCH) / FPS, T = (HALT - TOUCH) / FPS;
  const u = Math.min(1, t / T), x = TD + (STOP - TD) * (1 - (1 - u) ** 2);
  const fold = f < FOLD ? 0 : Math.min(1, (f - FOLD) / 6);
  const bump = f < TOUCH + 8 ? 0.25 * Math.sin(((f - TOUCH) / 8) * Math.PI) : 0;
  return { x, y: bump, z: 0, yaw: 0, roll: 0, pitch: 0.05 * (1 - fold) - 0.105 * fold, fold, sparks: f >= FOLD && f < HALT + 4 };
};

/** RAMP: the takeoff roll in shot 5 (runway at z -37), main-gear point relative to RAMP */
export const rampTakeoff = (f: number) => {
  const t0 = Math.max(0, (f - fr(24.15)) / FPS), x = -40 + 9 * t0 * t0 + 22 * t0, lift = Math.max(0, x - 70);
  return { x, y: Math.min(60, 0.006 * lift * lift), pitch: Math.min(0.17, lift * 0.005) };
};

export const SHOTS: ShotDef[] = [
  // 1 hook: "A brand new jet ran out of fuel at forty-one thousand feet, because someone used pounds instead of kilos."
  { id: 1, a: 0, b: fr(6.92), place: SKY, light: "high", sunAz: 120, sunEl: 18, cInf: 0, keys: [
    K(SKY, 0, [78, 16, 54], [0, 0, 2], 40),
    K(SKY, fr(3.6), [66, 12, 46], [0, 0, 2], 40),
    K(SKY, fr(4.2), [30, 4, 26], [0, 1, 0], 38, 0.05, "out"),
    K(SKY, fr(6.92), [28.5, 3.8, 24.8], [0, 1, 0], 38, 0.06),
  ] },
  // 2 "It's 1983, and Air Canada just got its shiny new Boeing 767, the first plane in the fleet that measures everything in metric."
  { id: 2, a: fr(6.92), b: fr(15.36), place: RAMP, light: "day", sunAz: 80, sunEl: 42, cInf: 0, keys: [
    K(RAMP, fr(6.92), [44, 1.7, 30], [6, 5, 0], 44),
    K(RAMP, fr(9.5), [40, 1.7, 27], [6, 5, 0], 44),
    K(RAMP, fr(10.0), [28, 2.6, 15], [12, 5, 0], 38, 0, "out"),
    K(RAMP, fr(11.9), [26.5, 2.5, 14], [12, 5, 0], 38),
    K(RAMP, fr(12.5), [-6, 4, 46], [-8, 4.5, 0], 44, 0, "out"),
    K(RAMP, fr(14.6), [-6, 4, 43], [-8, 4.5, 0], 44),
    K(RAMP, fr(15.1), [24, 5.2, 9], [19, 5.8, 0], 36, -0.04, "out"),
    K(RAMP, fr(15.36), [23.6, 5.2, 8.8], [19, 5.8, 0], 36, -0.04),
  ] },
  // 3 "The fuel gauges are broken, so the crew checks the tanks with a stick, and does the math by hand."
  { id: 3, a: fr(15.36), b: fr(20.44), place: RAMP, light: "day", sunAz: 70, sunEl: 40, cInf: 12, keys: [
    K(RAMP, fr(15.36), [6.5, 1.6, 17.5], [-0.5, 2.2, 11.5], 40),
    K(RAMP, fr(18.2), [6.0, 1.6, 17.0], [-0.5, 2.2, 11.5], 40),
    K(RAMP, fr(18.7), [3.4, 1.5, 15.2], [-0.9, 1.9, 12.0], 36, 0.03, "out"),
    K(RAMP, fr(20.44), [3.2, 1.5, 15.0], [-0.9, 1.9, 12.0], 36, 0.035),
  ] },
  // 4 "They use the number for pounds. The plane wants kilos."
  { id: 4, a: fr(20.44), b: fr(24.15), place: RAMP, light: "day", sunAz: 70, sunEl: 40, cInf: 14, keys: [
    K(RAMP, fr(20.44), [1.2, 1.7, 15.2], [-0.4, 1.7, 12.0], 36),
    K(RAMP, fr(21.9), [1.1, 1.7, 14.9], [-0.4, 1.75, 12.0], 35),
    K(RAMP, fr(22.4), [27, 3.2, 12], [17, 5, 0.5], 36, -0.05, "out"),
    K(RAMP, fr(24.15), [26.2, 3.2, 11.4], [17, 5, 0.5], 36, -0.05),
  ] },
  // 5a "So it takes off with less than half the fuel it needs,"
  { id: 5, a: fr(24.15), b: fr(27.2), place: RAMP, light: "day", sunAz: 95, sunEl: 35, cInf: 0,
    track: (f) => { const p = rampTakeoff(f); return [RAMP[0] + p.x + 4, RAMP[1] + p.y + 5, RAMP[2] - 37]; }, keys: [
    K(RAMP, fr(24.15), [40, 2.2, 40], [0, 5, -37], 46),
    K(RAMP, fr(27.2), [70, 2.6, 34], [0, 5, -37], 46, 0.03, "lin"),
  ] },
  // 5b "and everybody's in a great mood."
  { id: 6, a: fr(27.0), b: fr(29.12), place: CABIN, light: "cabin", sunAz: 60, sunEl: 30, cInf: 10, keys: [
    K(CABIN, fr(27.0), [0, 1.75, 6.5], [0, 1.15, -3], 42),
    K(CABIN, fr(29.12), [0, 1.72, 5.8], [0, 1.15, -3], 41),
  ] },
  // 6 "Halfway to Edmonton, a little alarm starts beeping."
  { id: 7, a: fr(29.0), b: fr(32.18), place: COCKPIT, light: "cockpit", sunAz: -40, sunEl: 25, cInf: 12, keys: [
    K(COCKPIT, fr(29.0), [0.1, 1.32, -1.08], [-0.05, 1.0, 0.3], 62),
    K(COCKPIT, fr(30.6), [0.1, 1.31, -1.02], [-0.05, 1.0, 0.3], 60),
    K(COCKPIT, fr(31.0), [-0.3, 1.26, -0.72], [-0.6, 1.0, 0.3], 58, 0.05, "out"),
    K(COCKPIT, fr(32.18), [-0.31, 1.26, -0.68], [-0.6, 1.0, 0.3], 56, 0.06),
  ] },
  // 7 "Then the left engine goes quiet. Then the right one."
  { id: 8, a: fr(32.18), b: fr(35.5), place: SKY, light: "high", sunAz: 130, sunEl: 16, cInf: 8, keys: [
    K(SKY, fr(32.18), [14, -3.2, -19], [3.5, -3, -8], 36),
    K(SKY, fr(34.2), [13, -3.1, -18], [3.5, -3, -8], 35),
    K(SKY, fr(34.25), [15, -3.3, 19], [3.5, -3, 8], 36, 0, "cut"),
    K(SKY, fr(35.5), [14.6, -3.3, 18.5], [3.5, -3, 8], 36),
  ] },
  // 8 "Then every screen in the cockpit... goes black."
  { id: 9, a: fr(35.5), b: fr(38.5), place: COCKPIT, light: "cockpit", sunAz: -40, sunEl: 25, cInf: 6, keys: [
    K(COCKPIT, fr(35.5), [0, 1.72, 1.55], [0, 0.95, -1.0], 54),
    K(COCKPIT, fr(37.6), [0, 1.68, 1.35], [0, 0.95, -1.0], 52),
    K(COCKPIT, fr(38.0), [0, 1.45, 0.75], [0, 0.85, -1.0], 48, 0.04, "out"),
    K(COCKPIT, fr(38.5), [0, 1.44, 0.7], [0, 0.85, -1.0], 48, 0.045),
  ] },
  // 9a "Sixty-one passengers are now riding in a hundred-ton..."
  { id: 10, a: fr(38.5), b: fr(41.0), place: CABIN, light: "cabinDark", sunAz: 60, sunEl: 30, cInf: 10, keys: [
    K(CABIN, fr(38.5), [0, 1.9, 7.5], [0, 1.1, -4], 44, -0.05),
    K(CABIN, fr(41.0), [0, 1.85, 6.6], [0, 1.1, -4], 43, -0.06),
  ] },
  // 9b "... glider."
  { id: 11, a: fr(40.8), b: fr(42.48), place: SKY, light: "high", sunAz: 160, sunEl: 12, cInf: 0, keys: [
    K(SKY, fr(40.8), [-10, 14, 58], [6, -1, 0], 38),
    K(SKY, fr(42.48), [-8, 12, 52], [6, -1, 0], 38),
  ] },
  // 10 "Luckily, the captain flew gliders on weekends."
  { id: 12, a: fr(42.48), b: fr(45.04), place: COCKPIT, light: "cockpit", sunAz: -40, sunEl: 25, cInf: 14, keys: [
    K(COCKPIT, fr(42.48), [-0.3, 1.24, -0.72], [-0.55, 1.08, 0.3], 60),
    K(COCKPIT, fr(45.04), [-0.32, 1.23, -0.62], [-0.55, 1.08, 0.3], 57),
  ] },
  // 11 "Unluckily, the closest runway had been turned into a race track. And it was race day."
  { id: 13, a: fr(45.04), b: fr(50.44), place: GIMLI, light: "golden", sunAz: 40, sunEl: 10, cInf: 0, keys: [
    K(GIMLI, fr(45.04), [40, 26, 55], [120, 0, 0], 46),
    K(GIMLI, fr(47.0), [46, 22, 50], [120, 0, 0], 46),
    K(GIMLI, fr(47.6), [135, 1.2, 14], [110, 0.6, 0], 40, 0.04, "out"),
    K(GIMLI, fr(49.2), [134, 1.2, 13.5], [110, 0.6, 0], 40, 0.04),
    K(GIMLI, fr(49.6), [124.5, 1.75, 16.2], [121, 1.6, 21], 38, -0.04, "out"),
    K(GIMLI, fr(50.44), [124.6, 1.75, 16.5], [121, 1.6, 21], 38, -0.04),
  ] },
  // 12 "Wait, how do you slow down a jet that's coming in way too high?"
  { id: 14, a: fr(50.44), b: fr(54.16), place: GIMLI, light: "golden", sunAz: 30, sunEl: 9, cInf: 0,
    track: (f) => { const j = gimliJet(f); return [GIMLI[0] + j.x + 8, GIMLI[1] + j.y + 2, GIMLI[2]]; }, keys: [
    K(GIMLI, fr(50.44), [100, 1.3, 10], [-140, 85, 0], 26, 0.03),
    K(GIMLI, fr(54.16), [100, 1.3, 9], [-120, 60, 0], 22, 0.06, "io"),
  ] },
  // 13 "You see, ever stopped on skis? You don't push back. You turn sideways, and scrape."
  { id: 15, a: fr(54.16), b: fr(59.65), place: SKI, light: "snow", sunAz: 70, sunEl: 35, cInf: 10, keys: [
    K(SKI, fr(54.16), [0, 3.0, 9], [0, 4.8, -6], 42),
    K(SKI, fr(56.5), [0, 2.9, 8.2], [0, 4.0, -4], 40),
    K(SKI, fr(57.4), [2.6, 1.6, 4.6], [0, 1.4, -0.3], 38, 0.04, "out"),
    K(SKI, fr(59.65), [2.4, 1.55, 4.2], [0, 1.3, 0], 37, 0.05),
  ] },
  // 14 "So the captain flew a giant airliner sideways, like it was sliding down a ski slope."
  { id: 16, a: fr(59.65), b: fr(64.45), place: GIMLI, light: "golden", sunAz: -20, sunEl: 10, cInf: 0,
    track: (f) => { const j = gimliJet(f); return [GIMLI[0] + j.x + 4, GIMLI[1] + j.y + 4, GIMLI[2]]; }, keys: [
    K(GIMLI, fr(59.65), [-10, 4, 48], [-150, 60, 0], 34),
    K(GIMLI, fr(64.45), [-10, 4, 46], [-110, 22, 0], 40, 0.04, "io"),
  ] },
  // 15 "It slammed onto the track, the nose wheel folded, and it screeched to a stop a few hundred meters from two kids on bikes!"
  { id: 17, a: fr(64.45), b: fr(71.2), place: GIMLI, light: "golden", sunAz: 20, sunEl: 9, cInf: 0,
    track: (f) => { if (f >= fr(69.9)) return null; const j = gimliJet(f); return [GIMLI[0] + j.x + 6, GIMLI[1] + j.y + 3, GIMLI[2]]; }, keys: [
    K(GIMLI, fr(64.45), [-20, 1.8, 50], [0, 0, 0], 46),
    K(GIMLI, fr(67.5), [70, 2.2, 54], [0, 0, 0], 46, 0.02, "io"),
    K(GIMLI, fr(69.5), [125, 2.4, 54], [0, 0, 0], 44, 0, "io"),
    K(GIMLI, fr(69.9), [196, 1.25, 7], [170, 4.0, -2], 38, 0.03, "cut"),
    K(GIMLI, fr(71.2), [195.4, 1.25, 6.8], [170, 4.0, -2], 38, 0.035),
  ] },
  // 16a "Nobody died."
  { id: 18, a: fr(71.2), b: fr(73.0), place: GIMLI, light: "golden", sunAz: 30, sunEl: 8, cInf: 6, keys: [
    K(GIMLI, fr(71.2), [182, 1.6, 22], [158, 3.2, 3], 40),
    K(GIMLI, fr(73.0), [181, 1.6, 21], [158, 3.2, 3], 39),
  ] },
  // 16b "And the plane kept flying for twenty-five more years, with a new name: the Gimli Glider."
  { id: 19, a: fr(72.8), b: fr(77.17), place: SKY, light: "high", sunAz: 150, sunEl: 14, cInf: 0, keys: [
    K(SKY, fr(72.8), [-30, 8, 40], [0, 0, 0], 40),
    K(SKY, fr(75.5), [-14, 5, 34], [2, 0, 0], 38, 0.03, "io"),
    K(SKY, fr(76.0), [30, 3, 22], [4, 0.5, 0], 38, -0.05, "out"),
    K(SKY, fr(77.17), [28.5, 3, 21], [4, 0.5, 0], 38, -0.06),
  ] },
  // 17 "And the mechanics who drove out to fix it? Their van ran out of gas on the way."
  { id: 20, a: fr(77.0), b: TOTAL, place: ROAD, light: "dusk", sunAz: 40, sunEl: 7, cInf: 8, keys: [
    K(ROAD, fr(77.0), [-14, 1.4, 8], [6, 1.0, 0], 40),
    K(ROAD, fr(79.0), [-6, 1.4, 7.5], [8, 1.0, 0], 40, 0, "io"),
    K(ROAD, fr(79.5), [13, 1.6, 10.5], [4.5, 1.3, 1.5], 40, 0.04, "out"),
    K(ROAD, TOTAL, [12.4, 1.6, 9.8], [4.5, 1.3, 1.5], 39, 0.05),
  ] },
];
/** the 4-frame white flash after the hook */
export const FLASH_AT = fr(6.92);

// ---------------- helpers ----------------
export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const t = clamp01(x); return t * t * (3 - 2 * t); };
export const easeOut = (x: number) => 1 - (1 - clamp01(x)) ** 3;
const glide = (u: number) => { const x = clamp01(u); return x * x * x * (x * (6 * x - 15) + 10); };
const ease = (e: Key["e"], u: number) => (e === "cut" ? (u >= 1 ? 1 : 0) : e === "out" ? easeOut(u) : e === "io" ? glide(u) : clamp01(u));
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
const lerp3 = (a: V3, b: V3, u: number): V3 => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)];

export type Cam = { pos: V3; look: V3; fov: number; roll: number };
/** "out" keys are bursts: they start ~10 frames before their key frame and settle on it */
export const camAt = (id: number, f: number): Cam => {
  const c = camKeys(id, f), tr = SHOTS[id - 1].track?.(f);
  return tr ? { ...c, look: tr } : c;
};
const camKeys = (id: number, f: number): Cam => {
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
/** impact kicks: [frame, strength] -> camera shake flipping sign every frame, decaying over 7 frames */
export const KICKS: [number, number][] = [[fr(65.0), 0.5], [fr(66.6), 0.35], [fr(79.6), 0.12]];
export const kickAt = (f: number) => {
  let s = 0;
  for (const [k, a] of KICKS) { const d = f - k; if (d >= 0 && d < 7) s += a * (1 - d / 7) * (d % 2 ? -1 : 1); }
  return s;
};

/** which shots are on screen: one, or two during an overlap (the later shot fades in over the earlier) */
export const layersAt = (f: number): { id: number; alpha: number }[] => {
  const on = SHOTS.filter((s) => f >= s.a && f < s.b);
  if (on.length < 2) return on.map((s) => ({ id: s.id, alpha: 1 }));
  const [x, y] = on.sort((p, q) => p.a - q.a);
  return [{ id: x.id, alpha: 1 }, { id: y.id, alpha: smooth((f - y.a + 1) / (x.b - y.a + 1)) }];
};
