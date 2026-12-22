// Who stands where, wearing what, doing what, frame by frame (engine card sprites from toon.ts). Pure function of (shot, frame).
import * as THREE from "three";
import { Pen, INK, bodyFront, bodySide, fxPuff, fxBurst, fxContact, fxSplash, Outfit, FrontOpts, SideOpts, Expr } from "../bridge/toon";
import { Place, FxPlace, Stage } from "../bridge/cast";
import { FISHER, CREW, FOREMAN, MINER, SPARK } from "./outfits";
import { LAKE, CUT, MINE, SHAFT, DEEP, COFFEE, DK, WL, V3, add, fr, clamp01, smooth, shotK, runX, cageY, POPS, FPS, lakeAt, waterY } from "./story";
import { boatAt, LINE_TIP } from "./anim";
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
const CONTACT: Record<LightName, string> = { day: "#7a7a76", golden: "#9a7a86", storm: "#5f6a72", mine: "#8a8494", deep: "#2a4a5a" };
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
export const walker = (out: Stage, c: Cam, w: Who, f: number, a: V3, b: V3, f0: number, f1: number, o: Opt = {}) => {
  const u = clamp01((f - f0) / (f1 - f0)), p: V3 = [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];
  const moving = u > 0 && u < 1, v = new THREE.Vector3(b[0] - a[0], 0, b[2] - a[2]), mirror = v.dot(c.right) < 0;
  if (moving) person(out, c, w, p, f, { ...o, side: true, mirror, so: { mode: "march", phase: q((f * 0.07) % 1, 24), ...o.so } });
  else person(out, c, w, p, f, o);
};


