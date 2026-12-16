// The places of "Napoleon vs the Rabbits", built with the engine's tools (Batch, boxGeo, lam two-tone materials,
// painted canvas textures, Kenney CC0 props re-lit, cartoon vegetation). Text lives on real objects (cage labels,
// the hunt sign, the carriage crest, the Waterloo post), never floating over the picture.
import * as THREE from "three";
import { Batch, boxGeo, V, lam, Kit, prop } from "../bridge/build";
import { ctex, jit, grassHD, planksHD, facadeHD, roofHD } from "../bridge/paint";
import { twoTone } from "../bridge/shade";
import { PARK, TILSIT, FARM, POND, WATERLOO, CARRIAGE, CAGES, TABLE, V3, add } from "./story";

const T = (x: number, y: number, z: number, ry = 0, s = 1) =>
  new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), ry), V(s, s, s));
const bx = (b: Batch, m: THREE.Material, p: V3, x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, tile = 0) =>
  b.add(boxGeo(V(p[0] + x0, p[1] + y0, p[2] + z0), V(p[0] + x1, p[1] + y1, p[2] + z1), tile), m);
const mesh = (g: THREE.BufferGeometry, m: THREE.Material, parent: THREE.Object3D) => { const o = new THREE.Mesh(g, m); o.castShadow = true; o.receiveShadow = true; parent.add(o); return o; };

// ---------------- painted textures with lettering ----------------
const board = (key: string, w: number, h: number, bg: string, lines: { t: string; size: number; col: string; y: number }[], frame = "#6a4a30") =>
  ctex(key, w, h, (g, r) => {
    g.fillStyle = bg; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 40; i++) { g.strokeStyle = "rgba(90,60,30,0.15)"; g.lineWidth = 2; const y = r() * h; g.beginPath(); g.moveTo(0, y); g.lineTo(w, y + (r() - 0.5) * 8); g.stroke(); }
    g.strokeStyle = frame; g.lineWidth = Math.round(h * 0.06); g.strokeRect(0, 0, w, h);
    g.textAlign = "center"; g.textBaseline = "middle";
    for (const l of lines) { g.font = `bold ${l.size}px Georgia, 'Times New Roman', serif`; g.fillStyle = l.col; g.fillText(l.t, w / 2, l.y); }
  });
