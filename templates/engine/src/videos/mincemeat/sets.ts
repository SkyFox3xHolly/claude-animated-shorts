// The five places of Operation Mincemeat, built with the engine's tools (Batch, boxGeo, lam two-tone materials,
// painted canvas textures, Kenney CC0 props re-lit): our own sets, nothing taken from the bridge town.
import * as THREE from "three";
import { Batch, boxGeo, V, lam, Kit } from "../bridge/build";
import { ctex, jit, planksHD, stoneHD } from "../bridge/paint";
import { twoTone } from "../bridge/shade";
import { NOINK } from "../bridge/ink";
import { BEACH, HQ, OFFICE, SEA, SICILY, V3, add } from "./story";

const T = (x: number, y: number, z: number, ry = 0, s = 1) =>
  new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), ry), V(s, s, s));
const bx = (b: Batch, m: THREE.Material, p: V3, x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, tile = 0) =>
  b.add(boxGeo(V(p[0] + x0, p[1] + y0, p[2] + z0), V(p[0] + x1, p[1] + y1, p[2] + z1), tile), m);

// ---------------- painted textures (ours) ----------------
const sandTex = (key: string, base: string) => ctex(key, 1024, 1024, (g, r) => {
  g.fillStyle = base; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 260; i++) { // soft tone patches
    g.fillStyle = jit(r, base, 0.07, 4, 0.1) + "55"; g.beginPath();
    g.ellipse(r() * 1024, r() * 1024, 30 + r() * 90, 12 + r() * 30, r() * 3, 0, Math.PI * 2); g.fill();
  }
  for (let i = 0; i < 1800; i++) { g.fillStyle = r() < 0.5 ? "rgba(120,80,40,0.35)" : "rgba(255,250,235,0.5)"; g.fillRect(r() * 1024, r() * 1024, 2 + r() * 3, 2 + r() * 2); }
  for (let i = 0; i < 26; i++) { // ripple marks
    const y = r() * 1024, x = r() * 1024, w = 80 + r() * 160;
    g.strokeStyle = "rgba(150,105,60,0.28)"; g.lineWidth = 4; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + w / 2, y - 10, x + w, y); g.stroke();
  }
});
const plasterTex = (key: string, base: string, trim: string) => ctex(key, 1024, 1024, (g, r) => {
  g.fillStyle = base; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 160; i++) { g.fillStyle = jit(r, base, 0.05, 3, 0.08) + "40"; g.beginPath(); g.ellipse(r() * 1024, r() * 1024, 40 + r() * 140, 30 + r() * 90, 0, 0, Math.PI * 2); g.fill(); }
  g.fillStyle = trim; g.fillRect(0, 700, 1024, 324); // wainscot: lower third of a 3.2 m tile
  g.fillStyle = "rgba(40,30,40,0.55)"; g.fillRect(0, 690, 1024, 14);
  for (let x = 0; x < 1024; x += 256) { g.fillStyle = "rgba(40,30,40,0.35)"; g.fillRect(x, 720, 6, 300); }
});
const clothTex = (key: string, base: string) => ctex(key, 512, 512, (g, r) => {
  g.fillStyle = base; g.fillRect(0, 0, 512, 512);
  for (let x = 0; x < 512; x += 64) { const gr = g.createLinearGradient(x, 0, x + 64, 0); gr.addColorStop(0, "rgba(0,0,0,0.18)"); gr.addColorStop(0.5, "rgba(255,255,255,0.08)"); gr.addColorStop(1, "rgba(0,0,0,0.18)"); g.fillStyle = gr; g.fillRect(x, 0, 64, 512); }
  for (let i = 0; i < 40; i++) { g.fillStyle = jit(r, base, 0.05) + "30"; g.fillRect(r() * 512, r() * 512, 40, 6); }
});
/** the staff map: a text-free Mediterranean (u along x, v toward the camera = south). 2048 x 1268 */
export const MAP_U = (u: number) => -2.1 + 4.2 * u, MAP_V = (v: number) => -1.3 + 2.6 * v;
export const mapTex = () => ctex("medMap", 2048, 1268, (g) => {
  const W = 2048, H = 1268, P = (pts: number[][]) => pts.map(([u, v]) => [u * W, v * H]);
  g.fillStyle = "#86bcd8"; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 40; i++) { g.strokeStyle = "rgba(255,255,255,0.12)"; g.lineWidth = 3; g.beginPath(); g.moveTo(0, i * 32); g.lineTo(W, i * 32 + 18); g.stroke(); }
  const land = (pts: number[][], col = "#e3d3a2") => {
    const q = P(pts); g.beginPath(); q.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath();
    g.fillStyle = col; g.fill(); g.strokeStyle = "#4c3a2a"; g.lineWidth = 7; g.lineJoin = "round"; g.stroke();
  };
  // Europe across the top, France / Spain left, the Balkans right
  land([[0, 0], [1, 0], [1, 0.2], [0.86, 0.26], [0.72, 0.18], [0.6, 0.12], [0.46, 0.13], [0.4, 0.2], [0.3, 0.22], [0.2, 0.2], [0.14, 0.3], [0.08, 0.46], [0.0, 0.5]]);
  // Italy: the boot
  land([[0.4, 0.17], [0.47, 0.14], [0.5, 0.24], [0.56, 0.34], [0.64, 0.42], [0.66, 0.47], [0.62, 0.46], [0.6, 0.52], [0.58, 0.58], [0.555, 0.6], [0.55, 0.53], [0.52, 0.45], [0.47, 0.37], [0.42, 0.28]]);
  land([[0.47, 0.63], [0.56, 0.6], [0.545, 0.69]], "#e9d9a8");        // Sicily
  land([[0.29, 0.38], [0.33, 0.37], [0.34, 0.5], [0.3, 0.52]]);       // Sardinia
  land([[0.3, 0.26], [0.33, 0.25], [0.33, 0.34], [0.31, 0.35]]);      // Corsica
  // Greece hanging off the Balkans, with the Peloponnese
  land([[0.72, 0.2], [0.9, 0.24], [0.88, 0.36], [0.84, 0.42], [0.86, 0.5], [0.82, 0.58], [0.78, 0.55], [0.79, 0.47], [0.75, 0.4], [0.72, 0.3]]);
  land([[0.92, 0.3], [1, 0.26], [1, 0.62], [0.95, 0.56], [0.93, 0.42]]); // Turkey edge
  // North Africa along the bottom
  land([[0, 0.78], [0.2, 0.74], [0.38, 0.78], [0.48, 0.73], [0.52, 0.8], [0.62, 0.9], [0.8, 0.92], [1, 0.88], [1, 1], [0, 1]], "#dcc28a");
  for (let i = 0; i < 9; i++) { g.strokeStyle = "rgba(60,50,40,0.18)"; g.lineWidth = 3; g.beginPath(); g.moveTo((i + 1) * W / 10, 0); g.lineTo((i + 1) * W / 10, H); g.stroke(); }
});
const mapPoint = (u: number, v: number): [number, number] => [MAP_U(u), MAP_V(v)];
export const MAP = { sicily: mapPoint(0.515, 0.645), greece: mapPoint(0.81, 0.45), africa: mapPoint(0.5, 0.93), italy: mapPoint(0.56, 0.46) };

