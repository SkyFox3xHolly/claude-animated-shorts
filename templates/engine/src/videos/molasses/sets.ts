// The places of "The Great Molasses Flood", built with the engine's tools (Batch, boxGeo, lam two-tone materials, painted
// canvas textures, the bridge town houses). Text only on real objects: tank lettering, shop sign + calendar + thermometer,
// firehouse sign, court placard, evidence label, the stamped plans, the memorial plaque.
import * as THREE from "three";
import { Batch, boxGeo, V, lam, Kit, house } from "../bridge/build";
import { ctex, jit, cobbleHD, grassHD, waterNear } from "../bridge/paint";
import { twoTone } from "../bridge/shade";
import { STREET, KITCHEN, COURT, TANK, TANK_R, TANK_H, RAIL_Z, RAIL_Y, FIRE, CRUSH_X, BENT_X, SHOP, V3, add } from "./story";

const bx = (b: Batch, m: THREE.Material, p: V3, x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, tile = 0) =>
  b.add(boxGeo(V(p[0] + x0, p[1] + y0, p[2] + z0), V(p[0] + x1, p[1] + y1, p[2] + z1), tile), m);
const mesh = (g: THREE.BufferGeometry, m: THREE.Material, parent: THREE.Object3D) => { const o = new THREE.Mesh(g, m); o.castShadow = true; o.receiveShadow = true; parent.add(o); return o; };
const box = (parent: THREE.Object3D, m: THREE.Material, x0: number, y0: number, z0: number, x1: number, y1: number, z1: number) => {
  const o = mesh(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), m, parent); o.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); return o;
};
const unlit = (map: THREE.Texture, side: THREE.Side = THREE.FrontSide) => new THREE.MeshBasicMaterial({ map, side, toneMapped: true });

// ---------------- painted textures ----------------
const serif = (px: number) => `bold ${px}px Georgia, 'Times New Roman', serif`;
const sign = (key: string, w: number, h: number, bg: string, lines: { t: string; size: number; col: string; y: number; font?: string }[], frame = "#4a3020") =>
  ctex(key, w, h, (g, r) => {
    g.fillStyle = bg; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 30; i++) { g.fillStyle = `rgba(80,50,30,${0.03 + r() * 0.04})`; g.fillRect(r() * w, r() * h, 40 + r() * 120, 3); }
    g.strokeStyle = frame; g.lineWidth = Math.round(h * 0.06); g.strokeRect(0, 0, w, h);
    g.textAlign = "center"; g.textBaseline = "middle";
    for (const l of lines) { g.font = l.font ?? serif(l.size); g.fillStyle = l.col; g.fillText(l.t, w / 2, l.y); }
  });
