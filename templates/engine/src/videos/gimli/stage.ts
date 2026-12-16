// Who stands where, wearing what, doing what, frame by frame: the Gimli cast as engine card sprites
// (bodyFront / bodySide from toon.ts, Place / FxPlace from cast.ts) plus our FX. Pure function of (shot, frame).
import * as THREE from "three";
import { Pen, bodyFront, bodySide, fxPuff, fxContact, Outfit, FrontOpts, SideOpts } from "../bridge/toon";
import { Place, FxPlace, Stage } from "../bridge/cast";
import { CAPTAIN, FO, CREW, ATTENDANT, PAX, RACER, FAN, KID_A, KID_B, SKIER, MECH } from "./outfits";
import { fxWeight, fxCross, fxGauge, fxClipboard, fxStick, fxTank, fxAlarm, fxBang, fxQuestion, fxSmoke, fxSparkle, fxThought,
  fxFlag, fxSparks, fxSnowSpray, fxVanGauge, fxSlide, kidOnBike, skierFront, skierSide, pop } from "./fx";
import { SKY, RAMP, COCKPIT, CABIN, GIMLI, SKI, ROAD, V3, add, FPS, fr, clamp01, easeOut, smooth, gimliJet, HALT, FOLD, TOUCH } from "./story";
import { LEFT_OUT, RIGHT_OUT, VAN_STOP, vanX, kartAt } from "./anim";
import { LightName } from "./lights";

export type Cam = { pos: THREE.Vector3; right: THREE.Vector3; up: THREE.Vector3; fwd: THREE.Vector3; sun: THREE.Vector3; light: LightName };
const q = (v: number, n = 120) => Math.round(v * n) / n;
const fkey = (o: object) => JSON.stringify(o, (_k, v) => (typeof v === "number" ? q(v) : v));
const hh = (i: number, s = 0) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };
const tier = (d: number): [number, number, number] =>
  d < 3.2 ? [1800, 3000, 3.0] : d < 6.5 ? [1080, 1800, 1.8] : d < 16 ? [480, 800, 0.8] : [240, 400, 0.4];
const light2D = (c: Cam, roll = 0, mirror = false) => {
  const a = Math.atan2(-c.sun.dot(c.up), c.sun.dot(c.right) * (mirror ? -1 : 1)) + roll;
  return Math.round(a / (Math.PI / 4)) * (Math.PI / 4);
};
const LID = [0.5, 1, 1, 0.5];
const blinkAt = (f0: number, i: number) => {
  const f = Math.round(f0);
  let s = Math.round(-60 * hh(i, 9));
  for (let n = 0; s <= f && n < 400; n++) { const k = f - s; if (k >= 0 && k < 4) return LID[k]; s += Math.round(15 + 54 * hh(i * 31 + n, 13)); }
  return 0;
};

type Who = { i: number; o: Outfit; ok: string };
type Opt = { side?: boolean; mirror?: boolean; fo?: FrontOpts; so?: SideOpts; scale?: number; roll?: number; yaw?: number;
  draw?: (p: Pen, light: number, blink: number, seed: number) => void; dkey?: string };
const card = (c: Cam, w: Who, p: V3, f: number, o: Opt): Place => {
  const sc = o.scale ?? 1, d = c.pos.distanceTo(new THREE.Vector3(p[0], p[1] + 1.1 * sc, p[2])) / sc;
  const [cw, ch, k] = tier(d), light = light2D(c, o.roll ?? 0, !!o.mirror), seed = (w.i % 7) + 1;
  const blink = blinkAt(f, w.i);
  const fo: FrontOpts = { mode: "stand", ...o.fo, blink, light, seed }, so: SideOpts = { mode: "stand", ...o.so, blink, light, seed };
  const key = o.draw ? `X|${w.ok}|${o.dkey}|${q(light, 8)}|${blink}` : o.side ? `S|${w.ok}|${fkey(so)}` : `F|${w.ok}|${fkey(fo)}`;
  return { key, x: p[0], y: p[1], z: p[2], scale: sc, mirror: !!o.mirror, yaw: o.yaw, roll: o.roll, size: [cw, ch, k],
    draw: (pen) => (o.draw ? o.draw(pen, light, blink, seed) : o.side ? bodySide(pen, w.o, so) : bodyFront(pen, w.o, fo)) };
};
const CONTACT: Record<LightName, string> = { day: "#7d7fa6", high: "#8a86a6", golden: "#9a86a6", cabin: "#8a8aa0", cabinDark: "#5a5a78",
  cockpit: "#7a6a82", snow: "#9aa6cc", dusk: "#8a6a86" };