/** "a glow of windows / lamps": emissive flat material, bloomed by the post chain */
const glow = (col: string, k: number) => new THREE.MeshBasicMaterial({ color: new THREE.Color(col).multiplyScalar(k), toneMapped: true });

// ---------------- sets ----------------
export const buildSets = (root: THREE.Object3D, kit: Kit) => {
  const b = new Batch();
  const M = {
    sand: lam("mm_sand", () => ({ map: sandTex("mm_sandTex", "#e6c995") })),
    wetsand: lam("mm_wet", () => ({ map: sandTex("mm_wetTex", "#b99b72") })),
    sandS: lam("mm_sandS", () => ({ map: sandTex("mm_sandSTex", "#f0d6a0") })),
    hill: lam("mm_hill", () => ({ color: "#a5a06a" })), hillFar: lam("mm_hillFar", () => ({ color: "#b39cb2" })),
    wood: lam("mm_planks", () => ({ map: planksHD() })),
    darkwood: lam("mm_dwood", () => ({ color: "#6e4630" })),
    officeWall: lam("mm_owall", () => ({ map: plasterTex("mm_owallTex", "#c9c4a4", "#5e4a3a") })),
    hqWall: lam("mm_hwall", () => ({ map: plasterTex("mm_hwallTex", "#9fae9c", "#4f5a48") })),
    sheet: lam("mm_sheet", () => ({ map: clothTex("mm_sheetTex", "#eeeae0") })),
    curtainR: lam("mm_curtR", () => ({ map: clothTex("mm_curtRTex", "#a83a3a") })),
    curtainB: lam("mm_curtB", () => ({ map: clothTex("mm_curtBTex", "#2d3a6a") })),
    green: lam("mm_felt", () => ({ color: "#3e6b4a" })),
    map: lam("mm_map", () => ({ map: mapTex() })),
    metal: twoTone(new THREE.MeshPhongMaterial({ color: "#59657a", specular: "#9aa4b4", shininess: 40 }), 0.2),
    hull: twoTone(new THREE.MeshPhongMaterial({ color: "#7d879a", specular: "#8a93a8", shininess: 35 }), 0.2),
    stone: lam("mm_stone", () => ({ map: stoneHD("mm_stoneHD", ["#d8cdb8", "#cec2aa", "#e0d6c2", "#c4b8a0"], "#9a8e7a") })),
    white: lam("mm_white", () => ({ color: "#f1ece2" })), roofT: lam("mm_roofT", () => ({ color: "#c0654a" })),
    craft: lam("mm_craft", () => ({ color: "#6f7a5c" })), brass: lam("mm_brass", () => ({ color: "#c9a24a" })),
  };
  const kp = (name: string, p: V3, h: number, ry = 0) => { // Kenney prop, base on p, height h
    const o = kit[name]; if (!o) return;
    const box = new THREE.Box3().setFromObject(o), s = h / Math.max(0.01, box.max.y - box.min.y);
    b.addObject(o, T(p[0], p[1] - box.min.y * s, p[2], ry, s));
  };

  // ===== BEACH: Huelva at dawn. Sea toward -z, the shore at z = 0, low dunes and a white town behind =====
  {
    const P = BEACH;
    b.add(slope(add(P, -160, 0, 0), 320, 9, -0.35), M.wetsand);              // wet slope into the sea (z -9 .. 0)
    b.add(flat(add(P, -160, 0, 0), 320, 120), M.sand);                        // dry beach z 0 .. 120
    for (let i = 0; i < 9; i++) { // dunes: long low mounds
      const x = -60 + i * 16, z = 16 + (i % 3) * 5;
      b.add(mound(1.2 + (i % 2) * 0.8, 10, 4), M.sand, T(P[0] + x, 0, P[2] + z, 0.2 * (i % 3)));
    }
    kp("boat-row-large", add(P, -4.2, 0, 3.0), 1.0, 0.5);
    kp("boat-row-small", add(P, -9.5, 0, 6.5), 0.8, -0.4);
    for (const [n, x, z, h] of [["rocks-large", 7, -1.5, 1.4], ["rocks-medium", 9.5, 0.5, 0.8], ["rocks-a", -12, -2, 0.9], ["rocks-b", 4.5, -6, 0.7]] as const) kp(n, add(P, x, 0, z), h);
    kp("barrel", add(P, -6.2, 0, 4.2), 0.9); kp("crate", add(P, -5.4, 0, 5.0), 0.6, 0.4);
    for (let i = 0; i < 4; i++) bx(b, M.darkwood, P, -14 + i * 2.2, 0, 7, -13.88 + i * 2.2, 1.4, 7.12); // net posts
    // white town on the far point (left of the sea view) + far lilac hills
    for (let i = 0; i < 14; i++) {
      const x = -150 + (i % 7) * 9, z = -95 - Math.floor(i / 7) * 10, h = 5 + ((i * 7) % 5);
      bx(b, M.white, P, x, 0, z, x + 7, h, z + 7); bx(b, M.roofT, P, x - 0.3, h, z - 0.3, x + 7.3, h + 0.6, z + 7.3);
    }
    b.add(mound(14, 160, 40), M.hill, T(P[0] - 140, 0, P[2] - 110));
    b.add(mound(30, 300, 60), M.hillFar, T(P[0] - 60, 0, P[2] - 330));
  }

  // ===== OFFICE: London, night. Room 9 x 7 m, no ceiling, front wall left out for the lens =====
  {
    const P = OFFICE;
    b.add(flat(add(P, -4.5, 0, -3.5), 9, 7, 0.001), M.wood);
    bx(b, M.officeWall, P, -4.5, 0, -3.7, 4.5, 3.2, -3.5, 3.2);            // back wall
    bx(b, M.officeWall, P, -4.7, 0, -3.5, -4.5, 3.2, 3.5, 3.2);            // left wall
    bx(b, M.officeWall, P, 4.5, 0, -3.5, 4.7, 3.2, 3.5, 3.2);              // right wall
    // the long table with the sheet (Martin lies on it), and its legs
    bx(b, M.sheet, P, -1.4, 0.82, -0.5, 1.4, 0.92, 0.5);
    for (const [x, z] of [[-1.3, -0.4], [1.3, -0.4], [-1.3, 0.4], [1.3, 0.4]]) bx(b, M.darkwood, P, x - 0.05, 0, z - 0.05, x + 0.05, 0.82, z + 0.05);
    // desk + lamp at the back right, filing cabinets, blackout window, wall map
    bx(b, M.darkwood, P, 1.9, 0.72, -3.4, 3.9, 0.8, -2.5); bx(b, M.darkwood, P, 1.95, 0, -3.35, 2.4, 0.72, -2.55); bx(b, M.darkwood, P, 3.4, 0, -3.35, 3.85, 0.72, -2.55);
    bx(b, M.brass, P, 3.0, 0.8, -3.1, 3.06, 1.25, -3.04);
    for (let i = 0; i < 3; i++) bx(b, M.metal, P, -4.4, 0, -3.3 + i * 0.62, -3.85, 1.35, -2.75 + i * 0.62);
    bx(b, M.curtainB, P, -2.9, 0.6, -3.5, -2.2, 3.0, -3.42); bx(b, M.curtainB, P, -0.6, 0.6, -3.5, 0.1, 3.0, -3.42);
    bx(b, M.darkwood, P, -2.2, 0.95, -3.5, -0.6, 1.05, -3.42); bx(b, M.darkwood, P, -1.45, 1.0, -3.5, -1.35, 2.8, -3.43);
    // MAP on the right wall (a lit painted board)
    const wm = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 1.36), lam("mm_map", () => ({ map: mapTex() })));
    wm.position.set(P[0] + 4.48, 1.85, P[2] - 0.6); wm.rotation.y = -Math.PI / 2; wm.receiveShadow = true; root.add(wm);
    const win = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.8), glow("#2b4a8c", 0.9)); win.position.set(P[0] - 1.4, 1.95, P[2] - 3.49); win.layers.set(NOINK); root.add(win);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 8), glow("#ffd9a0", 4.0)); bulb.position.set(P[0] + 3.03, 1.2, P[2] - 3.0); bulb.layers.set(NOINK); root.add(bulb);
    const shadeG = new THREE.ConeGeometry(0.22, 0.2, 16, 1, true); b.add(shadeG, M.green, T(P[0] + 3.03, 1.3, P[2] - 3.0));
  }

  // ===== HQ: German staff room by day. Big map table in the middle =====
  {
    const P = HQ;
    b.add(flat(add(P, -5, 0, -4), 10, 8, 0.001), M.wood);
    bx(b, M.hqWall, P, -5, 0, -4.2, 5, 3.6, -4, 3.6); bx(b, M.hqWall, P, -5.2, 0, -4, -5, 3.6, 4, 3.6); bx(b, M.hqWall, P, 5, 0, -4, 5.2, 3.6, 4, 3.6);
    // map table: dark frame + painted map top
    bx(b, M.darkwood, P, -2.2, 0.78, -1.4, 2.2, 0.88, 1.4);
    for (const [x, z] of [[-2.0, -1.2], [2.0, -1.2], [-2.0, 1.2], [2.0, 1.2]]) bx(b, M.darkwood, P, x - 0.08, 0, z - 0.08, x + 0.08, 0.78, z + 0.08);
    const top = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 2.6), M.map); top.rotation.x = -Math.PI / 2; top.position.set(P[0], 0.882, P[2]);
    top.receiveShadow = true; root.add(top);
    // tall windows in the back wall (bright), red curtains, a cabinet, chairs
    for (const x of [-3.2, 0, 3.2]) {
      const w = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 2.2), glow("#dfeaff", 1.25)); w.position.set(P[0] + x, 1.9, P[2] - 3.99); w.layers.set(NOINK); root.add(w);
      bx(b, M.darkwood, P, x - 0.7, 0.75, -4, x + 0.7, 0.82, -3.92); bx(b, M.darkwood, P, x - 0.05, 0.8, -4, x + 0.05, 3.0, -3.95);
      bx(b, M.curtainR, P, x - 1.15, 0.4, -3.98, x - 0.68, 3.3, -3.86); bx(b, M.curtainR, P, x + 0.68, 0.4, -3.98, x + 1.15, 3.3, -3.86);
    }
    bx(b, M.darkwood, P, 4.2, 0, -2.5, 4.95, 1.9, -0.6);
    for (const x of [-1.4, 1.4]) { bx(b, M.darkwood, P, x - 0.25, 0.45, 1.75, x + 0.25, 0.52, 2.25); bx(b, M.darkwood, P, x - 0.25, 0.52, 2.2, x + 0.25, 1.05, 2.27); }
  }

  // ===== SEA: night, HMS Seraph surfaced (our own model: pressure hull, casing deck, conning tower) =====
  {
    const P = SEA;
    const hull = new THREE.CylinderGeometry(1.45, 1.45, 34, 24, 1); hull.rotateZ(Math.PI / 2); hull.scale(1, 0.8, 1);
    b.add(hull, M.hull, T(P[0], 0.15, P[2]));
    for (const s of [-1, 1]) { const c = new THREE.ConeGeometry(1.45, 7, 24); c.rotateZ(-s * Math.PI / 2); c.scale(1, 0.8, 1); b.add(c, M.hull, T(P[0] + s * 20.5, 0.15, P[2])); }
    bx(b, M.wood, P, -18, 1.25, -0.75, 19, 1.4, 0.75, 1.5);                  // casing deck
    bx(b, M.hull, P, 2.0, 1.4, -0.9, 6.2, 3.9, 0.9);                          // conning tower
    const bridgeC = new THREE.CylinderGeometry(0.9, 0.9, 2.5, 20); bridgeC.rotateX(Math.PI / 2); bridgeC.scale(1, 1, 0.72);
    b.add(bridgeC, M.hull, T(P[0] + 6.1, 2.65, P[2]));
    for (const x of [3.4, 4.2]) bx(b, M.metal, P, x - 0.07, 3.9, -0.07, x + 0.07, 6.2 - (x - 3.4), 0.07);
    const gun = new THREE.CylinderGeometry(0.09, 0.12, 2.6, 10); gun.rotateZ(Math.PI / 2); b.add(gun, M.metal, T(P[0] - 3.4, 2.15, P[2]));
    bx(b, M.metal, P, -2.6, 1.4, -0.35, -1.9, 2.15, 0.35);
    for (let i = 0; i < 24; i++) bx(b, M.metal, P, -16 + i * 1.5, 1.4, 0.74, -15.95 + i * 1.5, 2.0, 0.78); // guard-rail stanchions (sea side)
    b.add(rail(-16, 18.5, 1.98, 0.76, 0.03), M.metal, T(P[0], 0, P[2]));
    // the coast of Spain: a long dark ridge with a few warm lights
    b.add(mound(18, 420, 30), lam("mm_coast", () => ({ color: "#2a2f55" })), T(P[0] + 40, 0, P[2] - 170));
    for (let i = 0; i < 12; i++) { const l = new THREE.Mesh(new THREE.SphereGeometry(0.5, 6, 4), glow("#ffcf86", 5)); l.position.set(P[0] - 60 + i * 14 + ((i * 37) % 9), 1.5 + (i % 3), P[2] - 150 + (i % 4) * 3); l.layers.set(NOINK); root.add(l); }
  }

  // ===== SICILY: landing beach by day. Sea toward +z, the fleet on the horizon, Etna far right =====
  {
    const P = SICILY;
    b.add(flat(add(P, -160, 0, -120), 320, 123), M.sandS);
    b.add(slope2(add(P, -160, 0, 3), 320, 8, -0.4), M.wetsand);
    for (const [x, z, ry] of [[-3.5, 9.5, 0.2], [3.8, 11, -0.15], [10, 14, 0.1]] as const) landingCraft(b, M, add(P, x, 0, z), ry);
    for (let i = 0; i < 6; i++) { // the fleet: grey silhouettes on the horizon
      const x = -90 + i * 34, z = 160 + (i % 2) * 30, L = 22 + (i % 3) * 8;
      bx(b, M.craft, P, x, -0.5, z, x + L, 2.5, z + 4); bx(b, M.craft, P, x + L * 0.4, 2.5, z + 1, x + L * 0.6, 6 + (i % 2) * 2, z + 3);
    }
    b.add(cone(28, 90), M.hillFar, T(P[0] + 160, 0, P[2] + 260));
    for (const [n, x, z, h, r] of [["palm-detailed-bend", -7, -2, 5.5, 0.6], ["palm-detailed-straight", -9.5, -5, 6.5, 0], ["palm-detailed-bend", 8, -4, 5, 2.8],
      ["rocks-large", 6.5, 1.5, 1.2, 0], ["rocks-medium", -5.5, 1.8, 0.7, 1]] as const) kp(n, add(P, x, 0, z), h, r);
  }
  b.build(root);
};

