// The places of "The Great Emu War", built with the engine's tools (Batch, boxGeo, lam two-tone materials, painted canvas
// textures, cartoon vegetation). Text lives on real objects (price board, day boards, crates, sign, plaque), never floating.
import * as THREE from "three";
import { Batch, boxGeo, V, lam, Kit, prop } from "../bridge/build";
import { ctex, jit, grassHD } from "../bridge/paint";
import { twoTone } from "../bridge/shade";
import { FARM, DAM, PLAIN, HQ, YARD, ARMS, CAMP, HOUSE, BOARD, MOUND, V3, add } from "./story";

const Tm = (x: number, y: number, z: number, ry = 0, s = 1) =>
  new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), ry), V(s, s, s));
const bx = (b: Batch, m: THREE.Material, p: V3, x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, tile = 0) =>
  b.add(boxGeo(V(p[0] + x0, p[1] + y0, p[2] + z0), V(p[0] + x1, p[1] + y1, p[2] + z1), tile), m);
const mesh = (g: THREE.BufferGeometry, m: THREE.Material, parent: THREE.Object3D) => { const o = new THREE.Mesh(g, m); o.castShadow = true; o.receiveShadow = true; parent.add(o); return o; };

// ---------------- painted textures ----------------
const serif = (px: number) => `bold ${px}px Georgia, 'Times New Roman', serif`;
const board = (key: string, w: number, h: number, bg: string, lines: { t: string; size: number; col: string; y: number; font?: string }[], frame = "#6a4a30", grain = true) =>
  ctex(key, w, h, (g, r) => {
    g.fillStyle = bg; g.fillRect(0, 0, w, h);
    if (grain) for (let i = 0; i < 40; i++) { g.strokeStyle = "rgba(90,60,30,0.15)"; g.lineWidth = 2; const y = r() * h; g.beginPath(); g.moveTo(0, y); g.lineTo(w, y + (r() - 0.5) * 8); g.stroke(); }
    g.strokeStyle = frame; g.lineWidth = Math.round(h * 0.06); g.strokeRect(0, 0, w, h);
    g.textAlign = "center"; g.textBaseline = "middle";
    for (const l of lines) { g.font = l.font ?? serif(l.size); g.fillStyle = l.col; g.fillText(l.t, w / 2, l.y); }
  });
