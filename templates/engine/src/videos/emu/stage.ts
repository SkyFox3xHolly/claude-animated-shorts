// Who stands where, wearing what, doing what, frame by frame: the cast, the emus and the chickens as engine card sprites
// (bodyFront / bodySide from toon.ts, emu / chicken from critters.ts). Pure function of (shot, frame).
import * as THREE from "three";
import { Pen, bodyFront, bodySide, fxPuff, fxBurst, fxContact, Outfit, FrontOpts, SideOpts } from "../bridge/toon";
import { Place, FxPlace, Stage } from "../bridge/cast";
import { MEREDITH, GUNNER, SETTLER, CLERK, KIDNOW } from "./outfits";
import { emu, chicken, EmuPose } from "./critters";
import { FARM, DAM, PLAIN, HQ, YARD, ARMS, CAMP, HOUSE, BOARD, MOUND, FLOCK, V3, add, fr, T, clamp01, easeOut, smooth, emuChaseX, GUN_FLASHES } from "./story";
import { chaseTruck } from "./anim";
import { LightName } from "./lights";

export type Cam = { pos: THREE.Vector3; right: THREE.Vector3; up: THREE.Vector3; fwd: THREE.Vector3; sun: THREE.Vector3; light: LightName };
const q = (v: number, n = 120) => Math.round(v * n) / n;
const fkey = (o: object) => JSON.stringify(o, (_k, v) => (typeof v === "number" ? q(v) : v));
const hh = (i: number, s = 0) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };
const tier = (d: number): [number, number, number] =>
  d < 3.2 ? [1800, 3000, 3.0] : d < 6.5 ? [1080, 1800, 1.8] : d < 16 ? [480, 800, 0.8] : [240, 400, 0.4];
const light2D = (c: Cam, roll = 0, mirror = false) => {
  const a = Math.atan2(-c.sun.dot(c.up), c.sun.dot(c.right) * (mirror ? -1 : 1)) + roll;
  return Math.round(a / (Math.PI / 4)) * (Math.PI / 4);
};
const LID = [0.5, 1, 1, 0.5];
const blinkAt = (f0: number, i: number) => {
  const f = Math.round(f0);
  let s = Math.round(-60 * hh(i, 9));
  for (let n = 0; s <= f && n < 400; n++) { const k = f - s; if (k >= 0 && k < 4) return LID[k]; s += Math.round(15 + 54 * hh(i * 31 + n, 13)); }
  return 0;
};
type Who = { i: number; o: Outfit; ok: string };
type Opt = { side?: boolean; mirror?: boolean; fo?: FrontOpts; so?: SideOpts; scale?: number; roll?: number; yaw?: number };
const card = (c: Cam, w: Who, p: V3, f: number, o: Opt): Place => {
  const sc = o.scale ?? 1, d = c.pos.distanceTo(new THREE.Vector3(p[0], p[1] + 1.1 * sc, p[2])) / sc;
  const [cw, ch, k] = tier(d), light = light2D(c, o.roll ?? 0, !!o.mirror), seed = (w.i % 7) + 1, blink = blinkAt(f, w.i);
  const fo: FrontOpts = { mode: "stand", ...o.fo, blink, light, seed }, so: SideOpts = { mode: "stand", ...o.so, blink, light, seed };
  const key = o.side ? `S|${w.ok}|${fkey(so)}` : `F|${w.ok}|${fkey(fo)}`;
  return { key, x: p[0], y: p[1], z: p[2], scale: sc, mirror: !!o.mirror, yaw: o.yaw, roll: o.roll, size: [cw, ch, k],
    draw: (pen) => (o.side ? bodySide(pen, w.o, so) : bodyFront(pen, w.o, fo)) };
};
const CONTACT: Record<LightName, string> = { day: "#9a6a5a", golden: "#9a7a86", dusk: "#7a6a86" };
const blob = (out: Stage, c: Cam, p: V3, sc = 1) => {
  const col = CONTACT[c.light];
  out.fx.push({ key: `blob|contact|${col}`, cw: 128, ch: 128, draw: (pen) => fxContact(pen, col), x: p[0], y: p[1] + 0.02, z: p[2], w: 0.55 * sc, h: 0.42 * sc, flat: true, rot: 0 });
};
const fx = (out: Stage, key: string, cw: number, ch: number, draw: (p: Pen) => void, p: V3, w: number, h: number, extra: Partial<FxPlace> = {}) =>
  out.fx.push({ key, cw, ch, draw, x: p[0], y: p[1], z: p[2], w, h, ...extra });