const cageTex = () => ctex("nap_cage", 512, 512, (g, r) => { // planks with the stencilled label
  g.fillStyle = "#b8864e"; g.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 64) { g.fillStyle = jit(r, "#b8864e", 0.08, 4, 0.1); g.fillRect(0, y + 3, 512, 58); g.fillStyle = "rgba(60,35,20,0.6)"; g.fillRect(0, y, 512, 4); }
  g.font = "bold 88px Georgia, serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = "rgba(40,24,14,0.85)"; g.fillText("LAPINS", 256, 256);
});
const barsTex = () => ctex("nap_bars", 256, 256, (g) => { // cage door: frame + bars (alpha)
  g.clearRect(0, 0, 256, 256); g.fillStyle = "#7a5230";
  g.fillRect(0, 0, 256, 22); g.fillRect(0, 234, 256, 22); g.fillRect(0, 0, 22, 256); g.fillRect(234, 0, 22, 256);
  for (let x = 52; x < 230; x += 44) g.fillRect(x, 0, 12, 256);
});
const crestTex = () => ctex("nap_crest", 512, 512, (g) => { // carriage door: dark green lacquer, gold laurel + big N
  g.fillStyle = "#1f4a3a"; g.fillRect(0, 0, 512, 512);
  g.strokeStyle = "#e0b850"; g.lineWidth = 14; g.strokeRect(30, 30, 452, 452);
  g.lineWidth = 10; g.beginPath(); g.arc(256, 270, 130, Math.PI * 0.62, Math.PI * 2.38); g.stroke();
  for (let k = 0; k < 9; k++) for (const s of [-1, 1]) { const a = Math.PI * (0.62 + k * 0.09), x = 256 + s * 130 * Math.cos(a) * -1, y = 270 + 130 * Math.sin(a); g.fillStyle = "#e0b850"; g.beginPath(); g.ellipse(x, y, 18, 9, a * s, 0, 7); g.fill(); }
  g.font = "bold 220px Georgia, serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = "#e0b850"; g.fillText("N", 256, 280);
});
const pavilionTex = () => ctex("nap_pav", 1024, 512, (g) => { // the Tilsit raft pavilion front: white cloth, green drapes, N and A
  g.fillStyle = "#f4efe2"; g.fillRect(0, 0, 1024, 512);
  g.fillStyle = "#2f6a4a"; g.fillRect(0, 0, 1024, 60); for (let x = 0; x < 1024; x += 64) { g.beginPath(); g.arc(x + 32, 60, 32, 0, Math.PI); g.fill(); }
  g.font = "bold 170px Georgia, serif"; g.textAlign = "center"; g.textBaseline = "middle";
  g.fillStyle = "#c9a24a"; g.fillText("N", 300, 300); g.fillText("A", 724, 300);
  g.strokeStyle = "#c9a24a"; g.lineWidth = 10; for (const x of [300, 724]) { g.beginPath(); g.arc(x, 300, 120, 0, 7); g.stroke(); }
});
const mudTex = () => ctex("nap_mud", 1024, 1024, (g, r) => {
  g.fillStyle = "#7a6a4a"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 300; i++) { g.fillStyle = (r() < 0.5 ? "#5e5038" : "#8f8058") + "88"; g.beginPath(); g.ellipse(r() * 1024, r() * 1024, 20 + r() * 80, 8 + r() * 30, r() * 3, 0, 7); g.fill(); }
  for (let i = 0; i < 40; i++) { g.strokeStyle = "rgba(50,40,28,0.5)"; g.lineWidth = 5; const y = r() * 1024; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(300, y + 40, 700, y - 40, 1024, y + 10); g.stroke(); }
});
const waterTex = () => ctex("nap_water", 1024, 1024, (g, r) => {
  g.fillStyle = "#3f8fc0"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 160; i++) { g.strokeStyle = r() < 0.6 ? "rgba(255,255,255,0.45)" : "rgba(20,60,110,0.35)"; g.lineWidth = 4; const x = r() * 1024, y = r() * 1024, w = 30 + r() * 80; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + w / 2, y - 8, x + w, y); g.stroke(); }
});
const clothTex = () => ctex("nap_cloth", 512, 512, (g) => {
  g.fillStyle = "#f6f2e8"; g.fillRect(0, 0, 512, 512);
  g.strokeStyle = "rgba(200,60,60,0.35)"; g.lineWidth = 10; for (let i = 0; i <= 512; i += 64) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 512); g.stroke(); g.beginPath(); g.moveTo(0, i); g.lineTo(512, i); g.stroke(); }
});

export type Anim = { doors: THREE.Object3D[]; carriages: THREE.Group[]; parkCarriage: THREE.Group; wheels: THREE.Object3D[] };

