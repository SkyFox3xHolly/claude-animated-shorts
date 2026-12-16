// The seven places of the Gimli Glider, built with the engine's tools (Batch, boxGeo, lam two-tone materials,
// painted canvas textures, Kenney CC0 props re-lit, cartoon vegetation): our own sets.
import * as THREE from "three";
import { Batch, boxGeo, V, lam, Kit, prop, kitClone } from "../bridge/build";
import { ctex, jit } from "../bridge/paint";
import { NOINK } from "../bridge/ink";
import { SKY, RAMP, COCKPIT, CABIN, GIMLI, SKI, ROAD, V3, add } from "./story";
import { makePlane, Plane } from "./plane";

const T = (x: number, y: number, z: number, ry = 0, s = 1) =>
  new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), ry), V(s, s, s));
const bx = (b: Batch, m: THREE.Material, p: V3, x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, tile = 0) =>
  b.add(boxGeo(V(p[0] + x0, p[1] + y0, p[2] + z0), V(p[0] + x1, p[1] + y1, p[2] + z1), tile), m);
const glow = (col: string, k: number) => new THREE.MeshBasicMaterial({ color: new THREE.Color(col).multiplyScalar(k), toneMapped: true });

// ---------------- painted textures (ours) ----------------
const concreteTex = (key: string, base: string, slab = 128) => ctex(key, 1024, 1024, (g, r) => {
  g.fillStyle = base; g.fillRect(0, 0, 1024, 1024);
  for (let y = 0; y < 1024; y += slab) for (let x = 0; x < 1024; x += slab) { g.fillStyle = jit(r, base, 0.05, 2, 0.1); g.fillRect(x + 2, y + 2, slab - 4, slab - 4); }
  g.fillStyle = "rgba(60,55,60,0.45)"; for (let i = 0; i <= 1024; i += slab) { g.fillRect(i - 2, 0, 4, 1024); g.fillRect(0, i - 2, 1024, 4); }
  for (let i = 0; i < 90; i++) { g.fillStyle = "rgba(40,38,40,0.10)"; g.beginPath(); g.ellipse(r() * 1024, r() * 1024, 20 + r() * 60, 8 + r() * 24, r() * 3, 0, 7); g.fill(); }
});
const asphaltTex = () => ctex("gg_asphalt", 1024, 1024, (g, r) => {
  g.fillStyle = "#6c6a72"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 4000; i++) { g.fillStyle = r() < 0.5 ? "rgba(40,38,46,0.35)" : "rgba(160,156,160,0.3)"; g.fillRect(r() * 1024, r() * 1024, 2 + r() * 3, 2 + r() * 3); }
  for (let i = 0; i < 40; i++) { g.strokeStyle = "rgba(30,28,34,0.35)"; g.lineWidth = 3; g.beginPath(); let x = r() * 1024, y = r() * 1024; g.moveTo(x, y); for (let k = 0; k < 5; k++) { x += (r() - 0.5) * 80; y += (r() - 0.5) * 80; g.lineTo(x, y); } g.stroke(); }
});
/** runway strip: tiles 60 m along x per texture repeat (u), 45 m across (v); centre dashes, edge lines, tyre marks */
const runwayTex = () => ctex("gg_runway", 2048, 1024, (g, r) => {
  g.fillStyle = "#77757c"; g.fillRect(0, 0, 2048, 1024);
  for (let i = 0; i < 9000; i++) { g.fillStyle = r() < 0.5 ? "rgba(40,38,46,0.3)" : "rgba(170,166,170,0.25)"; g.fillRect(r() * 2048, r() * 1024, 2 + r() * 4, 2 + r() * 4); }
  for (let i = 0; i < 26; i++) { g.fillStyle = "rgba(35,32,38,0.18)"; g.fillRect(r() * 2048, 380 + r() * 260, 200 + r() * 600, 10 + r() * 16); }
  g.fillStyle = "#f2efe6"; for (let x = 0; x < 2048; x += 512) g.fillRect(x + 40, 500, 300, 24);
  g.fillRect(0, 40, 2048, 14); g.fillRect(0, 970, 2048, 14);
  // checker start line painted by the racers (one per tile, near the start)
});
const grassTex = (key: string, base: string, dry: string) => ctex(key, 1024, 1024, (g, r) => {
  g.fillStyle = base; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 320; i++) { g.fillStyle = (r() < 0.5 ? jit(r, base, 0.1, 6, 0.15) : jit(r, dry, 0.08, 6, 0.1)) + "66"; g.beginPath(); g.ellipse(r() * 1024, r() * 1024, 30 + r() * 90, 14 + r() * 40, r() * 3, 0, 7); g.fill(); }
  for (let i = 0; i < 2600; i++) { g.strokeStyle = r() < 0.5 ? "rgba(40,80,30,0.35)" : "rgba(230,230,150,0.35)"; g.lineWidth = 2; const x = r() * 1024, y = r() * 1024; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 6, y - 8 - r() * 8); g.stroke(); }
});
const wheatTex = () => ctex("gg_wheat", 1024, 1024, (g, r) => {
  g.fillStyle = "#d9b45a"; g.fillRect(0, 0, 1024, 1024);
  for (let y = 0; y < 1024; y += 32) { g.fillStyle = y % 64 ? "rgba(150,110,40,0.25)" : "rgba(255,230,150,0.25)"; g.fillRect(0, y, 1024, 16); }
  for (let i = 0; i < 2000; i++) { g.fillStyle = r() < 0.5 ? "rgba(160,110,40,0.35)" : "rgba(255,240,170,0.4)"; g.fillRect(r() * 1024, r() * 1024, 2, 6 + r() * 6); }
});
const snowTex = () => ctex("gg_snow", 1024, 1024, (g, r) => {
  g.fillStyle = "#f4f7fc"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 260; i++) { g.fillStyle = r() < 0.5 ? "rgba(190,205,235,0.25)" : "rgba(255,255,255,0.6)"; g.beginPath(); g.ellipse(r() * 1024, r() * 1024, 40 + r() * 120, 10 + r() * 30, r() * 0.4, 0, 7); g.fill(); }
  for (let i = 0; i < 30; i++) { g.strokeStyle = "rgba(170,185,220,0.35)"; g.lineWidth = 3; const x = r() * 1024; g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + 60, 300, x - 60, 700, x + 20, 1024); g.stroke(); } // ski tracks
});
const carpetTex = () => ctex("gg_carpet", 512, 512, (g, r) => {
  g.fillStyle = "#3c4a7a"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 1800; i++) { g.fillStyle = r() < 0.5 ? "rgba(20,26,60,0.35)" : "rgba(120,140,200,0.25)"; g.fillRect(r() * 512, r() * 512, 3, 3); }
  g.strokeStyle = "rgba(200,170,80,0.5)"; g.lineWidth = 6; for (let x = 0; x < 512; x += 128) { g.beginPath(); g.moveTo(x + 64, 0); g.lineTo(x + 64, 512); g.stroke(); }
});
const seatTex = () => ctex("gg_seat", 256, 256, (g, r) => {
  g.fillStyle = "#c2463c"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 300; i++) { g.fillStyle = r() < 0.5 ? "rgba(90,20,20,0.25)" : "rgba(255,180,160,0.2)"; g.fillRect(r() * 256, r() * 256, 3, 3); }
  g.fillStyle = "#efe7d6"; g.fillRect(40, 0, 176, 54); // head-rest cloth
});
const panelTex = () => ctex("gg_panel", 1024, 256, (g, r) => {
  g.fillStyle = "#3a3f4c"; g.fillRect(0, 0, 1024, 256);
  for (let i = 0; i < 60; i++) { // dials and switches
    const x = 20 + r() * 984, y = 20 + r() * 216;
    if (r() < 0.5) { g.fillStyle = "#1c1f27"; g.beginPath(); g.arc(x, y, 9 + r() * 6, 0, 7); g.fill(); g.strokeStyle = "#e8e6e0"; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 6, y - 6); g.stroke(); }
    else { g.fillStyle = ["#e8e6e0", "#f0c040", "#9aa0ac"][Math.floor(r() * 3)]; g.fillRect(x, y, 6, 12); }
  }
});
/** a sky backdrop for windows: vertical gradient (ON-SCREEN look; fog / tone map bypassed) */
const windowSkyTex = (key: string, stops: string[]) => ctex(key, 64, 512, (g) => {
  const gr = g.createLinearGradient(0, 0, 0, 512); stops.forEach((c, i) => gr.addColorStop(i / (stops.length - 1), c));
  g.fillStyle = gr; g.fillRect(0, 0, 64, 512);
  g.fillStyle = "rgba(255,255,255,0.85)"; for (const [x, y, rx] of [[20, 380, 26], [44, 392, 20], [30, 400, 30]]) { g.beginPath(); g.ellipse(x, y, rx, 9, 0, 0, 7); g.fill(); }
});
/** cloud sea seen from above: soft white puffs on a pale lilac base, tiles every 120 m */
export const cloudSeaTex = () => ctex("gg_cloudsea", 1024, 1024, (g, r) => {
  g.fillStyle = "#e8def0"; g.fillRect(0, 0, 1024, 1024);
  const puff = (x: number, y: number, rad: number, lit: string, sh: string) => {
    for (const [dx, dy] of [[0, 0], [1024, 0], [-1024, 0], [0, 1024], [0, -1024]]) {
      g.fillStyle = sh; g.beginPath(); g.arc(x + dx + rad * 0.12, y + dy + rad * 0.16, rad, 0, 7); g.fill();
      g.fillStyle = lit; g.beginPath(); g.arc(x + dx - rad * 0.08, y + dy - rad * 0.1, rad * 0.86, 0, 7); g.fill();
    }
  };
  for (let i = 0; i < 70; i++) puff(r() * 1024, r() * 1024, 40 + r() * 70, "#fffaf2", "#cbbfe0");
  for (let i = 0; i < 50; i++) puff(r() * 1024, r() * 1024, 20 + r() * 35, "#ffffff", "#d8cde8");
});

