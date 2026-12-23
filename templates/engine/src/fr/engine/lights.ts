// Lumières des shorts français : jour, soir doré, intérieur chaud (musée, chambre), nuit
import { LIGHTS, LOOK, LightPreset, WorldLook } from "../bridge/lights"; import { GradeParams, GRADES } from "../bridge/grade";
export type LightName = "day" | "golden" | "room" | "night";
export const MLIGHTS: Record<LightName, LightPreset> = {
  day: { ...LIGHTS.day, az: 60, el: 38, lit: [1.62, 1.5, 1.3], shade: [0.40, 0.42, 0.52], lift: [0.05, 0.06, 0.09], fogNear: 60, fogFar: 420, fog: "#cddfe8" },
  golden: { ...LIGHTS.golden, az: 35, el: 15, lit: [1.62, 1.04, 0.60], shade: [0.42, 0.33, 0.42], lift: [0.06, 0.05, 0.08], term: 0.1, actorShadow: true, fogNear: 60, fogFar: 420 },
  room: { ...LIGHTS.day, az: 48, el: 52, lit: [1.72, 1.50, 1.18], shade: [0.66, 0.58, 0.60], lift: [0.08, 0.065, 0.07], fogNear: 40, fogFar: 160, fog: "#5a4640" },
  night: { ...LIGHTS.day, az: 50, el: 34, lit: [0.86, 0.98, 1.36], shade: [0.20, 0.24, 0.42], lift: [0.03, 0.04, 0.10], fogNear: 30, fogFar: 200, fog: "#2a355a", charTint: [0.78, 0.84, 1.0] } };
export const MLOOK: Record<LightName, WorldLook> = {
  day: { ...LOOK.day, sky: { c: ["#efe6d2", "#cfe2e6", "#a2cbe2", "#76addb", "#4f8bcb"], e: [0, 4, 12, 26, 55] } }, golden: { ...LOOK.golden, sky: { c: ["#ffd9a0", "#ffc287", "#f0a682", "#b997b4", "#6f82b8"], e: [0, 4, 10, 20, 45] } },
  room: { ...LOOK.day, sky: { c: ["#5a4640", "#54413d", "#4a3936", "#403230", "#352a2a"], e: [0, 4, 12, 26, 55] } }, night: { ...LOOK.day, sky: { c: ["#5a6a96", "#44547f", "#33426c", "#263358", "#1a2444"], e: [0, 4, 12, 26, 55] } } };
const CINE = (b: GradeParams, w = 1): GradeParams => ({ ...b, ky: [0.02, 0.15, 0.36, 0.655, 0.89, 0.968, 1], sat: [0.95, 1.22 + 0.06 * (w - 1), 1.05], tintS: [0.03, -0.042], tintM: [-0.006, 0.008 * w], tintH: [-0.022 * w, 0.034 * w], vig: [0.24, 0.42] });
export const MGRADES: Record<LightName, GradeParams> = { day: CINE(GRADES.day, 1.1), golden: CINE(GRADES.golden, 1.4), room: { ...CINE(GRADES.day, 1.2), vig: [0.18, 0.42] }, night: { ...CINE(GRADES.day, 0.6), vig: [0.34, 0.38] } };