const blob = (out: Stage, c: Cam, p: V3, sc = 1) => {
  const col = CONTACT[c.light];
  out.fx.push({ key: `blob|contact|${col}`, cw: 128, ch: 128, draw: (pen) => fxContact(pen, col), x: p[0], y: p[1] + 0.02, z: p[2], w: 0.55 * sc, h: 0.42 * sc, flat: true, rot: 0 });
};
const fx = (out: Stage, key: string, cw: number, ch: number, draw: (p: Pen) => void, p: V3, w: number, h: number, extra: Partial<FxPlace> = {}) =>
  out.fx.push({ key, cw, ch, draw, x: p[0], y: p[1], z: p[2], w, h, ...extra });
/** a pop-in sprite: scale overshoots in, optional pop-out at f1 */
const popFx = (out: Stage, f: number, f0: number, key: string, cw: number, ch: number, draw: (p: Pen) => void, p: V3, w: number, f1 = 1e9) => {
  if (f < f0 || f >= f1 + 6) return;
  const s = pop((f - f0) / 9) * (f > f1 ? 1 - (f - f1) / 6 : 1), bob = 0.02 * w * Math.sin((f - f0) * 0.15);
  fx(out, key, cw, ch, draw, [p[0], p[1] + bob, p[2]], w * s, (w * ch / cw) * s);
};
const bang = (out: Stage, f: number, f0: number, p: V3, k = 1) => {
  if (f < f0 || f > f0 + 30) return;
  const s = pop((f - f0) / 8) * k;
  fx(out, `bang|${Math.round(s * 10)}`, 160, 300, fxBang, p, 0.16 * s, 0.3 * s);
};
const smoke = (out: Stage, f: number, f0: number, p: V3, size: number, n = 30) => {
  if (f < f0 || f > f0 + n) return;
  const t = q((f - f0) / n, 30);
  fx(out, `smoke|${t}`, 300, 300, (pp) => fxSmoke(pp, t), [p[0] - (f - f0) * 0.25, p[1] + (f - f0) * 0.03, p[2]], size * (1 + t), size * (1 + t), { soft: true });
};

const W = (i: number, o: Outfit, ok: string): Who => ({ i, o, ok });
/** a point in front of the lens: d metres ahead, x right, y up (camera space) */
const at = (c: Cam, d: number, x: number, y: number): V3 =>
  [c.pos.x + c.fwd.x * d + c.right.x * x + c.up.x * y, c.pos.y + c.fwd.y * d + c.right.y * x + c.up.y * y, c.pos.z + c.fwd.z * d + c.right.z * x + c.up.z * y];
const CAPT = W(1, CAPTAIN, "capt"), FOW = W(2, FO, "fo");
const CHIEF = W(3, CREW(0), "crew0"), CREW1 = W(4, CREW(1), "crew1");
const ATT = W(5, ATTENDANT, "att");
const KA = W(6, KID_A, "kidA"), KB = W(7, KID_B, "kidB");
const SKR = W(8, SKIER, "skier");
const M0 = W(9, MECH(0), "mech0"), M1 = W(10, MECH(1), "mech1");
const FLAGGER = W(11, RACER(0), "flag");

// ---------------- the cabin rows (CABIN): who sits where ----------------
const SEATS: { x: number; z: number; v: number }[] = [];
for (let r = 0; r < 11; r++) for (const x of [-1.42, -0.86, 0.86, 1.42]) if (hh(r * 4 + x * 10, 3) < 0.82) SEATS.push({ x, z: 3.2 - r * 0.95 + 0.12, v: Math.floor(hh(r * 7 + x * 3, 5) * 40) });
const PAXW = SEATS.map((s, i) => W(20 + i, PAX(s.v), `pax${s.v}`));