// ---------------- effects of this film ----------------
/** a proper splash (engine art), s metres wide, sitting on the water at p */
const splash = (out: Stage, f: number, f0: number, p: V3, s: number, dur = 18, mud = false) => { const d = f - f0; if (d < 0 || d >= dur) return; const t = q((d + 1) / dur, dur); fx(out, `spl|${mud}|${t}`, 800, 800, (pn) => { fxSplash(pn, t); if (mud) { pn.g.globalCompositeOperation = "source-atop"; pn.g.fillStyle = "rgba(196,170,112,0.62)"; pn.g.fillRect(0, 0, 800, 800); } }, [p[0], p[1] + s * 0.36, p[2]], s, s); };
/** a freshwater drum, nose to the right */
const fishDraw = (pn: Pen, body: string, belly: string, wag: number) => {
  const g = pn.g; g.save(); g.translate(256, 128); g.lineJoin = "round"; g.strokeStyle = INK; g.lineWidth = 7;
  const tail = () => { g.beginPath(); g.moveTo(-120, 0); g.quadraticCurveTo(-170, -20 + wag * 30, -214, -66 + wag * 40); g.quadraticCurveTo(-190, wag * 40, -214, 62 + wag * 40); g.quadraticCurveTo(-170, 22 + wag * 30, -120, 0); g.closePath(); };
  g.fillStyle = body; tail(); g.fill(); g.stroke(); g.beginPath(); g.moveTo(-60, -52); g.quadraticCurveTo(-10, -112, 62, -62); g.closePath(); g.fill(); g.stroke();
  const b = () => { g.beginPath(); g.moveTo(-136, 0); g.bezierCurveTo(-70, -84, 90, -92, 190, 4); g.bezierCurveTo(110, 82, -60, 78, -136, 0); g.closePath(); };
  b(); g.fill(); g.save(); b(); g.clip(); g.fillStyle = belly; g.beginPath(); g.ellipse(20, 76, 190, 62, 0, 0, 7); g.fill(); g.strokeStyle = "rgba(36,23,38,0.28)"; g.lineWidth = 5; for (let i = 0; i < 4; i++) for (let j = -1; j < 2; j++) { g.beginPath(); g.arc(-70 + i * 40 + (j ? 0 : 20), j * 24 - 6, 13, -1.2, 1.2); g.stroke(); } g.restore();
  g.strokeStyle = INK; g.lineWidth = 7; b(); g.stroke(); g.beginPath(); g.arc(96, 0, 46, 2.2, 4.1); g.stroke(); g.fillStyle = "#fff"; g.lineWidth = 4; g.beginPath(); g.arc(134, -18, 15, 0, 7); g.fill(); g.stroke(); g.fillStyle = INK; g.beginPath(); g.arc(138, -17, 7, 0, 7); g.fill();
  g.beginPath(); g.moveTo(164, 22); g.quadraticCurveTo(150, 30, 138, 26); g.stroke(); g.fillStyle = body; g.beginPath(); g.moveTo(40, 14); g.quadraticCurveTo(0, 60 + wag * 10, -26, 40); g.closePath(); g.fill(); g.stroke(); g.restore();
};
const fish = (out: Stage, f: number, i: number, p: V3, s: number, rot = 0, flip = false) => { const w = q(Math.sin(f * 0.55 + i * 2), 3), c = [["#7f9a6a", "#e9e2c0"], ["#c98a4a", "#f4e4bc"], ["#5f8fa0", "#dfeae2"]][i % 3]; fx(out, `fish|${i % 3}|${w}|${flip}`, 512, 256, (pn) => { if (flip) { pn.g.translate(512, 0); pn.g.scale(-1, 1); } fishDraw(pn, c[0], c[1], w); }, p, s, s / 2, { rot }); };
/** bubbles breaking the surface / rising */
const bubDraw = (pn: Pen) => { const g = pn.g; g.fillStyle = "rgba(225,248,252,0.55)"; g.strokeStyle = "rgba(255,255,255,0.95)"; g.lineWidth = 9; g.beginPath(); g.arc(64, 64, 52, 0, 7); g.fill(); g.stroke(); g.fillStyle = "#fff"; g.beginPath(); g.ellipse(46, 44, 13, 8, -0.7, 0, 7); g.fill(); };
const bubble = (out: Stage, p: V3, s: number) => fx(out, "bub", 128, 128, bubDraw, p, s, s);
const steamDraw = (pn: Pen) => { const g = pn.g, gr = g.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, "rgba(255,255,255,0.2)"); gr.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); };
const steam = (out: Stage, p: V3, s: number) => fx(out, "steam", 256, 256, steamDraw, p, s, s, { soft: true });
/** spray thrown up around the throat of the whirlpool */
const spray = (out: Stage, f: number, k: string, n: number) => { const W0 = lakeAt(k, f); for (let i = 0; i < n; i++) { const r = 7 + 13 * hh(i, 71), th = hh(i, 72) * 6.28 - f * 0.03 * (12 / r), u = ((f / 26 + hh(i, 73)) % 1); steam(out, [r * Math.cos(th), waterY(W0, r) + 0.5 + 1.8 * u, r * Math.sin(th)], (5 + 6 * u) * (1 - 0.5 * u)); } };

const FI = W(1, FISHER, "fisher"), FO = W(2, FOREMAN, "foreman"), SP = W(3, SPARK, "spark"), C = (v: number) => W(10 + v, CREW(v), `crew${v}`), MI = (v: number) => W(30 + v, MINER(v), `mi${v % 12}`);
const inBoat = (k: string, f: number, dx = 0): V3 => { const b = boatAt(k, f); return [b.p[0] + dx, b.p[1] + 0.42, b.p[2] + 0.02]; };