const chalk = (key: string, lines: { t: string; size: number; y: number; col?: string }[]) => ctex(key, 1024, 640, (g, r) => {
  g.fillStyle = "#2c3a34"; g.fillRect(0, 0, 1024, 640);
  for (let i = 0; i < 90; i++) { g.fillStyle = `rgba(255,255,255,${0.03 + r() * 0.04})`; g.beginPath(); g.ellipse(r() * 1024, r() * 640, 40 + r() * 120, 8 + r() * 20, r() * 3, 0, 7); g.fill(); }
  g.strokeStyle = "#8a6a44"; g.lineWidth = 40; g.strokeRect(0, 0, 1024, 640);
  g.textAlign = "center"; g.textBaseline = "middle";
  for (const l of lines) { g.font = `bold ${l.size}px 'Comic Sans MS', 'Chalkboard SE', 'Marker Felt', sans-serif`; g.fillStyle = l.col ?? "#f2efe4"; g.fillText(l.t, 512, l.y); }
});
const priceTex = () => ctex("emu_price", 1024, 768, (g, r) => {
  g.fillStyle = "#2c3a34"; g.fillRect(0, 0, 1024, 768);
  for (let i = 0; i < 90; i++) { g.fillStyle = `rgba(255,255,255,${0.03 + r() * 0.04})`; g.beginPath(); g.ellipse(r() * 1024, r() * 768, 40 + r() * 120, 8 + r() * 20, r() * 3, 0, 7); g.fill(); }
  g.strokeStyle = "#8a6a44"; g.lineWidth = 40; g.strokeRect(0, 0, 1024, 768);
  g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = "#f2efe4"; g.font = "bold 96px 'Comic Sans MS', 'Marker Felt', sans-serif";
  g.fillText("WHEAT PRICE", 512, 120);
  g.strokeStyle = "#f2efe4"; g.lineWidth = 8; g.beginPath(); g.moveTo(120, 220); g.lineTo(120, 660); g.lineTo(920, 660); g.stroke();
  g.strokeStyle = "#e85a4a"; g.lineWidth = 18; g.lineJoin = "round"; g.beginPath();
  const pts = [[140, 250], [260, 240], [360, 300], [470, 280], [560, 420], [660, 400], [760, 560], [880, 640]];
  pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke();
  g.fillStyle = "#e85a4a"; g.beginPath(); g.moveTo(905, 665); g.lineTo(840, 640); g.lineTo(890, 600); g.fill();
  g.fillStyle = "#f2efe4"; g.font = "bold 64px 'Comic Sans MS', sans-serif"; g.fillText("1929", 200, 710); g.fillText("1932", 840, 710);
});
const dirtTex = () => ctex("emu_dirt", 1024, 1024, (g, r) => {
  g.fillStyle = "#c8784a"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 500; i++) { g.fillStyle = (r() < 0.5 ? "#b2643c" : "#d98e5c") + "99"; g.beginPath(); g.ellipse(r() * 1024, r() * 1024, 10 + r() * 60, 6 + r() * 26, r() * 3, 0, 7); g.fill(); }
  for (let i = 0; i < 300; i++) { g.fillStyle = "rgba(120,60,30,0.35)"; g.fillRect(r() * 1024, r() * 1024, 4, 4); }
});
const furrowTex = () => ctex("emu_furrow", 1024, 1024, (g, r) => {
  g.fillStyle = "#b56a40"; g.fillRect(0, 0, 1024, 1024);
  for (let y = 0; y < 1024; y += 64) { g.fillStyle = "#8f5030"; g.fillRect(0, y, 1024, 18); g.fillStyle = "#d48a58"; g.fillRect(0, y + 30, 1024, 10); }
  for (let i = 0; i < 300; i++) { g.fillStyle = "rgba(90,45,25,0.4)"; g.beginPath(); g.ellipse(r() * 1024, r() * 1024, 6 + r() * 14, 4 + r() * 6, 0, 0, 7); g.fill(); }
});
const wheatTex = () => ctex("emu_wheat", 1024, 1024, (g, r) => {
  g.fillStyle = "#e2b64e"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 1400; i++) { const x = r() * 1024, y = r() * 1024; g.strokeStyle = r() < 0.5 ? "rgba(170,120,40,0.55)" : "rgba(250,220,130,0.6)"; g.lineWidth = 3; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 10, y - 18 - r() * 16); g.stroke(); }
});
const dryTex = () => ctex("emu_dry", 1024, 1024, (g, r) => {
  g.fillStyle = "#c9b06a"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 900; i++) { const x = r() * 1024, y = r() * 1024; g.strokeStyle = r() < 0.5 ? "rgba(140,120,60,0.5)" : "rgba(230,210,140,0.5)"; g.lineWidth = 3; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 12, y - 10 - r() * 10); g.stroke(); }
});
const weatherTex = () => ctex("emu_weather", 512, 512, (g, r) => {
  g.fillStyle = "#efe4c8"; g.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 42) { g.fillStyle = jit(r, "#efe4c8", 0.05, 4, 0.06); g.fillRect(0, y + 4, 512, 36); g.fillStyle = "rgba(110,80,50,0.45)"; g.fillRect(0, y, 512, 5); }
});
const ironTex = (key: string, col: string) => ctex(key, 512, 512, (g) => {
  g.fillStyle = col; g.fillRect(0, 0, 512, 512);
  for (let x = 0; x < 512; x += 24) { g.fillStyle = "rgba(255,255,255,0.22)"; g.fillRect(x, 0, 8, 512); g.fillStyle = "rgba(0,0,0,0.18)"; g.fillRect(x + 12, 0, 8, 512); }
});
const brickTex = () => ctex("emu_brick", 512, 512, (g, r) => {
  g.fillStyle = "#d8cbb4"; g.fillRect(0, 0, 512, 512);
  for (let y = 0, k = 0; y < 512; y += 32, k++) for (let x = -((k % 2) * 32); x < 512; x += 64) { g.fillStyle = jit(r, "#a8523a", 0.08, 6, 0.1); g.fillRect(x + 3, y + 3, 58, 26); }
});
const stoneTex = () => ctex("emu_stone", 512, 512, (g, r) => {
  g.fillStyle = "#e6d2a8"; g.fillRect(0, 0, 512, 512);
  for (let y = 0, k = 0; y < 512; y += 64, k++) for (let x = -((k % 2) * 64); x < 512; x += 128) { g.fillStyle = jit(r, "#dcc394", 0.05, 4, 0.08); g.fillRect(x + 3, y + 3, 122, 58); }
});
const waterTex = () => ctex("emu_water", 1024, 1024, (g, r) => {
  g.fillStyle = "#4a8fa8"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 160; i++) { g.strokeStyle = r() < 0.6 ? "rgba(255,255,255,0.4)" : "rgba(20,60,90,0.3)"; g.lineWidth = 4; const x = r() * 1024, y = r() * 1024, w = 30 + r() * 80; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + w / 2, y - 8, x + w, y); g.stroke(); }
});
const flagTex = () => ctex("emu_flag", 512, 256, (g) => {
  // Australian blue ensign (simplified): Union canton, Commonwealth star, Southern Cross
  g.fillStyle = "#1f2f7a"; g.fillRect(0, 0, 512, 256);
  g.fillStyle = "#1f2f7a"; g.fillRect(0, 0, 256, 128);
  g.strokeStyle = "#f4f1ea"; g.lineWidth = 26; g.beginPath(); g.moveTo(0, 0); g.lineTo(256, 128); g.moveTo(256, 0); g.lineTo(0, 128); g.stroke();
  g.strokeStyle = "#c8202e"; g.lineWidth = 9; g.beginPath(); g.moveTo(0, 0); g.lineTo(256, 128); g.moveTo(256, 0); g.lineTo(0, 128); g.stroke();
  g.fillStyle = "#f4f1ea"; g.fillRect(108, 0, 40, 128); g.fillRect(0, 44, 256, 40);
  g.fillStyle = "#c8202e"; g.fillRect(116, 0, 24, 128); g.fillRect(0, 52, 256, 24);
  const star = (x: number, y: number, R: number, n = 7) => { g.fillStyle = "#f4f1ea"; g.beginPath(); for (let i = 0; i < n * 2; i++) { const a = (i / (n * 2)) * Math.PI * 2 - Math.PI / 2, rr = i % 2 ? R * 0.45 : R; g.lineTo(x + rr * Math.cos(a), y + rr * Math.sin(a)); } g.fill(); };
  star(128, 196, 34); star(400, 200, 16); star(340, 120, 16); star(400, 50, 16); star(460, 110, 16); star(425, 145, 9, 5);
});
const crateTex = (key: string, label: string) => ctex(key, 512, 512, (g, r) => {
  g.fillStyle = "#8a7a4e"; g.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 64) { g.fillStyle = jit(r, "#8a7a4e", 0.07, 4, 0.1); g.fillRect(0, y + 3, 512, 58); g.fillStyle = "rgba(40,30,15,0.5)"; g.fillRect(0, y, 512, 4); }
  g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = "rgba(30,25,15,0.85)"; g.font = "bold 110px Georgia, serif"; g.fillText(label, 256, 220);
  g.font = "bold 64px Georgia, serif"; g.fillText("ROUNDS .303", 256, 340);
});
const armsTex = () => ctex("emu_arms", 1024, 1024, (g) => {
  // a flat cartoon rendering of the Commonwealth Coat of Arms: shield of six states, star, kangaroo + emu, wattle, scroll
  g.fillStyle = "#e6d2a8"; g.fillRect(0, 0, 1024, 1024);
  // wattle
  for (let i = 0; i < 70; i++) { const a = Math.PI * (0.15 + 0.7 * (i / 70)), r = 400 + (i % 3) * 18; g.fillStyle = i % 2 ? "#e8c030" : "#5e8a3a"; g.beginPath(); g.arc(512 + Math.cos(a) * r * -1, 560 + Math.sin(a) * r * 0.6, i % 2 ? 16 : 12, 0, 7); g.fill(); }
  // star
  g.fillStyle = "#e8b830"; g.beginPath(); for (let i = 0; i < 14; i++) { const a = (i / 14) * Math.PI * 2 - Math.PI / 2, rr = i % 2 ? 30 : 70; g.lineTo(512 + rr * Math.cos(a), 150 + rr * Math.sin(a)); } g.fill();
  g.fillStyle = "#2f4a9a"; g.fillRect(430, 225, 164, 24);
  // shield of six
  const sx = 352, sy = 270, sw = 320, sh = 380, cols = ["#c8202e", "#2f4a9a", "#f4f1ea", "#e8b830", "#3a7a4a", "#f4f1ea"];
  g.save(); g.beginPath(); g.moveTo(sx, sy); g.lineTo(sx + sw, sy); g.lineTo(sx + sw, sy + sh * 0.7); g.quadraticCurveTo(sx + sw / 2, sy + sh * 1.08, sx, sy + sh * 0.7); g.closePath(); g.clip();
  for (let i = 0; i < 6; i++) { g.fillStyle = cols[i]; g.fillRect(sx + (i % 3) * (sw / 3), sy + Math.floor(i / 3) * (sh / 2), sw / 3 + 1, sh / 2 + 1); }
  g.restore();
  g.lineWidth = 16; g.strokeStyle = "#f4f1ea"; g.beginPath(); g.moveTo(sx, sy); g.lineTo(sx + sw, sy); g.lineTo(sx + sw, sy + sh * 0.7); g.quadraticCurveTo(sx + sw / 2, sy + sh * 1.08, sx, sy + sh * 0.7); g.closePath(); g.stroke();
  g.lineWidth = 6; g.strokeStyle = "#241726"; g.stroke();
  // kangaroo (left) and emu (right), flat brown silhouettes with a light belly
  g.fillStyle = "#b0603a"; g.beginPath();
  g.ellipse(250, 560, 80, 130, -0.2, 0, 7); g.fill(); g.beginPath(); g.ellipse(300, 400, 46, 40, -0.3, 0, 7); g.fill();
  g.beginPath(); g.moveTo(276, 362); g.lineTo(262, 300); g.lineTo(292, 356); g.fill(); g.beginPath(); g.moveTo(304, 360); g.lineTo(306, 296); g.lineTo(322, 356); g.fill();
  g.beginPath(); g.moveTo(200, 640); g.quadraticCurveTo(100, 760, 70, 880); g.lineTo(110, 880); g.quadraticCurveTo(150, 760, 240, 680); g.fill();
  g.fillRect(220, 650, 40, 200); g.fillRect(200, 840, 90, 24);
  g.fillStyle = "#e8c8a8"; g.beginPath(); g.ellipse(275, 560, 34, 90, -0.2, 0, 7); g.fill();
  g.fillStyle = "#6a5a4a"; g.beginPath(); g.ellipse(790, 560, 105, 100, 0, 0, 7); g.fill();
  g.strokeStyle = "#7f8eaa"; g.lineWidth = 34; g.lineCap = "round"; g.beginPath(); g.moveTo(760, 480); g.quadraticCurveTo(720, 400, 742, 330); g.stroke();
  g.fillStyle = "#7f8eaa"; g.beginPath(); g.ellipse(735, 320, 30, 26, 0, 0, 7); g.fill();
  g.fillStyle = "#3d3a3c"; g.beginPath(); g.moveTo(712, 318); g.lineTo(676, 326); g.lineTo(712, 332); g.fill();
  g.strokeStyle = "#7d7f8c"; g.lineWidth = 16; g.beginPath(); g.moveTo(770, 640); g.lineTo(760, 860); g.moveTo(820, 640); g.lineTo(830, 860); g.stroke();
  g.fillStyle = "#241726"; g.beginPath(); g.arc(306, 396, 6, 0, 7); g.fill(); g.beginPath(); g.arc(732, 314, 6, 0, 7); g.fill();
  // scroll
  g.fillStyle = "#f4f1ea"; g.fillRect(300, 870, 424, 90); g.strokeStyle = "#241726"; g.lineWidth = 5; g.strokeRect(300, 870, 424, 90);
  g.fillStyle = "#2f4a9a"; g.font = "bold 66px Georgia, serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("AUSTRALIA", 512, 917);
});

