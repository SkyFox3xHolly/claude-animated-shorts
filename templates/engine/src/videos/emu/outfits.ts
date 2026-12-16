// The cast of "The Great Emu War" (Western Australia, November 1932), on the engine's toon bodies.
import { Outfit, INK, SKINS } from "../bridge/toon";
const KHAKI = "#8a7a4e", BRASS = "#d9b24a";
/** Major Meredith, Royal Australian Artillery: khaki tunic, Sam Browne belt, moustache, slouch hat, stout */
export const MEREDITH: Outfit = { jacket: "#7f7046", pants: "#8a7a52", boots: "#4a3020", hat: "slouch", buttons: BRASS, belt: "#5a3a22",
  moustache: "#5a3b2a", skin: SKINS[1], build: "stout" };
/** the two gunners (Sgt McMurray, Gunner O'Halloran) */
export const GUNNER = (v = 0): Outfit => ({ jacket: KHAKI, pants: "#7f7048", boots: "#4a3020", hat: "slouch", buttons: BRASS, belt: "#5a3a22",
  skin: SKINS[v % 2 ? 2 : 0], moustache: v % 2 ? undefined : "#3a2a1e" });
/** soldier-settler farmers (WWI veterans): work shirts, braces, akubras */
export const SETTLER = (v = 0): Outfit => ({ jacket: ["#6a8ab0", "#b08a5a", "#8a5a4a"][v % 3], pants: "#4a4038", boots: "#4a3426", hat: "akubra",
  cap: ["#7a5a3a", "#5e4a36", "#8a6a44"][v % 3], skin: SKINS[(v + 1) % 4], moustache: v % 2 ? "#4a3426" : undefined, build: v === 1 ? "stout" : "adult" });
/** the Defence clerk at the door */
export const CLERK: Outfit = { jacket: "#2e3a52", pants: "#2e3a52", boots: INK, hat: "hair", hair: "#3a2a20", skin: SKINS[0], buttons: "#c9ccd2" };
/** the kid in today's backyard */
export const KIDNOW: Outfit = { jacket: "#f08a2c", pants: "#3b5b9a", boots: "#f4f1ea", hat: "cap", cap: "#2f7ad0", build: "kid", skin: SKINS[1] };
