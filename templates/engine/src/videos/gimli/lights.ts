// Light presets for the Gimli Glider, in the engine's LightPreset / WorldLook format (bridge/lights.ts): the same
// two-tone model and the reference colour logic (warm key, blue-violet shade, saturated).
import { LIGHTS, LOOK, LightPreset, WorldLook } from "../bridge/lights";
import { GradeParams, GRADES } from "../bridge/grade";

export type LightName = "day" | "high" | "golden" | "cabin" | "cabinDark" | "cockpit" | "snow" | "dusk";

export const MLIGHTS: Record<LightName, LightPreset> = {
  day: { ...LIGHTS.day, az: 70, el: 42 },
  // 41,000 ft in the late afternoon: bright warm key, clean blue-violet shade, deep sky
  high: {
    ...LIGHTS.day, az: 110, el: 18,
    lit: [1.62, 1.38, 1.05], shade: [0.26, 0.27, 0.42], lift: [0.05, 0.06, 0.14], term: 0.12,
    charTint: [1.0, 0.9, 0.82], fog: "#f3d6b8", fogNear: 120, fogFar: 900, sunDisc: "#ffe2b0",
  },
  golden: { ...LIGHTS.golden, actorShadow: false, fogNear: 80, fogFar: 700 },
  cabin: {
    ...LIGHTS.day, az: 60, el: 35,
    lit: [1.5, 1.38, 1.15], shade: [0.3, 0.29, 0.4], lift: [0.06, 0.06, 0.12],
    charTint: [1.0, 0.95, 0.9], fog: "#d8d4cc", fogNear: 30, fogFar: 200,
  },
  cabinDark: {
    ...LIGHTS.day, az: 60, el: 35,
    lit: [0.95, 0.95, 1.2], shade: [0.16, 0.17, 0.32], lift: [0.04, 0.04, 0.12],
    charTint: [0.82, 0.84, 1.0], charShade: 0.84, fog: "#59607a", fogNear: 30, fogFar: 200,
  },
  cockpit: {
    ...LIGHTS.golden, az: -40, el: 25,
    lit: [1.5, 1.12, 0.78], shade: [0.2, 0.2, 0.36], lift: [0.05, 0.05, 0.15], term: 0.14,
    charTint: [1.0, 0.88, 0.78], charShade: 0.86, charGrad: 0.08, bodyGrad: 0.22, sideTint: [0.86, 0.82, 0.98],
    actorShadow: false, fog: "#ffcf9a", fogNear: 60, fogFar: 400, sunDisc: "#ffd9b0",
  },
  snow: {
    ...LIGHTS.day, az: 70, el: 35,
    lit: [1.5, 1.48, 1.42], shade: [0.42, 0.46, 0.66], lift: [0.06, 0.08, 0.16],
    fog: "#cfe0f4", fogNear: 40, fogFar: 380,
  },
  dusk: {
    ...LIGHTS.golden, az: 25, el: 6,
    lit: [1.45, 0.72, 0.38], shade: [0.16, 0.15, 0.32], lift: [0.05, 0.05, 0.16],
    actorShadow: false, fog: "#e8a07e", fogNear: 60, fogFar: 520,
  },
};

const W0 = LOOK.day.water;
export const MLOOK: Record<LightName, WorldLook> = {
  day: { ...LOOK.day },
  high: { sky: { c: ["#ffe6c4", "#f6cfa8", "#a9bde6", "#5f88d6", "#2e5cb8"], e: [-10, 0, 8, 22, 55] }, water: W0,
    cloud: { lit: "#fff6ea", mid: "#f4d9d0", shade: "#b6b4dc" }, bounce: [0.02, 0.01, 0], sat: 1.08 },
  golden: { ...LOOK.golden },
  cabin: { ...LOOK.day },
  cabinDark: { ...LOOK.day, sat: 0.95 },
  cockpit: { sky: { c: ["#ffe0b8", "#f8c49c", "#b4b8e0", "#6a8cd4", "#3a62b8"], e: [-10, 0, 8, 20, 50] }, water: W0,
    cloud: { lit: "#fff2e2", mid: "#f2d2c8", shade: "#b0aad6" }, bounce: [0.03, 0.02, 0], sat: 1.08 },
  snow: { ...LOOK.day, sky: { c: ["#d6e6f6", "#b6d2f0", "#7eaee8", "#5a92de", "#3a74cc"], e: [0, 3, 8, 16, 40] } },
  dusk: { ...LOOK.golden, sky: { c: ["#ffb877", "#f39a74", "#d27c84", "#9a6e92", "#4f4f82"], e: [0, 3, 9, 18, 40] } },
};

export const MGRADES: Record<LightName, GradeParams> = {
  day: GRADES.day,
  high: { ...GRADES.day, vig: [0.14, 0.42] },
  golden: GRADES.golden,
  cabin: { ...GRADES.day, vig: [0.18, 0.4] },
  cabinDark: { ...GRADES.day, sat: [0.95, 1.0, 0.95], vig: [0.3, 0.34] },
  cockpit: { ...GRADES.golden, vig: [0.22, 0.38] },
  snow: { ...GRADES.day, vig: [0.14, 0.42] },
  dusk: { ...GRADES.golden, vig: [0.24, 0.38] },
};