/** riveted steel: vertical seams every panel, rows of rivets, optional brown leak streaks below the seams */
const steelTex = (key: string, base: string, leaks: boolean) => ctex(key, 2048, 1024, (g, r) => {
  g.fillStyle = base; g.fillRect(0, 0, 2048, 1024);
  for (let i = 0; i < 260; i++) { g.fillStyle = jit(r, base, 0.05, 3, 0.05) + "55"; g.fillRect(r() * 2048, r() * 1024, 60 + r() * 200, 20 + r() * 60); }
  for (let y = 120; y < 1024; y += 200) { g.fillStyle = "rgba(0,0,0,0.25)"; g.fillRect(0, y, 2048, 5); for (let x = 8; x < 2048; x += 22) { g.fillStyle = "rgba(40,40,45,0.7)"; g.beginPath(); g.arc(x, y - 9, 4, 0, 7); g.fill(); g.fillStyle = "rgba(255,255,255,0.35)"; g.beginPath(); g.arc(x - 1, y - 10, 1.6, 0, 7); g.fill(); } }
  for (let x = 0; x < 2048; x += 170) { g.fillStyle = "rgba(0,0,0,0.3)"; g.fillRect(x, 0, 4, 1024); for (let y = 10; y < 1024; y += 22) { g.fillStyle = "rgba(40,40,45,0.7)"; g.beginPath(); g.arc(x + 11, y, 4, 0, 7); g.fill(); } }
  if (leaks) for (let x = 0; x < 2048; x += 170) for (let k = 0; k < 3; k++) {
    const sx = x + 4 + (r() - 0.5) * 8, sy = 120 + Math.floor(r() * 5) * 200, len = 80 + r() * 260, w = 6 + r() * 8;
    const gr = g.createLinearGradient(0, sy, 0, sy + len); gr.addColorStop(0, "rgba(70,32,12,0.95)"); gr.addColorStop(1, "rgba(90,45,15,0.15)");
    g.fillStyle = gr; g.beginPath(); g.moveTo(sx - w / 2, sy); g.lineTo(sx + w / 2, sy); g.lineTo(sx + w * 0.3, sy + len); g.quadraticCurveTo(sx, sy + len + 14, sx - w * 0.3, sy + len); g.fill();
  }
});
const goo = (key: string, c0: string, c1: string) => ctex(key, 1024, 1024, (g, r) => {
  g.fillStyle = c0; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 220; i++) { g.strokeStyle = r() < 0.6 ? c1 : "rgba(255,210,150,0.18)"; g.lineWidth = 3 + r() * 8; const x = r() * 1024, y = r() * 1024, w = 40 + r() * 160;
    g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + w * 0.3, y - 20, x + w * 0.7, y + 20, x + w, y); g.stroke(); }
});
const calTex = () => ctex("mm_cal", 512, 640, (g) => {
  g.fillStyle = "#f4efe2"; g.fillRect(0, 0, 512, 640); g.fillStyle = "#b8362c"; g.fillRect(0, 0, 512, 170);
  g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = "#fff"; g.font = serif(86); g.fillText("JANUARY", 256, 70); g.font = serif(54); g.fillText("1919", 256, 138);
  g.fillStyle = "#2a2220"; g.font = serif(330); g.fillText("15", 256, 410);
  g.font = serif(48); g.fillStyle = "#6a5a50"; g.fillText("WEDNESDAY", 256, 590);
  g.strokeStyle = "#3a2a20"; g.lineWidth = 10; g.strokeRect(5, 5, 502, 630);
});
const thermoTex = () => ctex("mm_thermo", 256, 1024, (g) => {
  g.fillStyle = "#e8e2d2"; g.fillRect(0, 0, 256, 1024); g.strokeStyle = "#5a4a3a"; g.lineWidth = 14; g.strokeRect(7, 7, 242, 1010);
  g.fillStyle = "#fff"; g.fillRect(104, 90, 48, 760); g.strokeStyle = "#333"; g.lineWidth = 4; g.strokeRect(104, 90, 48, 760);
  g.fillStyle = "#d0302a"; g.fillRect(112, 560, 32, 290); g.beginPath(); g.arc(128, 880, 52, 0, 7); g.fill();
  g.fillStyle = "#222"; g.textAlign = "right"; g.textBaseline = "middle"; g.font = "bold 44px Georgia, serif";
  for (let k = 0; k <= 6; k++) { const y = 850 - k * 120; g.fillText(`${k * 20}`, 96, y); g.fillRect(152, y - 2, 26, 4); }
  g.fillStyle = "#d0302a"; g.font = "bold 70px Georgia, serif"; g.textAlign = "center"; g.fillText("40°F", 128, 975);
});
const blueprintTex = (stamped: boolean) => ctex(stamped ? "mm_bp1" : "mm_bp0", 1024, 768, (g, r) => {
  g.fillStyle = "#24508c"; g.fillRect(0, 0, 1024, 768);
  g.strokeStyle = "rgba(255,255,255,0.12)"; g.lineWidth = 2; for (let x = 0; x < 1024; x += 32) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 768); g.stroke(); } for (let y = 0; y < 768; y += 32) { g.beginPath(); g.moveTo(0, y); g.lineTo(1024, y); g.stroke(); }
  g.strokeStyle = "#eaf2ff"; g.lineWidth = 5; g.strokeRect(160, 160, 420, 440); g.beginPath(); g.ellipse(370, 160, 210, 40, 0, 0, 7); g.stroke(); g.beginPath(); g.ellipse(370, 600, 210, 40, 0, 0, Math.PI); g.stroke();
  for (let y = 210; y < 600; y += 60) { g.beginPath(); g.moveTo(160, y); g.lineTo(580, y); g.stroke(); }
  g.fillStyle = "#eaf2ff"; g.textAlign = "left"; g.font = "bold 46px Georgia, serif"; g.fillText("STORAGE TANK — PLANS", 160, 90);
  g.font = "28px Georgia, serif"; g.fillText("WALL THICKNESS CHECKED", 640, 260); g.fillText("WATER TEST: FULL", 640, 310); g.fillText("LOADS CALCULATED", 640, 360);
  if (stamped) {
    g.save(); g.translate(790, 560); g.rotate(-0.12); g.strokeStyle = "#e0453a"; g.lineWidth = 12; g.strokeRect(-200, -90, 400, 180);
    g.fillStyle = "#e0453a"; g.textAlign = "center"; g.textBaseline = "middle"; g.font = "bold 58px Georgia, serif"; g.fillText("APPROVED", 0, -36);
    g.font = "bold 30px Georgia, serif"; g.fillText("LICENSED ENGINEER", 0, 26); g.restore();
    g.strokeStyle = "#ffffff"; g.lineWidth = 5; g.beginPath(); g.moveTo(610, 700);
    for (let i = 0; i < 9; i++) g.quadraticCurveTo(630 + i * 34, 660 + (i % 2) * 70, 650 + i * 34, 690 + r() * 10); g.stroke();
  }
});
const plaqueTex = () => ctex("mm_plaque", 1024, 640, (g) => {
  g.fillStyle = "#3a4a3a"; g.fillRect(0, 0, 1024, 640); g.strokeStyle = "#c9a84a"; g.lineWidth = 24; g.strokeRect(12, 12, 1000, 616);
  g.fillStyle = "#e8d48a"; g.textAlign = "center"; g.textBaseline = "middle";
  g.font = serif(70); g.fillText("BOSTON MOLASSES FLOOD", 512, 150); g.font = serif(54); g.fillText("JANUARY 15, 1919", 512, 260);
  g.font = "bold 36px Georgia, serif"; g.fillText("A GIANT TANK OF MOLASSES BURST HERE,", 512, 380); g.fillText("SENDING A WAVE THROUGH THE NORTH END.", 512, 440);
});
const woodPanel = (key: string, col: string) => ctex(key, 512, 512, (g, r) => {
  g.fillStyle = col; g.fillRect(0, 0, 512, 512);
  for (let x = 0; x < 512; x += 128) { g.fillStyle = "rgba(0,0,0,0.25)"; g.fillRect(x, 0, 6, 512); g.strokeStyle = "rgba(255,230,190,0.15)"; g.lineWidth = 6; g.strokeRect(x + 22, 40, 84, 190); g.strokeRect(x + 22, 280, 84, 190); }
  for (let i = 0; i < 80; i++) { g.strokeStyle = `rgba(60,30,10,${0.06 + r() * 0.08})`; g.lineWidth = 2; const y = r() * 512; g.beginPath(); g.moveTo(0, y); g.lineTo(512, y + (r() - 0.5) * 10); g.stroke(); }
});
const tileTex = () => ctex("mm_tiles", 512, 512, (g) => {
  for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { g.fillStyle = (x + y) % 2 ? "#e9e4da" : "#c9d6d8"; g.fillRect(x * 64, y * 64, 64, 64); }
});
const flagUS = () => ctex("mm_flagUS", 512, 288, (g) => {
  for (let i = 0; i < 13; i++) { g.fillStyle = i % 2 ? "#f4f1ea" : "#b8262e"; g.fillRect(0, (i * 288) / 13, 512, 288 / 13 + 1); }
  g.fillStyle = "#2a3470"; g.fillRect(0, 0, 220, 155);
  g.fillStyle = "#f4f1ea"; for (let r = 0; r < 6; r++) for (let c = 0; c < 8; c++) { g.beginPath(); g.arc(16 + c * 27, 14 + r * 25, 5, 0, 7); g.fill(); }
});

