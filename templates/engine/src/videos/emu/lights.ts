// Light presets for Napoleon vs the Rabbits, in the engine's LightPreset / WorldLook format (bridge/lights.ts).
import { LIGHTS, LOOK, LightPreset, WorldLook } from "../bridge/lights";
import { GradeParams, GRADES } from "../bridge/grade";

export type LightName = "day" | "golden" | "dusk";
export const MLIGHTS: Record<LightName, LightPreset> = {
  day: { ...LIGHTS.day, az: 70, el: 40, fogNear: 60, fogFar: 520 },
  golden: { ...LIGHTS.golden, az: 25, el: 12, lit: [1.55, 0.95, 0.5], term: 0.1, actorShadow: false, fogNear: 70, fogFar: 600 },
  dusk: {
    ...LIGHTS.golden, az: 20, el: 6,
    lit: [1.3, 0.66, 0.42], shade: [0.15, 0.14, 0.3], lift: [0.05, 0.05, 0.16],
    actorShadow: false, fog: "#c98a7e", fogNear: 40, fogFar: 380,
  },
};
export const MLOOK: Record<LightName, WorldLook> = {
  day: { ...LOOK.day },
  golden: { ...LOOK.golden, sky: { c: ["#ffd29a", "#f7c08c", "#e8a88a", "#b49ab0", "#6f82b8"], e: [0, 4, 10, 20, 45] } },
  dusk: { ...LOOK.golden, sky: { c: ["#f2a070", "#d98a78", "#a87488", "#6c5e86", "#3a3c6a"], e: [0, 3, 9, 18, 40] } },
};
export const MGRADES: Record<LightName, GradeParams> = {
  day: GRADES.day,
  golden: GRADES.golden,
  dusk: { ...GRADES.golden, vig: [0.26, 0.36] },
};
