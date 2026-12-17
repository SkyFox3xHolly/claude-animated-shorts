// Who stands where, wearing what, doing what, frame by frame: the cast, the emus and the chickens as engine card sprites
// (bodyFront / bodySide from toon.ts, emu / chicken from critters.ts). Pure function of (shot, frame).
import * as THREE from "three";
import { Pen, bodyFront, bodySide, fxPuff, fxBurst, fxContact, Outfit, FrontOpts, SideOpts } from "../bridge/toon";
import { Place, FxPlace, Stage } from "../bridge/cast";
import { MEREDITH, GUNNER, SETTLER, CLERK, KIDNOW } from "./outfits";
import { emu, chicken, EmuPose } from "./critters";
import { FARM, DAM, PLAIN, HQ, YARD, ARMS, CAMP, HOUSE, BOARD, MOUND, FLOCK, V3, add, fr, T, clamp01, easeOut, smooth, emuChaseX, GUN_FLASHES, shotK } from "./story";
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
const grazer = (out: Stage, c: Cam, i: number, p: V3, f: number, o: Partial<EmuPose> & { scale?: number } = {}) => {
  const ph = ((f * 0.02 + hh(i, 3)) % 1), peck = Math.max(0, Math.sin(ph * Math.PI * 2)) ** 2 * (hh(i, 8) < 0.6 ? 1 : 0);
  bird(out, c, i, p, f, { view: hh(i, 6) < 0.5 ? "side" : "front", peck, ...o });
};
/** emu running from a to b starting at f0 for dur frames (sprint), then stopping */
const runner = (out: Stage, c: Cam, i: number, f: number, a: V3, b: V3, f0: number, dur: number, run = 1, o: Partial<EmuPose> & { scale?: number } = {}) => {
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

/** golden dust motes drifting in the light, a few metres in front of the lens (cheap: 16 soft sprites) */
const moteDraw = (p: Pen) => { const g = p.g, gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, "rgba(255,240,200,0.95)"); gr.addColorStop(0.35, "rgba(255,220,160,0.45)"); gr.addColorStop(1, "rgba(255,210,150,0)"); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); };
const motes = (out: Stage, c: Cam, f: number, n = 16) => {
  for (let i = 0; i < n; i++) {
    const d = 1.6 + 5 * hh(i, 31), sx = (hh(i, 32) - 0.5) * d * 0.7, sy = (hh(i, 33) - 0.5) * d * 1.1;
    const t = f / 30, dx = 0.15 * Math.sin(t * 0.6 + i), dy = 0.1 * Math.sin(t * 0.45 + i * 2) + ((t * 0.05 + hh(i, 34)) % 1) * 0.4;
    const p = c.pos.clone().addScaledVector(c.fwd, d).addScaledVector(c.right, sx + dx).addScaledVector(c.up, sy + dy);
    const sz = 0.02 + 0.03 * hh(i, 35);
    out.fx.push({ key: "mote", cw: 128, ch: 128, draw: moteDraw, x: p.x, y: p.y, z: p.z, w: sz * d, h: sz * d, soft: true });
  }
};

/** the black lookout: one huge black emu (the secret weapon), planted in most scenes before he is named */
const LOOK_SC = 1.28;
const lookout = (out: Stage, c: Cam, p: V3, f: number, o: Partial<EmuPose> & { vel?: V3; noBlob?: boolean; scale?: number } = {}) =>
  bird(out, c, 999, p, f, { plume: 3, view: "front", mood: "stare", scale: LOOK_SC / 1.0, ...o });
const MOUNDTOP = (y = 2.2): V3 => add(FARM, MOUND[0], y, MOUND[2]);
const scan = (f: number) => q(0.7 * Math.sin(f * 0.045), 4);

