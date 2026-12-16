// Who stands where, wearing what, doing what, frame by frame: the cast and the rabbits as engine card sprites
// (bodyFront / bodySide from toon.ts, rabbit / duck from critters.ts). Pure function of (shot, frame).
import * as THREE from "three";
import { Pen, bodyFront, bodySide, fxContact, Outfit, FrontOpts, SideOpts } from "../bridge/toon";
import { Place, FxPlace, Stage } from "../bridge/cast";
import { NAPOLEON, NAPOLEON_GUN, NAPOLEON_SIDE, NAPOLEON_SIDE_GUN, BERTHIER, GRENADIER, COURTIER, TSAR, FARMER, REDCOAT, DUCKGUY } from "./outfits";
import { rabbit, duck, breadBag, RabbitPose } from "./critters";
import { PARK, TILSIT, FARM, POND, WATERLOO, V3, add, fr, clamp01, easeOut, smooth, NAP_SPOT, TABLE, CARRIAGE, CAGES, OPEN_AT, napWalkX, napRun } from "./story";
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
type Opt = { side?: boolean; mirror?: boolean; fo?: FrontOpts; so?: SideOpts; scale?: number; roll?: number; yaw?: number };
const card = (c: Cam, w: Who, p: V3, f: number, o: Opt): Place => {
  const sc = o.scale ?? 1, d = c.pos.distanceTo(new THREE.Vector3(p[0], p[1] + 1.1 * sc, p[2])) / sc;
  const [cw, ch, k] = tier(d), light = light2D(c, o.roll ?? 0, !!o.mirror), seed = (w.i % 7) + 1, blink = blinkAt(f, w.i);
  const fo: FrontOpts = { mode: "stand", ...o.fo, blink, light, seed }, so: SideOpts = { mode: "stand", ...o.so, blink, light, seed };
  const key = o.side ? `S|${w.ok}|${fkey(so)}` : `F|${w.ok}|${fkey(fo)}`;
  return { key, x: p[0], y: p[1], z: p[2], scale: sc, mirror: !!o.mirror, yaw: o.yaw, roll: o.roll, size: [cw, ch, k],
    draw: (pen) => (o.side ? bodySide(pen, w.o, so) : bodyFront(pen, w.o, fo)) };
};
const CONTACT: Record<LightName, string> = { day: "#7d7fa6", golden: "#9a86a6", dusk: "#7a6a86" };
const blob = (out: Stage, c: Cam, p: V3, sc = 1) => {
  const col = CONTACT[c.light];
  out.fx.push({ key: `blob|contact|${col}`, cw: 128, ch: 128, draw: (pen) => fxContact(pen, col), x: p[0], y: p[1] + 0.02, z: p[2], w: 0.55 * sc, h: 0.42 * sc, flat: true, rot: 0 });
};
const fx = (out: Stage, key: string, cw: number, ch: number, draw: (p: Pen) => void, p: V3, w: number, h: number, extra: Partial<FxPlace> = {}) =>
  out.fx.push({ key, cw, ch, draw, x: p[0], y: p[1], z: p[2], w, h, ...extra });
const W = (i: number, o: Outfit, ok: string): Who => ({ i, o, ok });

