// Our own cartoon twin-jet airliner (1983 wide-body proportions, chubby toon take), built from primitives with the
// engine's two-tone materials so the ink pass outlines it like the rest of the world. Nose toward +x, belly at y = 0
// when the gear is down (wheels on the ground). Livery is generic (white body, red tail, red cheatline): no logos.
import * as THREE from "three";
import { lam } from "../bridge/build";
import { ctex } from "../bridge/paint";
import { twoTone } from "../bridge/shade";
import { NOINK } from "../bridge/ink";

export type Plane = {
  root: THREE.Group;       // place / pose this (position = point on the ground under the main gear when gear is down)
  body: THREE.Group;       // pitched / rolled / yawed around the main gear
  fans: THREE.Object3D[];  // [left, right] fan discs: rotate.x for spin
  gear: THREE.Group;       // all gear (hide when retracted)
  nose: THREE.Object3D;    // nose leg: rotation.z folds it back
  screens?: THREE.Mesh[];
};

const L = 44, R = 2.6;           // fuselage length and radius
const GY = 4.4;                  // fuselage axis height with the gear down
/** fuselage radius along x (-L/2 tail .. +L/2 nose) */
const prof = (u: number) => { // u 0 tail .. 1 nose
  if (u > 0.86) { const k = (u - 0.86) / 0.14; return R * Math.sqrt(Math.max(0, 1 - k ** 2.2)) ; }
  if (u < 0.22) { const k = 1 - u / 0.22; return R * (1 - 0.78 * k ** 1.4); }
  return R;
};
/** fuselage centre-line height offset (the tail cone sweeps up) */
const axisY = (u: number) => (u < 0.22 ? 1.4 * (1 - u / 0.22) ** 1.6 : 0);

