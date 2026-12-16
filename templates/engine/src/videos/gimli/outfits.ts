// The Gimli cast: the engine's toon bodies (toon.ts heads, faces, proportions), re-dressed for 1983.
import { Outfit, INK, SKINS } from "../bridge/toon";

const GOLD = "#e8c45a";
/** captain: navy uniform, gold buttons, navy cap, grey moustache (stout) */
export const CAPTAIN: Outfit = { jacket: "#1f2c52", pants: "#1b2546", boots: INK, hat: "cap", cap: "#1f2c52", buttons: GOLD,
  skin: SKINS[0], moustache: "#8a7f74", build: "stout" };
/** first officer: same uniform, younger, dark hair under the cap */
export const FO: Outfit = { jacket: "#24325c", pants: "#1b2546", boots: INK, hat: "cap", cap: "#24325c", buttons: GOLD, skin: SKINS[2] };
/** ground crew: hi-vis orange jacket, navy trousers, ear-defender-blue cap */
export const CREW = (v = 0): Outfit => ({ jacket: v % 2 ? "#f0a32c" : "#f07a2c", pants: "#2c3a5a", boots: "#3a2a1e", hat: "cap",
  cap: v % 2 ? "#2f6ab0" : "#e2453c", belt: "#f4f1ea", skin: SKINS[(v + 1) % 4], moustache: v === 0 ? "#4a3426" : undefined, build: v === 0 ? "stout" : "adult" });
/** cabin crew: red blazer, navy skirt look */
export const ATTENDANT: Outfit = { jacket: "#c43a38", pants: "#1f2c52", boots: INK, hat: "hair", hair: "#8a5a2c", dress: "#1f2c52", skin: SKINS[1] };
/** passengers: 1983 colours */
export const PAX = (v = 0): Outfit => {
  const jackets = ["#e0a23a", "#5a8fc2", "#c25a7a", "#6fa86a", "#b06a3a", "#8a6ac2", "#d9d0b8", "#3f7f8a"];
  const hair = ["#2a201a", "#5a3b2a", "#b0773c", "#d8c08a", "#8a8a8a"];
  return { jacket: jackets[v % jackets.length], pants: ["#3b3f52", "#5a4a3a", "#2c3a4a", "#6a5a4a"][v % 4], boots: "#3a2a1e",
    hat: v % 5 === 3 ? "cap" : "hair", cap: "#c0353a", hair: hair[(v * 3) % hair.length], skin: SKINS[(v * 3 + 1) % 4],
    moustache: v % 6 === 2 ? "#4a3426" : undefined, build: v % 7 === 4 ? "kid" : v % 4 === 1 ? "stout" : "adult",
    dress: v % 3 === 1 ? ["#d9a441", "#c25a7a", "#5a8fc2"][v % 3] : undefined };
};
/** racers and race-day folk */
export const RACER = (v = 0): Outfit => ({ jacket: ["#e2453c", "#2f6ab0", "#f0c23a", "#2f9a5a"][v % 4], pants: "#2a2a33", boots: INK,
  hat: "cap", cap: ["#f4f1ea", "#e2453c", "#2a2a33", "#f0c23a"][v % 4], skin: SKINS[v % 4] });
export const FAN = (v = 0): Outfit => PAX(v + 11);
/** the two boys on bikes */
export const KID_A: Outfit = { jacket: "#f08a2c", pants: "#3b5b9a", boots: "#f4f1ea", hat: "cap", cap: "#2f6ab0", build: "kid", skin: SKINS[1] };
export const KID_B: Outfit = { jacket: "#4fae6a", pants: "#5a4a3a", boots: "#f4f1ea", hat: "hair", hair: "#d8a84a", build: "kid", skin: SKINS[0] };
/** the skier: red parka, blue trousers, yellow beanie */
export const SKIER: Outfit = { jacket: "#d93a3a", pants: "#2f5aa0", boots: "#2a2a33", hat: "cap", cap: "#f0c23a", skin: SKINS[0] };
/** mechanics: blue overalls */
export const MECH = (v = 0): Outfit => ({ jacket: "#3d6fb0", pants: "#355f98", boots: "#3a2a1e", hat: "cap", cap: "#e2453c",
  skin: SKINS[(v + 2) % 4], moustache: v % 2 ? "#4a3426" : undefined, build: v ? "stout" : "adult", belt: "#5a4426" });
