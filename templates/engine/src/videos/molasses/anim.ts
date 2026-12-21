// Per-frame posing of the set pieces: paint sleeve, rivets, the burst, the wave heightfield, the crushed house, the bent
// railway span, the sliding firehouse, the honey, the stamp. Pure function of (shot, frame).
import * as THREE from "three";
import { Anim } from "./sets";
import { fr, shotK, clamp01, easeOut, smooth, waveAt, POPS, TANK, TANK_H, CRUSH_X, BENT_X, FIRE, KITCHEN, COURT, FPS } from "./story";

const winterK = ["those", "smell"];
let waveBase: Float32Array | null = null;

export const animate = (A: Anim, id: number, f: number) => {
  const k = shotK(id), t = f / FPS;
  const summer = winterK.includes(k);
  for (const w of A.winter) w.visible = !summer;
  A.park.visible = summer;
  A.tankGroup.visible = !summer;
  A.ship.visible = !summer && ["tank", "million", "paint"].includes(k);
  A.pipe.visible = A.ship.visible;
  A.ladders.visible = k === "paint";
  // ---- the paint sleeve: not there in 1918 (grey, leaking), rises while the painters work, there from then on ----
  const before = ["tank", "million", "leak", "kids", "neighbors", "jell"].includes(k);
  const pu = k === "paint" ? smooth((f - fr(25.0)) / (fr(26.9) - fr(25.0))) : before ? 0 : 1;
  A.paintBand.visible = pu > 0.002; A.paintBand.scale.set(1, Math.max(0.002, pu), 1);
  // ---- rivets: pop off one by one, flying outward and falling ----
  for (let i = 0; i < A.rivets.length; i++) {
    const r = A.rivets[i], d = (f - POPS[i]) / FPS;
    r.visible = !summer;
    r.position.copy(r.userData.home);
    if (k === "rivets" && d > 0) { const dir = r.userData.home.clone().setY(0).normalize(); r.position.addScaledVector(dir, 3.2 * d).add(new THREE.Vector3(0, 2.4 * d - 4.9 * d * d, 0)); }
    if (["burst", "houses", "rail", "fire"].includes(k)) r.visible = false;
  }
  // ---- the tank bursting: front panels swing open and fall, the brown mass erupts ----
  const burstT = k === "burst" ? (f - fr(33.0)) / FPS : ["houses", "rail", "fire", "wait", "spread", "cement", "stuck", "rescue", "worst", "hook", "run"].includes(k) ? 3 : -1;
  for (const p of A.tankPanels) {
    const [dx, dz] = p.userData.dir as [number, number], front = dz > 0.35 && dx < 0.6;
    p.rotation.set(0, 0, 0);
    if (burstT > 0 && front) { const u = easeOut(burstT / 0.9); p.rotation.x = 1.45 * u * dz; p.rotation.z = -1.45 * u * dx; }
  }
  A.tankRoof.position.y = TANK_H + 1.1 + (burstT > 0 ? 2.5 * easeOut(burstT / 0.6) - Math.max(0, burstT - 0.6) * 2.5 : 0);
  A.tankRoof.rotation.z = burstT > 0 ? 0.25 * easeOut(burstT / 0.8) : 0;
  A.blob.visible = k === "burst" && burstT > 0;
  if (A.blob.visible) { const u = easeOut(burstT / 0.8); A.blob.position.set(TANK[0] - 3, 5 * u, TANK[2] + 10 + 8 * u); A.blob.scale.set(3 + 8 * u, 2 + 6 * u, 3 + 7 * u); }
  // ---- the wave heightfield ----
  const W = waveAt(k, f);
  A.wave.visible = W.on;
  if (W.on) {
    const pos = A.wave.geometry.attributes.position as THREE.BufferAttribute;
    if (!waveBase) waveBase = (pos.array as Float32Array).slice();
    const arr = pos.array as Float32Array;
    for (let i = 0; i < arr.length; i += 3) {
      const x = waveBase[i], z = waveBase[i + 2];
      const d = x - W.xf; // >0 means behind the front (already flooded: the wave travels toward -x)
      // footprint: the street and its sidewalks, spreading across the wider area when "wide"
      const inStreet = z > -8.6 && z < 9.2, nearTank = x > 14 && z < -6 && z > -40;
      const side = inStreet || nearTank ? 1 : W.wide;
      if (d < 0 || side <= 0.01) { arr[i + 1] = -3; continue; }
      const lump = 0.82 + 0.18 * Math.sin(z * 0.55 + t * 2.1) + 0.08 * Math.sin(z * 1.7 - t * 3);
      const rise = smooth(d / 5.5), hump = (W.hf - W.sheet) * lump * Math.exp(-(((d - 6.5) / 6.5) ** 2));
      const ripple = 0.14 * Math.sin(0.8 * z + 4 * t + x * 0.3) + 0.1 * Math.sin(1.7 * x - 3 * t);
      let y = (W.sheet + hump * (inStreet ? 1 : 0.55) + ripple * (1 - W.chill * 0.8)) * rise * side;
      if (!inStreet && !nearTank) y = Math.min(y, W.sheet * 0.9);
      arr[i + 1] = y - (1 - side) * 2;
    }
    pos.needsUpdate = true; A.wave.geometry.computeVertexNormals();
    // cold sets the goo: darker, duller
    A.waveMat.color.set("#7a3e16").lerp(new THREE.Color("#4a2410"), W.chill);
    A.waveMat.shininess = 80 - 60 * W.chill; A.waveMat.specular.set("#c8946a").lerp(new THREE.Color("#4a3020"), W.chill);
  }
  // ---- the flattened wooden house ----
  const crushT = k === "houses" ? (f - fr(34.9)) / FPS : ["rail", "fire", "wait", "spread", "cement", "stuck", "rescue", "worst", "those", "smell"].includes(k) ? 3 : -1;
  const cu = crushT > 0 ? easeOut(crushT / 0.7) : 0;
  A.crushHouse.visible = !(summer);
  A.crushHouse.rotation.x = -1.15 * cu; A.crushHouse.scale.y = 1 - 0.55 * cu;
  A.crushHouse.position.x = CRUSH_X - 1.5 * cu;
  // ---- the bent railway span: both halves sag toward the middle ----
  const bendT = k === "rail" ? (f - fr(36.0)) / FPS : ["fire", "wait", "spread", "cement", "stuck", "rescue", "worst"].includes(k) ? 3 : -1;
  const bu = bendT > 0 ? easeOut(bendT / 0.9) : 0;
  A.spanL.rotation.z = -0.32 * bu; A.spanR.rotation.z = 0.32 * bu;
  A.spanL.visible = A.spanR.visible = true;
  A.train.rotation.x = 0.0; A.train.position.y = 6.35;
  // ---- the firehouse slides toward the harbour and tilts ----
  const fireT = k === "fire" ? (f - fr(37.8)) / FPS : ["wait", "spread", "cement", "stuck", "rescue"].includes(k) ? 3 : -1;
  const fu = fireT > 0 ? easeOut(fireT / 1.4) : 0;
  A.fireHouse.position.set(FIRE[0] + 1.5 * fu, 0, FIRE[2] + 5.5 * fu); A.fireHouse.rotation.set(0.12 * fu, 0.18 * fu, 0);
  // ---- props in the set molasses ----
  A.stick.visible = k === "cement"; if (A.stick.visible) { const pu2 = smooth((f - fr(52.6)) / 10); A.stick.position.y = 0.75 + 0.8 * (1 - pu2); A.stick.rotation.z = 0.05 + 0.05 * Math.sin(f * 0.6) * (f > fr(53.5) ? 1 : 0); }
  A.rope.visible = k === "rescue";
  A.wagon.visible = !summer;
  A.worstProps.visible = k === "worst";
  // ---- the honey: warm pours, cold sticks ----
  A.honeyStream.visible = k === "honey" && f >= fr(44.15) && f < fr(45.43);
  if (A.honeyStream.visible) { const L = 0.27, y0 = KITCHEN[1] + 1.2; A.honeyStream.scale.set(1 + 0.15 * Math.sin(f * 0.9), L, 1 + 0.15 * Math.sin(f * 0.9)); A.honeyStream.position.set(KITCHEN[0] - 0.02, y0 - L / 2, KITCHEN[2] - 1.3); }
  const pool = k === "honey" ? smooth((f - fr(44.3)) / 30) : 0;
  A.honeyPool.visible = pool > 0; A.honeyPool.scale.set(0.11 * pool + 0.001, 0.012 * pool + 0.001, 0.09 * pool + 0.001); A.honeyPool.position.set(KITCHEN[0] - 0.01, KITCHEN[1] + 1.01, KITCHEN[2] - 1.3);
  // cold: the spoon is pulled up and the whole jar comes with it
  const lift = k === "honey" && f >= fr(46.0) ? smooth((f - fr(46.0)) / 12) : 0;
  A.jarWarm.visible = !(k === "honey" && f < fr(44.15));
  A.jarCold.position.set(KITCHEN[0] + 0.7, KITCHEN[1] + 0.96 + 0.16 * lift + 0.01 * Math.sin(f * 2) * lift, KITCHEN[2] - 1.3);
  A.jarCold.rotation.z = 0.06 * Math.sin(f * 0.8) * lift;
  // ---- the stamp: up, then slammed on the plans on "engineer's", lifted to show the mark ----
  const st = k === "stamp" ? f - fr(66.1) : -99;
  const down = st >= 0 && st < 10 ? 1 : 0, rise = st >= 10 ? clamp01((st - 10) / 8) : 0;
  const pre = st < 0 ? clamp01((f - fr(64.6)) / 20) : 1;
  A.stamp.visible = k === "stamp";
  A.stamp.position.set(COURT[0] + 6.8 + 0.25 * (1 - pre), COURT[1] + 0.83 + (st < 0 ? 0.55 * pre + 0.2 * (1 - pre) : down ? 0 : 0.5 * rise), COURT[2] + 2.35);
  A.bp1.visible = k === "stamp" && st >= 0; A.bp0.visible = !A.bp1.visible;
  void BENT_X;
};
