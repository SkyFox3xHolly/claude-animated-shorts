// Per-frame posing of the moving set pieces: the three jets, the cloud sea, the karts, the van, cockpit screens and
// the alarm lamp, cabin lights. Pure function of (shot, frame).
import * as THREE from "three";
import { Anim } from "./sets";
import { posePlane, GEAR_Y } from "./plane";
import { SHOTS, SKY, RAMP, GIMLI, ROAD, FPS, fr, gimliJet, rampTakeoff, clamp01, smooth } from "./story";

const FAN = 2.2; // rad per frame at cruise (strobed but reads as spinning)
/** fan angle for an engine that runs down from f0 over n frames */
const fanAt = (f: number, f0: number, n = 26) => {
  if (f < f0) return f * FAN;
  const d = Math.min(n, f - f0);
  return f0 * FAN + FAN * (d - (d * d) / (2 * n));
};
export const LEFT_OUT = fr(33.6), RIGHT_OUT = fr(34.6);
/** van: drives in along +x, coughs and rolls to a stop at x = 3 on "ran out of gas" */
export const VAN_STOP = fr(79.75);
export const vanX = (f: number) => {
  const f0 = fr(77.0), t = (Math.min(f, VAN_STOP) - f0) / FPS;
  const v = 14, T = (VAN_STOP - f0) / FPS;
  // constant speed until 1.2 s before the stop, then a smooth coast to 0
  const coast = 1.2, xEnd = 3;
  const x = t < T - coast ? xEnd - v * (T - coast - t) - (v * coast) / 2 : xEnd - (v / (2 * coast)) * (T - t) ** 2;
  return x;
};
export const kartAt = (i: number, f: number): [number, number, number] => {
  const s = 95 + ((f * 0.55 + i * 9.5) % 120), z = -6 + (i % 3) * 5 + 0.8 * Math.sin(f * 0.05 + i);
  return [s, z, 0.02 * Math.sin(f * 0.3 + i)];
};

export const animate = (A: Anim, id: number, f: number) => {
  const s = SHOTS[id - 1], t = f / FPS;
  // ---- the cruising jet (SKY): axis at y 0, gentle bob; engines quit on cue; glide pitch after ----
  const dead = f >= RIGHT_OUT;
  const hero = id === 19;
  A.skyJet.root.visible = !hero; A.heroJet.root.visible = hero;
  posePlane(A.skyJet, { x: SKY[0], y: SKY[1] - GEAR_Y + 0.15 * Math.sin(t * 1.3), z: SKY[2], gear: false,
    pitch: f >= RIGHT_OUT ? -0.05 : 0.01, roll: 0.02 * Math.sin(t * 0.7),
    fanL: fanAt(f, LEFT_OUT), fanR: fanAt(f, RIGHT_OUT) });
  posePlane(A.heroJet, { x: SKY[0], y: SKY[1] - GEAR_Y + 0.2 * Math.sin(t * 1.1), z: SKY[2], gear: false, pitch: 0.02, roll: -0.08 + 0.03 * Math.sin(t),
    fanL: f * FAN, fanR: f * FAN });
  // cloud sea scrolls backward (the jet flies +x at ~70 m/s seen against clouds 160 m below)
  const tex = (A.cloudSea.material as THREE.MeshBasicMaterial).map!;
  tex.offset.set(((dead && !hero ? 0.6 : 1) * t * 70) / 120 % 1, 0);
  // ---- RAMP jet: parked; shot 5 takes off along the runway at z -37 ----
  if (id === 5) {
    const p = rampTakeoff(f);
    posePlane(A.rampJet, { x: RAMP[0] + p.x, y: RAMP[1] + p.y, z: RAMP[2] - 37, pitch: p.pitch, gear: true, fanL: f * FAN, fanR: f * FAN });
  } else posePlane(A.rampJet, { x: RAMP[0], y: RAMP[1], z: RAMP[2], gear: true, fanL: id === 4 ? f * 0.2 : 0, fanR: 0 });
  // ---- GIMLI jet ----
  const j = gimliJet(f);
  posePlane(A.gimliJet, { x: GIMLI[0] + j.x, y: GIMLI[1] + j.y, z: GIMLI[2] + j.z, yaw: j.yaw, roll: j.roll, pitch: j.pitch, gear: true, noseFold: j.fold * 1.45 });
  A.gimliJet.root.visible = id >= 13 && id <= 18;
  // ---- karts race until the jet shows up, then they stop at the side ----
  A.karts.forEach((k, i) => {
    const stopF = fr(53.0) + i * 4, ff = Math.min(f, stopF);
    const [x, z, r] = kartAt(i, ff);
    const z2 = f > stopF ? z + (z > 0 ? 1 : -1) * Math.min(4, (f - stopF) * 0.1) : z;
    k.position.set(GIMLI[0] + x, GIMLI[1], GIMLI[2] + z2); k.rotation.set(0, Math.PI / 2 + r, 0);
  });
  // ---- van ----
  if (A.van) { A.van.position.set(ROAD[0] + vanX(f), ROAD[1] + (f >= VAN_STOP - 4 && f < VAN_STOP + 8 ? 0.03 * Math.sin(f * 2.5) : 0), ROAD[2] + 1.8); A.van.rotation.set(0, Math.PI / 2, 0); }
  // ---- cockpit screens die one by one before "black"; alarm blinks from "alarm" on ----
  const off0 = fr(37.0);
  A.screens.forEach((m, i) => { m.material = f >= off0 + [0, 5, 2, 7, 3, 9][i] ? A.screenOff : A.screenOn; });
  const blink = f >= fr(30.72) && Math.floor((f - fr(30.72)) / 6) % 2 === 0;
  (A.alarm.material as THREE.MeshBasicMaterial).color.set(blink ? "#ff3a2a" : "#5a1010").multiplyScalar(blink ? 4 : 1);
  // ---- cabin lights dim after the power loss ----
  const dim = id === 10;
  A.cabinLights.forEach((m) => { m.material = dim ? A.cabinOff : A.cabinOn; });
  void clamp01; void smooth;
};