const livery = () => ctex("gg_livery2", 1024, 4096, (g) => {
  // u (x) = around the body: 0.75 up, 0.25 belly, 0 / 1 = +z side, 0.5 = -z side; v (y) = tail (bottom row) .. nose (top)
  // 1024 px around a 16.3 m girth (63 px/m), 4096 px along 44 m (93 px/m)
  const W = 1024, H = 4096, Y = (v: number) => H - v * H;
  g.fillStyle = "#f4f4f0"; g.fillRect(0, 0, W, H);
  g.fillStyle = "#c9ccd4"; g.fillRect(0.13 * W, 0, 0.24 * W, H); // grey belly
  const band = (uc: number, col: string, w: number) => { for (const k of [-1, 0, 1]) { g.fillStyle = col; g.fillRect((uc - w / 2 + k) * W, 0, w * W, H); } };
  band(0.008, "#d42a2a", 0.03); band(0.492, "#d42a2a", 0.03);       // red cheatlines under the windows
  band(0.03, "#9a1f24", 0.008); band(0.47, "#9a1f24", 0.008);
  const win = (uc: number) => { // passenger windows every 0.53 m along the cabin
    for (let v = 0.23; v < 0.8; v += 0.012) {
      const x = uc * W, y = Y(v);
      g.fillStyle = "#1f2a44"; g.beginPath(); g.ellipse(x, y, 11, 10, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = "#7f97c8"; g.beginPath(); g.ellipse(x - 3, y - 3, 4, 4, 0, 0, Math.PI * 2); g.fill();
    }
  };
  win(0.955); win(0.545);
  for (const uc of [0.958, 0.542]) for (const v of [0.215, 0.5, 0.81]) { // doors
    g.strokeStyle = "#7d828e"; g.lineWidth = 4; const x = uc * W, y = Y(v);
    g.beginPath(); g.roundRect(x - 34, y - 46, 68, 92, 10); g.stroke();
    g.fillStyle = "#1f2a44"; g.beginPath(); g.ellipse(x, y - 14, 9, 9, 0, 0, Math.PI * 2); g.fill();
  }
  // cockpit windscreen: 4 dark panes wrapping the upper nose
  g.fillStyle = "#1c2438";
  for (const [u0, u1] of [[0.6, 0.66], [0.675, 0.745], [0.755, 0.825], [0.84, 0.9]]) {
    g.beginPath(); g.moveTo(u0 * W, Y(0.902)); g.lineTo(u1 * W, Y(0.902)); g.lineTo((u1 - 0.008) * W, Y(0.93)); g.lineTo((u0 + 0.008) * W, Y(0.93)); g.closePath(); g.fill();
  }
  g.fillStyle = "#d42a2a"; g.fillRect(0, Y(0.03), W, 0.03 * H); // red tail cone end
});

const tailTex = () => ctex("gg_tail", 512, 512, (g) => {
  g.fillStyle = "#d42a2a"; g.fillRect(0, 0, 512, 512);
  g.fillStyle = "#b82024"; g.fillRect(0, 440, 512, 72);
  // a plain white roundel (generic, no logo)
  g.fillStyle = "#f4f4f0"; g.beginPath(); g.arc(250, 230, 78, 0, Math.PI * 2); g.fill();
  g.fillStyle = "#d42a2a"; g.beginPath(); g.arc(250, 230, 50, 0, Math.PI * 2); g.fill();
});

/** thin wing-like slab: planform polygon in (x, z) extruded by t (y), bevel for a soft leading edge */
const slab = (pts: [number, number][], t: number) => {
  const s = new THREE.Shape(pts.map(([x, z]) => new THREE.Vector2(x, z)));
  const g = new THREE.ExtrudeGeometry(s, { depth: t, bevelEnabled: true, bevelThickness: t * 0.35, bevelSize: t * 0.35, bevelSegments: 2, steps: 1 });
  g.rotateX(Math.PI / 2); // shape (x, y) -> (x, z) plane, extrusion goes down (-y)
  g.translate(0, t / 2, 0);
  return g;
};

let n = 0;
export const makePlane = (opts: { screens?: boolean } = {}): Plane => {
  n++;
  const M = {
    body: twoTone(new THREE.MeshLambertMaterial({ map: livery() })),
    wing: lam("gg_wing", () => ({ color: "#c7cbd3" })),
    engine: lam("gg_engine", () => ({ color: "#e9e9ea" })),
    dark: lam("gg_dark", () => ({ color: "#2c3040" })),
    tail: twoTone(new THREE.MeshLambertMaterial({ map: tailTex() })),
    gear: lam("gg_gear", () => ({ color: "#8a8f9a" })),
    tyre: lam("gg_tyre", () => ({ color: "#26262c" })),
    lip: lam("gg_lip", () => ({ color: "#b9bcc4" })),
    fan: lam("gg_fan", () => ({ color: "#5d6370" })),
  };
  const root = new THREE.Group(), body = new THREE.Group();
  root.add(body);
  body.position.y = 0;
  const add = (g: THREE.BufferGeometry, m: THREE.Material, parent: THREE.Object3D = body) => {
    const mesh = new THREE.Mesh(g, m); mesh.castShadow = true; mesh.receiveShadow = true; parent.add(mesh); return mesh;
  };
  // ---- fuselage: lathe along x ----
  const N = 64, pts: THREE.Vector2[] = [];
  for (let i = 0; i <= N; i++) { const u = i / N; pts.push(new THREE.Vector2(Math.max(0.001, prof(u)), -L / 2 + u * L)); }
  const fus = new THREE.LatheGeometry(pts, 48);
  fus.rotateZ(-Math.PI / 2); // lathe axis y -> x (nose +x)
  // sweep the tail up
  const p = fus.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) { const u = (p.getX(i) + L / 2) / L; p.setY(i, p.getY(i) + axisY(u)); }
  fus.computeVertexNormals();
  add(fus, M.body).position.y = GY;
  const fans: THREE.Object3D[] = [];
  // ---- wings (low, swept, a little dihedral) ----
  for (const s of [-1, 1]) {
    const w = slab([[4.5, 0], [-4.5, 0], [-12.5, 22.5 * s], [-10.2, 22.5 * s], [-3.5, 8 * s], [2.6, 2.4 * s]].map(([x, z]) => [x, z]) as [number, number][], 0.55);
    const m = add(w, M.wing); m.position.set(0.5, GY - 1.6, 0); m.rotation.x = s * -0.085;
    // engine nacelle under the wing at z = 8
    const nac = new THREE.CylinderGeometry(1.25, 1.05, 5.2, 28, 1, true); nac.rotateZ(Math.PI / 2);
    const nm = add(nac, M.engine); nm.position.set(1.6, GY - 3.0, 8.0 * s);
    const lip = new THREE.TorusGeometry(1.2, 0.18, 10, 28); lip.rotateY(Math.PI / 2);
    add(lip, M.lip).position.set(4.2, GY - 3.0, 8.0 * s);
    const back = new THREE.ConeGeometry(1.0, 1.6, 24, 1, true); back.rotateZ(Math.PI / 2);
    add(back, M.dark).position.set(-1.8, GY - 3.0, 8.0 * s);
    // pylon
    const py = new THREE.BoxGeometry(3.6, 1.2, 0.35); add(py, M.wing).position.set(0.6, GY - 1.9, 8.0 * s);
    // fan: dark disc + blades + spinner, spins around x
    const fan = new THREE.Group(); fan.position.set(3.9, GY - 3.0, 8.0 * s); body.add(fan);
    const disc = new THREE.CircleGeometry(1.12, 28); disc.rotateY(Math.PI / 2); add(disc, M.dark, fan).position.x = -0.05;
    for (let k = 0; k < 9; k++) {
      const bl = new THREE.BoxGeometry(0.06, 1.0, 0.22); bl.translate(0, 0.58, 0);
      const bm = add(bl, M.fan, fan); bm.rotation.x = (k / 9) * Math.PI * 2; bm.rotation.y = 0.35;
    }
    const sp = new THREE.ConeGeometry(0.32, 0.7, 20); sp.rotateZ(-Math.PI / 2); add(sp, M.engine, fan).position.x = 0.3;
    fans.push(fan);
  }
  // ---- tail: fin + stabilisers ----
  const finS = new THREE.Shape([new THREE.Vector2(-13.5, 0), new THREE.Vector2(-21.8, 0), new THREE.Vector2(-23.4, 8.8), new THREE.Vector2(-19.6, 8.8)]);
  const finG = new THREE.ExtrudeGeometry(finS, { depth: 0.5, bevelEnabled: true, bevelThickness: 0.18, bevelSize: 0.18, bevelSegments: 2 });
  finG.translate(0, 0, -0.25);
  // UVs for the tail texture: planar from (x, y)
  const fu = finG.attributes.uv as THREE.BufferAttribute, fp = finG.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < fu.count; i++) fu.setXY(i, (fp.getX(i) + 23.4) / 10, fp.getY(i) / 8.8);
  add(finG, M.tail).position.set(0, GY + 2.2, 0);
  for (const s of [-1, 1]) {
    const st = slab([[-15.5, 0], [-21.8, 0], [-23.6, 8.2 * s], [-21.6, 8.2 * s]], 0.35);
    const m = add(st, M.wing); m.position.set(0, GY + 1.0, 0); m.rotation.x = s * -0.12;
  }
  // ---- landing gear ----
  const gear = new THREE.Group(); body.add(gear);
  const leg = (x: number, z: number, h: number, wheels: number, parent: THREE.Object3D) => {
    const g = new THREE.Group(); g.position.set(x, 0, z); parent.add(g);
    const strut = new THREE.CylinderGeometry(0.16, 0.16, h, 10); strut.translate(0, h / 2 + 0.55, 0); add(strut, M.gear, g);
    for (let k = 0; k < wheels; k++) for (const dz of [-0.45, 0.45]) {
      const t = new THREE.CylinderGeometry(0.55, 0.55, 0.38, 20); t.rotateX(Math.PI / 2);
      add(t, M.tyre, g).position.set((k - (wheels - 1) / 2) * 1.2, 0.55, dz);
      const hub = new THREE.CylinderGeometry(0.25, 0.25, 0.4, 12); hub.rotateX(Math.PI / 2);
      add(hub, M.gear, g).position.set((k - (wheels - 1) / 2) * 1.2, 0.55, dz);
    }
    return g;
  };
  leg(-1.2, 4.6, GY - 1.6 - 0.55, 2, gear); leg(-1.2, -4.6, GY - 1.6 - 0.55, 2, gear);
  const noseG = new THREE.Group(); noseG.position.set(16.5, GY - 1.9, 0); gear.add(noseG);
  const NH = GY - 1.9;
  const ns = new THREE.CylinderGeometry(0.14, 0.14, NH - 0.55, 10); ns.translate(0, -(NH - 0.55) / 2, 0); add(ns, M.gear, noseG);
  for (const dz of [-0.3, 0.3]) {
    const t = new THREE.CylinderGeometry(0.5, 0.5, 0.3, 20); t.rotateX(Math.PI / 2); add(t, M.tyre, noseG).position.set(0, -NH + 0.5, dz);
  }
  const pl: Plane = { root, body, fans, gear, nose: noseG };
  if (opts.screens) pl.screens = [];
  root.userData.id = n;
  return pl;
};

/** pose: position of the main-gear ground point, heading yaw (rad, 0 = nose +x), pitch (nose up +), roll (right wing down +) */
export const posePlane = (pl: Plane, o: { x: number; y: number; z: number; yaw?: number; pitch?: number; roll?: number; gear?: boolean; noseFold?: number; fanL?: number; fanR?: number }) => {
  pl.root.position.set(o.x, o.y, o.z);
  pl.root.rotation.set(0, 0, 0);
  pl.body.rotation.order = "YZX";
  pl.body.rotation.set(o.roll ?? 0, o.yaw ?? 0, o.pitch ?? 0);
  pl.gear.visible = o.gear ?? true;
  pl.nose.rotation.z = o.noseFold ?? 0;
  pl.fans[0].rotation.x = o.fanL ?? 0;
  pl.fans[1].rotation.x = o.fanR ?? 0;
};
export const GEAR_Y = GY;
export const _noink = NOINK;