// ---------------- rabbits ----------------
const RS = 0.42; // rabbit card scale: ~0.33 m tall
/** one rabbit card at p; vel = world motion (picks side vs front view and the mirror) */
const bunny = (out: Stage, c: Cam, i: number, p: V3, f: number, o: Partial<RabbitPose> & { vel?: V3; scale?: number; noBlob?: boolean } = {}) => {
  const sc = o.scale ?? RS;
  let view: "front" | "side" = o.view ?? "front", mirror = false;
  if (o.vel && !o.view) {
    const v = new THREE.Vector3(...o.vel), sx = v.dot(c.right), toCam = -v.dot(c.fwd);
    if (Math.abs(sx) > Math.abs(toCam) * 0.8) { view = "side"; mirror = sx < 0; }
  }
  const d = c.pos.distanceTo(new THREE.Vector3(p[0], p[1] + 0.2, p[2])) / sc;
  const [cw, ch, k] = tier(d * 0.6), light = light2D(c, 0, mirror), blink = blinkAt(f, 200 + i);
  const pose: RabbitPose = { view, hop: q(o.hop ?? 0, 8), fur: o.fur ?? i % 5, mood: o.mood ?? "cute", blink: blink > 0.7 ? 1 : 0, light, look: o.look ?? 0 };
  out.places.push({ key: `R|${fkey(pose)}`, x: p[0], y: p[1], z: p[2], scale: sc, mirror, size: [cw, ch, k],
    draw: (pen) => { pen.g.save(); pen.g.translate(0, 415); rabbit(pen, pose); pen.g.restore(); } });
  if (!o.noBlob && p[1] < 0.05 && d < 40) blob(out, c, [p[0], 0, p[2]], sc * 1.2);
};
/** a rabbit running from a to b (start frame f0, dur frames), hopping on the way, then idling */
const runner = (out: Stage, c: Cam, i: number, f: number, a: V3, b: V3, f0: number, dur: number, mood: RabbitPose["mood"] = "hungry", hopRate = 0.11) => {
  if (f < f0) { bunny(out, c, i, a, f, { mood: "cute", hop: 0 }); return; }
  const u = clamp01((f - f0) / dur), e = u, p: V3 = [a[0] + (b[0] - a[0]) * e, 0, a[2] + (b[2] - a[2]) * e];
  const moving = u < 1, ph = moving ? ((f - f0) * hopRate + hh(i, 2)) % 1 : (((f - f0) * 0.05 + hh(i, 4)) % 1) * 0.25;
  p[1] = moving ? 0.18 * Math.sin(ph * Math.PI) : 0;
  bunny(out, c, i, p, f, { hop: moving ? ph : 0, mood, vel: moving ? [b[0] - a[0], 0, b[2] - a[2]] : undefined, look: 0 });
};
/** the first wave: rabbits pour out of the open cages and run to Napoleon's feet */
const firstWave = (out: Stage, c: Cam, f: number, t0 = OPEN_AT, n = 40, near = 0.55) => {
  for (let i = 0; i < n; i++) {
    const cg = CAGES[i % CAGES.length], a: V3 = [cg[0] + (hh(i, 1) - 0.5) * 0.6, 0, cg[2] + 0.5];
    const ang = i * 2.39996, r = near + (i % 6) * 0.22 + hh(i, 3) * 0.2;
    const b: V3 = [NAP_SPOT[0] + Math.cos(ang) * r, 0, NAP_SPOT[2] - 0.2 + Math.sin(ang) * r * 0.7];
    runner(out, c, i, f, a, b, t0 + 6 + Math.floor(i / CAGES.length) * 7 + (i % 3) * 2, 40 + (i % 4) * 8);
  }
};
/** the flood: hundreds more pour in from the woods on every side */
const flood = (out: Stage, c: Cam, f: number, t0: number, n = 140) => {
  for (let i = 0; i < n; i++) {
    const side = hh(i, 7), a: V3 = side < 0.6 ? [-30 + 60 * hh(i, 8), 0, -24 - 4 * hh(i, 9)] : [(side < 0.8 ? -1 : 1) * (26 + 4 * hh(i, 5)), 0, -18 + 30 * hh(i, 6)];
    const ang = i * 2.39996, r = 1.2 + 4.2 * Math.sqrt(hh(i, 11));
    const b: V3 = [NAP_SPOT[0] + Math.cos(ang) * r, 0, NAP_SPOT[2] + Math.sin(ang) * r * 0.8];
    runner(out, c, 100 + i, f, a, b, t0 + Math.floor(hh(i, 12) * 30), 70 + Math.floor(hh(i, 13) * 40), "hungry", 0.13);
  }
};