export const stageAt = (id: number, f: number, c: Cam): Stage => {
  const out: Stage = { places: [], fx: [] };
  const k = shotK(id), t = f / FPS;
  if (c.light === "golden") motes(out, c, f, 16);
  switch (k) {
    case "hook": case "swallow": case "spin": spray(out, f, k, 9); break;
    case "eat": { for (let i = 0; i < 5; i++) splash(out, f, fr(52.75) + i * 4, [(-6 + i * 4.4) * 0.85, WL - 0.3, -43 + i % 2], 6, 18, true); break; }
    case "pizza": { puffAt(out, f, fr(2.62)); break; }
    case "tease": { // something is coming up
      person(out, c, FI, inBoat(k, f), f, { noBlob: true, fo: { expr: f >= fr(5.9) ? "shock" : f >= fr(5.3) ? "nervous" : "neutral", look: 0.9, facing: 1 } });
      const g = smooth((f - fr(5.0)) / 40); for (let i = 0; i < 26; i++) { const u = (f / (11 + 9 * hh(i, 1)) + hh(i, 2)) % 1, a = hh(i, 3) * 6.28, r = 0.9 * Math.sqrt(hh(i, 4)) * (0.5 + g); if (hh(i, 5) > 0.25 + g) continue; bubble(out, [-3.7 + r * Math.cos(a), WL + 0.06 + 0.14 * Math.sin(u * 3.14), 34.8 + r * Math.sin(a) * 0.8], (0.18 + 0.4 * hh(i, 6)) * Math.sin(u * 3.14)); }
      break; }
    case "sign": break;
    case "fish": { const up = f >= fr(10.45), y = 0.5 * Math.exp(-(f - fr(10.45)) * 0.08) * Math.sin((f - fr(10.45)) * 0.5);
      person(out, c, FI, inBoat(k, f), f, { noBlob: true, fo: { expr: up ? "laugh" : "smile", look: 0.6, facing: 1 } });
      if (up) { const b = boatAt(k, f).p; fish(out, f, 1, [b[0] + LINE_TIP[0] + 0.02, b[1] + LINE_TIP[1] - 0.62, b[2] + LINE_TIP[2]], 1.15, 1.45 + 0.25 * y); splash(out, f, fr(10.45), [b[0] + 1.6, WL, b[2] + 0.3], 1.8, 14); }
      break; }
    case "rig": person(out, c, FI, inBoat(k, f), f, { noBlob: true, fo: { expr: f >= fr(12.2) ? "shock" : "smile_closed", look: f >= fr(11.9) ? 0.7 : 0.2, facing: 1, headTilt: f >= fr(12.2) ? -8 : 0 } }); break;
    case "stuck": { const p = f >= fr(15.84), s = p ? q(Math.max(0, Math.sin((f - fr(15.9)) * 0.35)), 6) : 0, e: Expr = p ? "pained" : f >= fr(15.17) ? "shock" : "neutral";
      person(out, c, C(0), [-1.25, DK, 0.5], f, { noBlob: true, roll: 0.1 * s, fo: { expr: e, look: 0.7, facing: 1, wave: p ? q(0.45 + 0.3 * s, 6) : undefined } }); person(out, c, C(1), [1.3, DK, 0.3], f, { noBlob: true, roll: -0.1 * s, fo: { expr: e, look: -0.7, facing: -1, wave: p ? q(0.45 + 0.3 * s, 6) : undefined } });
      person(out, c, FO, [0.2, DK, -1.5], f, { noBlob: true, fo: { expr: f >= fr(15.17) ? "nervous" : "stern", look: 0 } });
      if (f >= fr(15.17)) burst(out, f, fr(15.17), [0, DK + 1.1, 0.5], 1.3); if (p) for (let i = 0; i < 5; i++) steam(out, [0.5 * Math.sin(i * 2), DK + 0.3 + ((t * 1.4 + i / 5) % 1) * 1.4, 0.4], 0.7); break; }
    case "gauge": break;
    case "lean": for (let i = 0; i < 3; i++) splash(out, f, fr(18.6) + i * 11, [5 + i, WL, 6 - i * 2], 5); break;
    case "run": { const x = runX(f); [[0, -0.5, 0], [-1.3, 0.55, 1], [-2.6, -0.35, 2]].forEach(([dx, z, v]) => person(out, c, C(v), [x + dx, 0, z], f, { fo: { mode: "march", phase: q((f * 0.15 + v * 0.3) % 1, 24), expr: v === 1 ? "pained" : "shock", lift: 90, tilt: -4 } }));
      person(out, c, FO, [x - 3.9, 0, 0.45], f, { fo: { mode: "march", phase: q((f * 0.15 + 0.6) % 1, 24), expr: "shock", lift: 90 } }); break; }
    case "sink": { const w = [0, 7, 14, 21, 28, 35, 42, 49]; w.forEach((d, i) => { splash(out, f, fr(21.95) + d, [5 * Math.sin(i * 2.3), WL - 2, 4 + 2.5 * Math.cos(i * 1.7)], 10 + (i % 3) * 3, 20, true); }); for (let i = 0; i < 12; i++) steam(out, [9 * (hh(i, 1) - 0.5), 1 + 5 * ((t * 0.7 + hh(i, 2)) % 1), 5 + 3 * hh(i, 3)], 7); break; }
    case "faces": [[0.3, 0], [1.0, 1], [1.7, 2]].forEach(([z, v]) => person(out, c, C(v), [50.4 + 0.3 * v, 0, z], f, { fo: { expr: v === 1 ? "dazed" : "shock", look: 0.2 } })); break;
    case "wait": { const h = f >= fr(25.35);
      person(out, c, FO, [-1.95, 0, 48.9], f, { fo: { expr: f >= fr(27.0) ? "dazed" : "nervous", look: -0.7, facing: -1, wave: h ? q(0.75 + 0.1 * Math.sin(f * 0.4), 8) : undefined, headTilt: 5 } }); person(out, c, FI, [-1.05, 0, 49.4], f, { fo: { expr: f >= fr(26.4) ? "nervous" : "stern", look: -0.6, facing: -1 } }); break; }
    case "cut": { person(out, c, FI, add(CUT, -6.5, 0.45, -2.1), f, { noBlob: true, fo: { expr: "smile_closed", look: 0.3 } }); [[-6, 0], [-2.2, 1], [2.1, 2], [6, 3]].forEach(([x, v]) => person(out, c, MI(v), add(CUT, x, -36.0, 0.25), f, { noBlob: true, scale: 1.05, fo: { expr: v % 2 ? "smile" : "neutral", look: 0.3 - 0.2 * v } })); break; }
    case "crowd": { for (let i = 0; i < 27; i++) { const row = Math.floor(i / 5), z = 1.6 - row * 2.1, x = ((i % 5) - 2) * (1.05 + row * 0.12) + (row % 2) * 0.5 + 0.3 * (hh(i, 3) - 0.5), w = f >= fr(31.1) + row * 2 && hh(i, 7) > 0.55; person(out, c, MI(i), add(MINE, x, 0, z), f, { fo: { expr: hh(i, 5) > 0.6 ? "grin" : hh(i, 5) > 0.3 ? "smile" : "neutral", look: hh(i, 6) - 0.5, wave: w ? q(0.8 + 0.2 * Math.sin(f * 0.5 + i), 5) : undefined } }); } break; }
    case "salt": { const hit = f >= fr(33.0) && f < fr(33.0) + 5; person(out, c, MI(1), add(MINE, -1.95, 0, 0.45), f, { mirror: true, fo: { expr: f >= fr(33.1) ? "nervous" : "whistle", look: 0.7, facing: 1, prop: ["hammer", hit ? 1 : f >= fr(32.75) && f < fr(33.0) ? 0 : 0.35] } }); burst(out, f, fr(33.02), add(MINE, -3.0, 1.5, 0.8), 0.9); if (f >= fr(33.05)) puff(out, f, fr(33.05), add(MINE, -3.0, 1.4, 0.8), 1.1, 20); break; }
    case "sugar": for (let i = 0; i < 6; i++) { const u = (t * 0.45 + i / 6) % 1; steam(out, add(COFFEE, 0.04 * Math.sin(i * 2 + t), 0.17 + 0.2 * u, -0.03), 0.12 * (0.5 + u) * (1 - u * 0.6)); } break;
    case "melt": for (let i = 0; i < 9; i++) steam(out, add(MINE, 3 * Math.sin(i * 1.9), 0.6 + 1.1 * ((t + hh(i, 4)) % 1), -10 + 1.6 * Math.cos(i * 2.7)), 2.4); break;
    case "elec": { const s = f >= fr(41.85); person(out, c, SP, add(MINE, s && f >= fr(42.7) ? 0.25 + (f - fr(42.7)) * 0.02 : 0.25, 0, 3), f, { fo: { expr: f >= fr(42.0) ? "shock" : s ? "nervous" : "whistle", look: s ? 0.8 : 0.1, facing: s ? 1 : 0, lift: 60, wave: f >= fr(42.4) ? q(0.9 + 0.1 * Math.sin(f), 4) : undefined } }); for (let i = 0; i < 6; i++) steam(out, add(MINE, -5 + 2 * i, 0.8, -8 + ((f - fr(40.44)) / 95) * 9), 1.8); break; }
    case "flash": { person(out, c, SP, add(MINE, 5.95, 0.12, 4.75), f, { noBlob: true, fo: { expr: f >= fr(44.9) ? "shock" : "pained", look: 0.7, facing: 1, wave: 0.55 } }); break; }
    case "cage": { const y = cageY(f); [[-0.98, -0.35, 0], [-0.33, -0.4, 1], [0.34, -0.38, 2], [1.0, -0.35, 3], [-0.68, 0.25, 4], [0.68, 0.28, 6]].forEach(([x, z, v]) => person(out, c, MI(v), add(SHAFT, x, y, z), f, { noBlob: true, fo: { expr: f >= fr(46.9) ? (v % 2 ? "laugh" : "relief_open") : v % 2 ? "nervous" : "shock", look: 0.3 * (v % 3 - 1), wave: f >= fr(46.9) && v > 3 ? q(0.85 + 0.15 * Math.sin(f * 0.5 + v), 5) : undefined } }));
      person(out, c, SP, add(SHAFT, 0, y, 0.45), f, { noBlob: true, fo: { expr: f >= fr(46.9) ? "relief_open" : "pained", look: 0 } }); for (let i = 0; i < 6; i++) steam(out, add(SHAFT, -2 + 0.8 * i, 0.9 + 0.3 * Math.sin(t * 3 + i), 1), 1.5); break; }
    case "tie": { const j0 = fr(55.6), u = clamp01((f - j0) / 13), b = inBoat(k, f, 0.3), p1: V3 = [8.7, 0, 48.7], p: V3 = [b[0] + (p1[0] - b[0]) * u, b[1] + (p1[1] - b[1]) * u + 1.5 * 4 * u * (1 - u), b[2] + (p1[2] - b[2]) * u];
      person(out, c, FI, p, f, { noBlob: u < 1, fo: u > 0 && u < 1 ? { mode: "march", phase: 0.25, expr: "shock", lift: 110, wave: 0.9 } : { expr: u >= 1 ? "relief" : "pained", look: 0.7, facing: 1, wave: u >= 1 ? undefined : q(0.55 + 0.25 * Math.sin(f * 0.6), 5) } }); if (u >= 1) puff(out, f, j0 + 13, [8.7, 0.2, 48.9], 1.2, 14); break; }
    case "treego": { person(out, c, FI, [6.6, 0, 50.0], f, { fo: { expr: f >= fr(56.85) ? "shock" : "relief", look: 0.8, facing: 1, wave: f >= fr(57.1) ? 0.95 : undefined } }); puff(out, f, fr(56.75), [11, 0.4, 49], 4, 24); splash(out, f, fr(57.35), [9, WL - 1, 42.5], 7, 18, true); break; }
    case "empty": for (let i = 0; i < 5; i++) fish(out, f, i, [-9 + i * 4.2, -24.4 + 1.8 * Math.abs(Math.sin(f * 0.3 + i)), 14 + (i % 2) * 2.5], 3.6, 0.3 * Math.sin(f * 0.4 + i * 2), i % 2 === 0); break;
    case "canal": { if (f >= fr(61.92)) { for (let i = 0; i < 18; i++) steam(out, [-39 + 5 * hh(i, 1), -18 + 6 * ((t * 0.9 + hh(i, 2)) % 1), -5.5 + 11 * hh(i, 3)], 5); for (let i = 0; i < 4; i++) splash(out, f, Math.floor(f / 16) * 16 - i * 4, [-38.6, -19, -3.6 + i * 2.4], 5, 16, true); } break; }
    case "pop": { const P: V3[] = [[-1.6, WL, 8], [-8, WL, 1], [6.5, WL, -2]]; POPS.forEach((p, i) => { splash(out, f, p - 1, P[i], 11, 24); splash(out, f, p + [37, 36, 40][i], P[i], 8, 20); }); splash(out, f, fr(66.6), [1.5, WL, -14], 11, 24);
      for (let i = 0; i < 24; i++) { const j = i % 3, u = (f / (10 + 8 * hh(i, 1)) + hh(i, 2)) % 1; if (f >= POPS[j]) continue; bubble(out, [P[j][0] + 3 * (hh(i, 3) - 0.5), WL + 0.1, P[j][2] + 2 * (hh(i, 4) - 0.5)], 0.7 * hh(i, 5) * Math.sin(u * 3.14) * smooth((f - fr(63.5)) / 20)); } break; }
    case "blame": { const w = q(0.62 + 0.12 * Math.sin(f * 0.6), 6), s = f >= fr(69.39); person(out, c, FO, [-0.45, 0, 49], f, { fo: { expr: s ? "stern" : "pained", look: 0.9, facing: 1, wave: w } }); person(out, c, MI(2), [1.25, 0, 49], f, { mirror: true, fo: { expr: s ? "stern" : "pained", look: 0.9, facing: 1, wave: q(0.62 + 0.12 * Math.sin(f * 0.6 + 2), 6) } }); person(out, c, FI, [0.45, 0, 47.9], f, { fo: { expr: f >= fr(69.6) ? "dazed" : "nervous", look: Math.sin(f * 0.18) > 0 ? 0.9 : -0.9 } }); break; }
    case "deep": { for (let i = 0; i < 7; i++) fish(out, f, i, add(DEEP, -5 + ((i * 2.3 + f * 0.035 * (1 + 0.3 * (i % 3))) % 12), 1.3 + 0.62 * i + 0.1 * Math.sin(t * 2 + i), 3 - i * 1.3), 0.9 + 0.12 * i, 0.06 * Math.sin(t * 3 + i)); for (let i = 0; i < 16; i++) { const u = (t * 0.35 + hh(i, 1)) % 1; bubble(out, add(DEEP, -1.6 + 0.5 * (i % 3) + 0.15 * Math.sin(t * 4 + i), 0.6 + 6 * u, 4.6 - (i % 4) * 1.6), 0.05 + 0.13 * hh(i, 2)); } break; }
    case "end": { if (f < fr(73.0)) break; const z = f >= fr(74.1), w = f >= fr(75.1); person(out, c, FI, inBoat(k, f), f, { noBlob: true, fo: { expr: w ? "smile_closed" : z ? "shock" : "neutral", look: z ? 0.9 : 0.5, facing: 1, headTilt: z && !w ? 7 : 0 } }); break; }
  }
  return out;
};
function puffAt(out: Stage, f: number, f0: number) { const d = f - f0; if (d < 0 || d >= 12) return; const t = q(d / 12, 12); fx(out, `puff|${t}`, 300, 300, (pn) => fxPuff(pn, t), [0, 0.05, 500.18], 0.4, 0.3, { soft: true }); }
void LAKE;
