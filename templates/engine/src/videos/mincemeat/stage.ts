// Who stands where, wearing what, doing what, frame by frame: the Mincemeat cast as engine card sprites
// (bodyFront / bodySide from toon.ts, Place / FxPlace from cast.ts) plus our FX. Pure function of (shot, frame).
import * as THREE from "three";
import { Pen, bodyFront, bodySide, fxPuff, fxSplash, fxContact, Outfit, Expr, FrontOpts, SideOpts } from "../bridge/toon";
import { Place, FxPlace, Stage } from "../bridge/cast";
import { NAVY, SAILOR, MARTIN, CIVVY, PLANNER_A, PLANNER_B, FISHER, GERMAN, TOMMY, caseCard, fxLetter } from "./outfits";
import { fxCrab, fxIdCard, fxTicket, fxLove, fxBill, fxArrow, fxClick, fxFoam, fxBang, fxDrop, pop } from "./fx";
import { BEACH, HQ, OFFICE, SEA, SICILY, V3, add, MARTIN_BEACH, MARTIN_TABLE, FPS, clamp01, easeOut, smooth } from "./story";
import { MAP } from "./sets";
import { LightName } from "./lights";

const SU = 0.00216;
export type Cam = { pos: THREE.Vector3; right: THREE.Vector3; up: THREE.Vector3; fwd: THREE.Vector3; sun: THREE.Vector3; light: LightName };
const q = (v: number, n = 120) => Math.round(v * n) / n;
const fkey = (o: object) => JSON.stringify(o, (_k, v) => (typeof v === "number" ? q(v) : v));
const hh = (i: number, s = 0) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };
/** drawing resolution by distance (engine tiers) */
const tier = (d: number): [number, number, number] =>
  d < 3.2 ? [1800, 3000, 3.0] : d < 6.5 ? [1080, 1800, 1.8] : d < 16 ? [480, 800, 0.8] : [240, 400, 0.4];
/** canvas angle the key light comes from on a card facing the camera (45-degree steps, rolled cards turn it back) */
const light2D = (c: Cam, roll = 0, mirror = false) => {
  const a = Math.atan2(-c.sun.dot(c.up), c.sun.dot(c.right) * (mirror ? -1 : 1)) + roll;
  return Math.round(a / (Math.PI / 4)) * (Math.PI / 4);
};
/** engine-style blinks: 4-frame half / shut / shut / half every 0.5-2.3 s, desynchronised per character */
const LID = [0.5, 1, 1, 0.5];
const blinkAt = (f0: number, i: number) => {
  const f = Math.round(f0);
  let s = Math.round(-60 * hh(i, 9));
  for (let n = 0; s <= f && n < 400; n++) { const k = f - s; if (k >= 0 && k < 4) return LID[k]; s += Math.round(15 + 54 * hh(i * 31 + n, 13)); }
  return 0;
};