export const stageAt = (id: number, f: number, c: Cam): Stage => {
  const out: Stage = { places: [], fx: [] };
  const k = shotK(id);
  if (c.light !== "day" || ["farm", "invade", "day1", "chase"].includes(k)) motes(out, c, f, c.light === "day" ? 10 : 18);
  switch (k) {
    case "hook": { // the proud little army at its gun; the pan finds the lookout on his mound far away
      person(out, c, MER, cp(-0.9, 0.5), f, { fo: { expr: "grin", look: 0.4, facing: 1 } });
      person(out, c, G0, cp(0.4, 0.9), f, { fo: { expr: "stern", look: -0.3 } });
      person(out, c, G1, cp(1.3, 0.5), f, { fo: { expr: "smile_closed", look: -0.5, facing: -1 } });
      lookout(out, c, MOUNDTOP(), f, { look: scan(f), noBlob: true });
      for (let i = 0; i < 14; i++) grazer(out, c, 500 + i, add(FARM, FLOCK[0] + 6 * (hh(i, 1) - 0.5) * 2, 0, FLOCK[2] - 3 + 4 * hh(i, 2)), f);
      break;
    }
    case "tease": // backlit silhouette on the mound; he turns his head toward the camp
      lookout(out, c, MOUNDTOP(), f, { look: f >= fr(6.31) ? 0.75 : scan(f), mood: "stare", noBlob: true });
      break;
    case "faces": { // confident faces, then "way too late": a grain of doubt
      const late = f >= fr(T.late);
      person(out, c, MER, cp(-0.6, 0.6), f, { fo: { expr: late ? "nervous" : "grin", look: 0 } });
      person(out, c, G0, cp(0.25, 0.45), f, { fo: { expr: late ? "neutral" : "smile", look: 0.2 } });
      person(out, c, G1, cp(1.05, 0.6), f, { fo: { expr: late ? "nervous" : "smile_closed", look: -0.3 } });
      break;
    }
    case "farm": // the soldier-settler and his farm
      person(out, c, S0, add(FARM, -9.6, 0, -6), f, { fo: { expr: f >= fr(12.5) ? "grin" : "smile", look: -0.3, wave: f >= fr(12.4) && f < fr(13.3) ? q(0.5 + 0.5 * Math.sin(f * 0.35), 4) : undefined } });
      break;
    case "price": { // the price board crashes
      const crash = f >= fr(T.crashed);
      person(out, c, S1, add(FARM, BOARD[0] + 0.55, 0, BOARD[2] + 0.75), f, { fo: { expr: crash ? "shock" : f >= fr(14.45) ? "nervous" : "neutral", look: -0.7, facing: -1, headTilt: crash ? -6 : 0 } });
      break;
    }
    case "invade": { // the emus come over the horizon, the black one leading, and eat the wheat
      for (let i = 0; i < 90; i++) {
        const x = -40 + 80 * hh(i, 4), z1 = -6 - 34 * hh(i, 5), z0 = z1 - 60 - 30 * hh(i, 6), t0 = fr(16.14) + Math.floor(hh(i, 7) * 12);
        const u = clamp01((f - t0) / (fr(17.2) - t0)), p: V3 = [x, 0, z0 + (z1 - z0) * u];
        if (u < 1) bird(out, c, i, p, f, { view: "side", run: 0.25, phase: ((f - t0) * 0.06 + hh(i, 2)) % 1, vel: [0.2, 0, 1] });
        else grazer(out, c, i, p, f, { peck: f >= fr(T.eat) ? 0.6 + 0.4 * Math.sin(f * 0.4 + i) : 0 });
      }
      lookout(out, c, add(FARM, -6, 0, -14), f, { look: scan(f) });
      bird(out, c, 200, add(FARM, -1, 0, -3.0), f, { view: "front", mood: f >= fr(T.eat) ? "smug" : "stare", look: -0.3 });
      break;
    }
    case "hq": // the farmers at the Defence door
      person(out, c, CL, add(HQ, 0.1, 0, 0.35), f, { fo: { expr: "stern", look: 0 } });
      person(out, c, S0, add(HQ, -1.4, 0, 1.8), f, { fo: { expr: "nervous", look: 0.6, facing: 1, wave: q(0.4 + 0.3 * Math.sin(f * 0.5), 4) } });
      person(out, c, S1, add(HQ, 1.5, 0, 1.6), f, { fo: { expr: "pained", look: -0.6, facing: -1 } });
      person(out, c, S2, add(HQ, -0.2, 0, 2.6), f, { fo: { expr: "nervous", look: 0.2, wave: q(0.5 + 0.4 * Math.sin(f * 0.6 + 1), 4) } });
      break;
    case "army": // Meredith, two soldiers, two guns, ten thousand bullets
      if (f >= fr(20.8)) person(out, c, MER, cp(-2.4, 0.4), f, { fo: { expr: "grin", look: 0.3, wave: f >= fr(21.1) && f < fr(21.9) ? 0.9 : undefined } });
      if (f >= fr(21.9)) { person(out, c, G0, cp(0.1, -0.7), f, { fo: { expr: "stern", look: -0.2 } }); person(out, c, G1, cp(1.1, -0.8), f, { fo: { expr: "grin", look: -0.4 } }); }
      break;
    case "huge": { // one emu, low angle, then a sad little hop
      if (f < fr(26.4)) bird(out, c, 7, add(FARM, 0, 0, -3), f, { view: "front", mood: "stare", scale: 1.05, look: 0 });
      else { const t = (f - fr(26.6)) / 10, hop = t > 0 && t < 1 ? 0.25 * Math.sin(t * Math.PI) : 0; bird(out, c, 7, add(FARM, 0, hop, -3), f, { view: "side", mood: "calm", scale: 1.05, noBlob: hop > 0 }); blob(out, c, add(FARM, 0, 0, -3), 1.6); }
      break;
    }
    case "easy": person(out, c, MER, cp(-2.4, 0.4), f, { fo: { expr: "grin", look: 0.5, facing: 1, wave: 0.8 } }); break;
    case "day1": { // the gun, fifty emus, the lookout at the edge of the flock raising his head
      person(out, c, G0, cp(0.15, 0.95), f, { fo: { expr: "stern", look: -0.2 } });
      person(out, c, MER, cp(-0.9, 1.1), f, { fo: { expr: f >= fr(T.fire) ? "grin" : "stern", look: -0.4, wave: f >= fr(29.9) ? 1 : undefined } });
      for (let i = 0; i < 50; i++) { const a = i * 2.39996, r = 6 * Math.sqrt(hh(i, 1)), p: V3 = [FLOCK[0] + Math.cos(a) * r, 0, FLOCK[2] + Math.sin(a) * r * 0.7]; grazer(out, c, i, p, f); }
      lookout(out, c, [FLOCK[0] - 7, 0, FLOCK[2] + 1.5], f, { look: f >= fr(29.6) ? -0.8 : scan(f), mood: f >= fr(29.6) ? "alarm" : "stare" });
      for (let n = 0; n < 4; n++) flash(out, f, cp(0.68, -0.5, 0.42), fr(T.fire) + n * 3, 0.6);
      break;
    }
    case "scatter": // the shots land on empty ground: the flock is already gone
      flock(out, c, f, add(FARM, FLOCK[0], 0, FLOCK[2]), 50, 6, fr(30.73) - 22, 0, 30);
      for (let n = 0; n < 7; n++) { const t0 = fr(30.85) + n * 5, d = f - t0; if (d >= 0 && d < 22) { const t = q(d / 22, 22);
        fx(out, `puff|${t}`, 300, 300, (p) => fxPuff(p, t), add(FARM, FLOCK[0] - 3 + 6 * hh(n, 41), 0.7, FLOCK[2] - 2 + 4 * hh(n, 42)), 2.4, 2.4, { soft: true }); } }
      runner(out, c, 998, f, [FLOCK[0] - 7, 0, FLOCK[2] + 1.5], [FLOCK[0] - 26, 0, FLOCK[2] - 8], fr(30.73) - 16, 40, 1, { plume: 3, scale: LOOK_SC });
      break;
    case "day2": { // a thousand emus walk into the ambush
      person(out, c, G0, add(DAM, -1.9, 0, 1.2), f, { fo: { expr: "stern", look: 0.3 } });
      person(out, c, G1, add(DAM, -0.9, 0, 1.5), f, { fo: { expr: "grin", look: 0.4 } });
      for (let i = 0; i < 120; i++) {
        const lane = (i % 4) - 1.5, sd = ((f - fr(34.8)) * 0.035 + i * 0.45), z = -34 + sd, x = 8 + lane * 1.1 + 0.4 * Math.sin(i);
        if (z > -3) continue;
        bird(out, c, i, add(DAM, x, 0, z), f, { view: "front", run: 0.2, phase: ((f * 0.05 + hh(i, 1)) % 1), vel: [0, 0, 1], mood: "calm" });
      }
      lookout(out, c, add(DAM, 13.5, 0, -16), f, { look: -0.6 });
      break;
    }
    case "jam": { // the gun fires twelve times... and jams
      const jam = f >= fr(T.jams);
      person(out, c, G0, add(DAM, -0.6, 0, 0.9), f, { fo: { expr: jam ? "dazed" : f >= GUN_FLASHES[0] ? "stern" : "grin", look: -0.1 } });
      if (!jam) for (const g of GUN_FLASHES) flash(out, f, add(DAM, 0, 1.04, -0.42), g, 0.5);
      if (jam && f < fr(T.jams) + 26) { const t = q((f - fr(T.jams)) / 26, 26); fx(out, `puff|${t}`, 300, 300, (p) => fxPuff(p, t), add(DAM, 0, 1.15, 0.4), 0.9, 0.9, { soft: true }); }
      for (let i = 0; i < 24; i++) { const a: V3 = add(DAM, 6 + 4 * hh(i, 1), 0, -8 - 6 * hh(i, 2)), ang = -0.4 + 3.9 * hh(i, 3), b: V3 = [a[0] + Math.cos(ang) * 20, 0, a[2] - Math.abs(Math.sin(ang)) * 14]; runner(out, c, i, f, a, b, fr(37.5) + i, 40); }
      break;
    }
    case "bolt": { // Meredith bolts the gun on the truck
      const u = clamp01((f - fr(41.6)) / 20), tx = C_[0] + 9 + 6 * u * u;
      person(out, c, MER, cp(8.3, 2.2), f, { fo: { expr: f >= fr(41.0) ? "grin" : "stern", look: 0.6, facing: 1, wave: f < fr(41.3) ? q(0.5 + 0.5 * Math.sin(f * 0.9), 4) : undefined } });
      out.places.push(card(c, G1, add(FARM, tx - 1.0, 0.92, C_[2] + 1), f, { fo: { expr: "grin", look: 0.3 } }));
      break;
    }
    case "chase": { // the chase on the bumpy field: the black one in front, looking back, calm
      const tc = chaseTruck(f), tx = PLAIN[0] + tc.x, bumpy = f >= fr(T.bumpy);
      out.places.push(card(c, G0, [tx - 1.0, 0.92 + 0.08 * Math.abs(Math.sin(f * 1.7)), PLAIN[2]], f, { roll: 0.18 * Math.sin(f * 0.9), fo: { expr: bumpy ? "dazed" : "stern", look: 0.6, facing: 1, headTilt: 10 * Math.sin(f * 1.3) } }));
      for (let i = 0; i < 18; i++) {
        const x0 = -7 + i * 0.6 + 1.5 * hh(i, 1), z = -3.2 + 4.4 * hh(i, 2);
        bird(out, c, i, [PLAIN[0] + x0 + emuChaseX(f), 0, PLAIN[2] + z], f, { view: "side", run: 1, phase: ((f * 0.16) + hh(i, 3)) % 1, vel: [1, 0, 0], mood: "smug" });
      }
      bird(out, c, 997, [PLAIN[0] + 5 + emuChaseX(f), 0, PLAIN[2] - 0.5], f, { plume: 3, scale: LOOK_SC, view: "side", run: 1, phase: (f * 0.15) % 1, vel: [1, 0, 0], mood: "smug" });
      break;
    }
    case "wait": { // Meredith alone in the dust; the black emu strolls back and stares at him
      person(out, c, MER, add(PLAIN, 57.6, 0, 0.3), f, { fo: { expr: "pained", look: -0.5, facing: -1 } });
      const u = clamp01((f - fr(48.6)) / 40), p: V3 = add(PLAIN, 55.2 + 1.3 * u, 0, -0.6);
      bird(out, c, 996, p, f, { plume: 3, scale: LOOK_SC, view: u < 1 ? "side" : "front", vel: u < 1 ? [1, 0, 0] : undefined, run: u < 1 ? 0.2 : 0, phase: (f * 0.06) % 1, mood: u >= 1 ? "smug" : "calm", look: 0.6 });
      break;
    }
    case "yard": { // the backyard: one chicken sees the kid first, the whole group runs
      const runAt = fr(52.9), runU = clamp01((f - runAt) / 26), kx = 2.6 - 2.2 * runU, kz = 2.4 - 1.9 * runU;
      if (runU > 0 && runU < 1) out.places.push(card(c, KID, add(YARD, kx, 0, kz), f, { side: true, mirror: true, so: { mode: "march", phase: (f / 10) % 1, expr: "grin", stride: 1.1 } }));
      else out.places.push(card(c, KID, add(YARD, kx, 0, kz), f, { fo: { expr: runU >= 1 ? "dazed" : "grin", look: -0.4, wave: runU >= 1 ? undefined : 0.6 } }));
      blob(out, c, add(YARD, kx, 0, kz));
      const go = fr(T.runs) - 8;
      for (let i = 0; i < 20; i++) {
        const ang = i * 2.39996, r0 = 0.3 + 0.75 * Math.sqrt(hh(i, 1)), a: V3 = add(YARD, Math.cos(ang) * r0, 0, -0.5 + Math.sin(ang) * r0 * 0.7);
        const u = clamp01((f - go - (i % 5)) / 40), dist = 1.6 + 2.2 * hh(i, 2), p: V3 = [a[0] + Math.cos(ang) * dist * easeOut(u), 0, a[2] + Math.sin(ang) * dist * easeOut(u) * 0.8];
        const vx = Math.cos(ang) * c.right.x + Math.sin(ang) * c.right.z, mirror = u > 0 && u < 1 ? vx < 0 : hh(i, 4) < 0.5, moving = u > 0 && u < 1;
        const ph = q(((f * 0.2) + hh(i, 5)) % 1, 8), flap = moving ? q(Math.abs(Math.sin(f * 0.8 + i)), 4) : 0, sc = 0.55;
        const d = c.pos.distanceTo(new THREE.Vector3(...p)) / sc, [cw, ch, kk] = tier(d * 0.6), light = light2D(c, 0, mirror), bl = i === 0 && f >= fr(T.sees) - 4 && f < go ? 0 : blinkAt(f, 600 + i);
        const pose = { phase: moving ? ph : 0, run: moving ? 1 : 0, flap, blink: bl > 0.7 ? 1 : 0, light, brown: i % 3 === 0 };
        out.places.push({ key: `C|${fkey(pose)}`, x: p[0], y: p[1], z: p[2], scale: sc, mirror, size: [cw, ch, kk], draw: (pen) => chicken(pen, pose) });
        blob(out, c, p, sc * 1.6);
      }
      break;
    }
    case "reveal": // the lookout on the termite mound, the flock behind him; hero low angle on "standing guard"
      lookout(out, c, MOUNDTOP(), f, { look: scan(f), noBlob: true });
      for (let i = 0; i < 36; i++) { const a = i * 2.39996, r = 6 * Math.sqrt(hh(100 + i, 1)); grazer(out, c, 100 + i, add(FARM, MOUND[0] + 2 + Math.cos(a) * r, 0, MOUND[2] - 3.5 + Math.sin(a) * r * 0.8), f); }
      break;
    case "warn": { // a soldier pops up with a gun; the lookout calls; the flock scatters
      const alarm = f >= fr(T.gunsOut) + 6;
      lookout(out, c, MOUNDTOP(), f, { mood: alarm ? "alarm" : "stare", look: alarm ? 0.8 : 0.5, noBlob: true });
      flock(out, c, f, add(FARM, MOUND[0] + 2, 0, MOUND[2] - 3.5), 36, 6, fr(T.warned) + 4, 100, 20);
      if (f < fr(62.4)) person(out, c, G0, add(FARM, MOUND[0] + 3.4, 0, MOUND[2] + 3.0), f, { fo: { expr: "grin", look: -0.6, facing: -1, wave: 1 } });
      break;
    }
    case "home": // sunset: the army packs up; the emus line the ridge and watch it go
      person(out, c, G0, cp(1.0, 2.2), f, { fo: { expr: "pained", look: 0.2 } });
      person(out, c, G1, cp(2.1, 2.0), f, { fo: { expr: "dazed", look: -0.2 } });
      for (let i = 0; i < 7; i++) bird(out, c, 300 + i, cp(10 + i * 1.6, -14 - (i % 2) * 1.2), f, { view: "front", mood: "smug", look: -0.4 });
      lookout(out, c, cp(9.0, -12.5), f, { mood: "smug", look: -0.5 });
      break;
    case "quote": // Meredith, grudging respect, salutes the emus
      person(out, c, MER, cp(-5, -0.4), f, { fo: { expr: f >= fr(T.tough) ? "smile_closed" : "stern", look: -0.5, facing: -1, wave: f >= fr(T.tough) ? 1 : undefined } });
      for (let i = 0; i < 9; i++) bird(out, c, 320 + i, cp(-8 + i * 1.3, -7 - (i % 3) * 1.1), f, { view: "front", mood: "smug", look: 0.3 });
      break;
    case "andlook": // dusk, alone on the mound, he turns and looks straight at us
      lookout(out, c, MOUNDTOP(), f, { look: f >= fr(70.97) ? 0 : 0.7, mood: "stare", noBlob: true });
      break;
    case "arms": // the coat of arms; the lookout stands guard next to it... and winks on "watch"
      lookout(out, c, add(ARMS, 1.0, 0, 1.2), f, { scale: 0.95, look: f >= fr(76.4) ? 0 : 0.5, mood: f >= fr(T.watch) + 3 ? "wink" : f >= fr(76.4) ? "smug" : "stare" });
      break;
  }
  return out;
};
void smooth; void HOUSE; void T;