export type Anim = { firedBoard: THREE.Group; trucks: THREE.Group[]; truckFarm: THREE.Group; truckChase: THREE.Group; truckHome: THREE.Group; priceBoard: THREE.Object3D;
  wheat: THREE.Object3D[]; mill: THREE.Object3D; gunTruck: THREE.Object3D; wheels: THREE.Object3D[] };

/** Lewis gun on its bipod, barrel along -z; fat cooling shroud, pan magazine on top, wooden butt */
const makeLewis = (M: Record<string, THREE.Material>, bipod = true) => {
  const g = new THREE.Group();
  const sh = new THREE.CylinderGeometry(0.075, 0.075, 0.75, 16); sh.rotateX(Math.PI / 2); mesh(sh, M.gun, g).position.set(0, 0.42, -0.35);
  const mz = new THREE.CylinderGeometry(0.03, 0.03, 0.22, 10); mz.rotateX(Math.PI / 2); mesh(mz, M.gun, g).position.set(0, 0.42, -0.82);
  mesh(new THREE.BoxGeometry(0.11, 0.13, 0.36), M.gun, g).position.set(0, 0.42, 0.18);
  const pan = new THREE.CylinderGeometry(0.2, 0.2, 0.06, 24); mesh(pan, M.gunLight, g).position.set(0, 0.52, 0.08);
  mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.07, 12), M.gun, g).position.set(0, 0.56, 0.08);
  const butt = new THREE.BoxGeometry(0.08, 0.14, 0.42); butt.translate(0, -0.03, 0); mesh(butt, M.wood, g).position.set(0, 0.4, 0.55);
  mesh(new THREE.BoxGeometry(0.035, 0.12, 0.05), M.gun, g).position.set(0, 0.32, 0.18);
  if (bipod) for (const s of [-1, 1]) { const l = mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.5, 6), M.gun, g); l.position.set(s * 0.12, 0.2, -0.55); l.rotation.z = s * 0.35; }
  return g;
};
/** 1930s flatbed truck: cab, bonnet, mudguards, flatbed with drop sides; long axis x, front +x */
const makeTruck = (M: Record<string, THREE.Material>, wheels: THREE.Object3D[], gun = false) => {
  const g = new THREE.Group(), body = new THREE.Group(); g.add(body); g.userData.body = body;
  mesh(new THREE.BoxGeometry(1.3, 0.7, 1.5), M.truck, body).position.set(1.35, 1.05, 0);     // bonnet
  mesh(new THREE.BoxGeometry(0.2, 0.6, 1.3), M.grille, body).position.set(2.02, 1.05, 0);    // radiator
  mesh(new THREE.BoxGeometry(1.0, 1.3, 1.6), M.truck, body).position.set(0.25, 1.35, 0);     // cab
  mesh(new THREE.BoxGeometry(1.1, 0.08, 1.7), M.black, body).position.set(0.25, 2.04, 0);    // roof
  for (const s of [-1, 1]) { const w = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.45), M.window); w.position.set(0.3, 1.6, s * 0.801); if (s < 0) w.rotation.y = Math.PI; body.add(w); }
  const ws = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.45), M.window); ws.position.set(0.76, 1.6, 0); ws.rotation.y = Math.PI / 2; body.add(ws);
  mesh(new THREE.BoxGeometry(2.6, 0.12, 1.8), M.wood, body).position.set(-1.6, 0.86, 0);     // flatbed
  for (const s of [-1, 1]) mesh(new THREE.BoxGeometry(2.6, 0.35, 0.06), M.wood, body).position.set(-1.6, 1.1, s * 0.88);
  mesh(new THREE.BoxGeometry(0.06, 0.35, 1.8), M.wood, body).position.set(-2.88, 1.1, 0);
  for (const [x, s] of [[1.35, -1], [1.35, 1], [-1.9, -1], [-1.9, 1]] as const) mesh(new THREE.BoxGeometry(0.9, 0.1, 0.36), M.black, body).position.set(x, 0.86, s * 0.82); // guards
  for (const [x, s] of [[1.35, -1], [1.35, 1], [-1.9, -1], [-1.9, 1]] as const) {
    const w = new THREE.Group(); w.position.set(x, 0.42, s * 0.82); g.add(w); wheels.push(w);
    const t = new THREE.CylinderGeometry(0.42, 0.42, 0.22, 20); t.rotateX(Math.PI / 2); mesh(t, M.tyre, w);
    const h = new THREE.CylinderGeometry(0.2, 0.2, 0.24, 12); h.rotateX(Math.PI / 2); mesh(h, M.hub, w);
    for (let k = 0; k < 6; k++) { const sp = mesh(new THREE.BoxGeometry(0.04, 0.36, 0.25), M.hub, w); sp.rotation.z = (k / 6) * Math.PI; }
  }
  for (const s of [-1, 1]) { const l = new THREE.CylinderGeometry(0.1, 0.1, 0.12, 12); l.rotateZ(Math.PI / 2); mesh(l, M.lamp, body).position.set(2.05, 1.35, s * 0.55); }
  if (gun) { const lg = makeLewis(M, false); lg.rotation.y = -Math.PI / 2; lg.position.set(-1.0, 1.15, 0); const post = mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.4, 8), M.gun, body); post.position.set(-1.0, 1.1, 0); body.add(lg); g.userData.gun = lg; }
  return g;
};

