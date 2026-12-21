// The cast of "The Great Molasses Flood" (Boston, 1918-1919), on the engine's toon bodies.
import { Outfit, INK, SKINS } from "../bridge/toon";
/** Tommy, the North End kid with the tin bucket: flat cap, knickers, scarf-red jumper */
export const TOMMY: Outfit = { jacket: "#b8452e", pants: "#5a4a3a", boots: "#3a2a20", hat: "flatcap", cap: "#6a5a4a", build: "kid", skin: SKINS[1] };
/** his two pals */
export const PAL = (v = 0): Outfit => ({ jacket: ["#3b5b9a", "#6a8a4a"][v % 2], pants: "#4a4038", boots: "#3a2a20", hat: v % 2 ? "cap" : "flatcap",
  cap: ["#5a4a3a", "#2f4a7a"][v % 2], build: "kid", skin: SKINS[(v + 2) % 4] });
/** Arthur P. Jell, the company treasurer: bowler, moustache, dark three-piece suit, stout */
export const JELL: Outfit = { jacket: "#2e2a36", pants: "#2e2a36", boots: INK, hat: "bowler", cap: "#24202a", moustache: "#3a2a20", buttons: "#c9a84a", skin: SKINS[0], build: "stout" };
/** North End neighbours (Italian immigrant families in 1919) */
export const NEIGHBOR = (v = 0): Outfit => {
  const o: Outfit = { jacket: ["#7a4a3a", "#3a4a5a", "#6a5a3a", "#4a3a5a"][v % 4], pants: "#3b3f52", boots: "#3a2a20", skin: SKINS[(v + 1) % 4], hat: "flatcap", cap: "#4a4038",
    moustache: v % 2 ? "#3a2a20" : undefined };
  return v % 2 === 0 ? { ...o, hat: "hair", hair: "#3a2a20", dress: ["#8a3a3a", "#3a5a7a", "#6a4a7a"][v % 3] } : o;
};
/** painters on the ladders */
export const PAINTER: Outfit = { jacket: "#e8e0cc", pants: "#e8e0cc", boots: "#5a3a22", hat: "cap", cap: "#d8d0bc", skin: SKINS[2] };
/** a dock worker running from the wave */
export const WORKER: Outfit = { jacket: "#5a6a7a", pants: "#3a3a42", boots: "#2a2220", hat: "flatcap", cap: "#3a3a42", skin: SKINS[1], moustache: "#4a3020" };
/** rescuers: sailors from the training ship (white caps, navy) and firemen */
export const SAILOR: Outfit = { jacket: "#24305a", pants: "#24305a", boots: INK, hat: "cap", cap: "#f4f1ea", skin: SKINS[0] };
export const FIREMAN: Outfit = { jacket: "#2a2a30", pants: "#2a2a30", boots: INK, hat: "helmet", cap: "#2b2b2f", buttons: "#d9b24a", skin: SKINS[2], moustache: "#5a3b2a" };
/** court: the judge, the company lawyer, the engineer */
export const JUDGE: Outfit = { jacket: "#1e1c22", pants: "#1e1c22", boots: INK, hat: "hair", hair: "#e8e6e0", skin: SKINS[1], build: "stout", moustache: "#e8e6e0" };
export const LAWYER: Outfit = { jacket: "#4a4038", pants: "#4a4038", boots: INK, hat: "hair", hair: "#2a2020", skin: SKINS[0], buttons: "#c9ccd2" };
export const ENGINEER: Outfit = { jacket: "#5a6a4a", pants: "#3b3f52", boots: INK, hat: "hair", hair: "#7a5a3a", skin: SKINS[2], buttons: "#c9ccd2" };
/** today, in the kitchen */
export const DAD: Outfit = { jacket: "#4a8ab8", pants: "#3b3f52", boots: "#f4f1ea", hat: "hair", hair: "#3a2a20", skin: SKINS[3] };
/** Tommy grown old, on the bench in the summer */
export const OLD_TOMMY: Outfit = { jacket: "#8a6a4a", pants: "#5a4a3a", boots: "#3a2a20", hat: "flatcap", cap: "#6a5a4a", skin: SKINS[1], moustache: "#e8e6e0" };
