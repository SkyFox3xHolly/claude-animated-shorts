// The places of The Lake That Vanished, built with the engine's tools. Text only on real objects (depth sign, pizza box,
// weight gauge, barge numbers, mine signs, painted cutaway labels).
import * as THREE from "three";
import { mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { Batch, boxGeo, V, lam, Kit, kitClone } from "../bridge/build";
import { ctex, jit, grassHD } from "../bridge/paint";
import { twoTone } from "../bridge/shade";
import { LAKE, DECK, COFFEE, CUT, MINE, SHAFT, DEEP, R, WL, DK, SIGN, TREE1, V3, add } from "./story";

const mesh = (g: THREE.BufferGeometry, m: THREE.Material, parent: THREE.Object3D, cast = true) => { const o = new THREE.Mesh(g, m); o.castShadow = cast; o.receiveShadow = true; parent.add(o); return o; };
const box = (parent: THREE.Object3D, m: THREE.Material, x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, cast = true) => {
  const o = mesh(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), m, parent, cast); o.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); return o; };
const grp = (root: THREE.Object3D, p: V3) => { const g = new THREE.Group(); g.position.set(...p); root.add(g); return g; };
const UP = V(0, 1, 0);
/** a square beam from a to b, merged in the batch */
const beam = (b: Batch, m: THREE.Material, a: V3, c: V3, w: number) => {
  const A = V(...a), C = V(...c), d = C.clone().sub(A), len = d.length();
  b.add(new THREE.BoxGeometry(w, len, w), m, new THREE.Matrix4().compose(A.add(C).multiplyScalar(0.5), new THREE.Quaternion().setFromUnitVectors(UP, d.normalize()), V(1, 1, 1)));
};
const bbox = (b: Batch, m: THREE.Material, x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, tile = 0) => b.add(boxGeo(V(x0, y0, z0), V(x1, y1, z1), tile), m);
const col = (key: string, color: string) => lam("pg_" + key, () => ({ color }));
const tm = (map: THREE.Texture, side: THREE.Side = THREE.FrontSide) => twoTone(new THREE.MeshLambertMaterial({ map, side }));
const face = (parent: THREE.Object3D, map: THREE.Texture, w: number, h: number, p: V3, ry = 0, rx = 0) => { const o = new THREE.Mesh(new THREE.PlaneGeometry(w, h), tm(map)); o.position.set(...p); o.rotation.set(rx, ry, 0); o.receiveShadow = true; parent.add(o); return o; };

