// Who stands where, wearing what, doing what, frame by frame (engine card sprites from toon.ts). Pure function of (shot, frame).
import * as THREE from "three";
import { Pen, bodyFront, bodySide, fxPuff, fxBurst, fxContact, Outfit, FrontOpts, SideOpts } from "../bridge/toon";
import { Place, FxPlace, Stage } from "../bridge/cast";
import { TOMMY, PAL, JELL, NEIGHBOR, PAINTER, WORKER, SAILOR, FIREMAN, JUDGE, LAWYER, ENGINEER, DAD, OLD_TOMMY } from "./outfits";
import { STREET, KITCHEN, COURT, TANK, TANK_R, SHOP, V3, add, fr, T, clamp01, smooth, shotK, runnerX, POPS, waveAt } from "./story";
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
type Opt = { side?: boolean; mirror?: boolean; fo?: FrontOpts; so?: SideOpts; scale?: number; roll?: number; yaw?: number; noBlob?: boolean };
const card = (c: Cam, w: Who, p: V3, f: number, o: Opt): Place => {
  const sc = o.scale ?? 1, d = c.pos.distanceTo(new THREE.Vector3(p[0], p[1] + 1.1 * sc, p[2])) / sc;
  const [cw, ch, k] = tier(d), light = light2D(c, o.roll ?? 0, !!o.mirror), seed = (w.i % 7) + 1, blink = blinkAt(f, w.i);
  const fo: FrontOpts = { mode: "stand", ...o.fo, blink: o.fo?.blink ?? blink, light, seed }, so: SideOpts = { mode: "stand", ...o.so, blink, light, seed };
  const key = o.side ? `S|${w.ok}|${fkey(so)}` : `F|${w.ok}|${fkey(fo)}`;
  return { key, x: p[0], y: p[1], z: p[2], scale: sc, mirror: !!o.mirror, yaw: o.yaw, roll: o.roll, size: [cw, ch, k],
    draw: (pen) => (o.side ? bodySide(pen, w.o, so) : bodyFront(pen, w.o, fo)) };
};
const CONTACT: Record<LightName, string> = { day: "#8a7a86", golden: "#9a7a86", dusk: "#7a6a86" };
const blob = (out: Stage, c: Cam, p: V3, sc = 1) => {
  const col = CONTACT[c.light];
  out.fx.push({ key: `blob|contact|${col}`, cw: 128, ch: 128, draw: (pen) => fxContact(pen, col), x: p[0], y: p[1] + 0.02, z: p[2], w: 0.55 * sc, h: 0.42 * sc, flat: true, rot: 0 });
};
const fx = (out: Stage, key: string, cw: number, ch: number, draw: (p: Pen) => void, p: V3, w: number, h: number, extra: Partial<FxPlace> = {}) =>
  out.fx.push({ key, cw, ch, draw, x: p[0], y: p[1], z: p[2], w, h, ...extra });