/** the imperial carriage: lacquered box with the N crest door, windows, roof, lamps, big spoked wheels; long axis x */
const makeCarriage = (M: Record<string, THREE.Material>) => {
  const g = new THREE.Group(), wheels: THREE.Object3D[] = [];
  const body = new THREE.BoxGeometry(2.6, 1.5, 1.7); mesh(body, M.lacquer, g).position.set(0, 1.55, 0);
  const roof = new THREE.BoxGeometry(2.8, 0.14, 1.9); mesh(roof, M.black, g).position.set(0, 2.36, 0);
  const rail = new THREE.BoxGeometry(2.4, 0.18, 1.5); mesh(rail, M.gold, g).position.set(0, 2.5, 0);
  for (const s of [-1, 1]) {
    const door = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 1.2), M.crest); door.position.set(0, 1.45, s * 0.86); if (s < 0) door.rotation.y = Math.PI; door.receiveShadow = true; g.add(door);
    for (const x of [-0.85, 0.85]) { const w = new THREE.Mesh(new THREE.PlaneGeometry(0.55, 0.5), M.window); w.position.set(x, 1.75, s * 0.861); if (s < 0) w.rotation.y = Math.PI; g.add(w); }
    mesh(new THREE.BoxGeometry(2.7, 0.08, 0.06), M.gold, g).position.set(0, 0.82, s * 0.88);
    mesh(new THREE.BoxGeometry(2.7, 0.08, 0.06), M.gold, g).position.set(0, 2.28, s * 0.88);
  }
  mesh(new THREE.BoxGeometry(0.6, 0.4, 1.4), M.black, g).position.set(1.65, 2.0, 0);           // driver's box
  mesh(new THREE.BoxGeometry(0.1, 0.1, 1.2), M.black, g).position.set(1.95, 1.0, 0);
  for (const [x, r] of [[-0.95, 0.78], [1.05, 0.6]] as const) for (const s of [-1, 1]) {   // wheels (rear big)
    const w = new THREE.Group(); w.position.set(x, r, s * 1.02); g.add(w); wheels.push(w);
    mesh(new THREE.TorusGeometry(r - 0.05, 0.06, 8, 28), M.red, w);
    for (let k = 0; k < 10; k++) { const sp = mesh(new THREE.BoxGeometry(0.04, (r - 0.08) * 2, 0.04), M.red, w); sp.rotation.z = (k / 10) * Math.PI; }
    mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.14, 12).rotateX(Math.PI / 2), M.gold, w);
  }
  for (const s of [-1, 1]) mesh(new THREE.CylinderGeometry(0.07, 0.09, 0.28, 10), M.gold, g).position.set(1.4, 2.0, s * 0.95); // lamps
  g.userData.wheels = wheels;
  return g;
};

