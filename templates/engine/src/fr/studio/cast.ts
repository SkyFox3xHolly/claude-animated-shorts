// Personnages communs : Tom (le « toi » de la chaîne) et des figurants
import { who, Outfit, SKINS } from "./studio"; import * as X from "./draw";
/** Tom : il pose les questions du spectateur dans chaque vidéo */
export const TOM = who({ jacket: "#f2b632", pants: "#3f5a94", boots: "#f4f1ea", hat: "cap", cap: "#e2453c", build: "kid", skin: SKINS[0] });
const J = ["#e2553f", "#3f9a8a", "#f0b03a", "#5a6ad0", "#e87aa0", "#6ab04a", "#a85ac0"];
export const now = (v: number) => who({ jacket: J[v % 7], pants: ["#3f5a8a", "#2a2a34", "#7a6a5a"][v % 3], boots: "#f4f1ea", hat: v % 3 === 1 ? "cap" : "hair", cap: "#2a4a8a", hair: ["#5a3b2a", "#e0b050", "#1e1818", "#a8482a"][v % 4], skin: SKINS[v % 4] });
/** 1900-1930 */
export const old = (v: number, o: Partial<Outfit> = {}) => who({ jacket: ["#4a5a7a", "#6a4a3a", "#3f6a5a", "#7a3a4a", "#5a5a62", "#8a6a3a"][v % 6], pants: ["#3a3a48", "#4a3a30", "#38424a"][v % 3], hat: ["bowler", "flatcap", "tophat", "akubra"][v % 4], cap: ["#6a5a48", "#4a5a5a", "#7a5a3a"][v % 3], moustache: v % 3 === 1 ? undefined : ["#4a3020", "#8a8078", "#2a2020"][v % 3], build: v % 5 === 2 ? "stout" : "adult", skin: SKINS[v % 4], ...o });
export const lady = (v: number, o: Partial<Outfit> = {}) => who({ jacket: "#efe2c4", dress: ["#b0563a", "#5a8a5a", "#c08a3a", "#7a4a8a", "#3f78b4"][v % 5], hat: "bonnet", boots: "#5a3f2a", skin: SKINS[(v + 1) % 4], ...o });
export const cop = (v = 0) => who({ jacket: "#2c3a6a", pants: "#22284a", hat: "shako", cap: "#22284a", moustache: "#2a2020", belt: "#e8c45a", buttons: "#e8c45a", skin: SKINS[v % 4] });
export { X, who, SKINS };