const W = (i: number, o: Outfit, ok: string): Who => ({ i, o, ok });
const person = (out: Stage, c: Cam, w: Who, p: V3, f: number, o: Opt = {}) => { out.places.push(card(c, w, p, f, o)); if (p[1] < 0.05) blob(out, c, p, o.scale ?? 1); };

const MER = W(1, MEREDITH, "mer"), G0 = W(2, GUNNER(0), "g0"), G1 = W(3, GUNNER(1), "g1");
const S0 = W(4, SETTLER(0), "s0"), S1 = W(5, SETTLER(1), "s1"), S2 = W(6, SETTLER(2), "s2");
const CL = W(7, CLERK, "clerk"), KID = W(8, KIDNOW, "kid");
const C_ = CAMP;
const cp = (x: number, z: number, y = 0): V3 => add(FARM, C_[0] + x, y, C_[2] + z);

// ---------------- emus ----------------
const ES = 1.0; // emu card scale: ~1.7 m tall
/** one emu card; vel = world motion (picks side vs front view and the mirror) */
const bird = (out: Stage, c: Cam, i: number, p: V3, f: number, o: Partial<EmuPose> & { vel?: V3; scale?: number; noBlob?: boolean } = {}) => {
  const sc = (o.scale ?? ES) * (0.92 + 0.16 * hh(i, 21));
  let view: "front" | "side" = o.view ?? "front", mirror = false;
  if (o.vel) {
    const v = new THREE.Vector3(...o.vel), sx = v.dot(c.right), toCam = -v.dot(c.fwd);
    if (!o.view && Math.abs(sx) > Math.abs(toCam) * 0.6) view = "side";
    mirror = sx < 0;
  } else if (o.view === "side") mirror = hh(i, 4) < 0.5;
  const d = c.pos.distanceTo(new THREE.Vector3(p[0], p[1] + 0.9, p[2])) / sc;
  const [cw, ch, k] = tier(d), light = light2D(c, 0, mirror), blink = blinkAt(f, 400 + i);
  const pose: EmuPose = { view, phase: q(o.phase ?? 0, 12), run: q(o.run ?? 0, 4), plume: o.plume ?? i % 3, mood: o.mood ?? "calm",
    blink: blink > 0.7 ? 1 : 0, light, peck: q(o.peck ?? 0, 8), look: q(o.look ?? 0, 4) };
  out.places.push({ key: `E|${fkey(pose)}`, x: p[0], y: p[1], z: p[2], scale: sc, mirror, size: [cw, ch, k], draw: (pen) => emu(pen, pose) });
  if (!o.noBlob && p[1] > -0.05 && p[1] < 0.05 && d < 45) blob(out, c, [p[0], 0, p[2]], sc * 1.7);
};
/** grazing emu at p: slow pecks */
const grazer = (out: Stage, c: Cam, i: number, p: V3, f: number, o: Partial<EmuPose> = {}) => {
  const ph = ((f * 0.02 + hh(i, 3)) % 1), peck = Math.max(0, Math.sin(ph * Math.PI * 2)) ** 2 * (hh(i, 8) < 0.6 ? 1 : 0);
  bird(out, c, i, p, f, { view: hh(i, 6) < 0.5 ? "side" : "front", peck, ...o });
};
/** emu running from a to b starting at f0 for dur frames (sprint), then stopping */
const runner = (out: Stage, c: Cam, i: number, f: number, a: V3, b: V3, f0: number, dur: number, run = 1, o: Partial<EmuPose> = {}) => {
  if (f < f0) { grazer(out, c, i, a, f, o); return; }
  const u = clamp01((f - f0) / dur), p: V3 = [a[0] + (b[0] - a[0]) * u, 0, a[2] + (b[2] - a[2]) * u], moving = u < 1;
  bird(out, c, i, p, f, { run: moving ? run : 0, phase: moving ? ((f - f0) * (0.07 + 0.08 * run) + hh(i, 2)) % 1 : 0, mood: moving ? "alarm" : "calm",
    vel: moving ? [b[0] - a[0], 0, b[2] - a[2]] : undefined, ...o });
};
/** a flock grazing around a centre, scattering radially at t0 */
const flock = (out: Stage, c: Cam, f: number, ctr: V3, n: number, r: number, t0: number, i0 = 0, far = 22) => {
  for (let k = 0; k < n; k++) {
    const i = i0 + k, ang = k * 2.39996, rr = r * Math.sqrt(hh(i, 1)), a: V3 = [ctr[0] + Math.cos(ang) * rr, 0, ctr[2] + Math.sin(ang) * rr * 0.8];
    const out_: V3 = [ctr[0] + Math.cos(ang) * (rr + far), 0, ctr[2] + Math.sin(ang) * (rr + far) * 0.8];
    runner(out, c, i, f, a, out_, t0 + Math.floor(hh(i, 5) * 6), 50 + Math.floor(hh(i, 7) * 25));
  }
};
const flash = (out: Stage, f: number, p: V3, f0: number, size = 0.7) => {
  const d = f - f0; if (d < 0 || d > 3) return;
  const t = q(d / 3, 3); fx(out, `burst|${t}`, 500, 500, (pn) => fxBurst(pn, t, "#fff1a8", 9, 30, 220), p, size, size, { soft: false });
};