export type Anim = {
  skyJet: Plane; rampJet: Plane; gimliJet: Plane; heroJet: Plane;
  cloudSea: THREE.Mesh; karts: THREE.Object3D[]; van: THREE.Object3D | null;
  screens: THREE.Mesh[]; screenOn: THREE.Material; screenOff: THREE.Material; alarm: THREE.Mesh;
  cabinLights: THREE.Mesh[]; cabinOn: THREE.Material; cabinOff: THREE.Material;
};

export const buildSets = (root: THREE.Object3D, kit: Kit): Anim => {
  const b = new Batch();
  const M = {
    apron: lam("gg_apron", () => ({ map: concreteTex("gg_apronTex", "#bdb8ae") })),
    asphalt: lam("gg_asph", () => ({ map: asphaltTex() })),
    runway: lam("gg_rwy", () => ({ map: runwayTex() })),
    grass: lam("gg_grass", () => ({ map: grassTex("gg_grassTex", "#7ea64e", "#c8b866") })),
    wheat: lam("gg_wheatM", () => ({ map: wheatTex() })),
    snow: lam("gg_snowM", () => ({ map: snowTex() })),
    white: lam("gg_white", () => ({ color: "#f1ece2" })), grey: lam("gg_grey", () => ({ color: "#9aa0ac" })),
    hangar: lam("gg_hangar", () => ({ color: "#8fa3b8" })), roof: lam("gg_roofM", () => ({ color: "#5a6680" })),
    glass: lam("gg_glass", () => ({ color: "#5c7fb0" })), red: lam("gg_red", () => ({ color: "#d4473a" })),
    yellow: lam("gg_yellow", () => ({ color: "#f0c23a" })), tyre: lam("gg_tyreB", () => ({ color: "#2a2a30" })),
    wood: lam("gg_woodM", () => ({ color: "#9a6a44" })), darkwood: lam("gg_dwood", () => ({ color: "#5e3e2a" })),
    carpet: lam("gg_carpetM", () => ({ map: carpetTex() })), seat: lam("gg_seatM", () => ({ map: seatTex() })),
    cabinWall: lam("gg_cwall", () => ({ color: "#ece6da" })), bin: lam("gg_bin", () => ({ color: "#e2dccd" })),
    panel: lam("gg_panelM", () => ({ map: panelTex() })), cockpitWall: lam("gg_ckwall", () => ({ color: "#6f7688" })),
    cockpitSeat: lam("gg_ckseat", () => ({ color: "#4a3a34" })), stripe: lam("gg_stripe", () => ({ color: "#f2efe6" })),
    pine: lam("gg_pine", () => ({ color: "#3f7a52" })), trunk: lam("gg_trunk", () => ({ color: "#6a4a34" })),
    tent: lam("gg_tent", () => ({ color: "#e8a23c" })), tentB: lam("gg_tentB", () => ({ color: "#4f8fc8" })),
    pole: lam("gg_poleM", () => ({ color: "#7a5a3e" })),
  };
  const kp = (name: string, p: V3, h: number, ry = 0) => { // Kenney prop, base on p, height h
    const o = kit[name]; if (!o) return;
    const box = new THREE.Box3().setFromObject(o), s = h / Math.max(0.01, box.max.y - box.min.y);
    b.addObject(o, T(p[0], p[1] - box.min.y * s, p[2], ry, s));
  };
  const veg = (name: string, p: V3, h: number, ry = 0) => prop(b, kit, name, p[0], p[1], p[2], h, ry);

  // ===== SKY: the cruising jet and a sea of clouds far below (the clouds scroll, the jet stays at the origin) =====
  const skyJet = makePlane(); skyJet.root.position.set(...SKY); root.add(skyJet.root);
  const heroJet = makePlane(); heroJet.root.position.set(SKY[0], SKY[1], SKY[2]); root.add(heroJet.root);
  const seaTex = cloudSeaTex(); seaTex.repeat.set(8, 8); seaTex.colorSpace = THREE.SRGBColorSpace;
  const cloudSea = new THREE.Mesh(new THREE.PlaneGeometry(3600, 3600).rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial({ map: seaTex, fog: true }));
  cloudSea.position.set(SKY[0], SKY[1] - 160, SKY[2]); cloudSea.layers.set(NOINK); root.add(cloudSea);

  // ===== RAMP: Montreal apron by day. The new jet parked nose +x, a fuel truck, a terminal and a hangar =====
  const rampJet = makePlane(); rampJet.root.position.set(...RAMP); root.add(rampJet.root);
  {
    const P = RAMP;
    b.add(flat(add(P, -260, 0, -260), 520, 520, 0, 12), M.apron);
    b.add(flat(add(P, -900, -0.02, -900), 1800, 1800, 0, 30), M.grass);
    // the runway beyond the apron (takeoff in shot 5 runs along it)
    b.add(flat(add(P, -260, 0.01, -60), 1400, 45, 0, 60, 45), M.runway);
    // terminal (left back) and hangar (right back)
    bx(b, M.white, P, -110, 0, -150, -20, 14, -110); bx(b, M.glass, P, -108, 3, -110.2, -22, 11, -109.9); bx(b, M.roof, P, -112, 14, -152, -18, 16, -108);
    for (let i = 0; i < 4; i++) bx(b, M.red, P, -100 + i * 22, 14, -110.4, -92 + i * 22, 16.4, -109.8);
    const hang = new THREE.CylinderGeometry(30, 30, 80, 32, 1, false, 0, Math.PI); hang.rotateZ(Math.PI / 2); hang.rotateX(Math.PI / 2);
    b.add(hang, M.hangar, T(P[0] + 60, 0, P[2] - 150, 0)); bx(b, M.grey, P, 30, 0, -111, 90, 18, -110);
    // control tower
    bx(b, M.white, P, 140, 0, -130, 146, 30, -124); bx(b, M.glass, P, 137, 30, -133, 149, 35, -121); bx(b, M.roof, P, 136, 35, -134, 150, 36.5, -120);
    // fuel truck by the left wing, cones, a stair truck by the door, two older jets parked in the distance (the fleet)
    kp("truck", add(P, -3, 0, 15.5), 3.2, Math.PI * 0.5);
    bx(b, M.white, P, -6.6, 1.2, 14.2, -2.2, 3.4, 16.8); bx(b, M.red, P, -6.6, 2.0, 16.82, -2.2, 2.4, 16.9);
    for (const [x, z] of [[24, 4], [24, -4], [-24, 6], [-24, -6], [4, 22], [-12, 20]] as const) kp("construction-cone", add(P, x, 0, z), 0.7);
    kp("detail-barrier-type-a", add(P, 10, 0, 22), 1.0, 0.2);
    for (const [x, z, ry] of [[-120, -70, 0.3], [-70, -78, 0.3]] as const) {
      const old = makePlane(); old.root.position.set(P[0] + x, 0, P[2] + z); old.root.rotation.y = ry; old.root.scale.setScalar(0.92); root.add(old.root);
    }
    for (let i = 0; i < 10; i++) veg("tree_oak", add(P, -300 + i * 70, 0, -230 - (i % 3) * 14), 9 + (i % 3) * 2);
  }

  // ===== COCKPIT: facing -z. Pilots at z = 0.3 (x -0.6 captain, +0.6 first officer), panel at z -0.9 =====
  const screens: THREE.Mesh[] = [];
  const screenOn = glow("#7fe0b8", 1.6), screenOff = new THREE.MeshBasicMaterial({ color: "#0c0f16" });
  const alarm = new THREE.Mesh(new THREE.SphereGeometry(0.06, 16, 10), glow("#ff3a2a", 0.4));
  {
    const P = COCKPIT;
    b.add(flat(add(P, -1.6, 0, -2), 3.2, 4.4, 0.001), M.carpet);
    bx(b, M.panel, P, -1.3, 0.0, -1.25, 1.3, 0.95, -0.9);                  // main panel block
    bx(b, M.cockpitWall, P, -1.3, 0.95, -1.35, 1.3, 1.05, -0.85);          // glareshield
    bx(b, M.panel, P, -0.25, 0.0, -0.9, 0.25, 0.75, -0.2);                 // centre pedestal
    // windshield frame: side posts + centre post + roof
    for (const x of [-1.3, -0.04, 1.22]) bx(b, M.cockpitWall, P, x, 1.05, -1.3, x + 0.08, 1.85, -1.2);
    bx(b, M.cockpitWall, P, -1.4, 1.85, -1.4, 1.4, 2.2, 1.8);              // ceiling
    bx(b, M.panel, P, -0.6, 1.8, -1.0, 0.6, 1.85, 0.6);                    // overhead panel
    bx(b, M.cockpitWall, P, -1.45, 0, -1.4, -1.3, 2.2, 1.8);               // side walls
    bx(b, M.cockpitWall, P, 1.3, 0, -1.4, 1.45, 2.2, 1.8);
    // side windows (sky glow)
    for (const s of [-1, 1]) {
      const w = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.55), new THREE.MeshBasicMaterial({ map: windowSkyTex("gg_wsky", ["#4f7fd0", "#9ec0ee", "#ffe0b8", "#ffffff"]) }));
      w.position.set(P[0] + s * 1.29, 1.45, P[2] - 0.7); w.rotation.y = -s * Math.PI / 2; w.layers.set(NOINK); root.add(w);
    }
    // seats with tall backs (they hide the pilots from behind)
    for (const x of [-0.6, 0.6]) { bx(b, M.cockpitSeat, P, x - 0.32, 0.38, 0.0, x + 0.32, 0.5, 0.55); bx(b, M.cockpitSeat, P, x - 0.32, 0.5, 0.5, x + 0.32, 1.35, 0.7); bx(b, M.cockpitSeat, P, x - 0.06, 0, 0.2, x + 0.06, 0.38, 0.35); }
    // the screens: 3 per pilot on the panel face
    for (const x of [-1.05, -0.72, -0.4, 0.4, 0.72, 1.05]) {
      const s = new THREE.Mesh(new THREE.PlaneGeometry(0.26, 0.24), screenOn); s.position.set(P[0] + x, 0.7, P[2] - 0.895); s.layers.set(NOINK); root.add(s); screens.push(s);
    }
    alarm.position.set(P[0], 1.0, P[2] - 0.85); alarm.layers.set(NOINK); root.add(alarm);
    // the sky out of the windscreen: a big gradient card + the cloud sea below
    const sky = new THREE.Mesh(new THREE.PlaneGeometry(260, 160), new THREE.MeshBasicMaterial({ map: windowSkyTex("gg_wsky2", ["#3f6cc4", "#86aee8", "#ffd9b0", "#fff4e4"]), fog: false }));
    sky.position.set(P[0], 30, P[2] - 120); sky.layers.set(NOINK); root.add(sky);
  }

  // ===== CABIN: looking aft (-z) from the front galley; 2 + 2 seats, aisle at x = 0 =====
  const cabinLights: THREE.Mesh[] = [];
  const cabinOn = glow("#fff4dc", 1.4), cabinOff = new THREE.MeshBasicMaterial({ color: "#8a8a9c" });
  {
    const P = CABIN;
    b.add(flat(add(P, -1.9, 0, -16), 3.8, 24, 0.001), M.carpet);
    for (const s of [-1, 1]) {
      bx(b, M.cabinWall, P, s * 1.9, 0, -16, s * 2.0, 2.3, 8);         // side wall
      bx(b, M.bin, P, s > 0 ? 1.15 : -1.95, 1.9, -16, s > 0 ? 1.95 : -1.15, 2.3, 8); // overhead bins
      for (let z = -15; z < 7; z += 0.9) { // windows
        const w = new THREE.Mesh(new THREE.PlaneGeometry(0.28, 0.4), new THREE.MeshBasicMaterial({ map: windowSkyTex("gg_wsky3", ["#5a8ad6", "#a8c8f0", "#ffe2bc", "#ffffff"]) }));
        w.position.set(P[0] + s * 1.885, 1.25, P[2] + z); w.rotation.y = -s * Math.PI / 2; w.layers.set(NOINK); root.add(w);
      }
    }
    bx(b, M.cabinWall, P, -2, 2.3, -16, 2, 2.4, 8);                       // ceiling
    for (let z = -15; z < 7; z += 1.8) { const l = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.9), cabinOn); l.rotation.x = Math.PI / 2; l.position.set(P[0], 2.29, P[2] + z); l.layers.set(NOINK); root.add(l); cabinLights.push(l); }
    for (let r = 0; r < 14; r++) {
      const z = 3.2 - r * 0.95;
      for (const x of [-1.42, -0.86, 0.86, 1.42]) {
        bx(b, M.seat, P, x - 0.26, 0.38, z - 0.08, x + 0.26, 0.5, z + 0.38);   // cushion
        bx(b, M.seat, P, x - 0.26, 0.5, z - 0.22, x + 0.26, 0.98, z - 0.06);   // back
      }
      for (const s of [-1, 1]) bx(b, M.grey, P, s * 1.14 - 0.03, 0.4, z - 0.2, s * 1.14 + 0.03, 0.62, z + 0.38); // centre armrests
    }
    bx(b, M.bin, P, -2, 0, -16.2, 2, 2.4, -16); // aft bulkhead
  }

  // ===== GIMLI: the old air base. Runway along x (z 0), the race track on it near x 80 .. 200 =====
  const gimliJet = makePlane(); gimliJet.root.position.set(...GIMLI); root.add(gimliJet.root);
  const karts: THREE.Object3D[] = [];
  {
    const P = GIMLI;
    b.add(flat(add(P, -1500, -0.02, -900), 3000, 1800, 0, 14), M.grass);
    b.add(flat(add(P, -1500, 0.01, -22.5), 3000, 45, 0, 60, 45), M.runway);
    // tyre-stack barriers along both edges of the track section
    for (let x = 70; x < 215; x += 2.2) for (const z of [-11.5, 11.5]) {
      for (let k = 0; k < 3; k++) { const t = new THREE.TorusGeometry(0.38, 0.17, 8, 16); t.rotateX(Math.PI / 2); b.add(t, k % 2 ? M.white : M.tyre, T(P[0] + x, 0.17 + k * 0.3, P[2] + z)); }
    }
    // chequered start line and painted red / white kerbs
    for (let i = 0; i < 16; i++) for (let j = 0; j < 2; j++) if ((i + j) % 2 === 0) bx(b, M.stripe, P, 110 + j * 1.2, 0.012, -11 + i * 1.375, 111.2 + j * 1.2, 0.02, -9.625 + i * 1.375);
    // crowd fence + spectators' stand
    for (let x = 100; x < 145; x += 3) { bx(b, M.white, P, x, 0, 17.6, x + 0.1, 1.1, 17.7); }
    bx(b, M.white, P, 100, 1.0, 17.6, 145, 1.1, 17.7); bx(b, M.white, P, 100, 0.55, 17.6, 145, 0.62, 17.7);
    // campers, cars and tents on the grass
    const cars = ["sedan", "suv", "van", "hatchback-sports", "truck", "sedan-sports", "suv-luxury"];
    for (let i = 0; i < 14; i++) { const x = 70 + i * 9 + ((i * 37) % 4), z = 30 + (i % 3) * 7; kp(cars[i % cars.length], add(P, x, 0, z), 1.7 + (i % 3 === 2 ? 0.6 : 0), (i % 2) * Math.PI + 0.2); }
    for (let i = 0; i < 6; i++) { const x = 150 + i * 9, z = 26 + (i % 2) * 6; const tg = new THREE.ConeGeometry(2.2, 2.4, 4); tg.rotateY(Math.PI / 4); b.add(tg, i % 2 ? M.tent : M.tentB, T(P[0] + x, 1.2, P[2] + z)); }
    for (const x of [96, 150]) { bx(b, M.pole, P, x, 0, 16, x + 0.15, 6, 16.15); }
    // old base buildings and hangars far behind, a water tower, trees along the edge
    for (let i = 0; i < 5; i++) { const x = -40 + i * 60; bx(b, M.hangar, P, x, 0, -120, x + 36, 9, -96); bx(b, M.roof, P, x - 1, 9, -121, x + 37, 10, -95); }
    const wt = new THREE.CylinderGeometry(5, 5, 7, 20); b.add(wt, M.white, T(P[0] + 260, 24, P[2] - 90));
    for (const s of [-1, 1]) for (const t of [-1, 1]) bx(b, M.grey, P, 260 + s * 3, 0, -90 + t * 3, 260.4 + s * 3, 21, -89.6 + t * 3);
    for (let i = 0; i < 26; i++) veg(i % 3 ? "tree_oak" : "tree", add(P, -300 + i * 30 + ((i * 13) % 9), 0, 70 + (i % 4) * 9), 8 + (i % 3) * 2.5);
    for (let i = 0; i < 18; i++) veg("tree_fat", add(P, -200 + i * 35, 0, -170 - (i % 3) * 12), 9 + (i % 2) * 3);
    // the karts (posed per frame): Kenney karts as their own objects
    const kn = ["kart-oobi", "kart-oodi", "kart-ooli", "kart-oopi", "kart-oozi"];
    for (let i = 0; i < 6; i++) { const o = kitClone(kit, kn[i % kn.length], 0.9); if (o) { o.position.set(P[0] + 120, 0, P[2]); root.add(o); karts.push(o); } }
  }

  // ===== SKI: a groomed slope rising toward -z, pines on both sides =====
  {
    const P = SKI;
    const g = new THREE.PlaneGeometry(160, 220, 32, 44); g.rotateX(-Math.PI / 2);
    const pos = g.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) { const z = pos.getZ(i), x = pos.getX(i); pos.setY(i, Math.max(0, -z) * 0.32 + Math.abs(x) * 0.08 + (z > 0 ? 0 : 0)); }
    g.computeVertexNormals();
    const uv = g.attributes.uv as THREE.BufferAttribute; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 8, uv.getY(i) * 11);
    b.add(g, M.snow, T(P[0], 0, P[2] - 60));
    const sy = (x: number, z: number) => Math.max(0, -z) * 0.32 + Math.abs(x) * 0.08;
    for (let i = 0; i < 30; i++) {
      const s = i % 2 ? 1 : -1, x = s * (9 + (i * 7) % 14), z = -8 - i * 4.2;
      kp(i % 3 ? "tree-snow-a" : "tree-snow-b", add(P, x, sy(x, z), z), 5 + (i % 4));
    }
    for (let i = 0; i < 8; i++) kp("tree-snow-c", add(P, (i % 2 ? 1 : -1) * (6 + i), 0, 4 + i * 1.5), 4);
    // a far mountain
    const mtn = new THREE.ConeGeometry(160, 120, 6); b.add(mtn, M.snow, T(P[0] - 40, 40, P[2] - 380));
  }

  // ===== ROAD: Manitoba prairie at dusk, a straight two-lane road along x, wheat fields, power poles =====
  let van: THREE.Object3D | null = null;
  {
    const P = ROAD;
    b.add(flat(add(P, -900, -0.02, -900), 1800, 1800, 0, 16), M.wheat);
    b.add(flat(add(P, -900, 0.01, -4), 1800, 8, 0, 20, 8), M.asphalt);
    for (let x = -600; x < 600; x += 8) bx(b, M.yellow, P, x, 0.015, -0.08, x + 4, 0.025, 0.08);
    for (let x = -600; x < 600; x += 40) { bx(b, M.pole, P, x, 0, -9, x + 0.3, 9, -8.7); bx(b, M.pole, P, x - 1.2, 8.2, -9, x + 1.5, 8.4, -8.7); }
    for (let i = 0; i < 6; i++) { // grain elevator + farm far away
      bx(b, M.red, P, -120 + i * 80, 0, -260 - (i % 2) * 40, -108 + i * 80, 8, -248 - (i % 2) * 40);
    }
    bx(b, M.wood, P, 160, 0, -200, 172, 28, -188); bx(b, M.roof, P, 159, 28, -201, 173, 31, -187);
    van = kitClone(kit, "van", 2.3); if (van) { van.position.set(P[0], 0, P[2] + 1.8); root.add(van); }
  }
  b.build(root);
  return { skyJet, rampJet, gimliJet, heroJet, cloudSea, karts, van, screens, screenOn, screenOff, alarm, cabinLights, cabinOn, cabinOff };
};

// ---------------- geometry helpers ----------------
/** flat ground quad from corner p (x0, z0) of size w x d facing up, texture every `tu` x `tv` metres */
function flat(p: V3, w: number, d: number, dy = 0, tu = 6, tv = tu) {
  const g = new THREE.PlaneGeometry(w, d); g.rotateX(-Math.PI / 2); g.translate(p[0] + w / 2, p[1] + dy, p[2] + d / 2);
  const uv = g.attributes.uv as THREE.BufferAttribute; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * w / tu, uv.getY(i) * d / tv);
  return g;
}
