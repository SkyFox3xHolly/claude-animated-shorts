// Outils de mise en scène (repris du moteur) : personnages, effets, promeneurs, fonctions de décor
import * as THREE from "three"; import { Pen, INK, bodyFront, bodySide, fxPuff, fxBurst, fxContact, Outfit, FrontOpts, SideOpts, Expr } from "../bridge/toon"; import { Place, FxPlace, Stage } from "../bridge/cast"; import { Batch, boxGeo, V, lam } from "../bridge/build"; import { twoTone } from "../bridge/shade"; import { ctex } from "../bridge/paint"; import { LightName } from "./lights"; import { V3, clamp01 } from "./film";
export type Cam = { pos: THREE.Vector3; right: THREE.Vector3; up: THREE.Vector3; fwd: THREE.Vector3; sun: THREE.Vector3; light: LightName };
export const q = (v: number, n = 120) => Math.round(v * n) / n;
export const fkey = (o: object) => JSON.stringify(o, (_k, v) => (typeof v === "number" ? q(v) : v));
export const hh = (i: number, s = 0) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };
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
export type Who = { i: number; o: Outfit; ok: string };
export type Opt = { side?: boolean; mirror?: boolean; fo?: FrontOpts; so?: SideOpts; scale?: number; roll?: number; yaw?: number; noBlob?: boolean };
const card = (c: Cam, w: Who, p: V3, f: number, o: Opt): Place => {
  const sc = o.scale ?? 1, d = c.pos.distanceTo(new THREE.Vector3(p[0], p[1] + 1.1 * sc, p[2])) / sc;
  const [cw, ch, k] = tier(d), light = light2D(c, o.roll ?? 0, !!o.mirror), seed = (w.i % 7) + 1, blink = blinkAt(f, w.i);
  const fo: FrontOpts = { mode: "stand", ...o.fo, blink: o.fo?.blink ?? blink, light, seed }, so: SideOpts = { mode: "stand", ...o.so, blink, light, seed };
  const key = o.side ? `S|${w.ok}|${fkey(so)}` : `F|${w.ok}|${fkey(fo)}`;
  return { key, x: p[0], y: p[1], z: p[2], scale: sc, mirror: !!o.mirror, yaw: o.yaw, roll: o.roll, size: [cw, ch, k],
    draw: (pen) => (o.side ? bodySide(pen, w.o, so) : bodyFront(pen, w.o, fo)) };
};
const CONTACT: Record<LightName, string> = { day: "#7a7a76", golden: "#9a7a86", room: "#8a7468", night: "#4a5474" };
export const blob = (out: Stage, c: Cam, p: V3, sc = 1) => {
  const col = CONTACT[c.light];
  out.fx.push({ key: `blob|contact|${col}`, cw: 128, ch: 128, draw: (pen) => fxContact(pen, col), x: p[0], y: p[1] + 0.02, z: p[2], w: 0.55 * sc, h: 0.42 * sc, flat: true, rot: 0 });
};
export const fx = (out: Stage, key: string, cw: number, ch: number, draw: (p: Pen) => void, p: V3, w: number, h: number, extra: Partial<FxPlace> = {}) =>
  out.fx.push({ key, cw, ch, draw, x: p[0], y: p[1], z: p[2], w, h, ...extra });
export const W = (i: number, o: Outfit, ok: string): Who => ({ i, o, ok });
export const person = (out: Stage, c: Cam, w: Who, p: V3, f: number, o: Opt = {}) => {
  out.places.push(card(c, w, p, f, o));
  if (!o.noBlob && Math.abs(p[1]) < 0.2) blob(out, c, [p[0], 0.13 > p[1] ? Math.max(0, p[1]) : p[1], p[2]], o.scale ?? 1);
};
export const puff = (out: Stage, f: number, f0: number, p: V3, size = 2.4, dur = 22) => {
  const d = f - f0; if (d < 0 || d >= dur) return; const t = q(d / dur, dur);
  fx(out, `puff|${t}`, 300, 300, (pn) => fxPuff(pn, t), p, size, size, { soft: true });
};
export const burst = (out: Stage, f: number, f0: number, p: V3, size = 0.8, col = "#fff1a8") => {
  const d = f - f0; if (d < 0 || d > 3) return; const t = q(d / 3, 3);
  fx(out, `burst|${col}|${t}`, 500, 500, (pn) => fxBurst(pn, t, col, 9, 30, 220), p, size, size, { soft: false });
};
/** golden motes for the summer ending */
const moteDraw = (p: Pen) => { const g = p.g, gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, "rgba(255,240,200,0.95)"); gr.addColorStop(0.35, "rgba(255,220,160,0.45)"); gr.addColorStop(1, "rgba(255,210,150,0)"); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); };
export const motes = (out: Stage, c: Cam, f: number, n = 16) => {
  for (let i = 0; i < n; i++) {
    const d = 1.6 + 5 * hh(i, 31), sx = (hh(i, 32) - 0.5) * d * 0.7, sy = (hh(i, 33) - 0.5) * d * 1.1;
    const t = f / 30, dx = 0.15 * Math.sin(t * 0.6 + i), dy = 0.1 * Math.sin(t * 0.45 + i * 2) + ((t * 0.05 + hh(i, 34)) % 1) * 0.4;
    const p = c.pos.clone().addScaledVector(c.fwd, d).addScaledVector(c.right, sx + dx).addScaledVector(c.up, sy + dy);
    const sz = 0.02 + 0.03 * hh(i, 35);
    out.fx.push({ key: "mote", cw: 128, ch: 128, draw: moteDraw, x: p.x, y: p.y, z: p.z, w: sz * d, h: sz * d, soft: true });
  }
};
export const walker = (out: Stage, c: Cam, w: Who, f: number, a: V3, b: V3, f0: number, f1: number, o: Opt = {}) => {
  const u = clamp01((f - f0) / (f1 - f0)), p: V3 = [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];
  const moving = u > 0 && u < 1, v = new THREE.Vector3(b[0] - a[0], 0, b[2] - a[2]), mirror = v.dot(c.right) < 0;
  if (moving) person(out, c, w, p, f, { ...o, side: true, mirror, so: { mode: "march", phase: q((f * 0.07) % 1, 24), ...o.so } });
  else person(out, c, w, p, f, o);
};