export const stageAt = (id: number, f: number, c: Cam): Stage => {
  const out: Stage = { places: [], fx: [] };
  switch (id) {
    case 1: { // the proud little army at its gun
      const proud = f < fr(4.2);
      person(out, c, MER, cp(-0.9, 0.5), f, { fo: { expr: proud ? "grin" : "stern", look: 0.4, facing: 1 } });
      person(out, c, G0, cp(0.4, 0.9), f, { fo: { expr: "stern", look: -0.3 } });
      person(out, c, G1, cp(1.3, 0.5), f, { fo: { expr: "smile_closed", look: -0.5, facing: -1 } });
      break;
    }
    case 2: { // "And they lost." three faces fall
      const lost = f >= fr(T.lost);
      person(out, c, MER, cp(-0.6, 0.6), f, { fo: { expr: lost ? "shock" : "grin", look: 0 } });
      person(out, c, G0, cp(0.25, 0.45), f, { fo: { expr: lost ? "pained" : "smile", look: 0.2 } });
      person(out, c, G1, cp(1.05, 0.6), f, { fo: { expr: lost ? "nervous" : "smile_closed", look: -0.3 } });
      break;
    }
    case 3: { // heads pop out of the wheat
      for (let k = 0; k < 46; k++) {
        const x = -10 + 18 * hh(k, 1), z = -6.5 - 9 * hh(k, 2), t0 = fr(5.79) + Math.floor(k * 0.55);
        const u = easeOut((f - t0) / 6), y = -1.25 + 1.25 * u + (u >= 1 ? 0.02 * Math.sin(f * 0.3 + k) : 0);
        if (f < t0) continue;
        bird(out, c, k, [x, y, z], f, { view: "front", mood: f >= fr(T.birds) ? "stare" : "calm", look: hh(k, 3) - 0.5, noBlob: true });
      }
      break;
    }
    case 4: { // the soldier-settler and his farm
      person(out, c, S0, add(FARM, -9.6, 0, -6), f, { fo: { expr: f >= fr(10.9) ? "grin" : "smile", look: -0.3, wave: f >= fr(9.7) && f < fr(10.6) ? q(0.5 + 0.5 * Math.sin(f * 0.35), 4) : undefined } });
      break;
    }
    case 5: { // the price board crashes
      const crash = f >= fr(T.crashed);
      person(out, c, S1, add(FARM, BOARD[0] + 0.55, 0, BOARD[2] + 0.75), f, { fo: { expr: crash ? "shock" : f >= fr(12.2) ? "nervous" : "neutral", look: -0.7, facing: -1, headTilt: crash ? -6 : 0 } });
      break;
    }
    case 6: { // twenty thousand emus come over the horizon and eat the wheat
      for (let k = 0; k < 90; k++) {
        const x = -40 + 80 * hh(k, 4), z1 = -6 - 34 * hh(k, 5), z0 = z1 - 60 - 30 * hh(k, 6), t0 = fr(13.92) + Math.floor(hh(k, 7) * 20);
        const u = clamp01((f - t0) / (fr(15.8) - t0)), p: V3 = [x, 0, z0 + (z1 - z0) * u];
        if (u < 1) bird(out, c, k, p, f, { view: "side", run: 0.25, phase: ((f - t0) * 0.06 + hh(k, 2)) % 1, vel: [0.2, 0, 1] });
        else grazer(out, c, k, p, f, { peck: f >= fr(T.eat) ? 0.6 + 0.4 * Math.sin(f * 0.4 + k) : 0 });
      }
      // a close one eating, for the push-in
      bird(out, c, 200, add(FARM, -1, 0, -7), f, { view: "side", peck: f >= fr(T.eat) ? q(0.5 + 0.5 * Math.sin(f * 0.5), 6) : 0, mood: "smug" });
      break;
    }
    case 7: { // the farmers at the Defence door
      person(out, c, CL, add(HQ, 0.1, 0, 0.35), f, { fo: { expr: "stern", look: 0 } });
      person(out, c, S0, add(HQ, -1.4, 0, 1.8), f, { fo: { expr: "nervous", look: 0.6, facing: 1, wave: q(0.4 + 0.3 * Math.sin(f * 0.5), 4) } });
      person(out, c, S1, add(HQ, 1.5, 0, 1.6), f, { fo: { expr: "pained", look: -0.6, facing: -1 } });
      person(out, c, S2, add(HQ, -0.2, 0, 2.6), f, { fo: { expr: "nervous", look: 0.2, wave: q(0.5 + 0.4 * Math.sin(f * 0.6 + 1), 4) } });
      break;
    }
    case 8: { // Meredith, two soldiers, two guns, ten thousand bullets
      if (f >= fr(19.35)) person(out, c, MER, cp(-2.4, 0.4), f, { fo: { expr: f >= fr(T.meredith) ? "grin" : "stern", look: 0.3, wave: f >= fr(T.meredith) && f < fr(20.3) ? 0.9 : undefined } });
      if (f >= fr(20.4)) { person(out, c, G0, cp(0.1, -0.7), f, { fo: { expr: "stern", look: -0.2 } }); person(out, c, G1, cp(1.1, -0.8), f, { fo: { expr: "grin", look: -0.4 } }); }
      break;
    }
    case 9: person(out, c, MER, cp(-2.4, 0.4), f, { fo: { expr: "grin", look: 0.5, facing: 1, wave: 0.8 } }); break;
    case 10: { // "The emus are huge. They can't even fly." one emu, low angle, then a sad little hop
      if (f < fr(25.95)) bird(out, c, 7, add(FARM, 0, 0, -3), f, { view: "front", mood: "stare", scale: 1.05, look: 0 });
      else { const t = (f - fr(26.3)) / 10, hop = t > 0 && t < 1 ? 0.25 * Math.sin(t * Math.PI) : 0; bird(out, c, 7, add(FARM, 0, hop, -3), f, { view: "side", mood: "calm", scale: 1.05, noBlob: hop > 0 }); blob(out, c, add(FARM, 0, 0, -3), 1.6); }
      break;
    }
    case 11: { // Day one: the gun, fifty emus far away; "open fire"
      person(out, c, G0, cp(0.15, 0.95), f, { fo: { expr: "stern", look: -0.2 } });
      person(out, c, MER, cp(-0.9, 1.1), f, { fo: { expr: f >= fr(T.fire) ? "grin" : "stern", look: -0.4, wave: f >= fr(29.8) ? 1 : undefined } });
      for (let k = 0; k < 50; k++) { const a = k * 2.39996, r = 6 * Math.sqrt(hh(k, 1)), p: V3 = [FLOCK[0] + Math.cos(a) * r, 0, FLOCK[2] + Math.sin(a) * r * 0.7]; grazer(out, c, k, p, f); }
      for (let n = 0; n < 4; n++) flash(out, f, cp(0.68, -0.5, 0.42), fr(T.fire) + n * 3, 0.6);
      break;
    }
    case 12: flock(out, c, f, add(FARM, FLOCK[0], 0, FLOCK[2]), 50, 6, fr(30.67) - 6, 0, 18); break;
    case 13: { // Day two: a thousand emus walk into the ambush
      person(out, c, G0, add(DAM, -1.9, 0, 1.2), f, { fo: { expr: "stern", look: 0.3 } });
      person(out, c, G1, add(DAM, -0.9, 0, 1.5), f, { fo: { expr: "grin", look: 0.4 } });
      for (let k = 0; k < 120; k++) {
        const lane = (k % 4) - 1.5, s = ((f - fr(33.39)) * 0.035 + k * 0.45) , z = -34 + s, x = 8 + lane * 1.1 + 0.4 * Math.sin(k);
        if (z > -3) continue;
        bird(out, c, k, add(DAM, x, 0, z), f, { view: "front", run: 0.2, phase: ((f * 0.05 + hh(k, 1)) % 1), vel: [0, 0, 1], mood: "calm" });
      }
      break;
    }
    case 14: { // the gun fires twelve times... and jams
      const jam = f >= fr(T.jams);
      person(out, c, G0, add(DAM, -0.6, 0, 0.9), f, { fo: { expr: jam ? "dazed" : f >= GUN_FLASHES[0] ? "stern" : "grin", look: -0.1 } });
      if (!jam) for (const g of GUN_FLASHES) flash(out, f, add(DAM, 0, 1.04, -0.42), g, 0.5);
      if (jam && f < fr(T.jams) + 26) { const t = q((f - fr(T.jams)) / 26, 26); fx(out, `puff|${t}`, 300, 300, (p) => fxPuff(p, t), add(DAM, 0, 1.15, 0.4), 0.9, 0.9, { soft: true }); }
      for (let k = 0; k < 24; k++) { const a: V3 = add(DAM, 6 + 4 * hh(k, 1), 0, -8 - 6 * hh(k, 2)), ang = -0.4 + 3.9 * hh(k, 3), b: V3 = [a[0] + Math.cos(ang) * 20, 0, a[2] - Math.abs(Math.sin(ang)) * 14]; runner(out, c, k, f, a, b, fr(37.4) + k, 40); }
      break;
    }
    case 15: { // Meredith bolts the gun on the truck
      const u = clamp01((f - fr(41.4)) / 20), tx = C_[0] + 9 + 6 * u * u;
      person(out, c, MER, cp(8.3, 2.2), f, { fo: { expr: f >= fr(T.chase) ? "grin" : "stern", look: 0.6, facing: 1, wave: f < fr(41.2) ? q(0.5 + 0.5 * Math.sin(f * 0.9), 4) : undefined } });
      out.places.push(card(c, G1, add(FARM, tx - 1.0, 0.92, C_[2] + 1), f, { fo: { expr: "grin", look: 0.3 } }));
      break;
    }
    case 16: { // the chase on the bumpy field
      const tc = chaseTruck(f), tx = PLAIN[0] + tc.x, bumpy = f >= fr(T.bumpy);
      out.places.push(card(c, G0, [tx - 1.0, 0.92 + 0.08 * Math.abs(Math.sin(f * 1.7)), PLAIN[2]], f, { roll: 0.18 * Math.sin(f * 0.9), fo: { expr: bumpy ? "dazed" : "stern", look: 0.6, facing: 1, headTilt: 10 * Math.sin(f * 1.3) } }));
      for (let k = 0; k < 18; k++) {
        const x0 = 5 + k * 1.2 + 2 * hh(k, 1), z = -3.5 + 5 * hh(k, 2);
        bird(out, c, k, [PLAIN[0] + x0 + emuChaseX(f), 0, PLAIN[2] + z], f, { view: "side", run: 1, phase: ((f * 0.16) + hh(k, 3)) % 1, vel: [1, 0, 0], mood: "smug" });
      }
      break;
    }
    case 17: { // "Wait, how do you lose a war to a bird that can't fly?"
      person(out, c, MER, add(PLAIN, 57.9, 0, 0.3), f, { fo: { expr: "pained", look: -0.5, facing: -1 } });
      const u = clamp01((f - fr(48.6)) / 40), p: V3 = add(PLAIN, 55.4 + 1.3 * u, 0, -0.6);
      bird(out, c, 3, p, f, { view: u < 1 ? "side" : "front", vel: u < 1 ? [1, 0, 0] : undefined, run: u < 1 ? 0.2 : 0, phase: (f * 0.06) % 1, mood: u >= 1 ? "smug" : "calm", look: 0.6 });
      break;
    }
    case 18: { // the backyard: run at the chickens, they scatter twenty ways
      const runU = clamp01((f - fr(T.runAt)) / 26), kx = 2.6 - 2.2 * runU, kz = 2.4 - 1.9 * runU;
      if (runU > 0 && runU < 1) out.places.push(card(c, KID, add(YARD, kx, 0, kz), f, { side: true, mirror: true, so: { mode: "march", phase: (f / 10) % 1, expr: "grin", stride: 1.1 } }));
      else out.places.push(card(c, KID, add(YARD, kx, 0, kz), f, { fo: { expr: runU >= 1 ? "dazed" : "grin", look: -0.4, wave: runU >= 1 ? undefined : 0.6 } }));
      blob(out, c, add(YARD, kx, 0, kz));
      for (let k = 0; k < 20; k++) {
        const ang = k * 2.39996, r0 = 0.3 + 0.75 * Math.sqrt(hh(k, 1)), a: V3 = add(YARD, Math.cos(ang) * r0, 0, -0.5 + Math.sin(ang) * r0 * 0.7);
        const u = clamp01((f - fr(T.noGroup) - (k % 5)) / 40), dist = 1.6 + 2.2 * hh(k, 2), p: V3 = [a[0] + Math.cos(ang) * dist * easeOut(u), 0, a[2] + Math.sin(ang) * dist * easeOut(u) * 0.8];
        const vx = Math.cos(ang) * c.right.x + Math.sin(ang) * c.right.z, mirror = u > 0 && u < 1 ? vx < 0 : hh(k, 4) < 0.5, moving = u > 0 && u < 1;
        const ph = q(((f * 0.2) + hh(k, 5)) % 1, 8), flap = moving ? q(Math.abs(Math.sin(f * 0.8 + k)), 4) : 0, sc = 0.55;
        const d = c.pos.distanceTo(new THREE.Vector3(...p)) / sc, [cw, ch, kk] = tier(d * 0.6), light = light2D(c, 0, mirror), bl = blinkAt(f, 600 + k);
        const pose = { phase: moving ? ph : 0, run: moving ? 1 : 0, flap, blink: bl > 0.7 ? 1 : 0, light, brown: k % 3 === 0 };
        out.places.push({ key: `C|${fkey(pose)}`, x: p[0], y: p[1], z: p[2], scale: sc, mirror, size: [cw, ch, kk], draw: (pen) => chicken(pen, pose) });
        blob(out, c, p, sc * 1.6);
      }
      break;
    }
    case 19: { // the lookout on the termite mound; the guns come out; the flock scatters
      const alarm = f >= fr(61.6);
      bird(out, c, 99, add(FARM, MOUND[0], 2.0, MOUND[2]), f, { plume: 3, view: "front", mood: alarm ? "alarm" : "stare", look: alarm ? 0.8 : q(Math.sin(f * 0.05), 4), noBlob: true, scale: 1.05 });
      flock(out, c, f, add(FARM, MOUND[0] + 2, 0, MOUND[2] - 3.5), 36, 6, fr(T.scattered) - 4, 100, 20);
      if (f >= fr(T.gunsOut) - 3 && f < fr(62.3)) person(out, c, G0, add(FARM, MOUND[0] + 3.4, 0, MOUND[2] + 3.0), f, { fo: { expr: "grin", look: -0.6, facing: -1, wave: 1 } });
      break;
    }
    case 20: { // sunset: the army goes home; the emus watch
      for (let k = 0; k < 7; k++) bird(out, c, 300 + k, cp(10 + k * 1.6, -14 - (k % 2) * 1.2), f, { view: "front", mood: "smug", look: -0.4 });
      break;
    }
    case 21: { // Meredith, grudging respect, salutes the emus
      person(out, c, MER, cp(-5, -0.4), f, { fo: { expr: f >= fr(T.tough) ? "smile_closed" : "stern", look: -0.5, facing: -1, wave: f >= fr(T.tough) ? 1 : undefined } });
      for (let k = 0; k < 9; k++) bird(out, c, 320 + k, cp(-8 + k * 1.3, -7 - (k % 3) * 1.1), f, { view: "front", mood: "smug", look: 0.3 });
      break;
    }
    case 22: { // the coat of arms; one emu in front, very pleased with itself
      bird(out, c, 5, add(ARMS, 0.9, 0, 1.2), f, { view: "front", mood: "smug", look: f >= fr(T.isnt) ? 0 : -0.6, scale: 0.9 });
      break;
    }
  }
  return out;
};
void smooth; void HOUSE;
