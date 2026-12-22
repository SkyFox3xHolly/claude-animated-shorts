// Per-frame posing of the set pieces of The Lake That Vanished. Pure function of (shot, frame).
import * as THREE from "three";
import { Anim } from "./sets";
import { fr, shotK, clamp01, easeOut, easeIn, smooth, lakeAt, waterY, rigAt, popArc, cageY, POPS, FPS, WL, TREE1, BOAT0, V3 } from "./story";

const UP = new THREE.Vector3(0, 1, 0), A3 = new THREE.Vector3(), B3 = new THREE.Vector3();
/** stretch a unit cylinder between two points */
const span = (m: THREE.Object3D, a: V3, b: V3) => { A3.set(...a); B3.set(...b); const d = B3.clone().sub(A3), l = d.length(); m.position.copy(A3).add(B3).multiplyScalar(0.5); m.scale.set(1, l, 1); m.quaternion.setFromUnitVectors(UP, d.normalize()); };
/** shots where the fisherman's boat is out on the quiet lake */
const FISHING = ["tease", "fish", "rig", "end"];
/** the boat of the fisherman, per frame */
export const boatAt = (k: string, f: number): { p: V3; yaw: number; roll: number } => {
  const t = f / FPS, bob = 0.03 * Math.sin(t * 2.1);
  if (k === "tie") { const u = easeOut((f - fr(53.7)) / 22), pull = smooth((f - fr(56.0)) / 12); return { p: [6.2 + 1.6 * u - 0.6 * pull, WL + 0.05 + bob * 2, 44.2 + 1.0 * u - 1.0 * pull], yaw: 0.5 - 0.3 * u, roll: 0.07 * Math.sin(t * 5) }; }
  if (k === "treego") { const u = easeIn((f - fr(56.7)) / 34); return { p: [7.2 - 4 * u, WL - 0.6 * u, 44.2 - 12 * u], yaw: 0.2 + 1.4 * u, roll: 0.1 * Math.sin(t * 6) + 0.4 * u }; }
  return { p: [BOAT0[0], WL + bob, BOAT0[2]], yaw: 0.12 + 0.03 * Math.sin(t), roll: 0.03 * Math.sin(t * 1.7) };
};
/** end of the fishing line, relative to the boat: [tip, water] */
export const LINE_TIP: V3 = [1.42, 2.12, 0.2];