export const buildSets = (root: THREE.Object3D, kit: Kit): Anim => {
  const b = new Batch();
  const M: Record<string, THREE.Material> = {
    grass: lam("nap_grass", () => ({ map: grassHD() })),
    mud: lam("nap_mudM", () => ({ map: mudTex() })),
    water: lam("nap_waterM", () => ({ map: waterTex() })),
    deck: lam("nap_deck", () => ({ map: planksHD() })),
    cage: lam("nap_cageM", () => ({ map: cageTex() })),
    bars: twoTone(new THREE.MeshLambertMaterial({ map: barsTex(), alphaTest: 0.5, side: THREE.DoubleSide })),
    wood: lam("nap_wood", () => ({ color: "#9a6a44" })), dwood: lam("nap_dwood", () => ({ color: "#5e3e2a" })),
    cloth: lam("nap_clothM", () => ({ map: clothTex() })), white: lam("nap_white", () => ({ color: "#f2ede2" })),
    lacquer: lam("nap_lac", () => ({ color: "#1f4a3a" })), black: lam("nap_black", () => ({ color: "#26232a" })),
    gold: lam("nap_gold", () => ({ color: "#e0b850" })), red: lam("nap_red", () => ({ color: "#b8322e" })),
    crest: twoTone(new THREE.MeshLambertMaterial({ map: crestTex() })), window: lam("nap_win", () => ({ color: "#3f5f8a" })),
    pav: twoTone(new THREE.MeshLambertMaterial({ map: pavilionTex() })), green: lam("nap_greenC", () => ({ color: "#2f6a4a" })),
    barn: lam("nap_barn", () => ({ color: "#b84a3a" })), barnRoof: lam("nap_barnRoof", () => ({ color: "#5a4a48" })),
    hay: lam("nap_hay", () => ({ color: "#e8c25a" })), path: lam("nap_path", () => ({ color: "#d8c49a" })),
    stone: lam("nap_stone", () => ({ color: "#cfc6b4" })),
    chateau: lam("nap_chat", () => ({ map: facadeHD("nap_chateau", 24, 12, { wall: "#ece2cc", shutter: "#5a7a9a" }) })),
    slate: lam("nap_slate", () => ({ map: roofHD("#5a6070", true) })),
    sign: twoTone(new THREE.MeshLambertMaterial({ map: board("nap_hunt", 1024, 512, "#f2e6c8", [
      { t: "CHASSE", size: 150, col: "#1f2c5e", y: 170 }, { t: "IMPÉRIALE", size: 120, col: "#b8322e", y: 330 }, { t: "— 1807 —", size: 56, col: "#5a4a30", y: 445 }]) })),
    wsign: twoTone(new THREE.MeshLambertMaterial({ map: board("nap_waterloo", 1024, 320, "#d9c9a0", [{ t: "WATERLOO", size: 170, col: "#2a2420", y: 170 }]) })),
    fsign: twoTone(new THREE.MeshLambertMaterial({ map: board("nap_farm", 1024, 320, "#efe2c0", [{ t: "LAPINS  À VENDRE", size: 110, col: "#7a2a1e", y: 165 }]) })),
  };
  const kp = (name: string, p: V3, h: number, ry = 0) => {
    const o = kit[name]; if (!o) return;
    const box = new THREE.Box3().setFromObject(o), s = h / Math.max(0.01, box.max.y - box.min.y);
    b.addObject(o, T(p[0], p[1] - box.min.y * s, p[2], ry, s));
  };
  const veg = (name: string, p: V3, h: number, ry = 0) => prop(b, kit, name, p[0], p[1], p[2], h, ry);
  const plane = (m: THREE.Material, w: number, h: number, p: V3, ry = 0) => { const o = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); o.position.set(...p); o.rotation.y = ry; o.castShadow = true; o.receiveShadow = true; root.add(o); return o; };
  const doors: THREE.Object3D[] = [], carriages: THREE.Group[] = [], wheels: THREE.Object3D[] = [];

  // ===== PARK: the chateau lawn. Field around the origin, chateau far back (-z), picnic left, carriage right =====
  {
    const P = PARK;
    b.add(flat(add(P, -180, 0, -180), 360, 360, 0, 8), M.grass);
    // gravel avenue to the chateau
    b.add(flat(add(P, -4, 0.01, -95), 8, 70, 0, 8), M.path);
    // the chateau: long wing + raised centre pavilion + slate roofs
    bx(b, M.chateau, P, -48, 0, -112, 48, 12, -96, 24); bx(b, M.chateau, P, -10, 0, -95, 10, 16, -93, 24);
    const roofG = (w: number, d: number, h: number) => { const s = new THREE.Shape([new THREE.Vector2(-d / 2, 0), new THREE.Vector2(d / 2, 0), new THREE.Vector2(d * 0.18, h), new THREE.Vector2(-d * 0.18, h)]);
      const g = new THREE.ExtrudeGeometry(s, { depth: w, bevelEnabled: false }); g.rotateY(Math.PI / 2); g.translate(-w / 2, 0, 0); return g; };
    b.add(roofG(97, 17, 7), M.slate, T(P[0], 12, P[2] - 104)); b.add(roofG(21, 4, 6), M.slate, T(P[0], 16, P[2] - 94));
    for (let i = 0; i < 6; i++) bx(b, M.stone, P, -42 + i * 16, 17, -106, -40.6 + i * 16, 21, -104.6); // chimneys
    // formal hedges + clipped trees along the avenue, woods around the field
    for (let i = 0; i < 8; i++) for (const s of [-1, 1]) veg("tree_cone", add(P, s * 7, 0, -30 - i * 8), 5.5);
    for (let i = 0; i < 26; i++) { const a = (i / 26) * Math.PI * 1.25 + Math.PI * 0.88; veg(i % 3 ? "tree_oak" : "tree_fat", add(P, Math.cos(a) * 34 + ((i * 7) % 5), 0, Math.sin(a) * 22 - 6), 8 + (i % 3) * 2.5); }
    for (let i = 0; i < 12; i++) veg("plant_bushLarge", add(P, -24 + i * 4.4, 0, -20 - (i % 2) * 1.5), 1.4);
    // picnic: table with checked cloth, food, chairs, an awning
    const [tx, , tz] = TABLE;
    bx(b, M.cloth, P, tx - 2.2, 0.72, tz - 0.6, tx + 2.2, 0.8, tz + 0.6);
    for (const [dx, dz] of [[-2, -0.5], [2, -0.5], [-2, 0.5], [2, 0.5]]) bx(b, M.dwood, P, tx + dx - 0.05, 0, tz + dz - 0.05, tx + dx + 0.05, 0.72, tz + dz + 0.05);
    const food: [string, number, number, number][] = [["cake", -1.3, 0, 0.32], ["wine-red", -0.5, -0.25, 0.42], ["wine-white", -0.3, 0.2, 0.4], ["loaf-baguette", 0.4, 0.1, 0.12],
      ["cheese", 1.0, -0.2, 0.16], ["grapes", 1.6, 0.15, 0.18], ["pie", 0.6, -0.3, 0.12], ["meat-cooked", -0.9, 0.3, 0.2], ["glass-wine", 0.0, 0.35, 0.2], ["apple", 1.9, -0.3, 0.1]];
    for (const [n, dx, dz, h] of food) kp(n, add(P, tx + dx, 0.8, tz + dz), h, dx);
    for (const dx of [-1.5, -0.5, 0.5, 1.5]) { bx(b, M.dwood, P, tx + dx - 0.25, 0.45, tz - 1.25, tx + dx + 0.25, 0.5, tz - 0.8); bx(b, M.dwood, P, tx + dx - 0.25, 0.5, tz - 1.3, tx + dx + 0.25, 1.1, tz - 1.22); }
    // the hunt sign on two posts
    bx(b, M.dwood, P, -9.6, 0, 11.2, -9.45, 2.2, 11.35); bx(b, M.dwood, P, -7.6, 0, 11.2, -7.45, 2.2, 11.35);
    plane(M.sign, 2.4, 1.2, add(P, -8.5, 1.9, 11.4), 0.25);
    // the cages, in an arc behind Napoleon's spot, each facing the centre; doors hinge at the bottom front edge
    for (const c of CAGES) {
      const ry = Math.atan2(-c[0], 4 - c[2]);
      const g = new THREE.Group(); g.position.set(P[0] + c[0], 0, P[2] + c[2]); g.rotation.y = ry; root.add(g);
      mesh(new THREE.BoxGeometry(1.2, 0.75, 0.8), M.cage, g).position.set(0, 0.375, 0);
      const hinge = new THREE.Group(); hinge.position.set(0, 0.04, 0.41); g.add(hinge);
      const d = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 0.62), M.bars); d.position.set(0, 0.31, 0); d.castShadow = true; hinge.add(d);
      // the label side faces the camera side: a front panel above the door
      doors.push(hinge);
    }
    // the carriage
    const car = makeCarriage(M); car.position.set(P[0] + CARRIAGE[0], 0, P[2] + CARRIAGE[2]); root.add(car); carriages.push(car); wheels.push(...car.userData.wheels);
    var parkCarriage = car;
    // flags and tents of the imperial party on the edge of the field
    for (let i = 0; i < 4; i++) { const tg = new THREE.ConeGeometry(2.4, 3, 6); b.add(tg, i % 2 ? M.white : M.red, T(P[0] - 26 + i * 6, 1.5, P[2] - 14)); }
    for (const x of [-22, 22]) { bx(b, M.dwood, P, x, 0, -12, x + 0.12, 7, -11.88); kp("flag-wide", add(P, x + 0.06, 5.0, -11.9), 2, 0); }
  }

  // ===== TILSIT: the raft on the Niemen, pavilion with N and A, both banks with tents =====
  {
    const P = TILSIT;
    b.add(flat(add(P, -180, -0.35, -60), 360, 120, 0, 12), M.water);
    b.add(flat(add(P, -180, 0.2, 40), 360, 140, 0, 8), M.grass); b.add(flat(add(P, -180, 0.2, -180), 360, 140, 0, 8), M.grass);
    bx(b, M.deck, P, -7, -0.25, -7, 7, 0.25, 7, 3);
    for (const [x, z] of [[-7, -7], [7, -7], [-7, 7], [7, 7]]) { const bl = new THREE.CylinderGeometry(0.5, 0.5, 14, 12); bl.rotateZ(Math.PI / 2); b.add(bl, M.dwood, T(P[0], -0.3, P[2] + z * 0.9)); void x; }
    // pavilion: white cloth box, green fringe, pyramid roof, N / A front
    bx(b, M.white, P, -3.5, 0.25, -4.5, 3.5, 3.4, -1.5);
    plane(M.pav, 7, 3.15, add(P, 0, 1.85, -1.49));
    const pyr = new THREE.ConeGeometry(5.2, 2.6, 4); pyr.rotateY(Math.PI / 4); pyr.scale(1, 1, 0.62); b.add(pyr, M.green, T(P[0], 4.7, P[2] - 3));
    for (const x of [-6.5, 6.5]) { bx(b, M.dwood, P, x, 0.25, 5.5, x + 0.12, 6, 5.62); }
    kp("flag-wide", add(P, -6.44, 4.5, 5.56), 1.8); kp("flag-wide", add(P, 6.56, 4.5, 5.56), 1.8, Math.PI);
    for (let i = 0; i < 12; i++) { const tg = new THREE.ConeGeometry(2, 2.6, 6); b.add(tg, i % 2 ? M.white : M.red, T(P[0] - 60 + i * 11, 1.5, P[2] + (i % 2 ? 48 : -48))); }
    for (let i = 0; i < 14; i++) veg("tree_oak", add(P, -90 + i * 14, 0.2, (i % 2 ? 1 : -1) * (62 + (i % 3) * 6)), 9);
  }

  // ===== FARM: barn, fence, a cart of rabbit crates, the rabbit pen with its (empty) bowl =====
  {
    const P = FARM;
    b.add(flat(add(P, -180, 0, -180), 360, 360, 0, 8), M.grass);
    b.add(flat(add(P, -3, 0.01, -40), 6, 80, 0, 6), M.path);
    bx(b, M.barn, P, -16, 0, -22, -4, 7, -12, 0);
    const gable = new THREE.Shape([new THREE.Vector2(-6.5, 0), new THREE.Vector2(6.5, 0), new THREE.Vector2(0, 4.5)]);
    const gg = new THREE.ExtrudeGeometry(gable, { depth: 11, bevelEnabled: false }); b.add(gg, M.barnRoof, T(P[0] - 10, 7, P[2] - 22.5));
    bx(b, M.white, P, -12, 0, -11.98, -8, 4.5, -11.9);
    plane(M.fsign, 3.2, 1.0, add(P, -10, 5.6, -11.85));
    for (let i = 0; i < 10; i++) { bx(b, M.wood, P, -14 + i * 2.6, 0, 6, -13.88 + i * 2.6, 1.1, 6.12); } bx(b, M.wood, P, -14, 0.8, 6, 10, 0.9, 6.1);
    // the cart with stacked crates (rabbits peek out: stage cards)
    bx(b, M.wood, P, -1.6, 0.7, -1.0, 1.6, 0.85, 1.0);
    for (const s of [-1, 1]) { const w = new THREE.TorusGeometry(0.55, 0.07, 8, 24); b.add(w, M.dwood, T(P[0], 0.55, P[2] + s * 1.05)); }
    for (const [x, y, z] of [[-1, 0.85, -0.45], [0, 0.85, -0.45], [1, 0.85, -0.45], [-0.5, 1.5, -0.45], [0.5, 1.5, -0.45], [-1, 0.85, 0.45], [0, 0.85, 0.45], [1, 0.85, 0.45]])
      b.add(boxGeo(V(-0.45, 0, -0.4), V(0.45, 0.62, 0.4)), M.cage, T(P[0] + x, y, P[2] + z));
    // the pen: low fence square + bowl
    for (let i = 0; i <= 6; i++) { bx(b, M.wood, P, 3 + i, 0, -5, 3.08 + i, 0.7, -4.92); bx(b, M.wood, P, 3 + i, 0, 1, 3.08 + i, 0.7, 1.08); }
    for (let i = 0; i <= 6; i++) { bx(b, M.wood, P, 3, 0, -5 + i, 3.08, 0.7, -4.92 + i); bx(b, M.wood, P, 9, 0, -5 + i, 9.08, 0.7, -4.92 + i); }
    bx(b, M.wood, P, 3, 0.5, -5, 9.08, 0.58, -4.9); bx(b, M.wood, P, 3, 0.5, 1, 9.08, 0.58, 1.1);
    const bowl = new THREE.CylinderGeometry(0.32, 0.24, 0.14, 20, 1, true); b.add(bowl, M.red, T(P[0] + 6, 0.07, P[2] - 1.6));
    b.add(new THREE.CircleGeometry(0.25, 20).rotateX(-Math.PI / 2), M.dwood, T(P[0] + 6, 0.02, P[2] - 1.6));
    for (let i = 0; i < 5; i++) { const h = new THREE.CylinderGeometry(0.6, 0.6, 1.1, 16); h.rotateZ(Math.PI / 2); b.add(h, M.hay, T(P[0] - 16 + i * 1.3, 0.6, P[2] - 8 + (i % 2))); }
    for (let i = 0; i < 12; i++) veg(i % 2 ? "tree_oak" : "tree", add(P, -40 + i * 7, 0, -32 - (i % 3) * 4), 8 + (i % 3) * 2);
  }

  // ===== POND: a park pond today; the bread guy on the bank at z 2 facing the camera, the water behind him =====
  {
    const P = POND;
    b.add(flat(add(P, -180, 0, -180), 360, 360, 0, 8), M.grass);
    const pond = new THREE.CircleGeometry(9, 48); pond.rotateX(-Math.PI / 2); pond.scale(1.4, 1, 1); b.add(pond, M.water, T(P[0], 0.02, P[2] - 9));
    const rim = new THREE.RingGeometry(9, 9.6, 48); rim.rotateX(-Math.PI / 2); rim.scale(1.4, 1, 1); b.add(rim, M.path, T(P[0], 0.025, P[2] - 9));
    b.add(flat(add(P, -40, 0.015, 1.5), 80, 2.2, 0, 4), M.path);
    kp("bench", add(P, -3, 0, 3.5), 0.9, Math.PI);
    for (let i = 0; i < 30; i++) { const a = Math.PI * (1.1 + 0.8 * (i / 29)), r = new THREE.CylinderGeometry(0.03, 0.04, 1 + (i % 3) * 0.3, 5); b.add(r, M.green, T(P[0] + Math.cos(a) * 12.4, 0.5, P[2] - 9 + Math.sin(a) * 9.2)); }
    for (let i = 0; i < 14; i++) veg(i % 3 ? "tree_oak" : "tree_fat", add(P, -40 + i * 6, 0, -24 - (i % 3) * 5), 9 + (i % 3) * 2);
  }

  // ===== WATERLOO: muddy field at dusk, the carriage, a signpost, a broken cannon, the redcoats (cards) =====
  {
    const P = WATERLOO;
    b.add(flat(add(P, -180, 0, -180), 360, 360, 0, 10), M.mud);
    const car = makeCarriage(M); car.position.set(P[0], 0, P[2]); root.add(car); carriages.push(car); wheels.push(...car.userData.wheels);
    bx(b, M.dwood, P, -4.6, 0, 3.4, -4.45, 2.6, 3.55); plane(M.wsign, 2.0, 0.62, add(P, -4.5, 2.25, 3.6), 0.3);
    kp("cannon", add(P, 6, 0, -3), 1.2, 2.4);
    for (let i = 0; i < 10; i++) veg("tree", add(P, -50 + i * 11, 0, -40 - (i % 2) * 6), 9);
  }
  b.build(root);
  return { doors, carriages, parkCarriage: parkCarriage!, wheels };
};

/** flat ground quad from corner p (x0, z0) of size w x d facing up, texture every `tu` x `tv` metres */
function flat(p: V3, w: number, d: number, dy = 0, tu = 6, tv = tu) {
  const g = new THREE.PlaneGeometry(w, d); g.rotateX(-Math.PI / 2); g.translate(p[0] + w / 2, p[1] + dy, p[2] + d / 2);
  const uv = g.attributes.uv as THREE.BufferAttribute; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * w / tu, uv.getY(i) * d / tv);
  return g;
}