const W = (i: number, o: Outfit, ok: string): Who => ({ i, o, ok });
const person = (out: Stage, c: Cam, w: Who, p: V3, f: number, o: Opt = {}) => {
  out.places.push(card(c, w, p, f, o));
  if (!o.noBlob && Math.abs(p[1]) < 0.2) blob(out, c, [p[0], 0.13 > p[1] ? Math.max(0, p[1]) : p[1], p[2]], o.scale ?? 1);
};
const puff = (out: Stage, f: number, f0: number, p: V3, size = 2.4, dur = 22) => {
  const d = f - f0; if (d < 0 || d >= dur) return; const t = q(d / dur, dur);
  fx(out, `puff|${t}`, 300, 300, (pn) => fxPuff(pn, t), p, size, size, { soft: true });
};
const burst = (out: Stage, f: number, f0: number, p: V3, size = 0.8, col = "#fff1a8") => {
  const d = f - f0; if (d < 0 || d > 3) return; const t = q(d / 3, 3);
  fx(out, `burst|${col}|${t}`, 500, 500, (pn) => fxBurst(pn, t, col, 9, 30, 220), p, size, size, { soft: false });
};
/** a brown splash of molasses thrown up by the wave front */
const splashDraw = (pn: Pen, t: number) => {
  const g = pn.g; g.save(); g.translate(256, 300);
  for (let i = 0; i < 7; i++) { const a = -Math.PI / 2 + (i - 3) * 0.42, r = 40 + 170 * t, s = 22 * (1 - 0.6 * t) * (0.7 + 0.3 * ((i * 37) % 5) / 5);
    const x = Math.cos(a) * r, y = Math.sin(a) * r + 260 * t * t;
    g.fillStyle = "#6a3412"; g.strokeStyle = "#241726"; g.lineWidth = 4; g.beginPath(); g.ellipse(x, y, s, s * 1.15, 0, 0, 7); g.fill(); g.stroke();
    g.fillStyle = "rgba(255,220,170,0.7)"; g.beginPath(); g.ellipse(x - s * 0.35, y - s * 0.4, s * 0.25, s * 0.18, -0.5, 0, 7); g.fill(); }
  g.restore();
};
const splash = (out: Stage, f: number, f0: number, p: V3, size = 3) => {
  const d = f - f0; if (d < 0 || d >= 14) return; const t = q(d / 14, 14);
  fx(out, `splash|${t}`, 512, 512, (pn) => splashDraw(pn, t), p, size, size);
};
/** cold mist drifting over the set molasses */
const mistDraw = (pn: Pen) => { const g = pn.g, gr = g.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, "rgba(235,242,250,0.32)"); gr.addColorStop(1, "rgba(235,242,250,0)"); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); };
const mist = (out: Stage, f: number, x0: number, x1: number, n: number, amt: number) => {
  for (let i = 0; i < n; i++) { const x = x0 + (x1 - x0) * hh(i, 51) + 0.6 * Math.sin(f * 0.02 + i), z = -6 + 14 * hh(i, 52), y = 1.0 + 0.6 * hh(i, 53) + 0.003 * f % 0.5;
    const s = (1.6 + 1.6 * hh(i, 54)) * amt * 0.5; if (s < 0.2) continue;
    fx(out, "mist", 256, 256, mistDraw, [x, y, z], s, s * 0.5, { soft: true }); }
};
/** golden motes for the summer ending */
const moteDraw = (p: Pen) => { const g = p.g, gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, "rgba(255,240,200,0.95)"); gr.addColorStop(0.35, "rgba(255,220,160,0.45)"); gr.addColorStop(1, "rgba(255,210,150,0)"); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); };
const motes = (out: Stage, c: Cam, f: number, n = 16) => {
  for (let i = 0; i < n; i++) {
    const d = 1.6 + 5 * hh(i, 31), sx = (hh(i, 32) - 0.5) * d * 0.7, sy = (hh(i, 33) - 0.5) * d * 1.1;
    const t = f / 30, dx = 0.15 * Math.sin(t * 0.6 + i), dy = 0.1 * Math.sin(t * 0.45 + i * 2) + ((t * 0.05 + hh(i, 34)) % 1) * 0.4;
    const p = c.pos.clone().addScaledVector(c.fwd, d).addScaledVector(c.right, sx + dx).addScaledVector(c.up, sy + dy);
    const sz = 0.02 + 0.03 * hh(i, 35);
    out.fx.push({ key: "mote", cw: 128, ch: 128, draw: moteDraw, x: p.x, y: p.y, z: p.z, w: sz * d, h: sz * d, soft: true });
  }
};
/** a stroll from a to b between f0 and f1 (side view, walking) */
const walker = (out: Stage, c: Cam, w: Who, f: number, a: V3, b: V3, f0: number, f1: number, o: Opt = {}) => {
  const u = clamp01((f - f0) / (f1 - f0)), p: V3 = [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];
  const moving = u > 0 && u < 1, v = new THREE.Vector3(b[0] - a[0], 0, b[2] - a[2]), mirror = v.dot(c.right) < 0;
  if (moving) person(out, c, w, p, f, { ...o, side: true, mirror, so: { mode: "march", phase: q((f * 0.07) % 1, 24), ...o.so } });
  else person(out, c, w, p, f, o);
};

const TOM = W(1, TOMMY, "tom"), P0 = W(2, PAL(0), "p0"), P1 = W(3, PAL(1), "p1"), JE = W(4, JELL, "jell");
const N = (v: number) => W(10 + v, NEIGHBOR(v), `n${v}`);
const PA = (v: number) => W(20 + v, PAINTER, `pa${v}`), WK = W(30, WORKER, "wk"), SA = (v: number) => W(40 + v, SAILOR, `sa${v}`), FM = (v: number) => W(50 + v, FIREMAN, `fm${v}`);
const JU = W(60, JUDGE, "judge"), LA = W(61, LAWYER, "lawyer"), EN = W(62, ENGINEER, "eng"), DA = W(63, DAD, "dad"), OT = W(64, OLD_TOMMY, "old");
/** a point at the foot of the tank, on the street side: a = angle off the front (rad), r = metres out from the wall */
const atTank = (a: number, r: number, y = 0): V3 => [TANK[0] + Math.sin(a) * (TANK_R + r), y, TANK[2] + Math.cos(a) * (TANK_R + r)];
const ST = (x: number, z: number, y = 0): V3 => add(STREET, x, y, z);

