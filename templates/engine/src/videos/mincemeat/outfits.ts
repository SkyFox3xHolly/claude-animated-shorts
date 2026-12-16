// Operation Mincemeat: the same mromidev cast (toon.ts bodies, heads, faces, proportions), re-dressed for 1943.
// Only Outfit values change; props the engine does not know (briefcase + chain, letters, tickets) are drawn on top
// of the body with the same Pen, ink weight and two-tone fill, at the hanging left hand the engine computes.
import { Outfit, INK, SKINS, Pen, mul } from "../bridge/toon";

const GOLD = "#e8c45a";
/** submarine officer (HMS Seraph): navy jacket, white-topped cap, gold buttons */
export const NAVY = (v = 0): Outfit => ({ jacket: "#1f2c52", pants: "#1b2546", boots: INK, hat: "cap", cap: "#f3efe4", buttons: GOLD,
  skin: SKINS[v % 4], moustache: v % 3 === 1 ? "#4a3426" : undefined, build: v === 0 ? "stout" : "adult" });
/** rating: navy jumper, no buttons, white cap */
export const SAILOR = (v = 0): Outfit => ({ jacket: "#2b3d6e", pants: "#22325c", boots: INK, hat: "cap", cap: "#f6f4ee", skin: SKINS[(v + 1) % 4] });
/** "Major William Martin", Royal Marines: khaki battledress, khaki cap, a pale, quiet face */
export const MARTIN: Outfit = { jacket: "#8d7d4f", pants: "#7b6c43", boots: "#3a2a1e", hat: "cap", cap: "#7b6c43", buttons: "#c9a64a",
  belt: "#5a4426", skin: "#e6ddd0" };
/** before the uniform: shirt sleeves, bare head */
export const CIVVY: Outfit = { jacket: "#e9e6dc", pants: "#5b5b66", boots: "#3a2a1e", hat: "hair", hair: "#3b2a20", skin: "#e6ddd0" };
/** the London planners: one naval-intelligence officer, one in RAF blue-grey (bareheaded, indoors) */
export const PLANNER_A: Outfit = { jacket: "#1f2c52", pants: "#1b2546", boots: INK, hat: "hair", hair: "#3b2a20", buttons: GOLD, skin: SKINS[0] };
export const PLANNER_B: Outfit = { jacket: "#56709a", pants: "#4a5f84", boots: INK, hat: "hair", hair: "#b0773c", buttons: "#d9dde0", skin: SKINS[2], moustache: "#8a5a2c" };
/** Huelva fishermen */
export const FISHER = (v = 0): Outfit => {
  const coats = ["#c9472f", "#ece3cc", "#2f6a96", "#d8a33a"];
  return { jacket: coats[v % 4], pants: ["#3b3f52", "#5a4a3a", "#2c3a4a"][v % 3], boots: "#4a3426", skin: SKINS[(v + 3) % 4],
    hat: v % 2 ? "hair" : "cap", cap: "#2a2a33", hair: ["#2a201a", "#4a3426"][v % 2], moustache: v % 3 === 0 ? "#2a201a" : undefined,
    build: v === 1 ? "stout" : "adult" };
};
/** German staff officers: field-grey, grey cap, silver buttons */
export const GERMAN = (v = 0): Outfit => ({ jacket: "#6c7766", pants: "#59614f", boots: INK, hat: "cap", cap: "#59614f", buttons: "#d4d7dc",
  belt: "#3a2a1e", skin: SKINS[v % 4], moustache: v % 2 ? "#4a3426" : undefined, build: v === 0 ? "stout" : "adult" });
/** Allied infantry landing on Sicily: khaki, helmet-green cap, rifle */
export const TOMMY = (v = 0): Outfit => ({ jacket: "#8a7b4c", pants: "#776a42", boots: "#3a2a1e", hat: "cap", cap: "#5e6a3e", belt: "#c9bd94",
  buttons: "#8a7b4c", rifle: true, skin: SKINS[v % 4], moustache: v % 4 === 1 ? "#4a3426" : undefined });

