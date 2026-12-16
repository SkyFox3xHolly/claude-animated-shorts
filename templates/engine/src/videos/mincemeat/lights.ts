// Our light presets for Operation Mincemeat, in the engine's LightPreset / WorldLook format (bridge/lights.ts):
// the same two-tone model, new times of day. Colour logic of the reference kept: warm key, blue-violet shadows,
// saturated; a moonlit night that stays readable (blue key, never black), a pink-gold dawn, two interiors.
import { LIGHTS, LOOK, LightPreset, WorldLook } from "../bridge/lights";
import { GradeParams, GRADES } from "../bridge/grade";

export type LightName = "night" | "dawn" | "office" | "hq" | "day";

export const MLIGHTS: Record<LightName, LightPreset> = {
  day: { ...LIGHTS.day, az: 70, el: 42 },
  // moonlight: cool blue key, deep navy shade, faint violet lift; cards keep a little warmth so faces read
  night: {
    ...LIGHTS.day, az: -40, el: 32,
    lit: [0.85, 1.0, 1.45], shade: [0.12, 0.14, 0.3], lift: [0.03, 0.04, 0.1], lambert: 0.3, sideK: 0.85, term: 0.18,
    charTint: [0.72, 0.8, 1.05], charShade: 0.82, charGrad: 0.1, bodyGrad: 0.25, sideTint: [0.7, 0.76, 1.0],
    fog: "#1b2a55", fogNear: 40, fogFar: 260, sunDisc: "#f4f2e6",
    sunCol: "#cfe0ff", sunI: 2.0, sky: "#33457a", ground: "#141a30", hemiI: 0.4,
  },
  // dawn on the Atlantic: low pink-gold sun, lilac shade
  dawn: {
    ...LIGHTS.golden, az: 35, el: 9,
    lit: [1.5, 0.92, 0.62], shade: [0.2, 0.18, 0.36], lift: [0.05, 0.05, 0.16], term: 0.1,
    charTint: [1.0, 0.86, 0.8], charShade: 0.88, charGrad: 0.1, bodyGrad: 0.25, sideTint: [0.86, 0.8, 0.96],
    actorShadow: false,
    fog: "#f2b8a2", fogNear: 40, fogFar: 320, sunDisc: "#ffd9b0",
  },
  // London office at night: one warm desk lamp as key, cool blue shade from the blackout window
  office: {
    ...LIGHTS.golden, az: 60, el: 38,
    lit: [1.45, 1.05, 0.62], shade: [0.16, 0.16, 0.32], lift: [0.05, 0.05, 0.14], term: 0.15,
    charTint: [1.0, 0.88, 0.74], charShade: 0.86, charGrad: 0.1, bodyGrad: 0.25, sideTint: [0.85, 0.82, 0.98],
    actorShadow: false, fog: "#2a2440", fogNear: 30, fogFar: 200, sunDisc: "#000000",
  },
  // German HQ by day: big cold window light, warm wood, green-grey walls
  hq: {
    ...LIGHTS.day, az: -65, el: 35,
    lit: [1.42, 1.38, 1.3], shade: [0.24, 0.25, 0.36], lift: [0.04, 0.05, 0.12],
    charTint: [0.98, 0.95, 0.94], fog: "#cfd6e6", fogNear: 30, fogFar: 200,
  },
};

const WATER_NIGHT = { near: "#16305e", mid: "#122a58", far: "#2a3f78", crest: "#5a7ac0", trough: "#0a1838", glint: "#e6eeff", shade: [0.5, 0.55, 0.75] as [number, number, number] };
const WATER_DAWN = { near: "#2a6f98", mid: "#3f7fa8", far: "#f0b29a", crest: "#ffd6c0", trough: "#1d4a74", glint: "#fff0d0", shade: [0.45, 0.48, 0.72] as [number, number, number] };

export const MLOOK: Record<LightName, WorldLook> = {
  day: { ...LOOK.day, water: { ...LOOK.day.water, near: "#2fb3c0", mid: "#1d8fc0", far: "#2a6cb0" } },
  night: {
    sky: { c: ["#6a74b0", "#4a5a9c", "#2f3f84", "#1f2c66", "#121c48"], e: [0, 4, 12, 25, 50] },
    water: WATER_NIGHT, cloud: { lit: "#8a9cd0", mid: "#55669e", shade: "#2c3a6c" }, bounce: [0, 0, 0], sat: 1.05,
  },
  dawn: {
    sky: { c: ["#ffd0a0", "#ffb59a", "#f29aa6", "#b48cc0", "#6f78b8"], e: [0, 3, 9, 20, 45] },
    water: WATER_DAWN, cloud: { lit: "#ffe0c8", mid: "#f6a8a8", shade: "#9c8cc8" }, bounce: [0.04, 0.02, 0.0], sat: 1.12,
  },
  office: { ...LOOK.golden, sky: { c: ["#1c2a55", "#1a2650", "#162048", "#121a3e", "#0e1534"], e: [0, 4, 10, 20, 40] }, water: WATER_NIGHT, bounce: [0.05, 0.03, 0], sat: 1.1 },
  hq: { ...LOOK.day, sat: 1.04 },
};

export const MGRADES: Record<LightName, GradeParams> = {
  day: GRADES.day,
  hq: { ...GRADES.day, tintS: [0.02, -0.004], vig: [0.16, 0.42] },
  dawn: { ...GRADES.golden, tintH: [-0.008, 0.012], vig: [0.18, 0.4] },
  office: { ...GRADES.golden, sat: [1.0, 1.1, 1.08], vig: [0.26, 0.36] },
  night: { ky: [0, 0.08, 0.23, 0.5, 0.76, 0.92, 1], sat: [1.05, 1.15, 1.0], tintS: [0.04, -0.01], tintM: [0.02, -0.004], tintH: [0, 0], vig: [0.26, 0.36] },
};