export const buildSets = (root: THREE.Object3D, kit: Kit): Anim => {
  const b = new Batch();
  const M: Record<string, THREE.Material> = {
    dirt: lam("emu_dirtM", () => ({ map: dirtTex() })), furrow: lam("emu_furrowM", () => ({ map: furrowTex() })),
    wheat: lam("emu_wheatM", () => ({ map: wheatTex() })), dry: lam("emu_dryM", () => ({ map: dryTex() })),
    grass: lam("emu_grass", () => ({ map: grassHD() })), water: lam("emu_waterM", () => ({ map: waterTex() })),
    weather: lam("emu_weatherM", () => ({ map: weatherTex() })), iron: lam("emu_ironM", () => ({ map: ironTex("emu_iron", "#9aa3a8") })),
    ironRed: lam("emu_ironRedM", () => ({ map: ironTex("emu_ironR", "#b8513e") })), brick: lam("emu_brickM", () => ({ map: brickTex() })),
    stone: lam("emu_stoneM", () => ({ map: stoneTex() })),
    wood: lam("emu_wood", () => ({ color: "#9a6a44" })), dwood: lam("emu_dwood", () => ({ color: "#5e3e2a" })),
    white: lam("emu_white", () => ({ color: "#f2ede2" })), black: lam("emu_black", () => ({ color: "#2a2a30" })),
    gun: lam("emu_gun", () => ({ color: "#3a3d40" })), gunLight: lam("emu_gunL", () => ({ color: "#5a5e62" })),
    truck: lam("emu_truck", () => ({ color: "#5f6b3a" })), grille: lam("emu_grille", () => ({ color: "#b8b8b0" })),
    tyre: lam("emu_tyre", () => ({ color: "#2a2628" })), hub: lam("emu_hub", () => ({ color: "#8a2e2a" })), lamp: lam("emu_lamp", () => ({ color: "#e8e0b0" })),
    window: lam("emu_win", () => ({ color: "#5f86a8" })), khaki: lam("emu_khaki", () => ({ color: "#b3a479" })),
    sand: lam("emu_sandbag", () => ({ color: "#c9b48a" })), mound: lam("emu_mound", () => ({ color: "#b4613a" })),
    tank: lam("emu_tankM", () => ({ map: ironTex("emu_tank", "#a9b2b6") })), green: lam("emu_green", () => ({ color: "#3e6a3a" })),
    door: lam("emu_door", () => ({ color: "#3a2a20" })),
    price: twoTone(new THREE.MeshLambertMaterial({ map: priceTex() })),
    day1: twoTone(new THREE.MeshLambertMaterial({ map: chalk("emu_day1", [{ t: "DAY 1", size: 300, y: 330 }]) })),
    day2: twoTone(new THREE.MeshLambertMaterial({ map: chalk("emu_day2", [{ t: "DAY 2", size: 300, y: 330 }]) })),
    fired: twoTone(new THREE.MeshLambertMaterial({ map: chalk("emu_fired", [{ t: "ROUNDS FIRED", size: 110, y: 190 }, { t: "2,500", size: 250, y: 410, col: "#f6c4b4" }]) })),
    crate: twoTone(new THREE.MeshLambertMaterial({ map: crateTex("emu_crate", "10,000") })),
    flag: twoTone(new THREE.MeshLambertMaterial({ map: flagTex(), side: THREE.DoubleSide })),
    dsign: twoTone(new THREE.MeshLambertMaterial({ map: board("emu_dsign", 1024, 256, "#f2ead2", [{ t: "DEPARTMENT OF DEFENCE", size: 92, col: "#1f2c5e", y: 132 }]) })),
    farmSign: twoTone(new THREE.MeshLambertMaterial({ map: board("emu_farm", 1024, 320, "#efe2c0", [{ t: "CAMPION", size: 130, col: "#7a2a1e", y: 130 }, { t: "W.A. — 1932", size: 70, col: "#4a3a2a", y: 240 }]) })),
    arms: twoTone(new THREE.MeshLambertMaterial({ map: armsTex() })),
  };
  const veg = (name: string, p: V3, h: number, ry = 0) => prop(b, kit, name, p[0], p[1], p[2], h, ry);
  const plane = (m: THREE.Material, w: number, h: number, p: V3, ry = 0) => { const o = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); o.position.set(...p); o.rotation.y = ry; o.castShadow = true; o.receiveShadow = true; root.add(o); return o; };
  const wheels: THREE.Object3D[] = [], trucks: THREE.Group[] = [], wheat: THREE.Object3D[] = [];
  const stalks = (P: V3, x0: number, z0: number, w: number, d: number, step = 0.42) => {
    // wheat: a golden "carpet" + rows of stalk tufts on top (the carpet rises from the dirt when the wheat grows)
    const grp = new THREE.Group(); grp.position.set(P[0] + x0, 0, P[2] + z0); root.add(grp); wheat.push(grp);
    const top = new THREE.Mesh(boxGeo(V(0, 0, 0), V(w, 0.75, d), 6), M.wheat); top.receiveShadow = true; top.castShadow = true; grp.add(top);
    const tuft = new THREE.ConeGeometry(0.05, 0.22, 4); const geos: THREE.BufferGeometry[] = [];
    for (let x = 0.2; x < 0; x += step) for (let z = 0.2; z < d; z += step) { const t = tuft.clone(); t.translate(x + (Math.sin(x * 9 + z) * 0.1), 0.82, z + Math.cos(z * 7 + x) * 0.1); geos.push(t); }
    void mergeGeos; void geos;
  };
  const fence = (P: V3, x0: number, z0: number, x1: number, z1: number, n: number) => {
    for (let i = 0; i <= n; i++) { const x = x0 + ((x1 - x0) * i) / n, z = z0 + ((z1 - z0) * i) / n; bx(b, M.dwood, P, x - 0.05, 0, z - 0.05, x + 0.05, 1.1, z + 0.05); }
    for (const y of [0.55, 0.95]) { const len = Math.hypot(x1 - x0, z1 - z0), g = new THREE.BoxGeometry(len, 0.02, 0.02); b.add(g, M.gun, Tm(P[0] + (x0 + x1) / 2, y, P[2] + (z0 + z1) / 2, -Math.atan2(z1 - z0, x1 - x0))); }
  };

  // ===== FARM: red dirt, wheat paddocks, farmhouse, tank, windmill, gum trees, the gun camp =====
  let firedBoard: THREE.Group, priceBoard: THREE.Object3D, mill: THREE.Object3D, truckFarm: THREE.Group, truckHome: THREE.Group, gunTruck: THREE.Object3D;
  {
    const P = FARM;
    b.add(flat(add(P, -200, 0, -200), 400, 400, 0, 9), M.dirt);
    b.add(flat(add(P, -200, 0.005, -200), 400, 170, 0, 8), M.dry);
    stalks(P, -16, -40, 30, 34); stalks(P, 16, -44, 22, 30, 0.5); stalks(P, -44, -36, 24, 26, 0.5);
    // farmhouse: weatherboard box, corrugated iron hip roof, veranda, chimney, water tank
    const [hx, , hz] = HOUSE;
    bx(b, M.weather, P, hx - 4, 0, hz - 3, hx + 4, 3, hz + 3, 3);
    const roof = new THREE.ConeGeometry(6.2, 2.4, 4); roof.rotateY(Math.PI / 4); roof.scale(1.05, 1, 0.8); b.add(roof, M.iron, Tm(P[0] + hx, 4.2, P[2] + hz));
    bx(b, M.iron, P, hx - 4.4, 2.6, hz + 3, hx + 4.4, 2.7, hz + 5.2);
    for (let i = 0; i < 5; i++) bx(b, M.white, P, hx - 4.2 + i * 2.05, 0, hz + 5.0, hx - 4.05 + i * 2.05, 2.6, hz + 5.15);
    bx(b, M.door, P, hx - 0.5, 0, hz + 3.0, hx + 0.5, 2.1, hz + 3.05); bx(b, M.window, P, hx + 1.5, 1.1, hz + 3.0, hx + 3, 2.2, hz + 3.05); bx(b, M.window, P, hx - 3, 1.1, hz + 3.0, hx - 1.5, 2.2, hz + 3.05);
    bx(b, M.brick, P, hx + 2.2, 3, hz - 1, hx + 3, 6, hz - 0.2);
    const tank = new THREE.CylinderGeometry(1.2, 1.2, 2.2, 24); b.add(tank, M.tank, Tm(P[0] + hx - 6, 1.6, P[2] + hz + 1)); bx(b, M.dwood, P, hx - 7.2, 0, hz - 0.2, hx - 4.8, 0.5, hz + 2.2);
    const tcap = new THREE.ConeGeometry(1.25, 0.4, 24); b.add(tcap, M.iron, Tm(P[0] + hx - 6, 2.9, P[2] + hz + 1));
    // windmill (the wheel turns)
    const mx = 12, mz = -16;
    for (const [dx, dz] of [[-0.7, -0.7], [0.7, -0.7], [-0.7, 0.7], [0.7, 0.7]]) { const leg = new THREE.CylinderGeometry(0.05, 0.05, 8.4, 5); leg.translate(0, 4.2, 0); const m = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(-dz * 0.08, 0, dx * 0.08)); m.setPosition(P[0] + mx + dx, 0, P[2] + mz + dz); b.add(leg, M.gunLight, m); }
    const hub = new THREE.Group(); hub.position.set(P[0] + mx, 8.4, P[2] + mz + 0.4); root.add(hub); mill = hub;
    for (let k = 0; k < 14; k++) { const bl = mesh(new THREE.BoxGeometry(0.22, 1.5, 0.03), M.white, hub); bl.rotation.z = (k / 14) * Math.PI * 2; bl.translateY(0.95); }
    mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.3, 12).rotateX(Math.PI / 2), M.gun, hub);
    const vane = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.9, 1.6), M.white); vane.position.set(P[0] + mx, 8.4, P[2] + mz - 1.2); root.add(vane);
    // gum trees and scrub, sign at the gate
    for (let i = 0; i < 18; i++) { const a = (i / 18) * Math.PI * 2; veg(i % 3 ? "tree_oak" : "tree_fat", add(P, Math.cos(a) * 46 + (i % 4) * 3, 0, Math.sin(a) * 40 + 10), 7 + (i % 3) * 2.5); }
    for (let i = 0; i < 14; i++) veg("plant_bushLarge", add(P, -30 + i * 5, 0, 18 + (i % 3) * 2), 0.9);
    bx(b, M.dwood, P, -19.2, 0, 15.6, -19.05, 2.0, 15.75); bx(b, M.dwood, P, -17.0, 0, 15.6, -16.85, 2.0, 15.75); plane(M.farmSign, 2.6, 0.8, add(P, -18, 1.7, 15.8));
    fence(P, -30, -4, 30, -4, 24);
    // the wheat price board on two legs (pivots on its top-left hook when the price "crashes")
    const pb = new THREE.Group(); pb.position.set(P[0] + BOARD[0] - 0.9, 2.2, P[2] + BOARD[2] + 0.05); root.add(pb); priceBoard = pb;
    const pm = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 1.35), M.price); pm.position.set(0.9, -0.675, 0); pm.castShadow = true; pb.add(pm);
    bx(b, M.dwood, P, BOARD[0] - 1.0, 0, BOARD[2], BOARD[0] - 0.85, 2.4, BOARD[2] - 0.1); bx(b, M.dwood, P, BOARD[0] + 0.85, 0, BOARD[2], BOARD[0] + 1.0, 2.4, BOARD[2] - 0.1);
    // the gun camp: Lewis gun on bipod, crates of 10,000 rounds, tent, DAY 1 board, ROUNDS FIRED board (sunset)
    const [cx, , cz] = CAMP;
    const lg = makeLewis(M); lg.position.set(P[0] + cx, 0, P[2] + cz); lg.rotation.y = -0.94; root.add(lg);
    const lg2 = makeLewis(M); lg2.position.set(P[0] + cx + 0.9, 0, P[2] + cz + 0.15); lg2.rotation.y = 0.15; root.add(lg2);
    for (const [dx, dy, dz] of [[-2.2, 0, -1.4], [-3.0, 0, -1.4], [-2.6, 0.55, -1.4], [-2.2, 0, -2.2], [-3.0, 0, -2.2], [-3.8, 0, -1.8]]) b.add(boxGeo(V(-0.38, 0, -0.3), V(0.38, 0.55, 0.3)), M.crate, Tm(P[0] + cx + dx, dy, P[2] + cz + dz));
        
    bx(b, M.dwood, P, cx - 6.3, 0, cz + 2.4, cx - 6.2, 1.6, cz + 2.5); bx(b, M.dwood, P, cx - 4.8, 0, cz + 2.4, cx - 4.7, 1.6, cz + 2.5);
    plane(M.day1, 1.6, 1.0, add(P, cx - 5.5, 1.25, cz + 2.52));
    firedBoard = new THREE.Group(); root.add(firedBoard); { const fb = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.94), M.fired); fb.position.set(P[0] + cx + 1.6, 1.0, P[2] + cz + 2.42); fb.castShadow = true; firedBoard.add(fb);
      for (const dx of [0.95, 2.25]) { const post = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.3, 0.1), M.dwood); post.position.set(P[0] + cx + dx, 0.65, P[2] + cz + 2.35); firedBoard.add(post); } }
    // the termite mound of the lookout
    { // a lumpy cathedral termite mound with a flat-ish top the lookout can stand on
      const mx = P[0] + MOUND[0], mz = P[2] + MOUND[2];
      b.add(new THREE.CylinderGeometry(0.62, 1.35, 2.0, 11), M.mound, Tm(mx, 1.0, mz));
      const top = new THREE.SphereGeometry(0.66, 12, 8); top.scale(1, 0.38, 1); b.add(top, M.mound, Tm(mx, 2.0, mz));
      for (let i = 0; i < 7; i++) { const a = i * 0.9, r = 0.95 + 0.15 * (i % 2), h = 0.45 + 0.35 * ((i * 37) % 5) / 5;
        const lump = new THREE.SphereGeometry(0.42 + 0.1 * (i % 3), 9, 7); lump.scale(1, 1.5, 1); b.add(lump, M.mound, Tm(mx + Math.cos(a) * r, h, mz + Math.sin(a) * r)); }
    }
    // trucks: arriving at the camp / with the gun bolted on / driving home at sunset
    truckFarm = makeTruck(M, wheels); root.add(truckFarm); trucks.push(truckFarm);
    const tg = makeTruck(M, wheels, true); tg.position.set(P[0] + cx + 9, 0, P[2] + cz + 1); root.add(tg); trucks.push(tg); gunTruck = tg;
    truckHome = makeTruck(M, wheels); root.add(truckHome); trucks.push(truckHome);
  }

  // ===== DAM: earth tank, embankment, sandbag nest, DAY 2 board =====
  {
    const P = DAM;
    b.add(flat(add(P, -200, 0, -200), 400, 400, 0, 9), M.dirt);
    const pond = new THREE.CircleGeometry(9, 40); pond.rotateX(-Math.PI / 2); pond.scale(1.6, 1, 1); b.add(pond, M.water, Tm(P[0] + 8, 0.03, P[2] - 12));
    const bank = new THREE.TorusGeometry(10.5, 1.0, 6, 40); bank.rotateX(Math.PI / 2); bank.scale(1.6, 1, 0.55); b.add(bank, M.dirt, Tm(P[0] + 8, 0, P[2] - 12));
    for (let r = 0; r < 2; r++) for (let i = 0; i < 6; i++) { const sb = new THREE.CapsuleGeometry(0.16, 0.4, 3, 8); sb.rotateZ(Math.PI / 2); b.add(sb, M.sand, Tm(P[0] - 1.4 + i * 0.6 + r * 0.3, 0.16 + r * 0.3, P[2] - 0.2)); }
    const lg = makeLewis(M); lg.position.set(P[0], 0.62, P[2] + 0.4); root.add(lg);
    bx(b, M.dwood, P, 2.3, 0, 1.0, 2.4, 1.6, 1.1); bx(b, M.dwood, P, 3.8, 0, 1.0, 3.9, 1.6, 1.1); plane(M.day2, 1.6, 1.0, add(P, 3.1, 1.25, 1.12));
    for (let i = 0; i < 16; i++) veg(i % 2 ? "plant_bushLarge" : "tree_oak", add(P, -36 + i * 5, 0, -34 - (i % 3) * 4), i % 2 ? 1.1 : 7);
  }

  // ===== PLAIN: furrows for the chase, a long fence for speed, scrub =====
  {
    const P = PLAIN;
    b.add(flat(add(P, -60, 0, -100), 400, 200, 0, 8), M.furrow);
    fence(P, -60, -9, 300, -9, 120);
    for (let i = 0; i < 40; i++) veg(i % 3 ? "plant_bushLarge" : "tree_oak", add(P, -50 + i * 9, 0, -20 - (i % 4) * 6), i % 3 ? 1.0 : 7);
  }

  // ===== HQ: brick facade, door, sign, flagpole with the Australian flag =====
  {
    const P = HQ;
    b.add(flat(add(P, -100, 0, -100), 200, 200, 0, 6), M.stone);
    bx(b, M.brick, P, -10, 0, -2, 10, 7, 0, 4);
    bx(b, M.door, P, -0.9, 0, -0.02, 0.9, 2.5, 0.05); bx(b, M.stone, P, -1.3, 2.5, -0.05, 1.3, 2.8, 0.1);
    for (const x of [-6, -3.5, 3.5, 6]) bx(b, M.window, P, x - 0.8, 1.3, -0.02, x + 0.8, 2.8, 0.03);
    bx(b, M.stone, P, -2, 0, 0, 2, 0.25, 1.2);
    plane(M.dsign, 5, 1.25, add(P, 0, 3.6, 0.06));
    bx(b, M.gunLight, P, 4.5, 0, 2.5, 4.6, 6.5, 2.6);
    const fl = plane(M.flag, 1.6, 0.8, add(P, 5.4, 5.9, 2.55)); fl.userData.flag = true;
  }

  // ===== YARD (today): grass, paling fence, chicken coop, a Hills Hoist =====
  {
    const P = YARD;
    b.add(flat(add(P, -100, 0, -100), 200, 200, 0, 6), M.grass);
    for (let i = 0; i < 40; i++) bx(b, M.wood, P, -10 + i * 0.5, 0, -6, -9.6 + i * 0.5, 1.8, -5.9);
    for (let i = 0; i < 24; i++) { bx(b, M.wood, P, -10, 0, -6 + i * 0.5, -9.9, 1.8, -5.6 + i * 0.5); bx(b, M.wood, P, 9.9, 0, -6 + i * 0.5, 10, 1.8, -5.6 + i * 0.5); }
    bx(b, M.ironRed, P, -7, 0, -5, -4, 1.6, -3); const cr = new THREE.ConeGeometry(2.4, 0.9, 4); cr.rotateY(Math.PI / 4); cr.scale(1, 1, 0.7); b.add(cr, M.iron, Tm(P[0] - 5.5, 2.05, P[2] - 4));
    bx(b, M.gunLight, P, 5.95, 0, -2.05, 6.05, 2.2, -1.95);
    for (let k = 0; k < 4; k++) { const arm = new THREE.BoxGeometry(2.4, 0.05, 0.05); arm.translate(1.2, 0, 0); b.add(arm, M.gunLight, new THREE.Matrix4().makeRotationY((k * Math.PI) / 2 + 0.3).setPosition(P[0] + 6, P[1] + 2.15, P[2] - 2)); }
    for (let i = 0; i < 8; i++) veg("tree_oak", add(P, -14 + i * 4, 0, -12 - (i % 2) * 3), 7 + (i % 3));
  }

  // ===== ARMS: sandstone wall with the coat of arms plaque, two flower beds =====
  {
    const P = ARMS;
    b.add(flat(add(P, -100, 0, -100), 200, 200, 0, 6), M.stone);
    bx(b, M.stone, P, -9, 0, -1, 9, 7.5, 0, 3);
    bx(b, M.stone, P, -9.3, 7.5, -1.2, 9.3, 7.9, 0.2);
    plane(M.arms, 5.2, 5.2, add(P, 0, 3.7, 0.02));
    for (const s of [-1, 1]) bx(b, M.green, P, s * 6 - 1.5, 0, 0.2, s * 6 + 1.5, 0.5, 1.4);
    for (let i = 0; i < 10; i++) veg("tree_oak", add(P, -24 + i * 5, 0, -14 - (i % 2) * 3), 8);
  }
  b.build(root);
  return { firedBoard: firedBoard!, trucks, truckFarm: truckFarm!, truckChase: makeChase(root, M, wheels, trucks), truckHome: truckHome!, priceBoard: priceBoard!, wheat, mill: mill!, gunTruck: gunTruck!, wheels };
};
const makeChase = (root: THREE.Object3D, M: Record<string, THREE.Material>, wheels: THREE.Object3D[], trucks: THREE.Group[]) => {
  const t = makeTruck(M, wheels, true); root.add(t); trucks.push(t); return t;
};
export { makeTruck, makeLewis };