export type Anim = {
  tankPanels: THREE.Mesh[]; tankGrey: THREE.Material; paintBand: THREE.Mesh; blob: THREE.Mesh; tankRoof: THREE.Object3D; tankGroup: THREE.Group;
  rivets: THREE.Mesh[]; wave: THREE.Mesh; waveMat: THREE.MeshPhongMaterial; crushHouse: THREE.Group; spanL: THREE.Group; spanR: THREE.Group;
  train: THREE.Group; fireHouse: THREE.Group; ladders: THREE.Group; snow: THREE.Group; park: THREE.Group; ship: THREE.Group; pipe: THREE.Group;
  honeyStream: THREE.Mesh; honeyPool: THREE.Mesh; jarWarm: THREE.Group; jarCold: THREE.Group; stamp: THREE.Group; bp0: THREE.Mesh; bp1: THREE.Mesh;
  stick: THREE.Mesh; rope: THREE.Mesh; winter: THREE.Object3D[]; wagon: THREE.Group; worstProps: THREE.Group;
};

export const buildSets = (root: THREE.Object3D, kit: Kit): Anim => {
  void kit;
  const b = new Batch();
  const M: Record<string, THREE.Material> = {
    cobble: lam("mm_cobble", () => ({ map: cobbleHD() })), side: lam("mm_side", () => ({ color: "#b9ab98" })), curb: lam("mm_curb", () => ({ color: "#d8cdb9" })),
    gravel: lam("mm_gravel", () => ({ color: "#a89880" })), grass: lam("mm_grass", () => ({ map: grassHD() })),
    water: lam("mm_water", () => ({ map: waterNear(), color: "#7fa8c8" })), wharf: lam("mm_wharf", () => ({ color: "#7a5a3e" })),
    steel: lam("mm_steelG", () => ({ map: steelTex("mm_steel", "#a9b2b8", true) })), brownPaint: lam("mm_brownP", () => ({ map: steelTex("mm_steelB", "#6a3a1c", false) })),
    roof: lam("mm_troof", () => ({ color: "#8a949a" })), girder: lam("mm_girder", () => ({ color: "#3e5446" })), girderL: lam("mm_girderL", () => ({ color: "#56705e" })),
    wood: lam("mm_wood", () => ({ color: "#9a6a44" })), dwood: lam("mm_dwood", () => ({ color: "#5e3e2a" })), plank: lam("mm_plank", () => ({ color: "#c49a6a" })),
    white: lam("mm_white", () => ({ color: "#f2ede2" })), snow: lam("mm_snow", () => ({ color: "#f6f8fb" })), black: lam("mm_black", () => ({ color: "#2a2a30" })),
    brick: lam("mm_brick", () => ({ color: "#b5543c" })), redDoor: lam("mm_reddoor", () => ({ color: "#a32c22" })), trainM: lam("mm_train", () => ({ color: "#6b2a24" })),
    window: lam("mm_win", () => ({ color: "#5f86a8" })), crate: lam("mm_crate", () => ({ color: "#a88a5a" })), ship: lam("mm_ship", () => ({ color: "#2e2e36" })),
    shipW: lam("mm_shipW", () => ({ color: "#e8e2d2" })), funnel: lam("mm_funnel", () => ({ color: "#b8362c" })), pipe: lam("mm_pipe", () => ({ color: "#5a5e62" })),
    panel: lam("mm_panel", () => ({ map: woodPanel("mm_panelT", "#7a4a2a") })), panelL: lam("mm_panelL", () => ({ map: woodPanel("mm_panelT2", "#a06a3e") })),
    floorW: lam("mm_floorW", () => ({ color: "#8a5a36" })), tiles: lam("mm_tilesM", () => ({ map: tileTex() })), wallK: lam("mm_wallK", () => ({ color: "#f0e2c4" })),
    counter: lam("mm_counter", () => ({ color: "#6a8a9a" })), top: lam("mm_top", () => ({ color: "#efe9dc" })), fridge: lam("mm_fridge", () => ({ color: "#f2f4f4" })),
    chrome: lam("mm_chrome", () => ({ color: "#b8bcc0" })), green: lam("mm_green", () => ({ color: "#3e6a3a" })), toast: lam("mm_toast", () => ({ color: "#d89a4a" })),
    plate: lam("mm_plate", () => ({ color: "#f8f6f0" })),
    shopSign: twoTone(new THREE.MeshLambertMaterial({ map: sign("mm_shop", 1024, 220, "#1f3a2a", [{ t: "CAPONE & SONS — GROCERS", size: 84, col: "#e8d48a", y: 112 }], "#c9a84a") })),
    tankName: twoTone(new THREE.MeshLambertMaterial({ map: sign("mm_tname", 2048, 256, "#a9b2b8", [{ t: "PURITY DISTILLING CO.", size: 170, col: "#2a2a30", y: 132 }], "#a9b2b8"), transparent: false })),
    engine: twoTone(new THREE.MeshLambertMaterial({ map: sign("mm_eng", 1024, 256, "#f2ead2", [{ t: "ENGINE 31", size: 150, col: "#a32c22", y: 132 }]) })),
    placard: twoTone(new THREE.MeshLambertMaterial({ map: sign("mm_placard", 768, 1024, "#f4efe2", [{ t: "IT WAS", size: 110, col: "#2a2220", y: 250 }, { t: "A BOMB!", size: 150, col: "#b8262e", y: 430 },
      { t: "— ANARCHISTS —", size: 70, col: "#2a2220", y: 620 }, { t: "U.S. Industrial Alcohol", size: 52, col: "#6a5a50", y: 860 }]) })),
    exhibit: twoTone(new THREE.MeshLambertMaterial({ map: sign("mm_exhibit", 512, 160, "#f4efe2", [{ t: "EXHIBIT A", size: 80, col: "#2a2220", y: 82 }]) })),
    bench: twoTone(new THREE.MeshLambertMaterial({ map: sign("mm_benchsign", 1024, 200, "#5a3218", [{ t: "SUPERIOR COURT — BOSTON", size: 72, col: "#e8d48a", y: 104 }], "#3a2010") })),
    flagUS: twoTone(new THREE.MeshLambertMaterial({ map: flagUS(), side: THREE.DoubleSide })),
    honeyLabel: twoTone(new THREE.MeshLambertMaterial({ map: sign("mm_honeyL", 512, 256, "#f4e0a0", [{ t: "HONEY", size: 120, col: "#8a4a10", y: 132 }], "#c8463a") })),
  };
  const honey = new THREE.MeshPhongMaterial({ color: "#e09a20", emissive: "#5a2a00", shininess: 90, specular: "#ffe8b0", transparent: true, opacity: 0.92 });
  const honeySolid = new THREE.MeshPhongMaterial({ color: "#c8841a", emissive: "#3a1a00", shininess: 30, specular: "#806040" });
  const glass = new THREE.MeshPhongMaterial({ color: "#f8f4e8", transparent: true, opacity: 0.35, shininess: 120, specular: "#ffffff" });
  const S = STREET;

  // ================= STREET =================
  bx(b, M.cobble, S, -100, -0.05, -6.0, 60, 0, 6.0, 8);                              // the street
  bx(b, M.side, S, -100, -0.05, -8.6, 60, 0.12, -6.0, 6); bx(b, M.side, S, -100, -0.05, 6.0, 0, 0.12, 9.2, 6);
  bx(b, M.curb, S, -100, 0, -6.15, 60, 0.16, -5.95); bx(b, M.curb, S, -100, 0, 5.95, 0, 0.16, 6.15);
  bx(b, M.gravel, S, 18, -0.04, -50, 70, 0.01, -6.0);                                 // tank yard
  bx(b, M.side, S, 0, -0.05, 6.0, 60, 0.05, 26, 6);                                  // wharf apron in front of the harbour
  bx(b, M.wharf, S, -100, -0.6, 26, 80, 0.05, 28.5);                                  // wharf edge
  { const w = new THREE.Mesh(new THREE.PlaneGeometry(400, 160), M.water); w.rotation.x = -Math.PI / 2; w.position.set(S[0], -0.7, S[2] + 108); w.receiveShadow = true; root.add(w); }
  bx(b, M.side, S, -100, -0.05, 9.2, 0, 0.05, 26);                                   // south block ground
  bx(b, M.gravel, S, -140, -0.05, -90, 100, -0.02, -8.6);                            // north back ground
  // north row of houses (fronts on the street), leaving the crushed house and the tank yard
  const widths = [7, 9, 8, 7, 9, 8, 7, 9, 8, 7];
  let x = -96, k = 0;
  while (x < 16) {
    const w = widths[k % widths.length], cx = x + w / 2;
    if (Math.abs(cx - CRUSH_X) > 5 && Math.abs(cx - (SHOP[0] + 0.5)) > 4) house(b, S[0] + cx, S[2] - 13.1, 0, w, 8, [8.4, 9.8, 7, 11.2][k % 4], k + 2, 0);
    x += w + 0.2; k++;
  }
  // the grocer: a brick shop front with sign, calendar and thermometer
  { const P = add(S, SHOP[0], 0, SHOP[2]);
    bx(b, M.brick, P, -4, 0, -11.8, 5, 8.4, -0.15, 2); bx(b, M.trimS ?? M.curb, P, -4.2, 8.4, -12, 5.2, 8.8, 0.05);
    bx(b, M.window, P, -3, 0.9, -0.2, 0.2, 3.0, -0.1); bx(b, M.dwood, P, 1.2, 0, -0.2, 2.6, 2.6, -0.08); bx(b, M.window, P, 3.0, 0.9, -0.2, 4.4, 3.0, -0.1);
    const sg = new THREE.Mesh(new THREE.PlaneGeometry(8.4, 1.6), M.shopSign); sg.position.set(P[0] + 0.5, P[1] + 3.6, P[2] + 0.02); root.add(sg);
    const cal = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 1.0), twoTone(new THREE.MeshLambertMaterial({ map: calTex() }))); cal.position.set(P[0] + 0.6, P[1] + 2.15, P[2] + 0.03); root.add(cal);
    const th = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 1.68), twoTone(new THREE.MeshLambertMaterial({ map: thermoTex() }))); th.position.set(P[0] + 2.0, P[1] + 2.0, P[2] + 0.03); root.add(th);
    for (const dx of [-3.0, 4.4]) { const aw = mesh(new THREE.BoxGeometry(3.4, 0.08, 1.2), M.funnel, root); aw.position.set(P[0] + dx - 1.6 + (dx < 0 ? 1.4 : -1.4) * 0, P[1] + 3.05, P[2] + 0.55); aw.rotation.x = 0.25; }
    // the memorial plaque (only seen in the summer ending)
  }
  // the house that gets flattened: wooden, painted, its own group (pivot at the back bottom edge)
  const crushHouse = new THREE.Group(); crushHouse.position.set(S[0] + CRUSH_X, 0, S[2] - 17); root.add(crushHouse);
  { const g = crushHouse, wm = lam("mm_clap", () => ({ map: ctex("mm_clapT", 512, 512, (gg, r) => { gg.fillStyle = "#d8c08a"; gg.fillRect(0, 0, 512, 512); for (let y = 0; y < 512; y += 36) { gg.fillStyle = jit(r, "#d8c08a", 0.05, 3, 0.05); gg.fillRect(0, y + 3, 512, 30); gg.fillStyle = "rgba(90,60,30,0.45)"; gg.fillRect(0, y, 512, 4); } }) }));
    box(g, wm, -4, 0, 0, 4, 7, 8);
    const roofG = new THREE.ConeGeometry(6.2, 2.6, 4); roofG.rotateY(Math.PI / 4); roofG.scale(0.95, 1, 0.9); mesh(roofG, lam("mm_croof", () => ({ color: "#6a3a2a" })), g).position.set(0, 8.3, 4);
    for (const wx of [-2.4, 0, 2.4]) for (const wy of [1.4, 4.4]) { const w = mesh(new THREE.BoxGeometry(1.1, 1.5, 0.1), M.window, g); w.position.set(wx, wy + 0.8, 8.04); }
    box(g, M.dwood, -0.6, 0, 7.95, 0.6, 2.4, 8.1);
  }
  // south houses (behind the railway) only on the west side
  x = -96; k = 3;
  while (x < -6) { const w = widths[k % widths.length], cx = x + w / 2; house(b, S[0] + cx, S[2] + 14.3, Math.PI, w, 8, [8.4, 7, 9.8][k % 3], k + 4, 0); x += w + 0.2; k++; }
  // snow on the curbs and roofs edges (winter): its own group, hidden in the summer ending
  const snow = new THREE.Group(); root.add(snow);
  for (let i = 0; i < 70; i++) { const sx = -95 + i * 2.3 + Math.sin(i * 7.1) * 0.8, side = i % 2 ? -1 : 1; if (side > 0 && sx > -2) continue;
    const g = new THREE.SphereGeometry(0.5 + 0.35 * Math.abs(Math.sin(i * 3.3)), 8, 6); g.scale(1.6, 0.35, 0.8); const m = mesh(g, M.snow, snow); m.position.set(S[0] + sx, 0.12, S[2] + side * 6.6); }
  // the elevated railway: deck, lattice girders, posts every 12 m; the bending span is two pivoting halves
  const spanL = new THREE.Group(), spanR = new THREE.Group(); root.add(spanL, spanR);
  const deck = (parent: THREE.Object3D, x0: number, x1: number, ox = 0) => {
    box(parent, M.girder, x0 - ox, -0.35, -1.6, x1 - ox, 0, 1.6);
    for (const sz of [-1.7, 1.7]) { box(parent, M.girder, x0 - ox, -1.1, sz - 0.08, x1 - ox, -0.95, sz + 0.08); box(parent, M.girder, x0 - ox, 0, sz - 0.08, x1 - ox, 0.15, sz + 0.08);
      for (let xx = x0; xx < x1 - 0.1; xx += 1.5) { const d = mesh(new THREE.BoxGeometry(0.08, 1.4, 0.08), M.girderL, parent); d.position.set(xx + 0.75 - ox, -0.45, sz); d.rotation.z = ((Math.round((xx - x0) / 1.5)) % 2 ? 1 : -1) * 0.55; } }
    for (const rz of [-0.75, 0.75]) box(parent, M.black, x0 - ox, 0, rz - 0.05, x1 - ox, 0.14, rz + 0.05);
  };
  for (let px = -96; px <= 30; px += 12) {
    const P = add(S, px, 0, RAIL_Z);
    for (const sz of [-1.7, 1.7]) bx(b, M.girder, P, -0.2, 0, sz - 0.2, 0.2, RAIL_Y - 1.1, sz + 0.2);
    bx(b, M.girder, P, -0.25, RAIL_Y - 1.4, -1.9, 0.25, RAIL_Y - 1.1, 1.9);
    if (px >= 30) continue;
    const x0 = px, x1 = px + 12;
    if (x0 <= BENT_X && x1 > BENT_X) continue;
    const g = new THREE.Group(); g.position.set(S[0], RAIL_Y, S[2] + RAIL_Z); root.add(g); deck(g, x0, x1);
  }
  { const x0 = Math.floor((BENT_X + 96) / 12) * 12 - 96, mid = x0 + 6;
    spanL.position.set(S[0] + x0, RAIL_Y, S[2] + RAIL_Z); deck(spanL, x0, mid, x0);
    spanR.position.set(S[0] + x0 + 12, RAIL_Y, S[2] + RAIL_Z); deck(spanR, mid, x0 + 12, x0 + 12); }
  // a train car standing on the deck, west of the span
  const train = new THREE.Group(); train.position.set(S[0] - 26, RAIL_Y + 0.15, S[2] + RAIL_Z); root.add(train);
  { box(train, M.trainM, -7, 0.4, -1.3, 7, 3.0, 1.3); box(train, M.black, -7.2, 3.0, -1.4, 7.2, 3.3, 1.4);
    for (let wx = -6; wx <= 6; wx += 1.6) for (const sz of [-1.31, 1.31]) { const w = mesh(new THREE.BoxGeometry(1.0, 0.9, 0.04), M.window, train); w.position.set(wx, 2.0, sz); }
    for (const wx of [-5, 5]) for (const sz of [-0.75, 0.75]) { const wh = mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.2, 14), M.black, train); wh.rotation.x = Math.PI / 2; wh.position.set(wx, 0.4, sz); } }
  // the firehouse on the harbour side (its own group: pushed toward the sea)
  const fireHouse = new THREE.Group(); fireHouse.position.set(S[0] + FIRE[0], 0, S[2] + FIRE[2]); root.add(fireHouse);
  { const g = fireHouse, bm = lam("mm_fireB", () => ({ map: ctex("mm_fireBT", 512, 512, (gg, r) => { gg.fillStyle = "#d8cbb4"; gg.fillRect(0, 0, 512, 512); for (let y = 0, kk = 0; y < 512; y += 32, kk++) for (let xx = -((kk % 2) * 32); xx < 512; xx += 64) { gg.fillStyle = jit(r, "#a8523a", 0.08, 6, 0.1); gg.fillRect(xx + 3, y + 3, 58, 26); } }) }));
    box(g, bm, -5, 0, -4, 5, 8.5, 4); box(g, M.curb, -5.2, 8.5, -4.2, 5.2, 9.0, 4.2);
    box(g, M.redDoor, -2.2, 0, -4.08, 2.2, 3.8, -3.98);
    const sg = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 1.15), M.engine); sg.position.set(0, 5.0, -4.11); sg.rotation.y = Math.PI; g.add(sg);
    for (const wx of [-3.4, 3.4]) { const w = mesh(new THREE.BoxGeometry(1.3, 1.6, 0.1), M.window, g); w.position.set(wx, 6.4, -4.05); }
    const tw = mesh(new THREE.BoxGeometry(2.4, 4, 2.4), bm, g); tw.position.set(3.4, 10.5, 2); }
  // a horse-less delivery wagon parked by the shop
  const wagon = new THREE.Group(); wagon.position.set(S[0] - 22, 0, S[2] - 3.6); root.add(wagon);
  { box(wagon, M.wood, -1.6, 0.6, -0.8, 1.6, 1.4, 0.8); for (const wx of [-1.1, 1.1]) for (const sz of [-0.85, 0.85]) { const wh = mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.08, 16), M.dwood, wagon); wh.rotation.x = Math.PI / 2; wh.position.set(wx, 0.55, sz); }
    for (let i = 0; i < 3; i++) { const bl = mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.8, 12), M.wood, wagon); bl.position.set(-0.8 + i * 0.8, 1.8, 0); } }
  // crates stacked by the curb (Tommy climbs them when the wave comes)
  for (const [dx, dy, dz] of [[0, 0, 0], [0.9, 0, 0], [0.45, 0.9, 0], [0, 0, -0.9], [0.9, 0, -0.9], [0.45, 0.9, -0.9]]) bx(b, M.crate, S, -19.6 - 0.45 + dx, dy, 1.6 + dz - 0.45, -19.6 + 0.45 + dx, dy + 0.9, 1.6 + dz + 0.45, 1);

  // ================= THE TANK =================
  const tankGroup = new THREE.Group(); tankGroup.position.set(S[0] + TANK[0], 0, S[2] + TANK[2]); root.add(tankGroup);
  const tankPanels: THREE.Mesh[] = [];
  const NP = 16;
  for (let i = 0; i < NP; i++) {
    const a0 = (i / NP) * Math.PI * 2, g = new THREE.CylinderGeometry(TANK_R, TANK_R, TANK_H, 8, 1, true, a0, (Math.PI * 2) / NP);
    // hinge each panel at its base: move geometry so the pivot is the bottom-middle of the panel
    const am = a0 + Math.PI / NP, px = TANK_R * Math.sin(am), pz = TANK_R * Math.cos(am);
    g.translate(-px, TANK_H / 2, -pz);
    const m = mesh(g, M.steel, tankGroup); m.position.set(px, 0, pz); m.userData.dir = [Math.sin(am), Math.cos(am)]; tankPanels.push(m);
    (m.material as THREE.Material).side = THREE.DoubleSide;
  }
  const roofG = new THREE.ConeGeometry(TANK_R + 0.3, 2.2, 48); const tankRoof = mesh(roofG, M.roof, tankGroup); tankRoof.position.y = TANK_H + 1.1;
  const interior = mesh(new THREE.CircleGeometry(TANK_R - 0.05, 48), lam("mm_inside", () => ({ color: "#2a1608" })), tankGroup); interior.rotation.x = -Math.PI / 2; interior.position.y = 0.05;
  // the brown coat of paint: a slightly larger sleeve whose height grows while the painters work
  const paintBand = mesh(new THREE.CylinderGeometry(TANK_R + 0.04, TANK_R + 0.04, TANK_H, 64, 1, true), M.brownPaint, tankGroup);
  paintBand.geometry.translate(0, TANK_H / 2, 0); (paintBand.material as THREE.Material).side = THREE.DoubleSide;
  // lettering on the street side
  { const n = new THREE.Mesh(new THREE.PlaneGeometry(13, 1.6), M.tankName); n.position.set(-TANK_R * 0.32, 11, TANK_R * 0.95 + 0.06); n.rotation.y = -0.33; tankGroup.add(n); }
  // a row of rivets on the front seam that pop off one by one (shot "rivets")
  const rivets: THREE.Mesh[] = [];
  for (let i = 0; i < 9; i++) { const rv = mesh(new THREE.SphereGeometry(0.075, 8, 6), M.black, tankGroup); rv.userData.home = new THREE.Vector3(-0.9 + (i % 3) * 0.05, 1.8 + i * 0.42, TANK_R + 0.06); rv.position.copy(rv.userData.home); rivets.push(rv);
    rv.position.applyAxisAngle(V(0, 1, 0), -0.26); rv.userData.home = rv.position.clone(); }
  // the burst: a brown mass erupting from the front
  const blob = mesh(new THREE.SphereGeometry(1, 40, 24), new THREE.MeshPhongMaterial({ color: "#8a4a1c", emissive: "#2a1004", shininess: 70, specular: "#e8b080" }), root);
  blob.visible = false;
  // ladders + painters' scaffolds
  const ladders = new THREE.Group(); tankGroup.add(ladders);
  for (const a of [-0.55, -0.15, 0.25]) { const l = new THREE.Group(); l.position.set(Math.sin(a) * (TANK_R + 1.6), 0, Math.cos(a) * (TANK_R + 1.6)); l.rotation.y = a; ladders.add(l);
    for (const sx of [-0.35, 0.35]) { const r = mesh(new THREE.BoxGeometry(0.08, 9.5, 0.08), M.wood, l); r.position.set(sx, 4.7, 0); r.rotation.x = -0.16; }
    for (let y = 0.4; y < 9; y += 0.45) { const st = mesh(new THREE.BoxGeometry(0.7, 0.05, 0.05), M.wood, l); st.position.set(0, y, -y * 0.16); } }
  // the steamer at the wharf and the pipe crossing the street
  const ship = new THREE.Group(); ship.position.set(S[0] + TANK[0] - 4, 0, S[2] + 44); root.add(ship);
  { const hull = new THREE.BoxGeometry(38, 4, 9); mesh(hull, M.ship, ship).position.set(0, 1.2, 0); box(ship, M.shipW, -6, 3.2, -3, 8, 6, 3);
    const fun = mesh(new THREE.CylinderGeometry(1, 1.1, 5, 16), M.funnel, ship); fun.position.set(2, 8, 0); box(ship, M.black, 1, 10.4, -1.05, 3, 10.6, 1.05); }
  const pipe = new THREE.Group(); root.add(pipe);
  { const len = 44 + TANK[2] * -1 - TANK_R; const p = mesh(new THREE.CylinderGeometry(0.35, 0.35, len, 12), M.pipe, pipe); p.rotation.x = Math.PI / 2; p.position.set(S[0] + TANK[0] - 4, 4.2, S[2] + 44 - len / 2 - 4);
    for (let z = 40; z > TANK[2] + TANK_R; z -= 8) { const post = mesh(new THREE.CylinderGeometry(0.15, 0.15, 4.2, 8), M.pipe, pipe); post.position.set(S[0] + TANK[0] - 4, 2.1, S[2] + z); } }

  // ================= THE WAVE (a heightfield over the street, rebuilt every frame) =================
  const WG = new THREE.PlaneGeometry(150, 80, 150, 64); WG.rotateX(-Math.PI / 2); WG.translate(-25, 0, 6);
  const waveMat = new THREE.MeshPhongMaterial({ color: "#7a3e16", emissive: "#2a1004", shininess: 70, specular: "#e8b080", map: goo("mm_goo", "#b06a30", "rgba(60,24,6,0.55)") });
  if (waveMat.map) { waveMat.map.wrapS = waveMat.map.wrapT = THREE.RepeatWrapping; waveMat.map.repeat.set(18, 10); }
  const wave = new THREE.Mesh(WG, waveMat); wave.position.set(S[0], 0, S[2]); wave.receiveShadow = true; wave.castShadow = true; wave.visible = false; wave.frustumCulled = false; root.add(wave);
  // the stick that stays upright in the set molasses, the rescuers' rope
  const stick = mesh(new THREE.CylinderGeometry(0.035, 0.04, 1.6, 8), M.wood, root); stick.position.set(S[0] - 25.0, 0.7 + 0.5, S[2] + 1.6); stick.rotation.z = 0.05; stick.visible = false;
  const rope = mesh(new THREE.CylinderGeometry(0.025, 0.025, 5.2, 6), lam("mm_rope", () => ({ color: "#d6c08a" })), root); rope.rotation.z = Math.PI / 2 - 0.08; rope.position.set(S[0] - 36.6, 1.15, S[2] + 0.2); rope.visible = false;

  // the bowler hat and the stuck boot on the still goo (shot "worst")
  const worstProps = new THREE.Group(); root.add(worstProps); worstProps.visible = false;
  { const hat = mesh(new THREE.SphereGeometry(0.17, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), M.black, worstProps); hat.position.set(S[0] - 22.6, 0.74, S[2] + 1.2); hat.rotation.z = 0.25;
    const brim = mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.02, 24), M.black, worstProps); brim.position.set(S[0] - 22.6, 0.75, S[2] + 1.2); brim.rotation.z = 0.25;
    const boot = mesh(new THREE.BoxGeometry(0.16, 0.42, 0.14), lam("mm_boot", () => ({ color: "#3a2a20" })), worstProps); boot.position.set(S[0] - 21.7, 0.86, S[2] + 0.5); boot.rotation.z = -0.35;
    const sole = mesh(new THREE.BoxGeometry(0.3, 0.06, 0.15), lam("mm_boot", () => ({ color: "#3a2a20" })), worstProps); sole.position.set(S[0] - 21.62, 1.06, S[2] + 0.5); sole.rotation.z = -0.35; }
  // ================= SUMMER ENDING: the tank site is a park; the plaque =================
  const park = new THREE.Group(); root.add(park); park.visible = false;
  { const g = mesh(new THREE.BoxGeometry(60, 0.06, 44), M.grass, park); g.position.set(S[0] + TANK[0], 0.03, S[2] + TANK[2]);
    const pl = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.0), twoTone(new THREE.MeshLambertMaterial({ map: plaqueTex() }))); pl.position.set(S[0] - 24.5, 1.75, S[2] - 8.55); park.add(pl);
    const bench = new THREE.Group(); bench.position.set(S[0] - 22.6, 0, S[2] - 4.7); park.add(bench);
    box(bench, M.dwood, -1.0, 0.42, -0.25, 1.0, 0.5, 0.25); box(bench, M.dwood, -1.0, 0.5, -0.3, 1.0, 1.0, -0.24); for (const sx of [-0.9, 0.9]) box(bench, M.black, sx - 0.04, 0, -0.25, sx + 0.04, 0.42, 0.2);
    for (let i = 0; i < 8; i++) { const t = mesh(new THREE.SphereGeometry(2.2, 10, 8), M.green, park); t.position.set(S[0] + 14 + i * 6, 5.5 + (i % 2), S[2] - 14 - (i % 3) * 5);
      const tr = mesh(new THREE.CylinderGeometry(0.25, 0.3, 4, 8), M.dwood, park); tr.position.set(t.position.x, 2, t.position.z); } }
  const winter: THREE.Object3D[] = [snow];

  // ================= KITCHEN (today) =================
  const KI = KITCHEN;
  bx(b, M.tiles, KI, -3, -0.02, -2, 3, 0, 3, 4);
  bx(b, M.wallK, KI, -3, 0, -2.1, 3, 3, -2.0); bx(b, M.wallK, KI, -3.1, 0, -2, -3, 3, 3); bx(b, M.wallK, KI, 3, 0, -2, 3.1, 3, 3);
  bx(b, M.window, KI, -1.4, 1.5, -2.0, 0.4, 2.6, -1.96);
  bx(b, M.counter, KI, -2.6, 0, -1.9, 1.4, 0.9, -1.0); bx(b, M.top, KI, -2.65, 0.9, -1.95, 1.45, 0.96, -0.95);
  bx(b, M.fridge, KI, 1.6, 0, -1.95, 2.6, 1.95, -1.05); bx(b, M.chrome, KI, 1.68, 0.9, -1.04, 1.74, 1.6, -1.0); bx(b, M.chrome, KI, 1.6, 1.2, -1.06, 2.6, 1.22, -1.04);
  bx(b, M.plate, KI, -0.25, 0.96, -1.0 + 0.4 - 1.0, 0.25, 0.98, -1.0 + 0.9 - 1.0);
  bx(b, M.toast, KI, -0.15, 0.98, -1.45, 0.15, 1.01, -1.15);
  // warm jar, tilted over the toast, and its stream
  const jarWarm = new THREE.Group(); jarWarm.position.set(KI[0] + 0.05, KI[1] + 1.28, KI[2] - 1.3); root.add(jarWarm);
  { const j = mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.22, 24), glass, jarWarm); j.position.y = 0; const h = mesh(new THREE.CylinderGeometry(0.092, 0.092, 0.12, 24), honey, jarWarm); h.position.y = -0.04;
    const lb = new THREE.Mesh(new THREE.CylinderGeometry(0.101, 0.101, 0.09, 24, 1, true), M.honeyLabel); lb.position.y = -0.02; jarWarm.add(lb); jarWarm.rotation.z = 2.45; }
  const honeyStream = mesh(new THREE.CylinderGeometry(0.02, 0.03, 1, 12), honey, root); honeyStream.visible = false;
  const honeyPool = mesh(new THREE.SphereGeometry(1, 20, 10), honey, root); honeyPool.scale.set(0.001, 0.001, 0.001);
  // cold jar from the fridge, spoon set upright in the honey
  const jarCold = new THREE.Group(); jarCold.position.set(KI[0] + 0.7, KI[1] + 0.96, KI[2] - 1.3); root.add(jarCold);
  { const j = mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.22, 24), glass, jarCold); j.position.y = 0.11; const h = mesh(new THREE.CylinderGeometry(0.092, 0.092, 0.16, 24), honeySolid, jarCold); h.position.y = 0.08;
    const lb = new THREE.Mesh(new THREE.CylinderGeometry(0.101, 0.101, 0.09, 24, 1, true), M.honeyLabel); lb.position.y = 0.1; jarCold.add(lb);
    const sp = mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.26, 8), M.chrome, jarCold); sp.position.y = 0.28; const bowl = mesh(new THREE.SphereGeometry(0.022, 10, 8), M.chrome, jarCold); bowl.scale.set(1, 0.4, 1.4); bowl.position.y = 0.41;
    for (let i = 0; i < 5; i++) { const fr2 = mesh(new THREE.SphereGeometry(0.012, 6, 4), M.white, jarCold); fr2.position.set(Math.sin(i * 2.4) * 0.1, 0.05 + i * 0.035, Math.cos(i * 2.4) * 0.1); } }

  // ================= COURTROOM =================
  const CO = COURT;
  bx(b, M.floorW, CO, -8, -0.02, -4, 9, 0, 8);
  bx(b, M.panel, CO, -8, 0, -4.1, 9, 5, -4.0, 4); bx(b, M.panel, CO, -8.1, 0, -4, -8, 5, 8, 4); bx(b, M.panel, CO, 9, 0, -4, 9.1, 5, 8, 4);
  // judge's bench (raised) with its sign
  bx(b, M.panelL, CO, -1.2, 0, -3.6, 3.2, 1.55, -2.0, 2); bx(b, M.dwood, CO, -1.3, 1.55, -3.7, 3.3, 1.65, -1.9);
  bx(b, M.dwood, CO, -1.0, 0, -4.0, 3.0, 0.85, -3.6);
  { const s = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 0.7), M.bench); s.position.set(CO[0] + 1.0, CO[1] + 0.95, CO[2] - 1.98); root.add(s); }
  { const f = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.84), M.flagUS); f.position.set(CO[0] + 4.4, CO[1] + 3.0, CO[2] - 3.9); root.add(f);
    const pole = mesh(new THREE.CylinderGeometry(0.03, 0.03, 3.6, 8), M.chrome, root); pole.position.set(CO[0] + 3.62, CO[1] + 1.8, CO[2] - 3.9); }
  // witness box + the company's placard on an easel
  bx(b, M.panelL, CO, -4.0, 0, -1.0, -2.0, 1.1, 0.2);
  { const pc = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 1.5), M.placard); pc.position.set(CO[0] - 4.9, CO[1] + 1.85, CO[2] + 0.9); pc.rotation.y = 0.55; root.add(pc);
    for (const sx of [-0.4, 0.4]) { const l = mesh(new THREE.BoxGeometry(0.05, 2.6, 0.05), M.dwood, root); l.position.set(CO[0] - 4.9 + sx * 0.85, CO[1] + 1.2, CO[2] + 0.9 + sx * 0.55); l.rotation.x = 0.12; } }
  // evidence table: a little model of the burst tank with its label
  bx(b, M.dwood, CO, 2.2, 0, -0.2, 3.6, 0.8, 0.6);
  { const t = mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.45, 20, 1, true, 0.6, 5.2), M.steel, root); t.position.set(CO[0] + 2.9, CO[1] + 1.03, CO[2] + 0.2); (t.material as THREE.Material).side = THREE.DoubleSide;
    const pt = mesh(new THREE.BoxGeometry(0.2, 0.32, 0.02), M.steel, root); pt.position.set(CO[0] + 3.15, CO[1] + 0.95, CO[2] + 0.52); pt.rotation.set(0.9, 0.3, 0.2);
    const lab = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.16), M.exhibit); lab.position.set(CO[0] + 2.9, CO[1] + 0.86, CO[2] + 0.61); lab.rotation.x = -0.4; root.add(lab); }
  // the engineer's desk, the plans, the stamp
  bx(b, M.dwood, CO, 5.9, 0, 1.6, 7.7, 0.82, 3.0);
  const bp0 = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 0.97), twoTone(new THREE.MeshLambertMaterial({ map: blueprintTex(false) }))); bp0.rotation.x = -Math.PI / 2; bp0.position.set(CO[0] + 6.8, CO[1] + 0.825, CO[2] + 2.3); root.add(bp0);
  const bp1 = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 0.97), twoTone(new THREE.MeshLambertMaterial({ map: blueprintTex(true) }))); bp1.rotation.x = -Math.PI / 2; bp1.position.set(CO[0] + 6.8, CO[1] + 0.826, CO[2] + 2.3); bp1.visible = false; root.add(bp1);
  const stamp = new THREE.Group(); root.add(stamp);
  { box(stamp, M.dwood, -0.18, 0, -0.1, 0.18, 0.08, 0.1); box(stamp, M.redDoor, -0.17, -0.02, -0.09, 0.17, 0.0, 0.09); const h = mesh(new THREE.CylinderGeometry(0.035, 0.045, 0.22, 10), M.dwood, stamp); h.position.y = 0.19;
    const k2 = mesh(new THREE.SphereGeometry(0.07, 10, 8), M.dwood, stamp); k2.position.y = 0.32; }

  b.build(root);
  return { tankPanels, tankGrey: M.steel, paintBand, blob, tankRoof, tankGroup, rivets, wave, waveMat, crushHouse, spanL, spanR, train, fireHouse, ladders, snow, park,
    ship, pipe, honeyStream, honeyPool, jarWarm, jarCold, stamp, bp0, bp1, stick, rope, winter, wagon, worstProps };
};