/** pedestrians on the January street (cards walking along the sidewalks) */
const crowd = (out: Stage, c: Cam, f: number, n: number, x0: number, x1: number, ki = 0) => {
  for (let i = 0; i < n; i++) {
    const v = (i + ki) % 6, w = N(v + 20 + i), dir = hh(i, 61) < 0.5 ? 1 : -1, z = (hh(i, 62) < 0.5 ? -7.4 : 7.6) + 0.5 * hh(i, 63);
    const x = x0 + (x1 - x0) * hh(i, 64) + dir * ((f * 0.045) % 30);
    walker(out, c, w, f, ST(x, z), ST(x + dir * 4, z), -1, 1e9, {});
  }
};

export const stageAt = (id: number, f: number, c: Cam): Stage => {
  const out: Stage = { places: [], fx: [] };
  const k = shotK(id);
  if (c.light === "golden") motes(out, c, f, 18);
  switch (k) {
    case "hook": case "run": { // the brown wall rolls down the street; a dock worker sprints ahead of it
      const W0 = waveAt(k, f), x = runnerX(f);
      person(out, c, WK, ST(x, 0.6), f, { fo: { mode: "march", phase: q((f * 0.16) % 1, 24), expr: "shock", lift: 90, tilt: -4 } });
      for (let i = 0; i < 5; i++) { const xf = W0.xf + 1 + i * 0.7; splash(out, f, Math.floor(f / 14) * 14 - (i * 3) % 14, ST(xf, 0.4 + (i - 2) * 2.4, W0.hf * 0.85), 3.4); }
      if (k === "hook") { person(out, c, N(1), ST(-22, -7.2), f, { fo: { expr: f > fr(2.4) ? "shock" : "neutral", look: 0.8, facing: 1 } }); person(out, c, N(2), ST(-25, 7.8), f, { fo: { expr: f > fr(2.6) ? "shock" : "neutral", look: 0.8, facing: 1 } }); }
      break;
    }
    case "worst": break; // only the hat and the stuck boot (fx below) on the still goo
    case "tank": { // the grey tank in 1918; Tommy walks by with his bucket
      walker(out, c, TOM, f, atTank(-0.55, 7, 0), atTank(-0.4, 3.2, 0), fr(8.6), fr(10.6), { fo: { prop: "bucket", expr: "smile", look: 0.7 } });
      crowd(out, c, f, 6, -10, 14);
      break;
    }
    case "million": break;
    case "leak": break;
    case "kids": { // Tommy and his pals scoop the leaking molasses off the wall and lick their sticks
      const lick = f >= fr(T.candy);
      person(out, c, TOM, atTank(-0.26, 0.55), f, { fo: { prop: lick ? ["stick", 0.15] : "bucket", expr: lick ? "lick" : "grin", look: -0.4, facing: -1 } });
      person(out, c, P0, atTank(-0.33, 0.9), f, { fo: { prop: ["stick", 0.2 + 0.2 * Math.sin(f * 0.3)], expr: "lick", look: 0.3 } });
      person(out, c, P1, atTank(-0.2, 1.1), f, { fo: { prop: "bucket", expr: "smile", look: -0.6, facing: -1 } });
      break;
    }
    case "neighbors": { // neighbours shaking their fists at the leaking tank
      for (let i = 0; i < 3; i++) person(out, c, N(i), ST(TANK[0] - 11.6 + i * 1.1, TANK[2] + TANK_R + 6.2 - 0.3 * i), f,
        { fo: { expr: i === 1 ? "stern" : "pained", look: 0.4 - 0.4 * i, wave: q(0.6 + 0.4 * Math.sin(f * 0.5 + i), 4) } });
      person(out, c, TOM, atTank(-0.45, 2.6), f, { fo: { prop: "bucket", expr: "nervous", look: -0.8, facing: -1 } });
      break;
    }
    case "jell": { // Arthur Jell strolls past the leak, very pleased; "Not the tank." he doesn't even look
      walker(out, c, JE, f, atTank(-0.62, 1.6), atTank(-0.4, 1.4), fr(22.6), fr(23.9), { fo: { expr: "grin", look: 0.3 } });
      if (f >= fr(23.9)) person(out, c, JE, atTank(-0.4, 1.4), f, { fo: { expr: f >= fr(T.notTank) ? "smile_closed" : "grin", look: 0.5, wave: f >= fr(24.3) ? 0.9 : undefined } });
      break;
    }
    case "paint": { // painters on the ladders, the brown climbs up; close-up: Jell happy, Tommy puzzled at the invisible leak
      const ang = [-0.55, -0.15, 0.25];
      const u = smooth((f - fr(25.0)) / (fr(26.9) - fr(25.0)));
      ang.forEach((a, i) => person(out, c, PA(i), atTank(a, 1.0, Math.min(7.2, 0.4 + 9 * u) * (0.8 + 0.1 * i)), f,
        { noBlob: true, fo: { prop: ["brush", q(0.5 + 0.5 * Math.sin(f * 0.5 + i), 4)], expr: "whistle", look: -0.5, facing: -1 } }));
      if (f >= fr(27.0)) {
        person(out, c, JE, atTank(-0.5, 1.6), f, { fo: { expr: "grin", look: 0.6, facing: 1, wave: 0.7 } });
        person(out, c, TOM, atTank(-0.36, 1.2), f, { fo: { prop: "bucket", expr: "nervous", look: -0.6, facing: -1, headTilt: 6 } });
      }
      break;
    }
    case "jan": person(out, c, TOM, ST(SHOP[0] - 0.6, SHOP[2] + 1.9), f, { fo: { prop: "bucket", expr: "smile", look: 0.4 } }); break;
    case "rivets": { // one rivet after another
      POPS.forEach((p0, i) => { const lx = -0.9 + (i % 3) * 0.05, lz = TANK_R + 0.12, a = -0.26;
        burst(out, f, p0, [TANK[0] + lx * Math.cos(a) + lz * Math.sin(a), 1.8 + i * 0.42, TANK[2] - lx * Math.sin(a) + lz * Math.cos(a)], 0.55); });
      break;
    }
    case "burst": { // the tank opens; people in the street turn around
      const sh = f >= fr(33.15);
      for (let i = 0; i < 4; i++) person(out, c, N(i + 4), ST(4 + i * 3.2, -7.4 + (i % 2) * 15, 0), f, { fo: { expr: sh ? "shock" : "neutral", look: 0.9, facing: 1 } });
      puff(out, f, fr(33.06), ST(TANK[0] - 6, TANK[2] + 13, 4), 9, 26);
      break;
    }
    case "houses": case "rail": case "fire": { // the wave front throws up splashes
      const W0 = waveAt(k, f);
      for (let i = 0; i < 6; i++) splash(out, f, Math.floor((f + i * 5) / 14) * 14 - i * 5, ST(W0.xf + 1.5, -5 + i * 2.6, W0.hf * 0.85), 3);
      if (k === "houses") puff(out, f, fr(34.95), ST(-8, -14, 3), 8, 26);
      if (k === "fire") puff(out, f, fr(37.9), ST(15, 19, 2), 7, 24);
      break;
    }
    case "wait": // Tommy, safe on the crates, looks over the brown street
      person(out, c, TOM, ST(-19.6, 1.6, 1.8), f, { noBlob: true, fo: { prop: "bucket", expr: f >= fr(T.what) ? "dazed" : "nervous", look: -0.5, facing: -1 } });
      break;
    case "honey": { // today: dad pours honey; the fridge one won't let go of the spoon
      person(out, c, DA, add(KITCHEN, -0.9, 0, -0.55), f, { fo: { expr: f >= fr(T.cold) ? "shock" : "smile", look: 0.6, facing: 1, prop: f < fr(44.15) ? "jar" : null } });
      break;
    }
    case "mild": crowd(out, c, f, 4, -20, -8, 4); break;
    case "spread": mist(out, f, -50, 10, 16, smooth((f - fr(50.4)) / 20)); break;
    case "cement": { // a rescuer pokes the goo: the stick stays standing
      person(out, c, FM(0), ST(-25.9, 0.6, -0.32), f, { noBlob: true, fo: { expr: f >= fr(53.0) ? "shock" : "stern", look: 0.6, facing: 1 } });
      mist(out, f, -30, -18, 5, 0.6);
      break;
    }
    case "stuck": { // waist-deep, arms up
      const s = [[-28, -0.8], [-26.4, 1.6], [-29.6, 2.4], [-27.3, -3.2]];
      s.forEach(([x, z], i) => person(out, c, N(i + 8), ST(x, z, -0.55), f, { noBlob: true, fo: { expr: i % 2 ? "pained" : "nervous", look: (hh(i, 3) - 0.5), wave: q(0.5 + 0.4 * Math.sin(f * 0.25 + i * 2), 4) } }));
      mist(out, f, -34, -22, 6, 0.6);
      break;
    }
    case "rescue": { // sailors and firemen knee-deep, the rope to a stuck man
      const step = (i: number) => -0.32 - 0.04 * Math.abs(Math.sin(f * 0.08 + i));
      person(out, c, SA(0), ST(-38.6, 0.2, step(0)), f, { noBlob: true, fo: { expr: "pained", look: 0.7, facing: 1, wave: 0.2 } });
      person(out, c, SA(1), ST(-39.8, -0.7, step(1)), f, { noBlob: true, fo: { expr: "stern", look: 0.6, facing: 1 } });
      person(out, c, FM(1), ST(-37.4, 1.3, step(2)), f, { noBlob: true, fo: { expr: "pained", look: 0.8, facing: 1, wave: 0.35 } });
      person(out, c, N(12), ST(-34.1, 0.4, -0.6), f, { noBlob: true, fo: { expr: "nervous", look: -0.8, facing: -1, wave: q(0.5 + 0.3 * Math.sin(f * 0.3), 4) } });
      mist(out, f, -46, -30, 6, 0.6);
      break;
    }
    case "court": { // the company's lawyer points at his placard; Jell nods in the witness box
      person(out, c, LA, add(COURT, -3.9, 0, 1.6), f, { fo: { expr: f >= fr(T.anarchists) ? "grin" : "stern", look: -0.8, facing: -1, wave: 0.95 } });
      person(out, c, JE, add(COURT, -3.0, 0.15, -0.4), f, { fo: { expr: "smile_closed", look: 0.3 } });
      person(out, c, JU, add(COURT, 1.0, 0.75, -2.8), f, { noBlob: true, fo: { expr: "stern", look: -0.4 } });
      break;
    }
    case "judge": { // gavel down, then the evidence
      const hit = f >= fr(62.4) && f < fr(62.4) + 4;
      person(out, c, JU, add(COURT, 1.0, 0.75, -2.8), f, { noBlob: true, fo: { expr: f >= fr(T.tankJ) ? "stern" : "neutral", look: 0.2, prop: ["gavel", hit ? 1 : f >= fr(61.9) ? 0.1 : 0.4] } });
      if (f >= fr(62.4)) burst(out, f, fr(62.4), add(COURT, 1.5, 1.95, -2.4), 0.8);
      break;
    }
    case "stamp": { // the engineer behind the desk
      person(out, c, EN, add(COURT, 8.5, 0, 0.9), f, { fo: { expr: f >= fr(66.4) ? "smile_closed" : "stern", look: 0, wave: f >= fr(66.6) ? 0.4 : undefined } });
      if (f >= fr(66.1)) burst(out, f, fr(66.1), add(COURT, 6.8, 0.9, 2.35), 0.7, "#ffd0c0");
      break;
    }
    case "those": break; // the plaque on the wall, summer light
    case "smell": { // summer: kids play, old Tommy on the bench sniffs the air... and smiles
      for (let i = 0; i < 3; i++) walker(out, c, W(70 + i, PAL(i), `kp${i}`), f, ST(-30 + i * 1.5, -5.6 + i * 0.4), ST(-14 + i * 1.5, -5.4 + i * 0.4), fr(68.97) + i * 6, fr(72.5) + i * 6);
      const sniff = f >= fr(72.9), done = f >= fr(T.smelled);
      person(out, c, OT, ST(-22.6, -4.55), f, { fo: { mode: "sit", expr: done ? "smile" : sniff ? "relief" : "neutral", look: 0.1, headTilt: sniff && !done ? -7 : 0,
        blink: done && f >= fr(74.1) && f < fr(74.1) + 5 ? 1 : undefined } });
      break;
    }
  }
  return out;
};