const NAP = W(1, NAPOLEON, "nap"), NAPG = W(1, NAPOLEON_GUN, "napg"), NAPS = W(1, NAPOLEON_SIDE, "naps"), NAPSG = W(1, NAPOLEON_SIDE_GUN, "napsg");
const BER = W(2, BERTHIER, "ber"), TS = W(3, TSAR, "tsar");
const G0 = W(4, GRENADIER(0), "gr0"), G1 = W(5, GRENADIER(1), "gr1");
const C0 = W(6, COURTIER(0), "co0"), C1 = W(7, COURTIER(1), "co1"), C2 = W(8, COURTIER(2), "co2");
const F0 = W(9, FARMER(0), "fa0"), F1 = W(10, FARMER(1), "fa1");
const GUY = W(11, DUCKGUY, "guy");
const NS = 0.86; // Napoleon is a head shorter than everyone

/** the picnic party: seated courtiers behind the table, Berthier standing at the end */
const picnic = (out: Stage, c: Cam, f: number, mood: "happy" | "laugh" | "secret", berExpr: FrontOpts) => {
  const [tx, , tz] = TABLE;
  const seat = (w: Who, dx: number, e: FrontOpts) => out.places.push(card(c, w, [tx + dx, 0.38, tz - 0.95], f, { fo: { mode: "sit", ...e } }));
  const ex = (k: number) => mood === "laugh" ? (k % 2 ? "laugh" : "grin") : mood === "secret" ? (k === 1 ? "nervous" : "whistle") : (k % 2 ? "smile" : "grin");
  seat(C0, -1.5, { expr: ex(0) as never, look: mood === "secret" ? -0.8 : 0.3, facing: 1 });
  seat(C1, -0.5, { expr: ex(1) as never, look: mood === "secret" ? 0.8 : 0.1 });
  seat(C2, 1.5, { expr: ex(2) as never, look: mood === "secret" ? 0.9 : -0.3, facing: -1 });
  out.places.push(card(c, BER, [tx + 2.9, 0, tz + 0.2], f, { fo: berExpr }));
  blob(out, c, [tx + 2.9, 0, tz + 0.2]);
};