// ---------------- props drawn over a standing front body ----------------
/** approximate hanging left hand of bodyFront (stand mode) for a build; matches toon.ts hang(-1, 0) to a few units */
export const leftHand = (o: Outfit): [number, number] => {
  const B = o.build === "stout" ? { torso: 1.15, legs: 1.32, tw: 0.92 } : { torso: 1.1, legs: 1.4, tw: 0.8 };
  const HH = 2 * 118 * 0.94, u = 2.36, Ta = ((B.tw / 2) * 236) / 1.06;
  const torsoBot = 975 - B.legs * HH, chin = torsoBot - B.torso * HH;
  return [300 - (1.12 * Ta + 4 * u) - 3 * u, chin + 1.04 * HH];
};
/** leather briefcase hanging from the hand, with the steel chain looping up to the wrist */
export const briefcase = (p: Pen, hx: number, hy: number, light = -2.1, u = 2.36, chain = true) => {
  const col = "#7a4a26";
  const x0 = hx - 30 * u, x1 = hx + 22 * u, y0 = hy + 6 * u, y1 = hy + 46 * u;
  p.shadedFill([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], col, mul(col, [0.55, 0.5, 0.62]), light, 26 * u, 0.4);
  p.poly([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], null, 3.2 * u);
  p.poly([[x0 + 2 * u, y0 + 9 * u], [x1 - 2 * u, y0 + 9 * u]], null, 2 * u);          // flap line
  p.poly([[hx - 8 * u, y0 + 6 * u], [hx, y0 + 6 * u], [hx, y0 + 13 * u], [hx - 8 * u, y0 + 13 * u]], "#e8c45a", 1.6 * u); // clasp
  p.arc(hx - 4 * u, y0, 9 * u, 7 * u, 180, 360, 3 * u);                                  // handle
  // chain: little ink links from the handle to the cuff
  if (chain) for (let i = 0; i < 5; i++) p.ell(hx - 4 * u - i * 1.5 * u, y0 - 6 * u - i * 5 * u, 2.4 * u, 3.2 * u, "#c9ccd2", 1.4 * u);
};
/** text-free folded letter card (fx sprite, 400 x 300): paper, wax seal, scribble lines, and a small map with one red ring */
export const fxLetter = (p: Pen, ring = 1, at: "greece" | "sicily" = "greece") => {
  p.poly([[20, 30], [380, 14], [388, 280], [28, 290]], "#f7f0dc", 10);
  for (let i = 0; i < 5; i++) p.stroke([[60, 70 + i * 26], [i === 4 ? 200 : 330, 66 + i * 26]], 7, "#8a7f6a");
  // mini Mediterranean: Italy boot + Sicily triangle + Greece blob
  p.poly([[200, 200], [230, 196], [270, 230], [262, 250], [244, 236], [214, 216]], "#b8c79a", 4);
  p.poly([[236, 256], [262, 252], [252, 272]], "#b8c79a", 4);
  p.poly([[300, 196], [336, 192], [346, 226], [324, 262], [306, 240], [296, 214]], "#b8c79a", 4);
  const [cx, cy] = at === "greece" ? [322, 226] : [250, 262];
  if (ring > 0) p.arc(cx, cy, 44 * ring, 40 * ring, 0, 360, 9, "#d42f2f");
  p.ell(90, 236, 26, 26, "#b3262c", 6); // wax seal
};

/** the briefcase on its own card, standing on the ground (design space: bottom at y 975, centred) with the chain
 *  running off toward the wrist (left on the card) */
export const caseCard = (p: Pen, light = -2.1) => {
  const u = 3.6, hy = 975 - 46 * u;
  briefcase(p, 300, hy, light, u, false);
  for (let i = 0; i < 7; i++) p.ell(300 - 10 * u - i * 5 * u, hy + 4 * u + i * 0.6 * u, 3.2 * u, 2.4 * u, "#c9ccd2", 1.4 * u);
};