/** danse : jambes hautes, bras en l'air, buste qui balance ; la phase est quantifiée (cartes réutilisées) */
export const dance = (f: number, i: number, e: Expr, amp = 1, speed = 1): Opt => { const ph = ((f * 0.052 * speed + i * 0.37) % 1 + 1) % 1, s = Math.sin(ph * 6.283), n = 16; return { roll: q(0.09 * s * amp, 60), fo: { mode: "march", phase: q(ph, n), lift: 125 * amp, tilt: q(-7 * s * amp, 1), headTilt: q(9 * s * amp, 1), wave: q(0.55 + 0.45 * Math.sin(ph * 6.283 + 1), 5), waveL: q(0.55 - 0.45 * Math.sin(ph * 6.283 + 1), 5), expr: e, look: q(0.5 * s, 4), facing: s > 0 ? 1 : -1 } }; };
export const hop = (f: number, i: number, speed = 1) => 0.10 * Math.abs(Math.sin(((f * 0.052 * speed + i * 0.37)) * 6.283));
// ---------------- décor ----------------
export const mesh = (g: THREE.BufferGeometry, m: THREE.Material, parent: THREE.Object3D, p: V3 = [0, 0, 0], cast = true) => { const o = new THREE.Mesh(g, m); o.castShadow = cast; o.receiveShadow = true; o.position.set(...p); parent.add(o); return o; };
export const box = (parent: THREE.Object3D, m: THREE.Material, x0: number, y0: number, z0: number, x1: number, y1: number, z1: number) => mesh(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), m, parent, [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2]);
export const cyl = (parent: THREE.Object3D, m: THREE.Material, r0: number, r1: number, h: number, p: V3, n = 20) => mesh(new THREE.CylinderGeometry(r0, r1, h, n), m, parent, p);
export const grp = (root: THREE.Object3D, p: V3) => { const g = new THREE.Group(); g.position.set(...p); root.add(g); return g; };
export const bx = (b: Batch, m: THREE.Material, P: V3, x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, tile = 0) => b.add(boxGeo(V(P[0] + x0, P[1] + y0, P[2] + z0), V(P[0] + x1, P[1] + y1, P[2] + z1), tile), m);
export const col = (color: string) => lam("fr_" + color, () => ({ color }));
export const tm = (map: THREE.Texture) => twoTone(new THREE.MeshLambertMaterial({ map, side: THREE.DoubleSide }));
export const face = (parent: THREE.Object3D, map: THREE.Texture, w: number, h: number, p: V3, ry = 0, rx = 0) => { const o = mesh(new THREE.PlaneGeometry(w, h), tm(map), parent, p, false); o.rotation.set(rx, ry, 0); return o; };
export type Line = { t: string; s: number; c?: string; y: number; x?: number };
/** panneau peint ; texte toujours en anglais sur les objets */
export const board = (key: string, w: number, h: number, bg: string, frame: string | null, lines: Line[], extra?: (g: CanvasRenderingContext2D, r: () => number) => void, font = `"Georgia", "Times New Roman", serif`) => ctex("fr_" + key, w, h, (g, r) => { g.fillStyle = bg; g.fillRect(0, 0, w, h); for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(60,40,20,${0.03 + r() * 0.05})`; g.fillRect(r() * w, r() * h, 60 + r() * 160, 3); } if (frame) { g.strokeStyle = frame; g.lineWidth = Math.round(h * 0.05); g.strokeRect(g.lineWidth / 2, g.lineWidth / 2, w - g.lineWidth, h - g.lineWidth); } extra?.(g, r); g.textAlign = "center"; g.textBaseline = "middle"; for (const l of lines) { g.font = `900 ${l.s}px ${font}`; g.fillStyle = l.c ?? "#2a2220"; g.fillText(l.t, l.x ?? w / 2, l.y, w * 0.9); } });
export { INK, V, Batch };
export type { Outfit, Expr, Pen, Stage };