const cabin = (out: Stage, c: Cam, f: number, mood: "happy" | "scared") => {
  SEATS.forEach((s, i) => {
    const e = mood === "happy" ? (["grin", "laugh", "smile", "smile_closed", "grin"] as const)[i % 5] : (["shock", "nervous", "pained", "shock", "dazed"] as const)[i % 5];
    const look = (s.x > 0 ? -0.3 : 0.3) * (mood === "scared" ? 0.3 : 1);
    out.places.push(card(c, PAXW[i], add(CABIN, s.x, 0.34, s.z), f, { fo: { mode: "sit", expr: e, look, wave: mood === "happy" && i % 4 === 1 ? q(0.5 + 0.5 * Math.sin(f * 0.5 + i), 4) : undefined } }));
  });
};

export const stageAt = (id: number, f: number, c: Cam): Stage => {
  const out: Stage = { places: [], fx: [] };
  switch (id) {
    case 1: { // hook: the jet over the clouds; the engines cough; LB vs KG
      smoke(out, f, fr(1.4), add(SKY, -0.5, -3, -8), 3.2, 36); smoke(out, f, fr(1.9), add(SKY, -0.5, -3, 8), 3.2, 36);
      popFx(out, f, fr(4.85), "w|LB", 400, 400, (p) => fxWeight(p, "LB"), at(c, 12, -1.3, 1.9), 1.7);
      popFx(out, f, fr(5.85), "w|KG", 400, 400, (p) => fxWeight(p, "KG", "#3f5f9a"), at(c, 12, 1.3, 1.9), 1.7);
      popFx(out, f, fr(6.25), "cross", 300, 300, fxCross, at(c, 11.8, -1.3, 1.9), 1.7);
      break;
    }
    case 2: { // the shiny new jet on the apron; crew admiring it; sparkles; "metric" -> KG tag on the nose
      out.places.push(card(c, CHIEF, add(RAMP, 21, 0, 7.5), f, { fo: { expr: f > fr(9.6) ? "grin" : "smile", look: -0.5, facing: -1 } }));
      out.places.push(card(c, CREW1, add(RAMP, 19, 0, 9.5), f, { fo: { expr: "smile_closed", look: -0.4, facing: -1, wave: f > fr(10.2) ? q(0.5 + 0.5 * Math.sin(f * 0.4), 4) : undefined } }));
      blob(out, c, add(RAMP, 21, 0, 7.5)); blob(out, c, add(RAMP, 19, 0, 9.5));
      for (const [k, x, y, z] of [[0, 16, 6.6, 2.6], [1, 8, 7.2, 2.6], [2, 0, 6.8, 2.6], [3, -10, 6.6, 2.6]] as const) {
        const f0 = fr(9.8) + k * 6; if (f >= f0 && f < f0 + 24) { const t = q((f - f0) / 24, 24); fx(out, `spark|${t}`, 300, 300, (p) => fxSparkle(p, t), add(RAMP, x, y, z), 1.6, 1.6); }
      }
      popFx(out, f, fr(14.8), "w|KG", 400, 400, (p) => fxWeight(p, "KG", "#3f5f9a"), add(RAMP, 19.5, 6.6, 3.2), 1.0);
      break;
    }
    case 3: { // broken gauge, the dipstick under the wing, the sums by hand
      const P = add(RAMP, -0.6, 0, 12.0);
      const stickUp = smooth((f - fr(18.3)) / 14);
      out.places.push(card(c, CHIEF, P, f, { fo: { expr: f > fr(18.6) ? "stern" : "nervous", look: 0.3, facing: 1, headTilt: f > fr(18.6) ? -6 : 0 } }));
      out.places.push(card(c, CREW1, add(RAMP, -2.2, 0, 11.2), f, { fo: { expr: f > fr(19.3) ? "smile_closed" : "neutral", look: 0.5, facing: 1 } }));
      blob(out, c, P); blob(out, c, add(RAMP, -2.2, 0, 11.2));
      if (f >= fr(18.3)) fx(out, "stick", 120, 1000, fxStick, add(RAMP, -0.22, 1.0 + 1.25 * stickUp, 11.62), 0.09, 2.6);
      popFx(out, f, fr(16.35), "gauge|crack", 400, 400, (p) => fxGauge(p, -1.2 + 0.25 * Math.sin(f * 1.7), true), add(RAMP, -0.4, 2.55, 12.6), 0.75, fr(18.2));
      bang(out, f, fr(16.4), add(RAMP, 0.1, 2.75, 12.7), 1.4);
      popFx(out, f, fr(19.3), "clip|4", 400, 520, (p) => fxClipboard(p, 4), add(RAMP, -1.6, 1.35, 12.5), 0.45);
      break;
    }
    case 4: { // "They use the number for pounds. The plane wants kilos."
      out.places.push(card(c, CHIEF, add(RAMP, -0.6, 0, 12.0), f, { fo: { expr: "grin", look: 0.2, facing: 1 } }));
      blob(out, c, add(RAMP, -0.6, 0, 12.0));
      popFx(out, f, fr(19.3) - 30, "clip|5", 400, 520, (p) => fxClipboard(p, 5), add(RAMP, -0.95, 1.3, 12.35), 0.4);
      popFx(out, f, fr(21.25), "w|LB", 400, 400, (p) => fxWeight(p, "LB"), add(RAMP, -0.2, 2.35, 12.3), 0.5);
      popFx(out, f, fr(23.1), "w|KG", 400, 400, (p) => fxWeight(p, "KG", "#3f5f9a"), add(RAMP, 18.5, 7.2, 3.2), 1.2);
      popFx(out, f, fr(23.1) + 10, "cross", 300, 300, fxCross, add(RAMP, 18.5, 7.2, 3.4), 1.3);
      break;
    }
    case 5: { // takeoff: less than half a tank
      popFx(out, f, fr(25.15), "tank", 400, 300, (p) => fxTank(p, 0.45), at(c, 8, 0, 2.2), 1.8);
      break;
    }
    case 6: cabin(out, c, f, "happy"); // "everybody's in a great mood"
      out.places.push(card(c, ATT, add(CABIN, 0.1, 0, -2.4), f, { fo: { expr: "smile", look: 0.4, wave: q(0.5 + 0.5 * Math.sin(f * 0.3), 4) } }));
      break;
    case 7: { // cockpit, front: relaxed -> alarm
      const al = f >= fr(30.72), nerv = f >= fr(31.3);
      out.places.push(card(c, CAPT, add(COCKPIT, -0.6, 0.32, 0.3), f, { fo: { mode: "sit", expr: nerv ? "shock" : "smile_closed", look: nerv ? 0.6 : 0.2, facing: 1 } }));
      out.places.push(card(c, FOW, add(COCKPIT, 0.6, 0.32, 0.3), f, { fo: { mode: "sit", expr: nerv ? "nervous" : "whistle", look: nerv ? -0.6 : -0.1, facing: -1 } }));
      if (al) { const on = Math.floor((f - fr(30.72)) / 6) % 2 === 0; fx(out, `alarm|${on}`, 400, 400, (p) => fxAlarm(p, on), add(COCKPIT, 0.0, 1.62, 0.7), 0.32, 0.32); }
      bang(out, f, fr(31.3), add(COCKPIT, -0.42, 1.42, 0.32), 0.9);
      break;
    }
    case 8: { // the engines die: puffs, then nothing
      smoke(out, f, LEFT_OUT - 6, add(SKY, 2.5, -3.0, -8), 2.4, 40);
      smoke(out, f, RIGHT_OUT - 6, add(SKY, 2.5, -3.0, 8), 2.4, 40);
      break;
    }
    case 9: break; // screens go black (anim.ts)
    case 10: cabin(out, c, f, "scared");
      out.places.push(card(c, ATT, add(CABIN, 0.1, 0, -2.4), f, { fo: { expr: "nervous", look: 0 } }));
      break;
    case 11: break; // the silent glide
    case 12: { // captain CU + glider thought
      out.places.push(card(c, CAPT, add(COCKPIT, -0.6, 0.32, 0.3), f, { fo: { mode: "sit", expr: f >= fr(43.6) ? "grin" : "stern", look: 0.3, facing: 1 } }));
      if (f >= fr(43.5)) { const s = pop((f - fr(43.5)) / 10), t = q((f - fr(43.5)) / 60, 60); fx(out, `thought|${t}`, 600, 500, (p) => fxThought(p, t), at(c, 0.6, 0.09, 0.16), 0.2 * s, 0.17 * s); }
      break;
    }
    case 13: { // race day: crowd, flagger, karts (anim.ts)
      for (let i = 0; i < 16; i++) {
        const x = 101 + i * 2.7 + hh(i, 4), z = 18.6 + (i % 2) * 0.9, cheer = f >= fr(49.3);
        out.places.push(card(c, W(40 + i, FAN(i), `fan${i % 9}`), add(GIMLI, x, 0, z), f, { fo: { expr: cheer ? (i % 2 ? "laugh" : "grin") : "smile", look: 0.4 - 0.05 * i,
          wave: cheer && i % 3 === 0 ? q(0.5 + 0.5 * Math.sin(f * 0.6 + i), 4) : undefined } }));
      }
      out.places.push(card(c, FLAGGER, add(GIMLI, 121.5, 0, 20.8), f, { fo: { expr: f >= fr(49.4) ? "laugh" : "grin", look: -0.3 } }));
      if (f >= fr(49.2)) fx(out, `flag|${Math.floor(f / 2) % 12}`, 500, 600, (p) => fxFlag(p, (Math.floor(f / 2) % 12) * 0.52), add(GIMLI, 121.0, 2.2, 20.7), 1.1, 1.32);
      // racers' heads in the karts
      for (let i = 0; i < 6; i++) { const [x, z] = kartAt(i, f); out.places.push(card(c, W(60 + i, RACER(i), `racer${i}`), add(GIMLI, x, 0.15, z), f, { scale: 0.55, fo: { mode: "sit", expr: "grin" } })); }
      break;
    }
    case 14: { // the jet way too high; racers look up
      for (let i = 0; i < 3; i++) { const [x, z] = kartAt(i, Math.min(f, fr(53.0) + i * 4)); out.places.push(card(c, W(60 + i, RACER(i), `racer${i}`), add(GIMLI, x, 0.15, z + (z > 0 ? 1 : -1) * Math.min(4, Math.max(0, f - fr(53) - i * 4) * 0.1)), f, { scale: 0.55, fo: { mode: "sit", expr: f > fr(52) ? "shock" : "grin", look: -0.6 } })); }
      out.places.push(card(c, W(41, FAN(1), "fan1"), add(GIMLI, 96.5, 0, 7.5), f, { fo: { expr: f > fr(51.0) ? "shock" : "neutral", look: -0.7, facing: -1 } }));
      blob(out, c, add(GIMLI, 96.5, 0, 7.5));
      popFx(out, f, fr(51.2), "qmark", 200, 300, fxQuestion, add(GIMLI, 96.2, 2.35, 7.3), 0.32);
      break;
    }
    case 15: { // the ski analogy: down the slope, lean back (no), turn sideways and scrape
      const sy = (z: number) => Math.max(0, -z) * 0.32;
      const arrive = fr(57.5), u = clamp01((f - fr(54.16)) / (arrive - fr(54.16))), z = -26 + 26 * (1 - (1 - u) ** 1.6);
      const P = add(SKI, 0.4 * Math.sin(u * 5), sy(z) - 0.02, z);
      if (f < fr(57.55)) {
        const lean = f >= fr(56.6) ? -10 : 0;
        out.places.push(card(c, SKR, P, f, { dkey: `front${lean}${f >= fr(56.6) ? "n" : "g"}`, draw: (p, light, blink, seed) => skierFront(p, SKIER, { mode: "stand", expr: f >= fr(56.6) ? "nervous" : "grin", tilt: lean, light, blink, seed }) }));
        if (f >= fr(56.6)) popFx(out, f, fr(56.65), "cross", 300, 300, fxCross, [P[0] + 0.1, P[1] + 1.1, P[2] + 0.3], 0.9);
      } else {
        out.places.push(card(c, SKR, P, f, { dkey: "side", draw: (p, light, blink, seed) => skierSide(p, SKIER, { mode: "stand", expr: f >= fr(58.8) ? "grin" : "stern", light, blink, seed }) }));
        const t = clamp01((f - fr(57.55)) / 50);
        fx(out, `snow|${q(t, 25)}`, 600, 400, (p) => fxSnowSpray(p, q(t, 25)), [P[0] - 0.8, P[1] + 0.5, P[2] + 0.2], 2.4 * (0.6 + 0.6 * t), 1.6 * (0.6 + 0.6 * t), { soft: false });
      }
      break;
    }
    case 16: break; // the sideslip (anim.ts)
    case 17: { // touchdown, nose wheel folds, sparks, stop; two kids on bikes
      const j = gimliJet(f);
      if (j.sparks) { const t = (f - FOLD) / FPS; fx(out, `sparks|${Math.floor(f / 2) % 8}`, 600, 400, (p) => fxSparks(p, (Math.floor(f / 2) % 8) / 8, 3), add(GIMLI, j.x + 17.5, 0.9, 0.4), 6, 4); void t; }
      if (f >= TOUCH && f < TOUCH + 26) { const t = q((f - TOUCH) / 26, 26); for (const z of [-4.6, 4.6]) fx(out, `puff|${t}`, 300, 300, (p) => fxPuff(p, t), add(GIMLI, j.x - 1.2, 0.8, z), 3.5, 3.5, { soft: true }); }
      if (f >= HALT - 10) for (let k = 0; k < 3; k++) smoke(out, f, HALT - 10 + k * 6, add(GIMLI, STOPX + 17 - k, 0.6, -0.5 + k), 3.0, 40);
      // the boys on their bikes (side cards facing -x: mirror), in front of the camera at the end of the strip
      const ride = f < fr(68.9), bx0 = ride ? 186 + (fr(68.9) - f) * 0.0 : 186;
      for (const [w, dx, dz] of [[KA, 0, 4.6], [KB, 2.2, 2.4]] as const) {
        const e = f >= fr(69.6) ? "shock" : "grin";
        out.places.push(card(c, w, add(GIMLI, bx0 + dx, 0, dz), f, { mirror: true, dkey: `bike${e}`, draw: (p, light, blink, seed) => kidOnBike(p, w.o, e, ride ? f * 0.2 : 0, light, blink, seed) }));
        blob(out, c, add(GIMLI, bx0 + dx, 0, dz), 1.6);
      }
      if (f >= fr(69.7)) { bang(out, f, fr(69.7), add(GIMLI, 186, 2.2, 4.4), 1.1); bang(out, f, fr(69.85), add(GIMLI, 188.2, 1.95, 2.2), 1.0); }
      break;
    }
    case 18: { // "Nobody died": slides out, passengers cheer on the grass, racers run over
      fx(out, "slide", 300, 600, fxSlide, add(GIMLI, STOPX + 10, 2.4, 3.6), 2.2, 4.4);
      for (let i = 0; i < 12; i++) {
        const x = STOPX + 2 + (i % 6) * 2.4 + hh(i, 2), z = 6.5 + Math.floor(i / 6) * 2.2 + hh(i, 6);
        out.places.push(card(c, W(80 + i, PAX(i * 3 + 1), `gp${i}`), add(GIMLI, x, 0, z), f, { fo: { expr: i % 3 ? "laugh" : "relief_open", look: 0.3 - 0.06 * i,
          wave: i % 2 ? q(0.5 + 0.5 * Math.sin(f * 0.55 + i), 4) : undefined } }));
        blob(out, c, add(GIMLI, x, 0, z));
      }
      break;
    }
    case 19: break; // hero glide
    case 20: { // the van runs dry
      const x = vanX(f), stopped = f >= VAN_STOP;
      if (stopped) {
        out.places.push(card(c, M0, add(ROAD, x + 1.4, 0, 3.6), f, { fo: { expr: f >= VAN_STOP + 20 ? "dazed" : "nervous", look: -0.4, facing: -1 } }));
        out.places.push(card(c, M1, add(ROAD, x + 3.0, 0, 3.0), f, { fo: { expr: "stern", look: -0.6, facing: -1 } }));
        blob(out, c, add(ROAD, x + 1.4, 0, 3.6)); blob(out, c, add(ROAD, x + 3.0, 0, 3.0));
        popFx(out, f, VAN_STOP + 8, "vgauge", 400, 260, (p) => fxVanGauge(p, Math.PI - 0.12), add(ROAD, x + 2.3, 2.7, 3.3), 1.0);
      }
      smoke(out, f, VAN_STOP - 14, add(ROAD, x - 2.6, 0.5, 1.8), 1.4, 28);
      smoke(out, f, VAN_STOP - 4, add(ROAD, x - 2.6, 0.5, 1.8), 1.6, 28);
      break;
    }
  }
  return out;
};
const STOPX = 150;
export const _unused = { pop, easeOut, RIGHT_OUT };