/** merge simple geometries (same attributes) into one */
function mergeGeos(geos: THREE.BufferGeometry[]) {
  if (!geos.length) return null;
  const g0 = geos[0].index ? geos.map((g) => g.toNonIndexed()) : geos;
  let n = 0; for (const g of g0) n += g.attributes.position.count;
  const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), uv = new Float32Array(n * 2);
  let o = 0;
  for (const g of g0) { pos.set(g.attributes.position.array as Float32Array, o * 3); nor.set(g.attributes.normal.array as Float32Array, o * 3); if (g.attributes.uv) uv.set(g.attributes.uv.array as Float32Array, o * 2); o += g.attributes.position.count; }
  const m = new THREE.BufferGeometry(); m.setAttribute("position", new THREE.BufferAttribute(pos, 3)); m.setAttribute("normal", new THREE.BufferAttribute(nor, 3)); m.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  return m;
}
/** flat ground quad from corner p (x0, z0) of size w x d facing up, texture every `tu` x `tv` metres */
function flat(p: V3, w: number, d: number, dy = 0, tu = 6, tv = tu) {
  const g = new THREE.PlaneGeometry(w, d); g.rotateX(-Math.PI / 2); g.translate(p[0] + w / 2, p[1] + dy, p[2] + d / 2);
  const uv = g.attributes.uv as THREE.BufferAttribute; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * w / tu, uv.getY(i) * d / tv);
  return g;
}