// ---------------- geometry helpers ----------------
/** flat ground quad from corner p (x0, z0) of size w x d, facing up */
function flat(p: V3, w: number, d: number, dy = 0) {
  const g = new THREE.PlaneGeometry(w, d); g.rotateX(-Math.PI / 2); g.translate(p[0] + w / 2, p[1] + dy, p[2] + d / 2);
  const uv = g.attributes.uv as THREE.BufferAttribute; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * w / 6, uv.getY(i) * d / 6);
  return g;
}
/** ground sloping down into the sea from z = p.z (height 0) to z = p.z - d (height drop) */
function slope(p: V3, w: number, d: number, drop: number) {
  const g = new THREE.PlaneGeometry(w, d, 1, 1); g.rotateX(-Math.PI / 2); g.translate(p[0] + w / 2, 0, p[2] - d / 2);
  const pos = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) pos.setY(i, p[1] + (pos.getZ(i) < p[2] - d / 2 ? drop : 0));
  g.computeVertexNormals(); return g;
}
/** same, sea toward +z */
function slope2(p: V3, w: number, d: number, drop: number) {
  const g = new THREE.PlaneGeometry(w, d, 1, 1); g.rotateX(-Math.PI / 2); g.translate(p[0] + w / 2, 0, p[2] + d / 2);
  const pos = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) pos.setY(i, p[1] + (pos.getZ(i) > p[2] + d / 2 ? drop : 0));
  g.computeVertexNormals(); return g;
}
/** smooth long mound (dune / hill): half-ellipsoid, height h, length L (x), depth D (z) */
function mound(h: number, L: number, D: number) {
  const g = new THREE.SphereGeometry(1, 32, 12, 0, Math.PI * 2, 0, Math.PI / 2); g.scale(L / 2, h, D / 2); return g;
}
function cone(h: number, r: number) { const g = new THREE.ConeGeometry(r, h, 40, 1, true); g.translate(0, h / 2, 0); return g; }
function rail(x0: number, x1: number, y: number, z: number, r: number) { const g = new THREE.CylinderGeometry(r, r, x1 - x0, 6); g.rotateZ(Math.PI / 2); g.translate((x0 + x1) / 2, y, z); return g; }
/** landing craft (LCVP-like): box hull, open well, lowered bow ramp toward the beach (-z) */
function landingCraft(b: Batch, M: Record<string, THREE.Material>, p: V3, ry: number) {
  const m = T(p[0], p[1], p[2], ry);
  const parts: [THREE.Vector3, THREE.Vector3][] = [
    [V(-1.6, -0.3, -2.8), V(1.6, 0.15, 3.6)], [V(-1.6, 0.15, -2.8), V(-1.4, 1.4, 3.6)], [V(1.4, 0.15, -2.8), V(1.6, 1.4, 3.6)],
    [V(-1.6, 0.15, 3.4), V(1.6, 1.6, 3.6)], [V(-0.6, 1.6, 3.1), V(0.6, 2.1, 3.6)],
  ];
  for (const [a, c] of parts) b.add(boxGeo(a, c), M.craft, m);
  const ramp = boxGeo(V(-1.5, 0, -1.9), V(1.5, 0.08, 0)); ramp.rotateX(-0.35); ramp.translate(0, 0.15, -2.8); b.add(ramp, M.craft, m);
}