type Who = { i: number; o: Outfit; ok: string };
type Opt = { side?: boolean; mirror?: boolean; fo?: FrontOpts; so?: SideOpts; scale?: number; roll?: number; yaw?: number; dead?: boolean };
/** one character card */
const card = (c: Cam, w: Who, p: V3, f: number, o: Opt): Place => {
  const sc = o.scale ?? 1, d = c.pos.distanceTo(new THREE.Vector3(p[0], p[1] + 1.1 * sc, p[2])) / sc;
  const [cw, ch, k] = sc < 0.3 ? [480, 800, 0.8] as [number, number, number] : tier(d), light = light2D(c, o.roll ?? 0, !!o.mirror), seed = (w.i % 7) + 1;
  const blink = o.dead ? 1 : blinkAt(f, w.i);
  const fo: FrontOpts = { mode: "stand", ...o.fo, blink, light, seed }, so: SideOpts = { mode: "march", ...o.so, blink, light, seed };
  const key = o.side ? `S|${w.ok}|${fkey(so)}` : `F|${w.ok}|${fkey(fo)}`;
  return { key, x: p[0], y: p[1], z: p[2], scale: sc, mirror: !!o.mirror, yaw: o.yaw, roll: o.roll, size: [cw, ch, k],
    draw: (pen) => (o.side ? bodySide(pen, w.o, so) : bodyFront(pen, w.o, fo)) };
};
const CONTACT: Record<LightName, string> = { day: "#7d7fa6", dawn: "#9a86a6", night: "#5a6290", office: "#8a7a92", hq: "#8a8ca8" };
const blob = (out: Stage, c: Cam, p: V3, sc = 1) => {
  const col = CONTACT[c.light];
  out.fx.push({ key: `blob|contact|${col}`, cw: 128, ch: 128, draw: (pen) => fxContact(pen, col), x: p[0], y: p[1] + 0.02, z: p[2], w: 0.55 * sc, h: 0.42 * sc, flat: true, rot: 0 });
};
const fx = (out: Stage, key: string, cw: number, ch: number, draw: (p: Pen) => void, p: V3, w: number, h: number, extra: Partial<FxPlace> = {}) =>
  out.fx.push({ key, cw, ch, draw, x: p[0], y: p[1], z: p[2], w, h, ...extra });
/** flat arrow lying on the map from a to b (world xz), drawn to k */
const mapArrow = (out: Stage, from: [number, number], to: [number, number], k: number, y = 0.886) => {
  const kq = Math.round(k * 24) / 24;
  if (kq <= 0) return;
  const dx = to[0] - from[0], dz = to[1] - from[1], L = Math.hypot(dx, dz) * 1.12;
  fx(out, `arrow|${kq}`, 800, 300, (p) => fxArrow(p, kq), [HQ[0] + (from[0] + to[0]) / 2, y, HQ[2] + (from[1] + to[1]) / 2], L, L * 0.375,
    { flat: true, rot: Math.atan2(-dz, dx) });
};

const W = (i: number, o: Outfit, ok: string): Who => ({ i, o, ok });
const CMD = W(1, GERMAN(0), "ger0"), OFF1 = W(2, GERMAN(1), "ger1"), OFF2 = W(3, GERMAN(3), "ger3");
const PA = W(4, PLANNER_A, "pla"), PB = W(5, PLANNER_B, "plb");
const F0 = W(6, FISHER(0), "fi0"), F1 = W(7, FISHER(1), "fi1");
const CAPT = W(8, NAVY(0), "navy0"), S0 = W(9, SAILOR(0), "sai0"), S1 = W(10, SAILOR(1), "sai1");
const MAJ = W(11, MARTIN, "martin"), BODY = W(11, CIVVY, "civvy");

/** Martin lying (card rolled -90 deg: head toward +x), plus his briefcase card at the right hand */
const lying = (out: Stage, c: Cam, f: number, soles: V3, who = MAJ, withCase = true) => {
  out.places.push(card(c, who, soles, f, { roll: -Math.PI / 2, yaw: 0, dead: true, fo: { mode: "stand", expr: "neutral" } }));
  if (withCase) {
    const cx = soles[0] + 0.66, cy = soles[1] - 0.22;
    out.places.push({ key: `case|${light2D(c)}`, x: cx, y: cy, z: soles[2] + 0.05, yaw: 0, size: [600, 1000, 1],
      draw: (p) => caseCard(p, light2D(c)) });
  }
};