export const animate = (A: Anim, id: number, f: number) => {
  const k = shotK(id), t = f / FPS, W = lakeAt(k, f);
  // ---- textures that flow ----
  A.scroll[0].offset.y = -((t * 0.9) % 1); A.scroll[1].offset.y = (t * 1.5) % 1; A.scroll[2].offset.y = (t * 0.9) % 1; A.scroll[3].offset.y = (t * 1.7) % 1; A.scroll[4].offset.set((t * 0.02) % 1, (t * 0.012) % 1);
  // ---- the lake ----
  A.calm.visible = !W.muddy; A.whirl.visible = W.muddy; A.bed.visible = W.crater > 0;
  if (W.muddy) {
    A.whirl.rotation.y = W.spin;
    const pos = A.whirl.geometry.attributes.position as THREE.BufferAttribute, arr = pos.array as Float32Array, still = W.D === 0;
    for (let i = 0; i < A.wr.length; i++) { const r = A.wr[i], x = arr[i * 3], z = arr[i * 3 + 2], th = Math.atan2(z, x);
      const rip = still ? 0.05 * Math.sin(r * 1.3 - t * 3) : (0.05 + 0.3 * Math.exp(-(((r - 11) / 9) ** 2))) * Math.sin(5 * th + 3.2 * Math.log(r + 1) + t * 1.5) * Math.min(1, r / 5);
      arr[i * 3 + 1] = waterY(W, r) + rip; }
    pos.needsUpdate = true; A.whirl.geometry.computeVertexNormals();
  }
  A.canalW.visible = true; A.fall.visible = k === "canal" || k === "empty";
  // ---- the rig ----
  const rg = rigAt(k, f);
  A.rig.visible = rg.on; A.pier.visible = rg.on && k !== "sink";
  A.rig.position.set(0, WL - rg.drop, 0); A.rig.rotation.set(0, 0, k === "sink" ? -rg.lean : -rg.lean + (k === "lean" ? 0.006 * Math.sin(f * 1.7) : 0));
  const pull = k === "stuck" || k === "gauge" ? Math.max(0, Math.sin((f - fr(15.9)) * 0.35)) * (f > fr(15.84) ? 1 : 0) : 0;
  A.pipe.position.y = 7.5 + 0.03 * pull * Math.sin(f * 2.4); A.pipe.rotation.y = k === "rig" || (k === "stuck" && f < fr(15.0)) ? t * 7 : 0;
  A.hook.position.y = 6.6 + 0.1 * pull; A.hook.visible = true;
  const load = k === "gauge" ? smooth((f - fr(16.65)) / 13) : 0.45;
  A.needle.rotation.z = Math.PI / 2 - Math.PI * (0.22 + 0.73 * load) + (k === "gauge" && load > 0.9 ? 0.05 * Math.sin(f * 2.6) : 0);
  // ---- things riding the whirlpool ----
  const ride = (g: THREE.Object3D, r: number, th: number, lift: number, dive = 0) => {
    const y = waterY(W, r), sl = (waterY(W, r + 0.8) - waterY(W, Math.max(0.1, r - 0.8))) / 1.6;
    g.position.set(r * Math.cos(th), y + lift, r * Math.sin(th));
    // heading along the current, banked toward the hole, nose down when it goes over the edge
    g.rotation.set(0, 0, 0); g.rotateY(-th - Math.PI / 2 + 0.25); g.rotateX(-Math.atan(sl) * 0.75); g.rotateZ(0.06 * Math.sin(t * 3 + th) - dive);
  };
  const spinShots = ["hook", "swallow", "spin", "eat"].includes(k);
  const pops = k === "pop";
  A.barges.forEach((b, i) => {
    b.visible = spinShots || (pops && i < 4) || (k === "end" && i < 2);
    if (spinShots) {
      const u = k === "eat" ? easeIn((f - fr(50.6) - i * 9) / 60) : 0, r0 = [15, 21, 27, 18.5, 33][i], r = Math.max(2.4, r0 * (1 - 0.86 * u));
      const om = 0.95, th = [0.9, 2.3, 3.5, 5.0, 6.0][i] - t * om * 0.9 - (k === "eat" ? 0.83 + 2.6 * u : 0); // same way round as the foam
      ride(b, r, th, 0.35 - 3.5 * easeIn((u - 0.75) * 4), 0.9 * easeIn((u - 0.5) * 2));
    } else if (pops && i < 4) {
      const P: [V3, number][] = [[[-1.6, 0, 8], 7], [[-8, 0, 1], 6.4], [[6.5, 0, -2], 8], [[1.5, 0, -14], 6]], pf = i < 3 ? POPS[i] : fr(66.6), a = popArc((f - pf) / FPS, P[i][1]);
      b.position.set(P[i][0][0], WL + 0.35 + a.y, P[i][0][2]); b.rotation.set(0.1 * a.tilt, [0.35, -0.5, 0.9, 0.1][i] + 0.5 * a.tilt, a.tilt);
    } else if (b.visible) { b.position.set([-24, 12][i], WL + 0.35 + 0.05 * Math.sin(t + i), [-6, -16][i]); b.rotation.set(0, 0.5 + i, 0.02 * Math.sin(t * 1.3)); }
  });
  A.tug.visible = spinShots; if (spinShots) { const u = k === "eat" ? easeIn((f - fr(51.7)) / 46) : 0; ride(A.tug, Math.max(2, 13 * (1 - 0.85 * u)), 1.45 - t * 1.0 - 2.2 * u, 0.2 - 3 * easeIn((u - 0.8) * 5), 0.8 * easeIn((u - 0.5) * 2)); }
  // ---- the oaks of the north bank slide in ----
  A.trees.forEach((g, i) => { const u = k === "eat" ? easeIn((f - fr(52.45) - i * 4) / 34) : ["tie", "treego", "empty", "canal", "pop", "end", "blame"].includes(k) ? 1 : 0;
    g.visible = u < 1 || k === "eat"; const x0 = -6 + i * 4.4, z0 = -48.6 - (i % 2) * 2; g.position.set(x0 * (1 - 0.2 * u), -4.5 * u, z0 + 13 * u); g.rotation.set(0.95 * u, 0.4 * u * (i % 2 ? 1 : -1), 0.12 * u); });
  { const u = k === "treego" ? easeIn((f - fr(56.7)) / 32) : 0; A.tree1.visible = !["empty", "canal", "pop", "blame", "end"].includes(k); A.tree1.position.set(TREE1[0] - 3.5 * u, -2.2 * u, TREE1[2] - 9 * u); A.tree1.rotation.set(-1.15 * u, 0, 0.35 * u); }
  // ---- the red boat, the rod, the line ----
  const bt = boatAt(k, f); A.boat.visible = FISHING.includes(k) || k === "tie" || k === "treego";
  A.boat.position.set(...bt.p); A.boat.rotation.set(bt.roll, bt.yaw, 0);
  A.rod.visible = FISHING.includes(k); A.rod.position.set(...bt.p);
  const hooked = k === "fish" && f >= fr(10.45);
  A.line.visible = !hooked; if (A.line.visible) span(A.line, LINE_TIP, [1.62, -0.2, 0.3]);
  A.beads.forEach((b, i) => { b.visible = k === "end" && f > fr(73.0); const u = ((t * 0.9 + i / 4) % 1); b.position.set(1.42 + 0.2 * u, 2.12 - 2.25 * u, 0.2 + 0.1 * u); });
  A.rope.visible = k === "tie" && f >= fr(54.35) || k === "treego";
  if (A.rope.visible) { const tr = A.tree1.position; span(A.rope, [bt.p[0] + 1.5, bt.p[1] + 0.75, bt.p[2] - 0.2], [tr.x - 0.35, tr.y + 1.1, tr.z - (k === "treego" ? 0.8 * easeIn((f - fr(56.7)) / 32) : 0)]); }
  A.boats2.forEach((b, i) => { b.visible = k === "canal"; b.position.set(-94 + i * 11 + (f - fr(59.6)) * 0.14, WL + 0.05 * Math.sin(t * 4 + i), i ? 1.9 : -1.7); b.rotation.set(0.05 * Math.sin(t * 4 + i), 0.12 * (i ? 1 : -1), 0.04 * Math.sin(t * 5 + i)); });
  A.sign1.visible = k === "end"; A.sign0.visible = !A.sign1.visible;
  A.helmet.visible = k === "wait"; A.helmet.position.set(-1.0, WL + 0.03 * Math.sin(t * 2), 44.6); A.helmet.rotation.set(0.1 * Math.sin(t * 1.6), t * 0.3, 0.08);
  A.wreck.visible = false;
  // ---- the pizza falls on the hole: exactly 14 inches ----
  { const p0 = fr(2.05), d = clamp01((f - p0) / (fr(2.62) - p0)), e = f - fr(2.62); A.pizza.position.set(0, 0.034 + 0.85 * (1 - d * d) + (e > 0 ? 0.03 * Math.exp(-e * 0.35) * Math.abs(Math.sin(e * 0.9)) : 0), 0); A.pizza.rotation.set(0.5 * (1 - d), 5 * (1 - d) + 0.3, 0.2 * (1 - d)); A.pizza.visible = f >= p0; }
  // ---- sugar ----
  { const p0 = fr(34.55), p1 = fr(35.1), d = clamp01((f - p0) / (p1 - p0)), g = smooth((f - fr(35.5)) / (fr(36.05) - fr(35.5))), hold = f < p0; A.cube.visible = g < 0.98;
    A.cube.position.set(0, hold ? 0.31 + 0.004 * Math.sin(t * 5) : 0.31 - 0.163 * d * d - 0.012 * g + (d >= 1 ? 0.004 * Math.sin(t * 9) : 0), 0); A.cube.rotation.set(0.5 + 1.2 * d, 0.6 + t * 0.6, 0.3 * d); const s = 1 - g; A.cube.scale.set(s, s, s);
    const q = clamp01((f - p1) / 26); A.stir.visible = f >= p1 && q < 1; A.stir.scale.setScalar(0.6 + 2.2 * q); }
  // ---- the mine ----
  const melt = k === "melt", rad = melt ? 0.22 + 0.18 * smooth((f - fr(37.6)) / 20) + 0.55 * easeOut((f - fr(39.0)) / 8) * (f >= fr(39.0) ? 1 : 0) + 0.95 * easeOut((f - fr(39.88)) / 9) * (f >= fr(39.88) ? 1 : 0) : 1.9;
  const wet = melt || k === "elec" || k === "flash";
  A.column.visible = A.holeRing.visible = wet; A.column.scale.set(rad, 1, rad); A.holeRing.scale.set(rad * 1.12, rad * 1.12, 1.2);
  A.chunks.forEach((c, i) => { const f0 = i < 5 ? fr(39.0) : fr(39.88), d = (f - f0 - (i % 4)) / FPS; c.visible = melt && d > 0; const a = i * 2.4; c.position.set(Math.cos(a) * (rad + 0.4 + d * 1.6), Math.max(0.15, 7.7 - 4.9 * d * d - d), -11 + Math.sin(a) * (rad + 0.4 + d * 1.6)); c.rotation.set(d * 5 + i, d * 3, 0); });
  A.mud.visible = wet;
  const zf = melt ? -9 + 3 * smooth((f - fr(37)) / 60) : k === "elec" ? -12 + 15.5 * smooth((f - fr(40.44)) / (fr(43.9) - fr(40.44))) : 12, mh = melt ? 0.28 : 0.62;
  if (wet) { const pos = A.mud.geometry.attributes.position as THREE.BufferAttribute, ar = pos.array as Float32Array;
    for (let i = 0; i < ar.length; i += 3) { const x = ar[i], z = ar[i + 2], front = zf + 1.1 * Math.sin(x * 0.7 + t * 1.6) + 0.5 * Math.sin(x * 1.9 - t * 2), d = front - z; ar[i + 1] = d < 0 ? -0.25 : (mh * smooth(d / 1.6) * (1 + 0.55 * Math.exp(-(((d - 1.8) / 1.4) ** 2))) + 0.07 * Math.sin(z * 1.4 + t * 6 + x) * smooth(d / 2)); }
    pos.needsUpdate = true; A.mud.geometry.computeVertexNormals(); }
  A.drums.forEach((d, i) => { d.visible = k === "elec" || k === "flash"; const z = Math.min(zf - 1.6 - i * 1.3, 9); d.position.set([-2.6, 2.4, -4.4, 0.2][i] + 0.2 * Math.sin(t * 3 + i), 0.35 + 0.12 * Math.sin(t * 6 + i * 2), z - (k === "flash" ? 6 : 0)); d.rotation.set(1.1 + 0.4 * Math.sin(t * 4 + i), i + t * 1.2, 0.5 * Math.sin(t * 5 + i)); });
  { const d = (f - fr(33.05)) / FPS; A.chip.visible = k === "salt"; A.chip.position.set(-3.1 + (d > 0 ? 0.9 * Math.min(d, 0.6) : 0), d > 0 ? Math.max(0.15, 1.5 + 0.8 * d - 4.9 * d * d) : 1.5, 0.55 + (d > 0 ? 0.5 * Math.min(d, 0.6) : 0)); A.chip.rotation.set(d > 0 ? Math.min(d, 0.6) * 9 : 0, 0.4, 0); }
  { const on = [43.9, 44.32, 44.74].some((s) => f >= fr(s) - 1 && f < fr(s) + 5); A.lever.rotation.x = on ? 1.9 : 0.25; }
  // ---- the cage ----
  A.cage.position.y = cageY(f); A.shaftW.position.y = 0.35 + 0.25 * Math.sin(t * 2) + 0.8 * smooth((f - fr(45.3)) / 60);
};