// ---------------- painted textures ----------------
const F = (px: number) => `900 ${px}px "Arial Black", Impact, Arial, sans-serif`;
type Line = { t: string; size: number; col: string; y: number; x?: number };
const board = (key: string, w: number, h: number, bg: string, lines: Line[], frame: string, extra?: (g: CanvasRenderingContext2D) => void) => ctex(key, w, h, (g, r) => {
  g.fillStyle = bg; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(60,40,20,${0.03 + r() * 0.05})`; g.fillRect(r() * w, r() * h, 60 + r() * 160, 3); }
  g.strokeStyle = frame; g.lineWidth = Math.round(h * 0.05); g.strokeRect(g.lineWidth / 2, g.lineWidth / 2, w - g.lineWidth, h - g.lineWidth);
  g.textAlign = "center"; g.textBaseline = "middle";
  for (const l of lines) { g.font = F(l.size); g.fillStyle = l.col; g.fillText(l.t, l.x ?? w / 2, l.y, w * 0.9); }
  extra?.(g);
});
const signTex = (deep: boolean) => board(deep ? "pg_sign1" : "pg_sign0", 1024, 768, "#2f6a52", [
  { t: "LAKE PEIGNEUR", size: 100, col: "#f6efd8", y: 130 }, { t: "DEPTH", size: 90, col: "#f2c84a", y: 270 }, { t: "10 FT", size: deep ? 170 : 270, col: "#ffffff", y: deep ? 400 : 500 },
  ...(deep ? [{ t: "200 FT", size: 230, col: "#ffdf5a", y: 610 }] : [])], "#f6efd8", (g) => {
  if (deep) { g.strokeStyle = "#e23a2a"; g.lineWidth = 26; g.lineCap = "round"; g.beginPath(); g.moveTo(250, 440); g.lineTo(780, 355); g.stroke(); } });
const muddy = () => ctex("pg_whirl", 2048, 2048, (g, r) => {
  const c = 1024, base = g.createRadialGradient(c, c, 40, c, c, 1024);
  base.addColorStop(0, "#1e2320"); base.addColorStop(0.07, "#3c4438"); base.addColorStop(0.25, "#7a7350"); base.addColorStop(0.6, "#9c8a5c"); base.addColorStop(1, "#7f9077");
  g.fillStyle = base; g.fillRect(0, 0, 2048, 2048); g.lineCap = "round";
  for (let i = 0; i < 620; i++) {
    const r0 = 60 + 980 * Math.sqrt(r()), th = r() * 6.283, span = 0.35 + r() * 1.3, k = 0.16 + r() * 0.1, u = r0 / 1024;
    const foam = r() < 0.5; g.strokeStyle = foam ? `rgba(247,240,216,${0.35 + 0.5 * r()})` : `rgba(62,58,36,${0.25 + 0.3 * r()})`; g.lineWidth = (foam ? 3 + 9 * r() : 8 + 18 * r()) * (0.45 + 0.75 * u);
    g.beginPath(); for (let j = 0; j <= 14; j++) { const a = th + (span * j) / 14, rr = r0 * Math.exp((-k * span * j) / 14), x = c + Math.cos(a) * rr, y = c + Math.sin(a) * rr; if (j) g.lineTo(x, y); else g.moveTo(x, y); } g.stroke();
  }
});
const strataTex = () => ctex("pg_strata", 1024, 1024, (g, r) => {
  const L: [number, string][] = [[0, "#6d8a45"], [0.03, "#6b4a2e"], [0.14, "#8a5c36"], [0.28, "#b07a48"], [0.42, "#8f7560"], [0.56, "#a79a88"], [0.7, "#cfc6b6"], [0.84, "#ece8de"]];
  L.forEach(([y, c], i) => { g.fillStyle = c; g.beginPath(); const y0 = y * 1024; g.moveTo(0, 1024); g.lineTo(0, y0); for (let x = 0; x <= 1024; x += 32) g.lineTo(x, y0 + (i ? 10 * Math.sin((x / 1024) * 6.283 * 3 + i * 2) : 0)); g.lineTo(1024, 1024); g.fill(); });
  for (let i = 0; i < 500; i++) { g.fillStyle = `rgba(${r() < 0.5 ? "40,26,16" : "255,240,214"},${0.05 + r() * 0.12})`; g.fillRect(r() * 1024, r() * 1024, 20 + r() * 120, 3 + r() * 5); }
});
const saltTex = () => ctex("pg_salt", 1024, 1024, (g, r) => {
  g.fillStyle = "#efeae2"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 16; i++) { const y = r() * 1024, h = 12 + r() * 46; g.fillStyle = `rgba(${r() < 0.6 ? "132,136,156" : "214,180,140"},${0.16 + r() * 0.22})`; g.beginPath(); g.moveTo(0, y); for (let x = 0; x <= 1024; x += 64) g.lineTo(x, y + 14 * Math.sin((x / 1024) * 6.283 * 2 + i)); for (let x = 1024; x >= 0; x -= 64) g.lineTo(x, y + h + 14 * Math.sin((x / 1024) * 6.283 * 2 + i + 0.5)); g.fill(); }
  for (let i = 0; i < 260; i++) { const x = r() * 1024, y = r() * 1024, s = 6 + r() * 22; g.fillStyle = r() < 0.5 ? "rgba(255,255,255,0.75)" : "rgba(150,150,172,0.28)"; g.beginPath(); g.moveTo(x, y); g.lineTo(x + s, y + s * 0.3); g.lineTo(x + s * 0.4, y + s); g.fill(); }
});
const streaks = (key: string, a: string, b: string, c: string) => ctex(key, 512, 1024, (g, r) => {
  g.fillStyle = a; g.fillRect(0, 0, 512, 1024); g.lineCap = "round";
  for (let i = 0; i < 260; i++) { const x = r() * 512, y = r() * 1024, l = 80 + r() * 300; g.strokeStyle = r() < 0.55 ? b : c; g.lineWidth = 3 + r() * 12; for (const o of [0, -1024]) { g.beginPath(); g.moveTo(x, y + o); g.lineTo(x + (r() - 0.5) * 8, y + l + o); g.stroke(); } }
});
const plateTex = () => ctex("pg_plate", 1024, 1024, (g, r) => {
  g.fillStyle = "#8f989c"; g.fillRect(0, 0, 1024, 1024);
  for (let y = 0, k = 0; y < 1024; y += 64, k++) for (let x = (k % 2) * 64; x < 1024; x += 128) { g.save(); g.translate(x + 32, y + 32); g.rotate(k % 2 ? 0.78 : -0.78); g.fillStyle = "rgba(40,48,54,0.55)"; g.beginPath(); g.ellipse(2, 3, 27, 8, 0, 0, 7); g.fill(); g.fillStyle = "#b9c2c4"; g.beginPath(); g.ellipse(0, 0, 26, 7, 0, 0, 7); g.fill(); g.restore(); }
  for (let i = 0; i < 22; i++) { g.fillStyle = `rgba(110,80,46,${0.1 + r() * 0.2})`; g.beginPath(); g.ellipse(r() * 1024, r() * 1024, 30 + r() * 110, 20 + r() * 50, r() * 3, 0, 7); g.fill(); }
});
const pizzaTex = () => ctex("pg_pizza", 1024, 1024, (g, r) => {
  g.fillStyle = "#c98237"; g.fillRect(0, 0, 1024, 1024); g.fillStyle = "#c4391f"; g.beginPath(); g.arc(512, 512, 432, 0, 7); g.fill(); g.fillStyle = "#f6cf62"; g.beginPath(); for (let i = 0; i <= 60; i++) { const a = (i / 60) * 6.283, q = 404 + 14 * Math.sin(a * 9) + 8 * Math.sin(a * 17); g.lineTo(512 + q * Math.cos(a), 512 + q * Math.sin(a)); } g.fill();
  for (let i = 0; i < 120; i++) { g.fillStyle = r() < 0.5 ? "rgba(255,240,180,0.6)" : "rgba(222,150,50,0.45)"; const a = r() * 7, q = 390 * Math.sqrt(r()); g.beginPath(); g.ellipse(512 + q * Math.cos(a), 512 + q * Math.sin(a), 12 + r() * 30, 8 + r() * 18, r() * 3, 0, 7); g.fill(); }
  for (const [n, q, o] of [[1, 0, 0], [5, 185, 0.3], [9, 325, 0]] as const) for (let i = 0; i < n; i++) { const a = o + (i / n) * 6.283, x = 512 + q * Math.cos(a), y = 512 + q * Math.sin(a); g.fillStyle = "#8f2416"; g.beginPath(); g.arc(x + 3, y + 5, 58, 0, 7); g.fill(); g.fillStyle = "#d2472c"; g.beginPath(); g.arc(x, y, 55, 0, 7); g.fill(); for (let j = 0; j < 7; j++) { g.fillStyle = "#ee8a62"; g.beginPath(); g.arc(x + (r() - 0.5) * 70, y + (r() - 0.5) * 70, 6, 0, 7); g.fill(); } }
  for (let i = 0; i < 14; i++) { const a = r() * 7, q = 120 + 260 * r(); g.fillStyle = "#4f8a35"; g.beginPath(); g.ellipse(512 + q * Math.cos(a), 512 + q * Math.sin(a), 26, 10, r() * 3, 0, 7); g.fill(); }
  g.strokeStyle = "rgba(120,60,20,0.55)"; g.lineWidth = 7; for (let i = 0; i < 4; i++) { const a = (i / 4) * Math.PI; g.beginPath(); g.moveTo(512 - 480 * Math.cos(a), 512 - 480 * Math.sin(a)); g.lineTo(512 + 480 * Math.cos(a), 512 + 480 * Math.sin(a)); g.stroke(); }
});
const gaugeTex = () => ctex("pg_gauge", 1024, 1024, (g) => {
  g.fillStyle = "#2c3438"; g.beginPath(); g.arc(512, 512, 512, 0, 7); g.fill(); g.fillStyle = "#f7f1e0"; g.beginPath(); g.arc(512, 512, 450, 0, 7); g.fill();
  const arc = (a: number, b: number, c: string) => { g.strokeStyle = c; g.lineWidth = 70; g.beginPath(); g.arc(512, 540, 345, a, b); g.stroke(); };
  arc(Math.PI, Math.PI * 1.5, "#4f9a5a"); arc(Math.PI * 1.5, Math.PI * 1.76, "#f0b32e"); arc(Math.PI * 1.76, Math.PI * 2, "#d8301f");
  g.fillStyle = "#24282c"; g.textAlign = "center"; g.textBaseline = "middle"; g.font = F(96); g.fillText("PULL", 512, 700); g.font = F(56); g.fillText("x 1,000 LB", 512, 800); g.font = F(62); g.fillText("0", 250, 610); g.fillText("400", 772, 610);
});
/** the cutaway of the ground, 24 m x 56 m (64 px per metre) */
const cutTex = () => ctex("pg_cut", 1536, 3584, (g, r) => {
  const u = 64, W = 1536, wob = (y: number, k: number) => (x: number) => y * u + 16 * Math.sin(x / 150 + k) + 8 * Math.sin(x / 57 + k * 2);
  const layer = (y: number, c: string, k: number) => { const f = wob(y, k); g.fillStyle = c; g.beginPath(); g.moveTo(0, 3584); for (let x = 0; x <= W; x += 24) g.lineTo(x, f(x)); g.lineTo(W, 3584); g.fill(); g.strokeStyle = "rgba(36,23,38,0.55)"; g.lineWidth = 6; g.beginPath(); for (let x = 0; x <= W; x += 24) g.lineTo(x, f(x)); g.stroke(); };
  g.fillStyle = "#4fa3bd"; g.fillRect(0, 0, W, 3584); for (let i = 0; i < 26; i++) { g.fillStyle = "rgba(220,246,250,0.35)"; g.fillRect(r() * W, r() * 170, 50 + r() * 120, 6); }
  layer(3, "#7a5534", 0); layer(8, "#a56b3e", 1); layer(13, "#8a7566", 2); layer(18, "#6f6c74", 3);
  for (let i = 0; i < 260; i++) { const x = r() * W, y = (3.6 + r() * 19) * u, s = 8 + r() * 34; g.fillStyle = r() < 0.5 ? "rgba(30,20,20,0.18)" : "rgba(255,236,206,0.16)"; g.beginPath(); g.ellipse(x, y, s, s * 0.55, r() * 3, 0, 7); g.fill(); }
  // the salt dome
  g.fillStyle = "#f2eee6"; g.beginPath(); g.moveTo(0, 3584); g.lineTo(0, 27 * u); g.bezierCurveTo(300, 21.5 * u, 1230, 21.5 * u, W, 27 * u); g.lineTo(W, 3584); g.fill(); g.strokeStyle = "rgba(36,23,38,0.6)"; g.lineWidth = 7; g.stroke();
  for (let i = 0; i < 26; i++) { const y = (25 + r() * 30) * u; g.strokeStyle = `rgba(140,142,164,${0.18 + r() * 0.2})`; g.lineWidth = 8 + r() * 22; g.beginPath(); g.moveTo(-20, y + 50); g.bezierCurveTo(400, y - 60, 1100, y - 60, W + 20, y + 50); g.stroke(); }
  // galleries
  const room = (x0: number, x1: number, y0: number, y1: number) => { g.fillStyle = "#39415c"; g.beginPath(); g.roundRect(x0 * u, y0 * u, (x1 - x0) * u, (y1 - y0) * u, 22); g.fill(); g.strokeStyle = "#241726"; g.lineWidth = 9; g.stroke();
    for (let x = x0 + 1.1; x < x1 - 0.4; x += 2) { const gx = x * u, gy = (y0 + 0.5) * u, gr = g.createRadialGradient(gx, gy, 0, gx, gy, 210); gr.addColorStop(0, "rgba(255,220,140,0.95)"); gr.addColorStop(0.12, "rgba(255,196,96,0.5)"); gr.addColorStop(1, "rgba(255,180,80,0)"); g.save(); g.beginPath(); g.rect(x0 * u, y0 * u, (x1 - x0) * u, (y1 - y0) * u); g.clip(); g.fillStyle = gr; g.fillRect(gx - 210, gy - 210, 420, 420); g.restore(); g.fillStyle = "#fff4d0"; g.beginPath(); g.arc(gx, gy, 12, 0, 7); g.fill(); }
    g.fillStyle = "#cfc9c4"; g.fillRect(x0 * u + 6, (y1 - 0.22) * u, (x1 - x0) * u - 12, 0.2 * u); };
  room(4.0, 20.0, 30.6, 36.2); room(1.0, 10.6, 39.4, 44); room(13.2, 23.2, 39.4, 44); room(4, 20, 47, 52);
  for (const x of [8.4, 15.4]) { g.fillStyle = "#e9e4dc"; g.fillRect(x * u, 30.7 * u, 1.0 * u, 5.3 * u); g.strokeStyle = "#241726"; g.lineWidth = 6; g.strokeRect(x * u, 30.7 * u, 1.0 * u, 5.3 * u); }
  // drill string and bit
  g.fillStyle = "#4a5258"; g.fillRect(12 * u - 12, 0, 24, 29.2 * u); g.fillStyle = "#c9d2d6"; g.fillRect(12 * u - 6, 0, 6, 29.2 * u); for (let y = 2; y < 29; y += 3) { g.fillStyle = "#2e3438"; g.fillRect(12 * u - 18, y * u, 36, 22); }
  g.fillStyle = "#d9a23a"; g.strokeStyle = "#241726"; g.lineWidth = 6; g.beginPath(); g.moveTo(12 * u - 34, 28.9 * u); g.lineTo(12 * u + 34, 28.9 * u); g.lineTo(12 * u + 22, 30.1 * u); g.lineTo(12 * u, 30.5 * u); g.lineTo(12 * u - 22, 30.1 * u); g.closePath(); g.fill(); g.stroke();
  g.textAlign = "left"; g.textBaseline = "middle"; g.font = F(74); g.fillStyle = "#ffffff"; g.fillText("LAKE", 300, 1.55 * u); g.fillStyle = "#f3dcc0"; g.fillText("MUD", 300, 6 * u); g.fillStyle = "#e6e2ea"; g.fillText("ROCK", 300, 19.6 * u); g.fillStyle = "#4a4e68"; g.font = F(92); g.textAlign = "center"; g.fillText("SALT MINE", 12 * u, 37.8 * u);
});
const flagless = (key: string, n: string, bg: string) => ctex("pg_num" + key, 256, 256, (g) => { g.fillStyle = bg; g.fillRect(0, 0, 256, 256); g.fillStyle = "#fff8e6"; g.beginPath(); g.arc(128, 128, 104, 0, 7); g.fill(); g.fillStyle = "#241726"; g.font = F(170); g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(n, 128, 140); });

/** quiet lake: opaque painted water, soft patches, short crests and glints */
const lakeTex = () => ctex("pg_lakeT", 1024, 1024, (g, r) => {
  g.fillStyle = "#4f9fae"; g.fillRect(0, 0, 1024, 1024);
  const at = (x: number, y: number, fn: () => void) => { for (const ox of [-1024, 0, 1024]) for (const oy of [-1024, 0, 1024]) { g.save(); g.translate(x + ox, y + oy); fn(); g.restore(); } };
  for (let i = 0; i < 46; i++) { const c = r() < 0.5 ? "rgba(40,120,140,0.28)" : "rgba(126,196,196,0.26)", a = 60 + r() * 130, b = 14 + r() * 26; at(r() * 1024, r() * 1024, () => { g.fillStyle = c; g.beginPath(); g.ellipse(0, 0, a, b, 0, 0, 7); g.fill(); }); }
  for (let i = 0; i < 74; i++) { const w = 26 + r() * 74, lw = 3 + r() * 4, c = r() < 0.6 ? "rgba(222,246,240,0.75)" : "rgba(28,92,112,0.5)"; at(r() * 1024, r() * 1024, () => { g.strokeStyle = c; g.lineWidth = lw; g.lineCap = "round"; g.beginPath(); g.moveTo(-w, 0); g.quadraticCurveTo(-w / 2, -9, 0, 0); g.quadraticCurveTo(w / 2, 9, w, 0); g.stroke(); }); }
});
// ---------------- objects ----------------
const sph = (r: number, w = 14, h = 10) => new THREE.SphereGeometry(r, w, h);
const treeParts = (add2: (g: THREE.BufferGeometry, m: THREE.Material, mt: THREE.Matrix4) => void, k: number, v: number) => {
  const T = col("trunk", "#6a4a34"), G = [col("oakA", "#4c7a3c"), col("oakB", "#5f8c42"), col("oakC", "#3f6b3a")], MO = col("moss", "#93a077");
  const at = (x: number, y: number, z: number, s = V(1, 1, 1), rz = 0) => new THREE.Matrix4().compose(V(x * k, y * k, z * k), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, rz)), s.multiplyScalar(k));
  add2(new THREE.CylinderGeometry(0.28, 0.5, 3.4, 10), T, at(0, 1.7, 0));
  add2(new THREE.CylinderGeometry(0.14, 0.25, 2.6, 8), T, at(-0.9, 3.5, 0, V(1, 1, 1), 0.85)); add2(new THREE.CylinderGeometry(0.14, 0.25, 2.6, 8), T, at(0.9, 3.6, 0.1, V(1, 1, 1), -0.8));
  const P = [[-1.9, 4.6, 0.2, 1.7], [1.9, 4.8, 0, 1.75], [0, 5.7, -0.3, 2.0], [-0.7, 4.7, 1.2, 1.4], [0.9, 4.6, -1.3, 1.5]];
  P.forEach(([x, y, z, s], i) => add2(sph(s), G[(i + v) % 3], at(x, y, z, V(1.15, 0.72, 1))));
  for (let i = 0; i < 6; i++) add2(new THREE.ConeGeometry(0.13, 1.3, 6), MO, at(-2.6 + i * 1.05, 3.4 + 0.25 * (i % 2), 0.5 - (i % 3) * 0.5, V(1, 1, 1), Math.PI));
};
export const makeTree = (root: THREE.Object3D, p: V3, k: number, v: number) => { const g = grp(root, p), b = new Batch(); treeParts((ge, m, mt) => b.add(ge, m, mt), k, v); b.build(g); return g; };
const makeRig = (root: THREE.Object3D, p: V3) => {
  const g = grp(root, p), b = new Batch(), RED = col("rigR", "#d5432f"), WH = col("rigW", "#f0ebdf"), ST = col("rigS", "#5a666c"), DK2 = col("rigD", "#3c464c"), YE = col("rigY", "#eeb52e");
  const plate = lam("pg_plateM", () => ({ map: plateTex() }));
  for (const x of [-5.4, 0, 5.4]) for (const z of [-5.4, 5.4]) b.add(new THREE.CylinderGeometry(0.42, 0.42, 9, 10), ST, new THREE.Matrix4().makeTranslation(x, -2.4, z));
  bbox(b, plate, -6.5, 2.2, -6.5, 6.5, 3.0, 6.5, 4); bbox(b, YE, -6.6, 2.75, -6.6, 6.6, 3.02, -6.45); bbox(b, YE, -6.6, 2.75, 6.45, 6.6, 3.02, 6.6);
  for (const s of [-1, 1]) for (const h of [3.6, 4.1]) { beam(b, YE, [-6.4, h, 6.4 * s], [s > 0 ? -3.4 : 6.4, h, 6.4 * s], 0.07); beam(b, YE, [-6.4, h, -6.4], [-6.4, h, 6.4], 0.07); }
  for (let i = 0; i < 6; i++) beam(b, YE, [-6.4, 3, -6.4 + i * 2.56], [-6.4, 4.1, -6.4 + i * 2.56], 0.08);
  const w = (y: number) => 3.3 - (2.45 * (y - 3)) / 42, N = 11;
  for (let i = 0; i < N; i++) { const y0 = 3 + (42 * i) / N, y1 = 3 + (42 * (i + 1)) / N, a = w(y0), c = w(y1), m = i % 2 ? WH : RED;
    for (const [sx, sz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) beam(b, m, [a * sx, y0, a * sz], [c * sx, y1, c * sz], 0.34);
    for (let q = 0; q < 4; q++) { const P = [[-1, -1], [1, -1], [1, 1], [-1, 1]], A = P[q], B = P[(q + 1) % 4]; if (i === 0 && q === 2) continue;
      beam(b, m, [c * A[0], y1, c * A[1]], [c * B[0], y1, c * B[1]], 0.18); beam(b, m, [a * A[0], y0, a * A[1]], [c * B[0], y1, c * B[1]], 0.13); beam(b, m, [a * B[0], y0, a * B[1]], [c * A[0], y1, c * A[1]], 0.13); } }
  bbox(b, YE, -1.3, 45, -1.3, 1.3, 46.2, 1.3); beam(b, DK2, [0, 11, 0], [0, 45, 0], 0.1);
  // cabin, tanks
  bbox(b, WH, -6.2, 3, -6.2, -3.7, 5.6, -3.6); bbox(b, RED, -6.4, 5.6, -6.4, -3.5, 5.9, -3.4); bbox(b, ST, -5.9, 4.1, -3.62, -4.9, 5.0, -3.56);
  for (const z of [-4.6, -2.6]) b.add(new THREE.CylinderGeometry(0.85, 0.85, 2.2, 16), ST, new THREE.Matrix4().makeTranslation(5.2, 4.1, z));
  b.add(new THREE.CylinderGeometry(0.75, 0.85, 0.3, 24), DK2, new THREE.Matrix4().makeTranslation(0, 3.12, 0));
  b.build(g); return g;
};
const hullGeo = (L2: number, W2: number, H: number) => { // boat hull: pointed bow at +x, flat stern
  const g = new THREE.BoxGeometry(L2, H, W2, 12, 3, 4), p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i) / L2 + 0.5, y = p.getY(i) / H + 0.5; const k = Math.pow(Math.max(0, 1 - Math.pow(Math.max(0, (x - 0.45) / 0.55), 2.2)), 0.8) * (0.62 + 0.38 * y); p.setZ(i, p.getZ(i) * Math.max(0.04, k)); p.setY(i, p.getY(i) + (y > 0.5 ? 0.35 * H * Math.pow(x, 3) : 0.25 * H * Math.pow(x, 3))); }
  g.computeVertexNormals(); return g; };
const makeBoat = (root: THREE.Object3D, c: string, key: string, k = 1) => { const g = new THREE.Group(); root.add(g); const wood = col("bwood", "#a8713f"), H = col("boat" + key, c), rim = col("brim", "#f3ead2");
  const h = mesh(hullGeo(3.6, 1.45, 0.62), H, g); h.position.y = 0.12; const r2 = mesh(hullGeo(3.72, 1.55, 0.1), rim, g); r2.position.y = 0.44; const inn = mesh(hullGeo(3.3, 1.2, 0.06), wood, g); inn.position.y = 0.5; for (const x of [-0.95, 0.75]) { const s = box(g, col("bseat", "#c99a62"), x - 0.15, 0.52, -0.55, x + 0.15, 0.6, 0.55); void s; } g.scale.setScalar(k); return g; };
const BC = ["#c8452f", "#2f6f9a", "#e0a02c", "#4c8a5a", "#8a4a7a"];
const makeBarge = (root: THREE.Object3D, i: number) => { const g = new THREE.Group(); root.add(g); const b = new Batch(), H = col("barge" + i, BC[i % 5]), D = col("bdeck", "#8a7a66"), ST = col("rigS", "#5a666c");
  const hg = new THREE.BoxGeometry(9.5, 1.7, 3.6), p = hg.attributes.position as THREE.BufferAttribute; for (let j = 0; j < p.count; j++) if (p.getY(j) < 0) p.setX(j, p.getX(j) * 0.8); hg.computeVertexNormals();
  b.add(hg, H); bbox(b, D, -4.6, 0.85, -1.7, 4.6, 0.95, 1.7); bbox(b, col("rub", "#2c2c30"), -4.8, 0.55, 1.78, 4.8, 0.75, 1.9); bbox(b, col("rub", "#2c2c30"), -4.8, 0.55, -1.9, 4.8, 0.75, -1.78);
  if (i % 3 === 0) for (let q = 0; q < 6; q++) b.add(new THREE.CylinderGeometry(0.24, 0.24, 6, 10).rotateZ(Math.PI / 2), ST, new THREE.Matrix4().makeTranslation(-0.6, 1.2 + (q > 3 ? 0.44 : 0), -0.75 + (q > 3 ? (q - 3.7) * 0.5 : q * 0.5)));
  else if (i % 3 === 1) { bbox(b, BCm(i + 2), -3.4, 0.95, -1.1, -0.4, 2.6, 1.1); bbox(b, BCm(i + 3), 0.1, 0.95, -1.1, 3.1, 2.6, 1.1); }
  else for (let q = 0; q < 3; q++) b.add(new THREE.CylinderGeometry(0.95, 0.95, 1.6, 18), ST, new THREE.Matrix4().makeTranslation(-2.6 + q * 2.4, 1.75, 0));
  b.build(g); for (const s of [1, -1]) face(g, flagless(String(i), String(i + 1), BC[i % 5]), 1.35, 1.35, [3.0 * s, 0.02, 1.82 * s], s > 0 ? 0 : Math.PI); return g; };
const BCm = (i: number) => col("cont" + (i % 5), BC[i % 5]);
const makeTug = (root: THREE.Object3D) => { const g = new THREE.Group(); root.add(g); const h = mesh(hullGeo(7.5, 3, 1.7), col("tugH", "#25313a"), g); h.position.y = 0.3; const r2 = mesh(hullGeo(7.6, 3.1, 0.22), col("rigR", "#d5432f"), g); r2.position.y = 1.1;
  box(g, col("rigW", "#f0ebdf"), -2.2, 1.1, -0.95, 1.1, 2.7, 0.95); box(g, col("rigW", "#f0ebdf"), -0.9, 2.7, -0.75, 0.9, 4.0, 0.75); box(g, col("rigR", "#d5432f"), -1.1, 4.0, -0.95, 1.1, 4.2, 0.95);
  for (const s of [-1, 1]) for (const x of [-1.6, -0.5, 0.5]) box(g, col("glass", "#7fc0d8"), x - 0.28, 1.75, 0.93 * s, x + 0.28, 2.3, 0.98 * s); box(g, col("glass", "#7fc0d8"), 0.88, 3.05, -0.55, 0.94, 3.7, 0.55); for (const s of [-1, 1]) box(g, col("glass", "#7fc0d8"), -0.6, 3.05, 0.73 * s, 0.6, 3.7, 0.78 * s);
  const f = mesh(new THREE.CylinderGeometry(0.36, 0.42, 1.9, 14), col("rigY", "#eeb52e"), g); f.position.set(-1.6, 3.6, 0); return g; };

export type Anim = {
  calm: THREE.Mesh; whirl: THREE.Mesh; wr: Float32Array; ground: THREE.Mesh; bed: THREE.Mesh; canalW: THREE.Mesh; fall: THREE.Mesh; rig: THREE.Group; pier: THREE.Group; pipe: THREE.Object3D; hook: THREE.Group; needle: THREE.Group; gauge: THREE.Group;
  barges: THREE.Group[]; tug: THREE.Group; trees: THREE.Group[]; tree1: THREE.Group; boat: THREE.Group; boats2: THREE.Group[]; rod: THREE.Group; line: THREE.Mesh; beads: THREE.Mesh[]; rope: THREE.Mesh; sign0: THREE.Mesh; sign1: THREE.Mesh; helmet: THREE.Group; wreck: THREE.Group;
  pizza: THREE.Group; cube: THREE.Mesh; coffee: THREE.Mesh; stir: THREE.Mesh; mud: THREE.Mesh; column: THREE.Mesh; holeRing: THREE.Mesh; chunks: THREE.Mesh[]; drums: THREE.Object3D[]; chip: THREE.Mesh; lever: THREE.Group; cage: THREE.Group; shaftW: THREE.Mesh; scroll: THREE.Texture[];
};
export const NR = 60, NT = 132;
export const polar = (yf: (r: number, th: number) => number, r0: number, r1: number, pw = 1, nr = NR, nt = NT, uvf?: (x: number, z: number, r: number, th: number, y: number) => [number, number]) => {
  const p: number[] = [], uv: number[] = [], ix: number[] = [], rr: number[] = [];
  for (let i = 0; i <= nr; i++) for (let j = 0; j <= nt; j++) { const r = r0 + (r1 - r0) * Math.pow(i / nr, pw), th = (j / nt) * Math.PI * 2, x = r * Math.cos(th), z = r * Math.sin(th), y = yf(r, th); p.push(x, y, z); rr.push(r); uv.push(...(uvf ? uvf(x, z, r, th, y) : [x / (2 * R) + 0.5, z / (2 * R) + 0.5] as [number, number])); }
  for (let i = 0; i < nr; i++) for (let j = 0; j < nt; j++) { const a = i * (nt + 1) + j, b = a + 1, c = a + nt + 1, d = c + 1; ix.push(a, b, c, b, d, c); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals(); return { g, rr: new Float32Array(rr) };
};
const sm = (x: number) => { const t = Math.max(0, Math.min(1, x)); return t * t * (3 - 2 * t); };
const rep = (t: THREE.Texture, x = 1, y = 1) => { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(x, y); return t; };

export const buildSets = (root: THREE.Object3D, kit: Kit): Anim => {
  const b = new Batch(), wood = col("wood", "#a8794c"), dwood = col("dwood", "#6b4a30"), white = col("rigW", "#f0ebdf"), YE = col("rigY", "#eeb52e"), ST = col("rigS", "#5a666c"), RED = col("rigR", "#d5432f"), BLK = col("rub", "#2c2c30");
  // ================= LAKE =================
  const LG = grp(root, LAKE);
  const grassM = lam("pg_grass", () => ({ map: rep(grassHD().clone()) }));
  const gy = (r: number, th: number) => { const x = r * Math.cos(th), z = r * Math.sin(th); let y = r < 46.4 ? -4 + 3.65 * sm((r - 45.2) / 1.2) : -0.35 + 0.35 * sm((r - 46.4) / 1.6); if (r > 62) y += 1.4 * sm((r - 62) / 60) * (0.5 + 0.5 * Math.sin(th * 7)); if (x < 0) y = Math.min(y, y + (-4 - y) * (1 - sm((Math.abs(z) - 4.2) / 1.3))); return y; };
  const ground = mesh(polar(gy, 44.4, 330, 2.6, 60, 420, (x, z) => [x / 9, z / 9]).g, grassM, LG, false);
  const water = lam("pg_water", () => ({ map: rep(lakeTex()) }));
  const calm = mesh(polar(() => 0, 0, 46.6, 1, 4, 64, (x, z) => [x / 16, z / 16]).g, water, LG, false); calm.position.y = WL;
  const W0 = polar(() => 0, 0.05, 46.3, 1.5);
  const whirl = mesh(W0.g, new THREE.MeshPhongMaterial({ map: muddy(), shininess: 14, specular: "#2e2c22", emissive: "#ffffff", emissiveMap: muddy(), emissiveIntensity: 0.2, side: THREE.DoubleSide }), LG, false); whirl.frustumCulled = false;
  const rimK = (r: number) => sm((45 - r) / 5) * sm((r - 3) / 12);
  const bedY = (r: number) => -4 - 17 * sm((45.6 - r) / 8) - 13 * Math.exp(-((r / 13) ** 2));
  const bed = mesh(polar((r, th) => bedY(r + rimK(r) * (1.3 * Math.sin(th * 9) + 0.8 * Math.sin(th * 23 + r))) + rimK(r) * 0.5 * Math.sin(th * 14 + r * 0.7), 0.05, 46.2, 1, 70, 200, (_x, _z, r, th) => [(th / 6.283) * 10, 1 - Math.min(0.99, (-bedY(r) - 4) / 30)]).g, lam("pg_bed", () => ({ map: rep(strataTex()), side: THREE.DoubleSide })), LG, false);
  // canal + the waterfall over its lip
  const scA = rep(streaks("pg_flow", "#8d8a62", "rgba(246,240,216,0.75)", "rgba(74,72,46,0.45)"), 1, 1), scB = rep(streaks("pg_fall", "#a59c74", "rgba(255,250,232,0.9)", "rgba(92,86,56,0.5)"), 2, 1);
  const cg = new THREE.PlaneGeometry(9.4, 200, 1, 40); cg.rotateX(-Math.PI / 2); cg.rotateY(Math.PI / 2); { const u = cg.attributes.uv as THREE.BufferAttribute; for (let i = 0; i < u.count; i++) u.setY(i, u.getY(i) * 10); }
  const canalW = mesh(cg, new THREE.MeshPhongMaterial({ map: scA, shininess: 40, specular: "#777058" }), LG, false); canalW.position.set(-145.4, WL, 0);
  const prof: [number, number][] = [[-45.6, -1], [-44.6, -1.15], [-43.4, -1.7], [-42.0, -3.2], [-40.6, -6.2], [-39.4, -10], [-38.4, -14], [-37.7, -18], [-37.2, -23]], fp: number[] = [], fu: number[] = [], fi: number[] = []; const NZ = 12;
  prof.forEach(([x, y], i) => { for (let j = 0; j <= NZ; j++) { const z = -4.7 + (9.4 * j) / NZ; fp.push(x + (i > 2 ? 0.5 * Math.sin(j * 1.9) : 0), y, z); fu.push(j / NZ, 1 - i / 8); } });
  for (let i = 0; i < prof.length - 1; i++) for (let j = 0; j < NZ; j++) { const a = i * (NZ + 1) + j; fi.push(a, a + 1, a + NZ + 1, a + 1, a + NZ + 2, a + NZ + 1); }
  const fg = new THREE.BufferGeometry(); fg.setAttribute("position", new THREE.Float32BufferAttribute(fp, 3)); fg.setAttribute("uv", new THREE.Float32BufferAttribute(fu, 2)); fg.setIndex(fi); fg.computeVertexNormals();
  const fall = mesh(fg, new THREE.MeshPhongMaterial({ map: scB, shininess: 30, side: THREE.DoubleSide, emissive: "#26241a" }), LG, false);
  // oaks round the lake
  const tb = new Batch(); const h = (i: number, s: number) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };
  for (let i = 0; i < 74; i++) { const th = (i / 74) * Math.PI * 2 + 0.03 * h(i, 1), r = 54 + 22 * h(i, 2), x = r * Math.cos(th), z = r * Math.sin(th), k = 1.15 + 0.7 * h(i, 3);
    if ((z > 0 && Math.abs(x) < 19) || (x < -40 && Math.abs(z) < 24) || (x > 40 && Math.abs(z) < 5) || (z < -48 && Math.abs(x - 17) < 11)) continue;
    const T = new THREE.Matrix4().makeRotationY(h(i, 4) * 6).setPosition(x, 0, z); treeParts((g, m, mt) => tb.add(g, m, T.clone().multiply(mt)), k, i); }
  tb.build(LG);
  // the mine's headframe on the north shore
  const hb = new Batch(); for (const s of [-1, 1]) { beam(hb, RED, [17 + 3 * s, 0, -60], [17 + 0.9 * s, 17, -60], 0.5); beam(hb, RED, [17 + 3 * s, 0, -66], [17 + 0.9 * s, 17, -62], 0.5); }
  for (let i = 1; i < 5; i++) { const a = 3 - (2.1 * i) / 5; beam(hb, RED, [17 - a, i * 3.4, -60], [17 + a, i * 3.4, -60], 0.3); beam(hb, RED, [17 - a - 0.4, (i - 1) * 3.4, -60], [17 + a, i * 3.4, -60], 0.2); }
  bbox(hb, white, 19, 0, -70, 29, 7, -60); bbox(hb, RED, 18.7, 7, -70.3, 29.3, 7.6, -59.7); hb.add(new THREE.TorusGeometry(1.5, 0.2, 8, 24), BLK, new THREE.Matrix4().makeTranslation(17, 17.6, -61)); hb.build(LG);
  face(LG, board("pg_mineS", 1024, 256, "#24507a", [{ t: "SALT MINE", size: 150, col: "#ffffff", y: 134 }], "#ffffff"), 8, 2, [24, 5, -59.9]);
  // rig, pier, drill pipe, hoisting block, weight gauge
  const rig = makeRig(LG, [0, WL, 0]);
  const pipe = mesh(new THREE.CylinderGeometry(0.16, 0.16, 13, 14), ST, rig); pipe.position.y = 7.5; for (const y of [4.6, 8.6]) mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.5, 14), BLK, pipe).position.y = y - 7.5;
  const hook = grp(rig, [0, 6.6, 0]); box(hook, YE, -0.55, 0, -0.35, 0.55, 1.3, 0.35); box(hook, BLK, -0.6, 0.55, -0.37, 0.6, 0.75, 0.37); mesh(new THREE.TorusGeometry(0.34, 0.1, 8, 20), ST, hook).position.y = -0.3;
  const gauge = grp(rig, [-1.9, 0, 4.6]); box(gauge, ST, -0.08, 3, -0.12, 0.08, 4.0, 0.0); { const c = mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.14, 40), BLK, gauge); c.rotation.x = Math.PI / 2; c.position.set(0, 4.55, -0.03); const d = new THREE.Mesh(new THREE.CircleGeometry(0.58, 40), tm(gaugeTex())); d.position.set(0, 4.55, 0.05); gauge.add(d); }
  const needle = grp(gauge, [0, 4.53, 0.08]); box(needle, RED, -0.022, -0.08, 0, 0.022, 0.42, 0.02); mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.05, 16).rotateX(Math.PI / 2), BLK, needle);
  const pier = grp(LG, [0, 0, 0]); { const pb = new Batch(); for (let x = 6.5; x < 47; x += 0.62) bbox(pb, Math.round(x / 0.62) % 3 ? wood : col("wood2", "#b98a5a"), x, -0.12, -1.2, x + 0.55, 0, 1.2); for (let x = 8; x < 47; x += 4) for (const z of [-1.15, 1.15]) { pb.add(new THREE.CylinderGeometry(0.14, 0.14, 5, 8), dwood, new THREE.Matrix4().makeTranslation(x, -1.6, z)); } for (const z of [-1.15, 1.15]) bbox(pb, dwood, 6.5, 0.78, z - 0.05, 47, 0.88, z + 0.05); pb.build(pier); }
  // sign
  const sg = grp(LG, SIGN); for (const x of [-0.8, 0.8]) box(sg, dwood, x - 0.07, 0, -0.1, x + 0.07, 2.35, 0.0); box(sg, dwood, -1.12, 0.95, -0.04, 1.12, 2.6, 0.02);
  const sign0 = face(sg, signTex(false), 2.1, 1.55, [0, 1.78, 0.04]), sign1 = face(sg, signTex(true), 2.1, 1.55, [0, 1.78, 0.04]);
  // floaters
  const barges = [0, 1, 2, 3, 4].map((i) => makeBarge(LG, i)), tug = makeTug(LG), trees = [0, 1, 2, 3, 4].map((i) => makeTree(LG, [-6 + i * 4.4, 0, -48.6 - (i % 2) * 2], 1.05 + 0.15 * (i % 3), i)), tree1 = makeTree(LG, TREE1, 0.95, 1);
  const boat = makeBoat(LG, "#d23f2c", "R"), boats2 = [makeBoat(LG, "#f0ebdf", "W", 1.9), makeBoat(LG, "#2f7a9a", "B", 1.7)];
  for (const bt of boats2) { box(bt, white, -1.1, 0.5, -0.4, -0.1, 1.35, 0.4); box(bt, RED, -1.2, 1.35, -0.5, 0, 1.43, 0.5); const m = mesh(new THREE.CylinderGeometry(0.03, 0.04, 2, 6), dwood, bt); m.position.set(0.3, 1.4, 0); }
  // fishing rod and line (relative to the boat)
  const rod = new THREE.Group(); LG.add(rod); { const rb = new Batch(); beam(rb, col("rodM", "#4a3524"), [0.34, 0.98, 0.12], [1.42, 2.12, 0.2], 0.035); rb.build(rod); }
  const line = mesh(new THREE.CylinderGeometry(0.009, 0.009, 1, 5), col("lineM", "#fdfaf0"), rod, false); const beads = [0, 1, 2, 3].map((i) => mesh(sph(0.05, 10, 8), i % 2 ? white : RED, rod, false));
  const rope = mesh(new THREE.CylinderGeometry(0.03, 0.03, 1, 6), col("ropeM", "#e3cf98"), LG);
  const helmet = grp(LG, [0, 0, 0]); { const d = mesh(new THREE.SphereGeometry(0.3, 18, 8, 0, Math.PI * 2, 0, Math.PI / 2), white, helmet); d.scale.y = 0.85; mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.03, 22), white, helmet); }
  // what is left on the bare bed
  const wreck = grp(LG, [0, 0, 0]);
  // ================= DECK (hole + pizza) =================
  const DE = grp(root, DECK); { const p = mesh(new THREE.PlaneGeometry(8, 8), lam("pg_plateM2", () => ({ map: rep(plateTex().clone(), 5, 5) })), DE, false); p.rotation.x = -Math.PI / 2;
    const ring = mesh(new THREE.TorusGeometry(0.2, 0.025, 10, 48), YE, DE); ring.rotation.x = Math.PI / 2; ring.position.y = 0.012; const hole = new THREE.Mesh(new THREE.CircleGeometry(0.19, 48), new THREE.MeshBasicMaterial({ color: "#07080a" })); hole.rotation.x = -Math.PI / 2; hole.position.y = 0.006; DE.add(hole);
    // the bit lying beside it, the box
    const bit = grp(DE, [0.5, 0.17, -0.3]); bit.rotation.set(0, 0.5, Math.PI / 2 - 0.02); mesh(new THREE.CylinderGeometry(0.075, 0.075, 1.4, 18), ST, bit).position.y = -0.85; mesh(new THREE.CylinderGeometry(0.165, 0.11, 0.2, 18), col("bitM", "#7c868c"), bit).position.y = -0.08;
    for (let i = 0; i < 3; i++) { const a = (i / 3) * 6.283, c = grp(bit, [0.075 * Math.cos(a), 0.08, 0.075 * Math.sin(a)]); mesh(new THREE.ConeGeometry(0.085, 0.13, 14), YE, c).rotation.z = 0.5 * Math.cos(a); for (let j = 0; j < 9; j++) { const q = (j / 9) * 6.283; mesh(sph(0.014, 8, 6), BLK, c).position.set(0.075 * Math.cos(q), -0.035, 0.075 * Math.sin(q)); } }
    const bx = grp(DE, [-0.36, 0, -0.42]); bx.rotation.y = 0.28; box(bx, col("card", "#d9b98a"), -0.24, 0, -0.24, 0.24, 0.04, 0.24); face(bx, board("pg_box", 768, 768, "#f4e6c8", [{ t: "PIZZA", size: 190, col: "#c8321f", y: 250 }, { t: "LARGE", size: 110, col: "#2f6a3c", y: 430 }, { t: "14 INCH", size: 140, col: "#241726", y: 580 }], "#c8321f"), 0.48, 0.48, [0, 0.29, -0.22], 0, -0.12); }
  const pizza = grp(DE, [0, 1, 0]); { mesh(new THREE.CylinderGeometry(0.186, 0.18, 0.016, 48), col("crust", "#c98237"), pizza); const t = mesh(new THREE.CircleGeometry(0.184, 48), tm(pizzaTex()), pizza, false); t.rotation.x = -Math.PI / 2; t.position.y = 0.0095; const c = mesh(new THREE.TorusGeometry(0.176, 0.013, 10, 48), col("crust", "#c98237"), pizza); c.rotation.x = Math.PI / 2; c.position.y = 0.008; }
  // ================= COFFEE =================
  const CO = grp(root, COFFEE); { const t = mesh(new THREE.PlaneGeometry(4, 4), lam("pg_table", () => ({ map: rep(ctex("pg_tableT", 512, 512, (g, r) => { g.fillStyle = "#c98a55"; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 90; i++) { g.strokeStyle = `rgba(110,60,26,${0.08 + r() * 0.14})`; g.lineWidth = 1 + r() * 5; const y = r() * 512; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(170, y + 8, 340, y - 8, 512, y); g.stroke(); } }), 5, 5) })), CO, false); t.rotation.x = -Math.PI / 2;
    const mug = [[0.0, 0.004], [0.075, 0.004], [0.09, 0.02], [0.098, 0.07], [0.1, 0.15], [0.106, 0.156], [0.094, 0.156], [0.09, 0.09], [0.0, 0.09]].map(([x, y]) => new THREE.Vector2(x, y)); const mm = mesh(new THREE.LatheGeometry(mug, 48), lam("pg_mug", () => ({ color: "#d8412f", side: THREE.DoubleSide })), CO); void mm;
    const hd = mesh(new THREE.TorusGeometry(0.045, 0.012, 10, 24), col("mugH", "#d8412f"), CO); hd.position.set(0.112, 0.085, 0); const sc = mesh(new THREE.CylinderGeometry(0.17, 0.12, 0.014, 48), white, CO); sc.position.y = 0.001;
    const sb = grp(CO, [-0.24, 0, -0.16]); mesh(new THREE.CylinderGeometry(0.075, 0.055, 0.07, 28), col("glass", "#7fc0d8"), sb).position.y = 0.035; for (let i = 0; i < 9; i++) { const c = mesh(new THREE.BoxGeometry(0.034, 0.034, 0.034), white, sb); c.position.set(0.035 * Math.cos(i * 2.4), 0.075 + 0.018 * (i % 3), 0.035 * Math.sin(i * 2.4)); c.rotation.set(i, i * 2, 0); }
    const wall = mesh(new THREE.PlaneGeometry(6, 3), col("dinerW", "#6fb0a8"), CO, false); wall.position.set(0, 1, -1.6); for (let i = -8; i < 9; i++) box(CO, col("dinerS", "#f3e6c8"), i * 0.3 - 0.03, 0, -1.59, i * 0.3 + 0.03, 0.55, -1.56, false); }
  const coffee = mesh(new THREE.CircleGeometry(0.0945, 48), new THREE.MeshPhongMaterial({ color: "#5a2f16", shininess: 90, specular: "#b08a60" }), CO, false); coffee.rotation.x = -Math.PI / 2; coffee.position.y = 0.138;
  const stir = mesh(new THREE.TorusGeometry(0.03, 0.0022, 6, 40), col("foamC", "#d9a876"), CO, false); stir.rotation.x = Math.PI / 2; stir.position.y = 0.1395;
  const cube = mesh(new THREE.BoxGeometry(0.042, 0.042, 0.042), col("sugarW", "#fffdf6"), CO);
  // ================= CUTAWAY =================
  const CG = grp(root, CUT); { const p = new THREE.Mesh(new THREE.PlaneGeometry(24, 56), tm(cutTex())); p.position.set(0, -28, 0); CG.add(p); const top = mesh(new THREE.PlaneGeometry(24, 60, 1, 1), water, CG, false); top.rotation.x = -Math.PI / 2; top.position.set(0, 0, -30); for (const s of [-1, 1]) box(CG, col("side", "#7a5534"), s > 0 ? 12 : -12.4, -56, -60, s > 0 ? 12.4 : -12, 0, 0, false);
    const r2 = makeRig(CG, [0, 0, -7]); r2.scale.setScalar(0.8); const bt = makeBoat(CG, "#d23f2c", "R", 1.1); bt.position.set(-6.5, 0, -2.2); bt.rotation.y = 0.3; }
  // ================= MINE GALLERY =================
  const MG = grp(root, MINE); const salt = lam("pg_saltM", () => ({ map: rep(saltTex()) })), mb = new Batch();
  { const f = mesh(new THREE.PlaneGeometry(16, 64), lam("pg_saltF", () => ({ map: rep(saltTex().clone(), 3, 10), color: "#d6d2ce" })), MG, false); f.rotation.x = -Math.PI / 2; f.position.set(0, 0, -16);
    const c = mesh(new THREE.PlaneGeometry(16, 64), lam("pg_saltC", () => ({ map: rep(saltTex().clone(), 2, 8), color: "#c9c6cc" })), MG, false); c.rotation.x = Math.PI / 2; c.position.set(0, 8, -16);
    for (const s of [-1, 1]) { const w = mesh(new THREE.PlaneGeometry(64, 8), lam("pg_saltW", () => ({ map: rep(saltTex().clone(), 8, 1) })), MG, false); w.rotation.y = (-s * Math.PI) / 2; w.position.set(8 * s, 4, -16); }
    const e = mesh(new THREE.PlaneGeometry(16, 8), col("dark", "#39415c"), MG, false); e.position.set(0, 4, -47); }
  for (const [x, z, w] of [[-4.6, -0.6, 1.5], [6.9, 2.8, 1.1], [-5.4, -14, 2], [5.4, -14, 2], [-5.4, -26, 2], [5.4, -26, 2]]) { const g = mergeVertices(new THREE.CylinderGeometry(w * 0.95, w * 1.15, 8, 7)); mb.add(g, salt, new THREE.Matrix4().makeRotationY(x).setPosition(x, 4, z)); }
  mb.build(MG, false);
  for (let i = 0; i < 9; i++) for (const s of [-1, 1]) { const l = new THREE.Mesh(sph(0.13, 12, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color("#ffd88a").multiplyScalar(2.6) })); l.position.set(2.7 * s, 7.1, 9 - i * 6); MG.add(l); box(MG, BLK, 2.7 * s - 0.02, 7.2, 9 - i * 6 - 0.02, 2.7 * s + 0.02, 8, 9 - i * 6 + 0.02, false); }
  { const tr = grp(MG, [3.4, 0, -20]); box(tr, YE, -1.4, 0.9, -3, 1.4, 2.6, 1.2); box(tr, YE, -1.2, 0.8, 1.2, 1.2, 2.9, 2.6); box(tr, col("glass", "#7fc0d8"), -1, 1.9, 2.6, 1, 2.7, 2.64); for (const x of [-1.2, 1.2]) for (const z of [-2, 1.6]) { const w = mesh(new THREE.CylinderGeometry(0.75, 0.75, 0.5, 18).rotateZ(Math.PI / 2), BLK, tr); w.position.set(x, 0.75, z); } }
  const lever = grp(MG, [6.75, 1.62, 4.12]); { box(MG, col("panelG", "#6d8a86"), 6.2, 1.0, 3.92, 7.35, 2.35, 4.06); face(MG, board("pg_power", 768, 256, "#eeb52e", [{ t: "MAIN POWER", size: 104, col: "#241726", y: 134 }], "#241726"), 1.0, 0.33, [6.78, 2.12, 4.075]); box(lever, BLK, -0.05, 0, 0, 0.05, 0.36, 0.07); mesh(sph(0.085), RED, lever).position.set(0, 0.38, 0.05); }
  const chip = mesh(new THREE.DodecahedronGeometry(0.17), col("saltW", "#fbf8f2"), MG);
  const mudT = rep(streaks("pg_mudS", "#7b6140", "rgba(222,196,150,0.55)", "rgba(66,46,26,0.5)"), 3, 6);
  const mg = new THREE.PlaneGeometry(16, 60, 40, 120); mg.rotateX(-Math.PI / 2); mg.translate(0, 0, -20); const mud = mesh(mg, new THREE.MeshPhongMaterial({ map: mudT, shininess: 50, specular: "#a08c68" }), MG, false); mud.frustumCulled = false;
  const colT = rep(streaks("pg_colS", "#93805a", "rgba(250,240,214,0.85)", "rgba(84,64,38,0.5)"), 3, 1);
  const column = mesh(new THREE.CylinderGeometry(1, 1.25, 8.6, 28, 1, true), new THREE.MeshPhongMaterial({ map: colT, shininess: 40, emissive: "#2a2214" }), MG); column.position.set(0, 4, -11);
  const holeRing = mesh(new THREE.TorusGeometry(1, 0.22, 7, 22), col("saltW", "#fbf8f2"), MG); holeRing.rotation.x = Math.PI / 2; holeRing.position.set(0, 7.95, -11);
  const chunks = Array.from({ length: 14 }, (_, i) => mesh(new THREE.DodecahedronGeometry(0.16 + 0.05 * (i % 4)), col("saltW", "#fbf8f2"), MG));
  const drums = [0, 1, 2, 3].map((i) => { const d = kitClone(kit, "barrel", 0.95) ?? new THREE.Group(); const g = new THREE.Group(); g.add(d); if (!d.children.length && !(d as THREE.Mesh).isMesh) mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.95, 16), i % 2 ? RED : BLK, g); MG.add(g); return g; });
  // ================= SHAFT =================
  const SG = grp(root, SHAFT); { const rock = lam("pg_shaft", () => ({ map: rep(saltTex().clone(), 1, 9), color: "#a9adc0" })); const w = mesh(new THREE.PlaneGeometry(9, 80), rock, SG, false); w.position.set(0, 34, -1.6); for (const s of [-1, 1]) { const q = mesh(new THREE.PlaneGeometry(12, 80), rock, SG, false); q.rotation.y = (-s * Math.PI) / 2; q.position.set(2.6 * s, 34, 2); }
    for (let y = -2; y < 70; y += 3) { box(SG, dwood, -2.6, y, -1.58, 2.6, y + 0.3, -1.35, false); const l = new THREE.Mesh(sph(0.1, 10, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color("#ffd88a").multiplyScalar(2.4) })); l.position.set(y % 2 ? 2.2 : -2.2, y + 1.2, -1.3); SG.add(l); } for (const s of [-1, 1]) box(SG, ST, 1.62 * s - 0.06, -4, -0.7, 1.62 * s + 0.06, 74, -0.58, false); }
  const cage = grp(SG, [0, 0, 0]); { for (const x of [-1.48, 1.48]) for (const z of [-0.75, 0.75]) box(cage, YE, x - 0.05, 0, z - 0.05, x + 0.05, 2.75, z + 0.05); box(cage, YE, -1.55, -0.12, -0.8, 1.55, 0, 0.8); box(cage, YE, -1.55, 2.7, -0.8, 1.55, 2.85, 0.8, false); box(cage, YE, -1.5, 0.95, 0.75, 1.5, 1.02, 0.8); box(cage, ST, -0.05, 2.85, -0.05, 0.05, 60, 0.05, false); face(cage, board("pg_cageS", 1024, 192, "#f7f1e0", [{ t: "MAX 8 PERSONS", size: 112, col: "#c8321f", y: 100 }], "#c8321f"), 1.9, 0.36, [0, 2.98, 0.82]); }
  const shaftW = mesh(new THREE.PlaneGeometry(5.2, 12, 1, 1), new THREE.MeshPhongMaterial({ map: mudT, shininess: 50 }), SG, false); shaftW.rotation.x = -Math.PI / 2; shaftW.position.set(0, 0.3, 4);
  // ================= THE BOTTOM =================
  const DG = grp(root, DEEP); { const f = mesh(new THREE.PlaneGeometry(120, 120, 60, 60), col("mudF", "#8a7a58"), DG, false); const p = f.geometry.attributes.position as THREE.BufferAttribute; for (let i = 0; i < p.count; i++) p.setZ(i, 0.35 * Math.sin(p.getX(i) * 0.5) * Math.cos(p.getY(i) * 0.4)); f.geometry.computeVertexNormals(); f.rotation.x = -Math.PI / 2;
    const r2 = makeRig(DG, [7, 0.6, -13]); r2.rotation.set(0.25, 0.35, 1.02); const bg = makeBarge(DG, 1); bg.position.set(-8, 0.6, -15); bg.rotation.set(0.1, 0.7, 0.12);
    const bx = grp(DG, [-1.35, 0.42, 5.6]); bx.rotation.set(-0.1, 0.2, 0.14); bx.scale.setScalar(1.7); box(bx, col("card", "#d9b98a"), -0.24, 0, -0.24, 0.24, 0.05, 0.24); face(bx, board("pg_box", 768, 768, "#f4e6c8", [], "#c8321f"), 0.48, 0.48, [0, 0.28, -0.2], 0, -0.15);
    for (let i = 0; i < 16; i++) { const w = mesh(new THREE.ConeGeometry(0.09, 1.4 + (i % 4) * 0.5, 6), col("weed", "#4f8a5a"), DG); w.position.set(-6 + i * 0.85 + Math.sin(i * 5), 0.7, -1.5 - (i % 5) * 1.3); w.rotation.z = 0.15 * Math.sin(i * 3); } }
  b.build(root);
  void DK; void jit;
  return { calm, whirl, wr: W0.rr, ground, bed, canalW, fall, rig, pier, pipe, hook, needle, gauge, barges, tug, trees, tree1, boat, boats2, rod, line, beads, rope, sign0, sign1, helmet, wreck, pizza, cube, coffee, stir, mud, column, holeRing, chunks, drums, chip, lever, cage, shaftW, scroll: [scA, scB, mudT, colT, water.map as THREE.Texture] };
};