export const stageAt = (id: number, f: number, c: Cam): Stage => {
  const out: Stage = { places: [], fx: [] };
  switch (id) {
    case 1: { // hook: proud emperor; the charge comes from behind him
      const shock = f >= fr(3.4);
      out.places.push(card(c, NAP, NAP_SPOT, f, { scale: NS, fo: { expr: shock ? "shock" : "stern", look: shock ? -0.2 : 0, headTilt: shock ? -4 : 0 } }));
      blob(out, c, NAP_SPOT, NS);
      firstWave(out, c, f, fr(2.6), 34, 0.6);
      break;
    }
    case 2: { // Tilsit: two emperors on the raft, then the hero low angle
      const P = TILSIT, meet = f >= fr(9.5);
      out.places.push(card(c, NAP, add(P, -0.6, 0.25, 0.6), f, { scale: NS, fo: { expr: f >= fr(10.84) ? "grin" : "smile_closed", facing: meet ? 1 : 0, look: meet ? 0.6 : 0 } }));
      out.places.push(card(c, TS, add(P, 0.7, 0.25, 0.6), f, { fo: { expr: "smile", facing: meet ? -1 : 0, look: meet ? -0.6 : 0, wave: meet ? q(0.5 + 0.5 * Math.sin(f * 0.35), 4) : undefined } }));
      for (const [w, x, z] of [[G0, -5.5, -5.5], [G1, 5.5, -5.5], [W(12, GRENADIER(2), "gr2"), -5.5, 5], [W(13, GRENADIER(3), "gr3"), 5.5, 5]] as const) out.places.push(card(c, w, add(P, x, 0.25, z), f, { fo: { expr: "stern" } }));
      for (let i = 0; i < 18; i++) { const s = i % 2 ? 1 : -1; out.places.push(card(c, W(30 + i, COURTIER(i), `bank${i % 6}`), add(P, -30 + (i >> 1) * 7, 0.2, s * 44), f, { fo: { expr: "smile", wave: i % 3 ? undefined : q(0.5 + 0.5 * Math.sin(f * 0.3 + i), 4) } })); }
      break;
    }
    case 3: picnic(out, c, f, "happy", { expr: f >= fr(15.8) ? "grin" : "smile", look: -0.5, facing: -1, wave: f >= fr(15.8) ? q(0.5 + 0.5 * Math.sin(f * 0.3), 4) : undefined });
      out.places.push(card(c, NAP, [TABLE[0] + 0.5, 0.38, TABLE[2] - 0.95], f, { scale: NS, fo: { mode: "sit", expr: f >= fr(17.2) ? "grin" : "smile_closed", look: 0.2 } }));
      break;
    case 4: { // the empty field: Berthier searches
      const look = f < fr(21.3) ? Math.sin((f - fr(20.1)) * 0.12) : f < fr(22.3) ? -0.8 : 0.8;
      out.places.push(card(c, BER, add(PARK, 0, 0, 1.5), f, { fo: { expr: f >= fr(21.8) ? "nervous" : "neutral", look, facing: look > 0.3 ? 1 : look < -0.3 ? -1 : 0, headTilt: f >= fr(22.6) ? 8 : 0 } }));
      blob(out, c, add(PARK, 0, 0, 1.5));
      break;
    }
    case 5: { // the farm: Berthier pays, the cart is full of rabbits
      const P = FARM;
      out.places.push(card(c, BER, add(P, 2.5, 0, -0.3), f, { fo: { expr: "grin", look: -0.6, facing: -1, wave: f >= fr(25.0) ? 0.6 : undefined } }));
      out.places.push(card(c, F0, add(P, -2.2, 0, 1.6), f, { fo: { expr: f >= fr(25.3) ? "laugh" : "grin", look: 0.6, facing: 1 } }));
      out.places.push(card(c, F1, add(P, -3.4, 0, 0.4), f, { fo: { expr: "smile", look: 0.5 } }));
      for (const p of [add(P, 2.5, 0, -0.3), add(P, -2.2, 0, 1.6), add(P, -3.4, 0, 0.4)]) blob(out, c, p);
      const crates: V3[] = [[-1, 0.85, -0.45], [0, 0.85, -0.45], [1, 0.85, -0.45], [-0.5, 1.5, -0.45], [0.5, 1.5, -0.45], [-1, 0.85, 0.45], [0, 0.85, 0.45], [1, 0.85, 0.45]];
      crates.forEach((k, j) => { for (let m = 0; m < 2; m++) bunny(out, c, j * 2 + m, add(P, k[0] - 0.18 + m * 0.36, k[1] + 0.5 + 0.03 * Math.sin(f * 0.2 + j + m), k[2]), f, { scale: 0.34, noBlob: true, mood: "cute", look: m ? 0.5 : -0.5, hop: 0 }); });
      break;
    }
    case 6: { // the cages around the field, guards by them
      out.places.push(card(c, G0, add(PARK, -9.5, 0, -2), f, { fo: { expr: "stern", look: 0.4 } }));
      out.places.push(card(c, G1, add(PARK, 3.5, 0, -8.5), f, { fo: { expr: "stern", look: -0.4 } }));
      blob(out, c, add(PARK, -9.5, 0, -2)); blob(out, c, add(PARK, 3.5, 0, -8.5));
      break;
    }
    case 7: { // Napoleon walks out with his gun; the cages open
      const x = napWalkX(f), walking = f < fr(31.7);
      if (walking) out.places.push(card(c, NAPSG, [x, 0, NAP_SPOT[2]], f, { scale: NS, side: true, so: { mode: "march", phase: (f / 16) % 1, expr: "stern", stride: 0.7 } }));
      else out.places.push(card(c, NAPG, NAP_SPOT, f, { scale: NS, fo: { expr: f >= OPEN_AT + 8 ? "grin" : "stern", look: -0.2 } }));
      blob(out, c, [x, 0, NAP_SPOT[2]], NS);
      out.places.push(card(c, BER, add(PARK, -11.5, 0, 2.5), f, { fo: { expr: "grin", look: 0.6, facing: 1 } })); blob(out, c, add(PARK, -11.5, 0, 2.5));
      firstWave(out, c, f, OPEN_AT, 24);
      break;
    }
    case 8: { // the charge, seen from the grass, then the emperor's face
      out.places.push(card(c, NAPG, NAP_SPOT, f, { scale: NS, fo: { expr: f >= fr(35.4) ? "shock" : "grin", look: 0, headTilt: f >= fr(35.4) ? -5 : 0 } }));
      blob(out, c, NAP_SPOT, NS);
      firstWave(out, c, f, OPEN_AT, 40);
      break;
    }
    case 9: picnic(out, c, f, "laugh", { expr: "laugh", look: 0.6, facing: 1 }); break;
    case 10: { // a few hundred more
      out.places.push(card(c, NAPG, NAP_SPOT, f, { scale: NS, fo: { expr: "shock", look: 0 } }));
      firstWave(out, c, f, OPEN_AT, 40);
      flood(out, c, f, fr(38.9), 150);
      break;
    }
    case 11: { // on his boots, at his legs; the guards try to shoo them; nothing works
      const P = NAP_SPOT, late = f >= fr(45.72);
      out.places.push(card(c, NAP, P, f, { scale: NS, fo: { expr: late ? "dazed" : f >= fr(43.2) ? "pained" : "shock", look: 0, headTilt: 4 * Math.sin(f * 0.4) } }));
      blob(out, c, P, NS);
      // ring at his feet
      for (let i = 0; i < 14; i++) { const a = i * 2.39996, r = 0.45 + (i % 4) * 0.2; bunny(out, c, i, [P[0] + Math.cos(a) * r, 0, P[2] + 0.1 + Math.abs(Math.sin(a)) * r * 0.6], f, { mood: "hungry", hop: ((f * 0.06 + i * 0.3) % 1) * 0.3, look: Math.cos(a) * -0.6 }); }
      // climbers on the boots (in front of his legs), rising as the line goes on
      const climb = clamp01((f - fr(41.1)) / 40), n = f >= fr(45.72) ? 6 : f >= fr(42.2) ? 4 : 2;
      for (let i = 0; i < n; i++) {
        const s = i % 2 ? 1 : -1, y = (0.05 + 0.28 * Math.floor(i / 2)) * (0.6 + 0.4 * climb) + 0.02 * Math.sin(f * 0.5 + i);
        bunny(out, c, 50 + i, [P[0] + s * 0.13, y, P[2] + 0.18 + 0.02 * i], f, { mood: "hungry", hop: 0.15, noBlob: true, look: -s * 0.4, scale: 0.38 });
      }
      // jumpers: arcs at his legs from "jump at his legs"
      if (f >= fr(42.3)) for (let i = 0; i < 5; i++) { const t = ((f - fr(42.3)) / 16 + i * 0.37) % 1, s = i % 2 ? 1 : -1; bunny(out, c, 60 + i, [P[0] + s * (0.75 - 0.5 * t), 0.75 * Math.sin(t * Math.PI), P[2] + 0.35], f, { mood: "hungry", hop: t, vel: [-s, 0, 0], noBlob: true }); }
      // the guards trying to shoo them: arms flailing
      if (f >= fr(43.6)) for (const [w, x] of [[G0, -1.6], [G1, 1.7]] as const) {
        out.places.push(card(c, w, [P[0] + x, 0, P[2] - 0.4], f, { fo: { expr: late ? "nervous" : "stern", wave: q(0.5 + 0.5 * Math.sin(f * 0.9 + x), 4), facing: x < 0 ? 1 : -1, look: x < 0 ? 0.6 : -0.6 } }));
        blob(out, c, [P[0] + x, 0, P[2] - 0.4]);
      }
      if (late) flood(out, c, f, fr(44.0), 60);
      break;
    }
    case 12: { // "Wait, why would a rabbit attack an emperor?"
      bunny(out, c, 7, [0.2, 0, 6.2], f, { mood: "cute", hop: 0, look: 0, scale: 0.5 });
      out.places.push(card(c, NAP, NAP_SPOT, f, { scale: NS, fo: { expr: "dazed", look: 0.2 } }));
      for (let i = 0; i < 10; i++) { const a = i * 2.39996, r = 0.6 + (i % 4) * 0.3; bunny(out, c, 80 + i, [Math.cos(a) * r, 0, NAP_SPOT[2] + Math.sin(a) * r * 0.6], f, { mood: "hungry", hop: 0 }); }
      break;
    }
    case 13: { // duck pond: the bag opens, the ducks swarm
      const P = POND, open = f >= fr(51.2), panic = f >= fr(54.8);
      out.places.push(card(c, GUY, add(P, 0, 0, 2), f, { fo: { expr: panic ? "shock" : open ? "smile" : "neutral", look: panic ? -0.3 : 0.2, wave: open && !panic ? 0.35 : undefined } }));
      blob(out, c, add(P, 0, 0, 2));
      if (open) fx(out, "bread", 400, 400, breadBag, add(P, 0.32, 1.05, 2.15), 0.34, 0.34);
      for (let i = 0; i < 10; i++) {
        const a: V3 = add(P, -6 + 12 * hh(i, 1), 0, -9 - 3 * hh(i, 2)), ang = i * 2.39996, r = 0.7 + (i % 3) * 0.35;
        const b: V3 = add(P, Math.cos(ang) * r, 0, 2.2 + Math.sin(ang) * r * 0.6);
        const u = clamp01((f - fr(53.2) - i * 3) / (40 + (i % 3) * 8)), p: V3 = [a[0] + (b[0] - a[0]) * easeOut(u), 0, a[2] + (b[2] - a[2]) * easeOut(u)];
        const vx = (b[0] - a[0]) * c.right.x + (b[2] - a[2]) * c.right.z, mirror = vx < 0, flap = q(Math.abs(Math.sin(f * 0.5 + i)) * (u > 0 && u < 1 ? 1 : 0.15), 4);
        const quack = u >= 1 && Math.floor(f / 5 + i) % 3 === 0, fem = i % 3 === 0, sc = 0.42;
        const d = c.pos.distanceTo(new THREE.Vector3(...p)) / sc, [cw, ch, k] = tier(d * 0.6), light = light2D(c, 0, mirror), bl = blinkAt(f, 300 + i);
        out.places.push({ key: `D|${flap}|${quack}|${fem}|${q(light, 8)}|${bl > 0.7}`, x: p[0], y: p[1], z: p[2], scale: sc, mirror, size: [cw, ch, k],
          draw: (pen) => { pen.g.save(); pen.g.translate(0, 415); duck(pen, flap, quack, bl, light, fem); pen.g.restore(); } });
        blob(out, c, p, sc * 1.4);
      }
      break;
    }
    case 14: { // the farm pen: fed every day... and not today
      const P = FARM, empty = f >= fr(59.6);
      if (!empty) { out.places.push(card(c, F1, add(P, 7.6, 0, -3.8), f, { fo: { expr: "smile", look: -0.4, facing: -1, wave: 0.3 } })); blob(out, c, add(P, 7.6, 0, -3.8)); }
      for (let i = 0; i < 7; i++) {
        const a = i * 2.39996, r = 0.55 + (i % 3) * 0.32, p: V3 = add(P, 6 + Math.cos(a) * r * 1.4, 0, -1.6 + Math.sin(a) * r);
        bunny(out, c, 120 + i, p, f, { mood: empty ? "hungry" : "cute", hop: empty ? 0 : ((f * 0.05 + i * 0.3) % 1) * 0.2, look: empty ? (6.9 - p[0]) * 0.3 : Math.cos(a) * -0.5 });
      }
      if (!empty) for (let k = 0; k < 3; k++) fx(out, "carrot", 300, 300, (p) => { p.poly([[150, 280], [120, 80], [180, 80]], "#f08a2c", 9); p.stroke([[140, 80], [120, 20]], 12, "#3f9a4a"); p.stroke([[160, 80], [175, 18]], 12, "#3f9a4a"); }, add(P, 5.85 + k * 0.15, 0.13, -1.6 + k * 0.08), 0.22, 0.22);
      break;
    }
    case 15: { // the retreat to the carriage, rabbits in pursuit and in through the window
      const r = napRun(f), P = PARK;
      if (!r.inside) {
        const running = f >= fr(64.3);
        if (running) out.places.push(card(c, NAPS, [r.x, 0, r.z], f, { scale: NS, side: true, so: { mode: "march", phase: (f / 9) % 1, expr: "shock", stride: 1.2, stomp: 1.3 } }));
        else out.places.push(card(c, NAP, NAP_SPOT, f, { scale: NS, fo: { expr: "dazed", look: 0.5, facing: 1 } }));
        blob(out, c, [r.x, 0, r.z], NS);
      }
      for (let i = 0; i < 16; i++) { // chasers a little behind him
        const lag = 6 + i * 3, rr = napRun(f - lag), off = (hh(i, 3) - 0.5) * 1.2;
        const ph = ((f * 0.13) + hh(i, 2)) % 1, moving = f - lag > fr(64.3) && f - lag < fr(65.95);
        bunny(out, c, 140 + i, [rr.x - 0.8 + off * 0.3, moving ? 0.15 * Math.sin(ph * Math.PI) : 0, rr.z + off], f, { mood: "hungry", hop: moving ? ph : 0, vel: moving ? [1, 0, 0.5] : undefined });
      }
      // four rabbits leap up into the carriage window, one after another
      const win: V3 = add(P, CARRIAGE[0] + 0.85, 1.6, CARRIAGE[2] + 0.95);
      [fr(66.8), fr(67.2), fr(67.6), fr(68.0)].forEach((t0, k) => {
        const t = (f - t0) / 12;
        if (t < 0 || t > 1) return;
        const a: V3 = add(P, CARRIAGE[0] - 0.4 + k * 0.3, 0, CARRIAGE[2] + 1.9);
        bunny(out, c, 170 + k, [a[0] + (win[0] - a[0]) * t, (win[1] + 0.2) * Math.sin(t * Math.PI * 0.62) / Math.sin(Math.PI * 0.62), a[2] + (win[2] - a[2]) * t], f, { mood: "hungry", hop: 0.4, vel: [1, 0, 0], noBlob: true });
      });
      break;
    }
    case 16: picnic(out, c, f, "secret", { expr: "nervous", look: -0.7, facing: -1, headTilt: -6 }); break;
    case 17: { // Waterloo at dusk: the emperor trudges to the carriage, the redcoats keep their distance
      const P = WATERLOO;
      out.places.push(card(c, NAP, add(P, 0.4, 0, 1.5), f, { scale: NS, fo: { expr: "pained", look: 0.5, facing: 1, headTilt: 6 } }));
      blob(out, c, add(P, 0.4, 0, 1.5), NS);
      for (let i = 0; i < 6; i++) { const p = add(P, 1.7 + (i % 3) * 0.55, 0, 2.9 - Math.floor(i / 3) * 0.9 - (i % 3) * 0.15); out.places.push(card(c, W(60 + i, REDCOAT(i), `rc${i % 4}`), p, f, { fo: { expr: f >= fr(74.7) ? (i % 2 ? "smile_closed" : "stern") : "stern", look: -0.3 } })); blob(out, c, p); }
      if (f >= fr(75.0)) { const s = smooth((f - fr(75.0)) / 8); bunny(out, c, 199, add(P, -0.85, 1.45 + 0.28 * s, 0.98), f, { mood: "cute", hop: 0, look: 0.4, scale: 0.36, noBlob: true }); }
      break;
    }
  }
  return out;
};
export const _u = { bodySide, NAPOLEON_SIDE_GUN, smooth };
