// The cast of "Napoleon vs the Rabbits": the engine's toon bodies re-dressed for 1807.
import { Outfit, INK, SKINS } from "../bridge/toon";
const GOLD = "#e8c45a";
/** Napoleon: blue coat, gold buttons, white breeches, black riding boots, bicorne "en bataille" */
export const NAPOLEON: Outfit = { jacket: "#2a3a7a", dress: "#8d8f98", pants: "#f1efe6", boots: INK, hat: "bicorne", buttons: GOLD,
  skin: SKINS[0], build: "stout" };
/** walking / running Napoleon (side view has no coat tails): grey coat as the jacket */
export const NAPOLEON_SIDE: Outfit = { jacket: "#8d8f98", pants: "#f1efe6", boots: INK, hat: "bicorne", buttons: GOLD, skin: SKINS[0], build: "stout" };
/** Napoleon with his hunting gun */
export const NAPOLEON_GUN: Outfit = { ...NAPOLEON, rifle: true };
export const NAPOLEON_SIDE_GUN: Outfit = { ...NAPOLEON_SIDE, rifle: true };
/** Marshal Berthier: dark blue with gold, red sash, white-plumed bicorne */
export const BERTHIER: Outfit = { jacket: "#1f2c5e", pants: "#f1efe6", boots: INK, hat: "bicorne", plume: "#f6f4ee", buttons: GOLD, sash: "#c0353a",
  skin: SKINS[2], moustache: "#5a3b2a" };
/** officers of the Guard (bearskins) */
export const GRENADIER = (v = 0): Outfit => ({ jacket: "#27346e", pants: "#f1efe6", boots: INK, hat: "bearskin", belt: "#f1efe6", buttons: GOLD,
  skin: SKINS[v % 4], moustache: v % 2 ? "#3a2a1e" : "#5a3b2a" });
/** courtiers at the picnic */
export const COURTIER = (v = 0): Outfit => ({ jacket: ["#7a2a3a", "#2f6a5a", "#5a4a8a"][v % 3], pants: "#f1efe6", boots: INK, hat: v % 2 ? "bicorne" : "hair",
  hair: "#d8d2c4", buttons: GOLD, skin: SKINS[(v + 1) % 4] });
/** Tsar Alexander: green coat, white breeches, red sash */
export const TSAR: Outfit = { jacket: "#2f5a3a", pants: "#f1efe6", boots: INK, hat: "hair", hair: "#c9a26a", buttons: GOLD, sash: "#3f6fc0", skin: SKINS[0] };
/** farmers */
export const FARMER = (v = 0): Outfit => ({ jacket: v % 2 ? "#5a7fb0" : "#8a6a4a", pants: "#5a4a3a", boots: "#4a3426", hat: "cap", cap: v % 2 ? "#c9a24a" : "#7a5a3e",
  skin: SKINS[(v + 3) % 4], moustache: v % 2 ? undefined : "#4a3426", build: v ? "adult" : "stout" });
/** British redcoat */
export const REDCOAT = (v = 0): Outfit => ({ jacket: "#c0353a", pants: "#f1efe6", boots: INK, hat: "shako", belt: "#f1efe6", buttons: "#f1efe6", rifle: true,
  skin: SKINS[v % 4] });
/** the duck-pond guy (today) */
export const DUCKGUY: Outfit = { jacket: "#f0a32c", pants: "#3b5b9a", boots: "#f4f1ea", hat: "hair", hair: "#5a3b2a", skin: SKINS[1] };
