// Light presets for The Great Molasses Flood (winter day = pale cold sky; golden = the summer ending) (engine LightPreset / WorldLook format, bridge/lights.ts) + a "cine" grade:
// filmic S-curve, teal shadows / warm highlights (split tone), a bit more mid saturation, soft vignette. Same shader
// as the other shorts (bridge/grade.ts), only the parameters change, so the render time does not move.
import { LIGHTS, LOOK, LightPreset, WorldLook } from "../bridge/lights";
import { GradeParams, GRADES } from "../bridge/grade";

export type LightName = "day" | "golden" | "dusk";
export const MLIGHTS: Record<LightName, LightPreset> = {
  // late-morning sun, a little lower and warmer than the default noon: long shadows, readable shapes
  day: { ...LIGHTS.day, az: 70, el: 26, lit: [1.6, 1.52, 1.4], shade: [0.46, 0.43, 0.47], lift: [0.06, 0.06, 0.08], fogNear: 50, fogFar: 460, fog: "#c9d6e2" },
  // golden hour: backlit low sun, warm key, violet shade, actors keep their shadows
  golden: { ...LIGHTS.golden, az: 25, el: 11, lit: [1.62, 1.0, 0.55], term: 0.1, actorShadow: true, fogNear: 70, fogFar: 600 },
  dusk: {
    ...LIGHTS.golden, az: 20, el: 6,
    lit: [1.35, 0.66, 0.42], shade: [0.15, 0.14, 0.3], lift: [0.05, 0.05, 0.16],
    actorShadow: false, fog: "#c98a7e", fogNear: 40, fogFar: 380,
  },
};
export const MLOOK: Record<LightName, WorldLook> = {
  day: { ...LOOK.day, sky: { c: ["#dfe8ef", "#c4d6e6", "#a2bfdc", "#7fa4d0", "#5f88c0"], e: [0, 4, 12, 26, 55] } },
  golden: { ...LOOK.golden, sky: { c: ["#ffd9a0", "#ffc287", "#f0a682", "#b997b4", "#6f82b8"], e: [0, 4, 10, 20, 45] } },
  dusk: { ...LOOK.golden, sky: { c: ["#f2a070", "#d98a78", "#a87488", "#6c5e86", "#3a3c6a"], e: [0, 3, 9, 18, 40] } },
};
const CINE = (base: GradeParams, warm = 1): GradeParams => ({
  ...base,
  ky: [0.02, 0.15, 0.36, 0.655, 0.89, 0.968, 1],
  sat: [0.92, 1.18 + 0.06 * (warm - 1), 1.05],
  tintS: [0.03, -0.042],            // teal in the shadows
  tintM: [-0.006, 0.008 * warm],    // neutral-warm mids (skin, emus)
  tintH: [-0.022 * warm, 0.034 * warm], // warm highlights (sky glow, sunlit dirt)
  vig: [0.24, 0.42],
});
export const MGRADES: Record<LightName, GradeParams> = {
  day: CINE(GRADES.day, 1),
  golden: CINE(GRADES.golden, 1.4),
  dusk: { ...CINE(GRADES.golden, 1.2), vig: [0.3, 0.38] },
};
