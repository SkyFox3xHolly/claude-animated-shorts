// The cast of The Lake That Vanished (Louisiana, 1980), on the engine's toon bodies.
import { Outfit, SKINS } from "../bridge/toon";
/** the fisherman: straw hat, red shirt, denim, white moustache. Seen from the hook to the last frame. */
export const FISHER: Outfit = { jacket: "#d8492f", pants: "#3f6a9a", boots: "#5a3b22", hat: "akubra", cap: "#e8c469", moustache: "#f1ede2", skin: SKINS[1] };
/** rig crew: orange overalls, white or yellow hard hats */
export const CREW = (v = 0): Outfit => ({ jacket: ["#e8862a", "#d9742a", "#e8962f"][v % 3], pants: ["#e8862a", "#d9742a", "#e8962f"][v % 3], boots: "#3a2a20", hat: "helmet",
  cap: ["#f4f1ea", "#f2c230", "#f4f1ea"][v % 3], skin: SKINS[(v + 1) % 4], moustache: v % 3 === 1 ? "#4a3020" : undefined, belt: "#4a3a2a" });
export const FOREMAN: Outfit = { jacket: "#3f7a6a", pants: "#4a4038", boots: "#3a2a20", hat: "helmet", cap: "#f4f1ea", skin: SKINS[0], moustache: "#6a4426", build: "stout", buttons: "#e8d48a" };
/** salt miners: blue overalls, red helmets, salt-dusted boots */
export const MINER = (v = 0): Outfit => ({ jacket: ["#3b5b9a", "#46689f", "#355289", "#4b6f8f"][v % 4], pants: ["#3b5b9a", "#46689f", "#355289", "#4b6f8f"][v % 4], boots: "#e8e4dc", hat: "helmet",
  cap: ["#d8402f", "#d8402f", "#e8862a"][v % 3], skin: SKINS[(v * 3 + 1) % 4], moustache: v % 3 === 2 ? "#3a2a20" : undefined });
/** the electrician: yellow helmet, yellow tool belt */
export const SPARK: Outfit = { jacket: "#4b6f8f", pants: "#38506e", boots: "#e8e4dc", hat: "helmet", cap: "#ffd034", skin: SKINS[3], belt: "#ffd034", moustache: "#2a2020" };