export const stageAt = (id: number, f: number, c: Cam): Stage => {
  const out: Stage = { places: [], fx: [] };
  switch (id) {
    case 1: { // "In 1943, the British won a battle with a soldier who was already dead."
      lying(out, c, f, MARTIN_BEACH);
      const u = clamp01((f - 4) / 105), cx = 1.2 - 0.4 * u;
      fx(out, `crab|${Math.floor(f / 3) % 4}`, 300, 200, (p) => fxCrab(p, (Math.floor(f / 3) % 4) / 4), add(BEACH, cx, 0.09 + 0.01 * Math.sin(f), 1.75), 0.22, 0.15);
      foam(out, f, BEACH);
      break;
    }
    case 2: { // "Everyone knew the Allies would invade Sicily. Even Hitler."
      const panic = f >= 162;
      out.places.push(card(c, CMD, add(HQ, 0, 0, -1.95), f, { fo: { expr: panic ? "shock" : "stern", look: panic ? 0 : 0.4 } }));
      out.places.push(card(c, OFF1, add(HQ, 1.55, 0, -1.7), f, { fo: { expr: f >= 168 ? "nervous" : "stern", facing: -1, look: -0.5 } }));
      out.places.push(card(c, OFF2, add(HQ, -1.6, 0, -1.65), f, { fo: { expr: "stern", facing: 1, look: 0.5 } }));
      for (const [x, z] of [[0, -1.95], [1.55, -1.7], [-1.6, -1.65]]) blob(out, c, add(HQ, x, 0, z));
      mapArrow(out, MAP.africa, MAP.sicily, easeOut((f - 122) / 26));
      if (panic) fx(out, `bang|${Math.round(pop((f - 162) / 8) * 10)}`, 160, 300, fxBang, add(HQ, 0.42, 2.2, -1.9), 0.16 * pop((f - 162) / 8), 0.3 * pop((f - 162) / 8));
      break;
    }
    case 3: case 4: { // "So British intelligence took a body, made him Major William Martin, and chained a briefcase to his wrist."
      const dressed = f >= 240;
      lying(out, c, f, MARTIN_TABLE, dressed ? MAJ : BODY, f >= 292);
      out.places.push(card(c, PA, add(OFFICE, -0.55, 0, -0.95), f, { fo: { expr: f >= 250 ? "smile_closed" : "stern", facing: 1, look: 0.3 } }));
      out.places.push(card(c, PB, add(OFFICE, 0.75, 0, -0.95), f, { fo: { expr: f >= 296 ? "laugh" : "grin", facing: -1, look: -0.4 } }));
      blob(out, c, add(OFFICE, -0.55, 0, -0.95)); blob(out, c, add(OFFICE, 0.75, 0, -0.95));
      if (f >= 232 && f < 256) { const t = (f - 232) / 24; fx(out, `puff|${q(t, 24)}`, 300, 300, (p) => fxPuff(p, q(t, 24)), add(MARTIN_TABLE, 1.0, 0.1, 0.25), 1.6, 1.6, { soft: true }); }
      if (f >= 252 && f < 290 && id === 3) { const s = pop((f - 252) / 10) * (f > 282 ? 1 - (f - 282) / 8 : 1); fx(out, `id`, 520, 340, fxIdCard, add(OFFICE, -0.15, 2.0, 0.3), 0.62 * s, 0.405 * s); }
      if (f >= 292 && f < 304) { const t = (f - 292) / 12; fx(out, `click|${q(t, 12)}`, 300, 300, (p) => fxClick(p, q(t, 12)), add(MARTIN_TABLE, 0.64, -0.16, 0.2), 0.3, 0.3); }
      if (id === 4) { // "Inside: secret letters. The target? Greece."
        const u = easeOut((f - 334) / 18), ring = f >= 370 ? q(pop((f - 370) / 8), 12) : 0;
        if (f >= 334) fx(out, `letter|${ring}`, 400, 300, (p) => fxLetter(p, ring), [OFFICE[0] - 0.4 - 0.05 * u, 0.98 + 0.46 * u, 0.12 + 0.02 * u], 0.1 + 0.3 * u, 0.075 + 0.225 * u);
      }
      break;
    }
    case 5: { // "A submarine slipped him into the sea off Spain."
      out.places.push(card(c, CAPT, add(SEA, 5.6, 3.15, 0.1), f, { fo: { expr: "stern", facing: -1, look: -0.4 } }));
      out.places.push(card(c, S0, add(SEA, 1.1, 1.4, 0.15), f, { fo: { expr: f >= 432 ? "nervous" : "stern", facing: -1 } }));
      out.places.push(card(c, S1, add(SEA, -1.0, 1.4, 0.15), f, { fo: { expr: f >= 440 ? "pained" : "stern", facing: 1 } }));
      blob(out, c, add(SEA, 1.1, 1.4, 0.15)); blob(out, c, add(SEA, -1.0, 1.4, 0.15));
      const u = smooth((f - 428) / 18), drop = clamp01((f - 438) / 10);
      const soles: V3 = add(SEA, -1.05, 1.62 - 2.1 * drop * drop, 0.45 + 1.25 * u);
      if (f < 452) out.places.push(card(c, MAJ, soles, f, { roll: -Math.PI / 2 - 0.35 * u, yaw: 0, dead: true, fo: { expr: "neutral" } }));
      if (f >= 446) { const t = clamp01((f - 446) / 26); fx(out, `splash|${q(t, 30)}`, 800, 800, (p) => fxSplash(p, q(t, 30)), add(SEA, -0.1, 0.55, 1.9), 2.4, 2.4); }
      break;
    }
    case 6: { // "Fishermen found him at dawn, and the letters went straight to Berlin."
      lying(out, c, f, MARTIN_BEACH);
      foam(out, f, BEACH);
      const walk = clamp01((f - 470) / 32), x0 = -4.6 + 3.1 * smooth(walk);
      if (f < 502) out.places.push(card(c, F0, add(BEACH, x0, 0, 2.1), f, { side: true, so: { mode: "march", phase: (f / 18) % 1, expr: "whistle", stride: 0.7 } }));
      else out.places.push(card(c, F0, add(BEACH, -1.5, 0, 2.1), f, { fo: { expr: "shock", facing: 1, look: 0.6 } }));
      out.places.push(card(c, F1, add(BEACH, -3.0, 0, 2.9), f, { fo: { expr: f >= 508 ? "nervous" : "smile", facing: 1, look: 0.5, wave: f >= 510 ? 0.3 : undefined } }));
      blob(out, c, add(BEACH, f < 502 ? x0 : -1.5, 0, 2.1)); blob(out, c, add(BEACH, -3.0, 0, 2.9));
      if (f >= 502 && f < 530) fx(out, `bang|${Math.round(pop((f - 502) / 8) * 10)}`, 160, 300, fxBang, add(BEACH, -1.1, 2.35, 2.1), 0.16 * pop((f - 502) / 8), 0.3 * pop((f - 502) / 8));
      for (let i = 0; i < 3; i++) { // the letters lift out of the case and fly off north-east
        const t = clamp01((f - 538 - i * 4) / 46); if (t <= 0) continue;
        const e = easeOut(t), from: V3 = add(BEACH, -0.3, 0.3, 1.35), to: V3 = add(BEACH, 6 + i * 1.5, 7.5 + i * 1.2, -12 - i * 2);
        const s = 0.62 * (1 - 0.45 * e);
        fx(out, `letter|0`, 400, 300, (p) => fxLetter(p, 0), [from[0] + (to[0] - from[0]) * e, from[1] + (to[1] - from[1]) * e + Math.sin(t * 9 + i) * 0.3, from[2] + (to[2] - from[2]) * e],
          s, s * 0.75, { rot: Math.sin(f * 0.3 + i * 2) * 0.5 });
      }
      break;
    }
    case 7: { // "You see, his pockets held theatre tickets, a love letter, even an unpaid bill. Nobody fakes something that boring."
      const nod = f >= 704 ? 6 * Math.sin((f - 704) * 0.45) * Math.max(0, 1 - (f - 704) / 40) : 0;
      out.places.push(card(c, CMD, add(HQ, 0.1, 0, -1.95), f, { fo: { expr: f >= 716 ? "grin" : f >= 700 ? "smile_closed" : "stern", headTilt: q(nod, 2), look: f < 700 ? 0.2 : 0 } }));
      out.places.push(card(c, OFF1, add(HQ, -1.35, 0, -1.7), f, { fo: { expr: f >= 708 ? "relief" : "stern", facing: 1, look: 0.6 } }));
      blob(out, c, add(HQ, 0.1, 0, -1.95)); blob(out, c, add(HQ, -1.35, 0, -1.7));
      out.places.push({ key: `case|${light2D(c)}`, x: HQ[0] + 0.9, y: 0.882, z: HQ[2] + 0.75, yaw: 0, size: [600, 1000, 1], draw: (p) => caseCard(p, light2D(c)) });
      const items: [number, string, number, number, (p: Pen) => void, number, number][] = [
        [618, "ticket", 420, 220, fxTicket, -0.75, 0.42], [638, "love", 400, 300, fxLove, 0.0, 0.4], [658, "bill", 360, 440, fxBill, 0.75, 0.3]];
      for (const [f0, k, cw, ch, d, x, w] of items) if (f >= f0) {
        const s = pop((f - f0) / 9), bob = 0.02 * Math.sin((f - f0) * 0.12);
        fx(out, `${k}|${q(s, 20)}`, cw, ch, d, add(HQ, x * 1.1, 1.08 + bob, -0.2), w * s, (w * ch / cw) * s);
      }
      break;
    }
    case 8: { // "Hitler moved his troops to Greece."
      mapArrow(out, MAP.italy, MAP.greece, easeOut((f - 756) / 28));
      const go = smooth((f - 752) / 76);
      for (let i = 0; i < 6; i++) {
        const r = Math.floor(i / 3), k = i % 3, x = MAP.italy[0] + 0.1 + (MAP.greece[0] - MAP.italy[0] - 0.25) * go - k * 0.22 - r * 0.1;
        const z = -0.02 + r * 0.18 + (MAP.greece[1] - MAP.italy[1]) * go * 0.5;
        out.places.push(card(c, W(20 + i, { ...GERMAN(i), rifle: true }, `gm${i % 4}`), add(HQ, x, 0.884, z), f,
          { side: true, scale: 0.13, so: { mode: "march", phase: ((f + k * 3) / 15) % 1, expr: "stern" } }));
      }
      break;
    }
    case 9: { // "And Sicily fell to a man who never fired a shot."
      const cheer = f >= 872;
      for (let i = 0; i < 9; i++) {
        const r = Math.floor(i / 3), k = i % 3, z = 4.2 + r * 1.9 - 2.6 * smooth((f - 822) / 70);
        const x = (k - 1) * 1.3 + (r % 2) * 0.4, y = z > 3 ? -0.4 * clamp01((z - 3) / 8) : 0;
        out.places.push(card(c, W(30 + i, TOMMY(i), `tom${i % 4}`), add(SICILY, x, y, z), f,
          { fo: { mode: cheer ? "stand" : "march", phase: ((f + i * 4) / 18) % 1, expr: cheer ? (i % 2 ? "laugh" : "grin") : i % 3 ? "grin" : "smile", wave: cheer && i % 3 === 0 ? q(0.5 + 0.5 * Math.sin(f * 0.6 + i), 4) : undefined, lift: 45 } }));
        if (y > -0.05) blob(out, c, add(SICILY, x, 0, z));
      }
      break;
    }
  }
  return out;
};

/** foam strips along the Huelva shore, sliding in and out with the swell */
const foam = (out: Stage, f: number, P: V3) => {
  for (let i = 0; i < 5; i++) {
    const t = f / FPS, z = -0.55 + 0.45 * Math.sin(t * 1.3 + i * 0.7);
    fx(out, `foam|${i % 3}`, 1024, 128, (p) => fxFoam(p, i % 3), add(P, -12 + i * 6, 0.03, z), 6.5, 0.7, { flat: true, soft: true, rot: 0 });
  }
};
export const _unused = { fxDrop, SU };
