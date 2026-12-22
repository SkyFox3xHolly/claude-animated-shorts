// Light presets of The Lake That Vanished: day (quiet bayou morning), storm (the whirlpool: teal, low sun), mine (warm
// lamps on white salt), deep (under water), golden (the ending).
import { LIGHTS, LOOK, LightPreset, WorldLook } from "../bridge/lights";
import { GradeParams, GRADES } from "../bridge/grade";
export type LightName = "day" | "golden" | "storm" | "mine" | "deep";
export const MLIGHTS: Record<LightName, LightPreset> = {
  day: { ...LIGHTS.day, az: 60, el: 32, lit: [1.62, 1.5, 1.3], shade: [0.42, 0.45, 0.52], lift: [0.05, 0.07, 0.08], fogNear: 70, fogFar: 520, fog: "#cfe0dd" },
  golden: { ...LIGHTS.golden, az: 35, el: 13, lit: [1.62, 1.02, 0.58], shade: [0.4, 0.33, 0.4], lift: [0.06, 0.055, 0.07], term: 0.1, actorShadow: true, fogNear: 70, fogFar: 600 },
  storm: { ...LIGHTS.day, az: 75, el: 21, lit: [1.5, 1.24, 0.95], shade: [0.27, 0.36, 0.45], lift: [0.03, 0.06, 0.08], fogNear: 60, fogFar: 330, fog: "#8fa9ac" },
  mine: { ...LIGHTS.day, az: 35, el: 48, lit: [1.42, 1.2, 0.9], shade: [0.42, 0.42, 0.56], lift: [0.05, 0.05, 0.09], fogNear: 26, fogFar: 95, fog: "#3c4560" },
  deep: { ...LIGHTS.day, az: 20, el: 62, lit: [0.62, 1.05, 1.12], shade: [0.12, 0.3, 0.42], lift: [0.01, 0.05, 0.08], fogNear: 6, fogFar: 46, fog: "#1d6a80", charTint: [0.6, 0.9, 0.95] },
};
export const MLOOK: Record<LightName, WorldLook> = {
  day: { ...LOOK.day, sky: { c: ["#f3e9d2", "#d5e4e0", "#a9d0dc", "#7db4d6", "#5a95c8"], e: [0, 4, 12, 26, 55] } },
  golden: { ...LOOK.golden, sky: { c: ["#ffd9a0", "#ffc287", "#f0a682", "#b997b4", "#6f82b8"], e: [0, 4, 10, 20, 45] } },
  storm: { ...LOOK.day, sky: { c: ["#e2cfa6", "#b9c2b2", "#86a5a8", "#5d838f", "#3f6478"], e: [0, 4, 11, 24, 50] }, cloud: { lit: "#d8d6c8", mid: "#9fb0b2", shade: "#6d8790" } },
  mine: { ...LOOK.day, sky: { c: ["#3c4560", "#363e58", "#2f364e", "#282e44", "#20263a"], e: [0, 4, 12, 26, 55] } },
  deep: { ...LOOK.day, sky: { c: ["#1d6a80", "#247a90", "#3292a6", "#4fb2c0", "#8fdcdc"], e: [0, 8, 22, 45, 75] } },
};
const CINE = (base: GradeParams, warm = 1): GradeParams => ({
  ...base, ky: [0.02, 0.15, 0.36, 0.655, 0.89, 0.968, 1], sat: [0.95, 1.22 + 0.06 * (warm - 1), 1.05],
  tintS: [0.03, -0.042], tintM: [-0.006, 0.008 * warm], tintH: [-0.022 * warm, 0.034 * warm], vig: [0.24, 0.42],
});
export const MGRADES: Record<LightName, GradeParams> = {
  day: CINE(GRADES.day, 1.1), golden: CINE(GRADES.golden, 1.4), storm: { ...CINE(GRADES.day, 1.2), vig: [0.3, 0.4] },
  mine: { ...CINE(GRADES.day, 1.2), vig: [0.32, 0.38] }, deep: { ...CINE(GRADES.day, 0.4), vig: [0.34, 0.36] },
};
