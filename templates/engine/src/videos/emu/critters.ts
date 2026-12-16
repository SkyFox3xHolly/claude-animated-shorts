// Emus and chickens drawn with the engine's Pen in the cast's style: flat fills, plum ink (#241726) outline
// thicker on the shadow side, simple dot eyes like the people. Design canvas 600 x 1000, soles at y 975.
import { Pen, mul } from "../bridge/toon";
type P2 = [number, number];
const rad = (d: number) => (d * Math.PI) / 180;
const blob = (cx: number, cy: number, rx: number, ry: number, n = 40, wob = 0, seed = 0): P2[] => {
  const pts: P2[] = [];
  for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, w = 1 + wob * Math.sin(a * 3 + seed); pts.push([cx + rx * Math.cos(a) * w, cy + ry * Math.sin(a) * w]); }
  return pts;
};
/** shaggy feather outline: spiky points, longer at the bottom (the emu's hanging plumage) */
const shag = (cx: number, cy: number, rx: number, ry: number, n: number, seed: number, rot = 0): P2[] => {
  const pts: P2[] = [];
  for (let i = 0; i < n * 2; i++) {
    const a = (i / (n * 2)) * Math.PI * 2, low = Math.max(0, Math.sin(a)), spike = i % 2 ? 1 + 0.07 + 0.12 * low + 0.03 * Math.sin(i * 1.7 + seed) : 0.97;
    const x = rx * Math.cos(a) * spike, y = ry * Math.sin(a) * spike + (i % 2 ? 26 * low : 0);
    pts.push([cx + x * Math.cos(rot) - y * Math.sin(rot), cy + x * Math.sin(rot) + y * Math.cos(rot)]);
  }
  return pts;
};
const rotP = (pts: P2[], a: number, c: P2): P2[] => pts.map(([x, y]) => [c[0] + (x - c[0]) * Math.cos(a) - (y - c[1]) * Math.sin(a), c[1] + (x - c[0]) * Math.sin(a) + (y - c[1]) * Math.cos(a)]);

export const PLUME = [
  { base: "#7a644e", dark: "#4e3e30", neck: "#8696b4", skin: "#5c6a86" },   // brown
  { base: "#6c5e52", dark: "#3f352e", neck: "#7f8eaa", skin: "#56637e" },   // grey-brown
  { base: "#85704f", dark: "#574631", neck: "#8f9cb8", skin: "#66708c" },   // sandy
  { base: "#34302f", dark: "#1c1a1a", neck: "#6a7898", skin: "#4b5672" },   // the black-plumed lookout
];
export type EmuPose = {
  view: "front" | "side"; phase?: number; run?: number; plume?: number; mood?: "calm" | "stare" | "alarm" | "smug";
  blink?: number; light?: number; peck?: number; look?: number;
};
const LEG = "#7d7f8c", LEGD = "#5b5c68";
const foot = (p: Pen, x: number, y: number, dir: number, ow: number) => {
  for (const a of [-30, 0, 30]) p.stroke([[x, y], [x + dir * 46 * Math.cos(rad(a)), y + 6 + 10 * Math.sin(rad(a)) * 0.4]], 12, LEGD);
  p.stroke([[x, y], [x - dir * 20, y + 2]], 10, LEGD); void ow;
};
/** two-bone leg from hip to foot, knee (really the ankle) bending backwards = toward -dir */
const leg = (p: Pen, hip: P2, ft: P2, dir: number, back: boolean, L1 = 150, L2 = 170) => {
  const dx = ft[0] - hip[0], dy = ft[1] - hip[1], d = Math.min(Math.hypot(dx, dy), L1 + L2 - 1);
  const a = Math.atan2(dy, dx), c = Math.acos(Math.max(-1, Math.min(1, (L1 * L1 + d * d - L2 * L2) / (2 * L1 * d))));
  const ka = a + dir * c, knee: P2 = [hip[0] + L1 * Math.cos(ka), hip[1] + L1 * Math.sin(ka)];
  const col = back ? LEGD : LEG;
  p.line([hip, knee], col, 30); p.line([knee, ft], col, 20);
  p.dot(knee[0], knee[1], 15, col);
  foot(p, ft[0], ft[1], dir, 10);
};
const headFace = (p: Pen, hx: number, hy: number, o: EmuPose, C: typeof PLUME[0], side: boolean, ow: number) => {
  const sh = mul(C.neck, [0.75, 0.75, 0.85]), light = o.light ?? -2.1, lid = o.blink ?? 0, lk = (o.look ?? 0) * 8;
  const head = side ? blob(hx, hy, 64, 50, 36) : blob(hx, hy, 56, 54, 36);
  p.shadedFill(head, C.neck, sh, light, 60); p.poly(head, null, ow);
  // head fuzz
  p.poly(shag(hx - (side ? 8 : 0), hy - 34, side ? 44 : 40, 16, 7, 3), C.dark, ow * 0.6);
  if (side) {
    p.poly([[hx + 50, hy - 6], [hx + 108, hy + 4], [hx + 52, hy + 20]], "#3d3a3c", ow * 0.8);
    if (lid > 0.7) p.stroke([[hx + 6, hy - 10], [hx + 30, hy - 10]], 7);
    else { p.ell(hx + 18, hy - 10, 14, 14, "#c9772f", 4); p.dot(hx + 20, hy - 10, 7); }
    if (o.mood === "stare" || o.mood === "smug") p.stroke([[hx - 4, hy - 30], [hx + 34, hy - 24]], 7);
  } else {
    p.poly([[hx - 30, hy + 18], [hx + 30, hy + 18], [hx, hy + 52]], "#3d3a3c", ow * 0.8);
    for (const s of [-1, 1]) {
      if (lid > 0.7) p.stroke([[hx + s * 26 - 10, hy - 6], [hx + s * 26 + 10, hy - 6]], 7);
      else { p.ell(hx + s * 26 + lk, hy - 6, 15, 15, "#c9772f", 4); p.dot(hx + s * 26 + lk, hy - 6, o.mood === "alarm" ? 6 : 8); }
    }
    if (o.mood === "stare" || o.mood === "smug") for (const s of [-1, 1]) p.stroke([[hx + s * 46, hy - 32], [hx + s * 12, hy - 24]], 7);
    if (o.mood === "smug") p.arc(hx, hy + 30, 18, 8, 20, 160, 5);
  }
};
/** an emu: front (facing camera) or side (facing +x); run = 0 walking..1 sprinting, phase = gait 0..1 */
export const emu = (p: Pen, o: EmuPose) => {
  const C = PLUME[(o.plume ?? 0) % PLUME.length], sh = mul(C.base, [0.7, 0.68, 0.8]), light = o.light ?? -2.1, ow = 13;
  p.ol = ow;
  const ph = o.phase ?? 0, run = o.run ?? 0, peck = o.peck ?? 0;
  if (o.view === "front") {
    const bob = run * 18 * Math.abs(Math.sin(ph * Math.PI * 2)), by = 600 - bob;
    // legs
    for (const s of [-1, 1]) {
      const lift = run * Math.max(0, Math.sin((ph + (s > 0 ? 0.5 : 0)) * Math.PI * 2)) * 70;
      const hip: P2 = [300 + s * 60, by + 110], ft: P2 = [300 + s * 70, 960 - lift];
      p.line([hip, [hip[0] + s * 8, (hip[1] + ft[1]) / 2]], LEG, 30); p.line([[hip[0] + s * 8, (hip[1] + ft[1]) / 2], ft], LEG, 20);
      p.dot(hip[0] + s * 8, (hip[1] + ft[1]) / 2, 15, LEG);
      for (const a of [-40, 0, 40]) p.stroke([ft, [ft[0] + 40 * Math.sin(rad(a)), ft[1] + 16]], 12, LEGD);
    }
    // body
    const body = shag(300, by, 172, 150, 22, 1);
    p.shadedFill(body, C.base, sh, light, 190); p.poly(body, null, ow);
    for (let i = 0; i < 7; i++) p.stroke([[220 + i * 26, by - 60 + (i % 2) * 20], [212 + i * 26, by + 40 + (i % 3) * 14]], 6, C.dark);
    // neck (bends down when pecking)
    const hx = 300, hy = 260 + peck * 380, nb: P2 = [300, by - 110];
    p.line([nb, [300, (hy + nb[1]) / 2], [hx, hy + 30]], C.neck, 58);
    p.poly(shag(300, by - 120, 70, 34, 8, 2), C.dark, ow * 0.6);
    headFace(p, hx, hy, o, C, false, ow);
  } else {
    // side, facing +x. Body pitches forward with speed.
    const pitch = rad(-8 - 14 * run), bob = (run ? 26 : 8) * Math.abs(Math.sin(ph * Math.PI * 2)), cx = 280, by = 590 - bob;
    const hip: P2 = [cx + 10, by + 90];
    // far leg then body then near leg
    const stride = 90 + 120 * run;
    const footAt = (q: number): P2 => [hip[0] + stride * Math.cos(q * Math.PI * 2), 960 - Math.max(0, Math.sin(q * Math.PI * 2)) * (40 + 90 * run)];
    leg(p, [hip[0] - 10, hip[1] - 4], footAt(ph + 0.5), -1, true);
    const body = rotP(shag(cx, by, 190, 130, 22, 4), pitch, [cx, by]);
    p.shadedFill(body, C.base, sh, light, 190); p.poly(body, null, ow);
    for (let i = 0; i < 6; i++) p.stroke(rotP([[150 + i * 40, by - 40 + (i % 2) * 18], [130 + i * 40, by + 60]], pitch, [cx, by]), 6, C.dark);
    // neck: forward and lower when sprinting, down to the ground when pecking
    const nb = rotP([[cx + 150, by - 60]], pitch, [cx, by])[0];
    const hx = cx + 230 + 60 * run + 40 * peck, hy = 250 + 140 * run + 560 * peck;
    p.line([nb, [nb[0] + 40 + 30 * run, (nb[1] + hy) / 2 + 20 * run], [hx - 20, hy + 20]], C.neck, 54);
    p.poly(rotP(shag(nb[0] - 10, nb[1] - 10, 60, 40, 8, 6), pitch, nb), C.dark, ow * 0.6);
    leg(p, hip, footAt(ph), -1, false);
    headFace(p, hx, hy, o, C, true, ow);
    // speed lines when sprinting
    if (run > 0.7) for (let i = 0; i < 3; i++) p.stroke([[40 - i * 10, by - 60 + i * 60], [-90 - i * 10, by - 60 + i * 60]], 9, "#f4efe2");
  }
};

/** a hen in a backyard, side view facing +x; run = scurrying, flap 0..1 */
export const chicken = (p: Pen, o: { phase: number; run: number; flap: number; blink?: number; light?: number; brown?: boolean }) => {
  const body = o.brown ? "#b86a3a" : "#f2efe6", sh = mul(body, [0.72, 0.7, 0.82]), light = o.light ?? -2.1, ow = 12;
  p.ol = ow;
  const by = 760 - o.run * 30 * Math.abs(Math.sin(o.phase * Math.PI * 2));
  for (const k of [0, 0.5]) { const q = (o.phase + k) * Math.PI * 2, fx = 300 + 40 * Math.cos(q) * o.run, fy = 960 - Math.max(0, Math.sin(q)) * 40 * o.run;
    p.line([[300, by + 90], [fx, fy]], "#e8a030", 14); for (const a of [-30, 0, 30]) p.stroke([[fx, fy], [fx + 30 * Math.cos(rad(a)), fy + 4]], 9, "#d08a20"); }
  const b = blob(290, by, 130, 104, 40);
  p.shadedFill(b, body, sh, light, 120); p.poly(b, null, ow);
  p.poly([[170, by - 20], [120, by - 110], [150, by - 60], [110, by - 70], [190, by + 10]], body, ow); // tail
  const wa = rad(-40 * o.flap);
  p.poly(rotP(blob(270, by + 10, 80, 42, 30), wa, [300, by - 10]), o.brown ? "#9a5228" : "#e2ddd0", ow);
  const hx = 400, hy = by - 120;
  const head = blob(hx, hy, 52, 50, 30); p.shadedFill(head, body, sh, light, 50); p.poly(head, null, ow);
  p.poly([[hx - 30, hy - 44], [hx - 18, hy - 80], [hx - 4, hy - 52], [hx + 10, hy - 84], [hx + 22, hy - 50], [hx + 30, hy - 36]], "#d8392e", ow * 0.8);
  p.poly([[hx + 46, hy - 4], [hx + 84, hy + 6], [hx + 46, hy + 16]], "#f0b030", 8);
  p.ell(hx + 40, hy + 34, 12, 18, "#d8392e", 6);
  if ((o.blink ?? 0) > 0.7) p.stroke([[hx + 8, hy - 8], [hx + 26, hy - 8]], 6); else p.dot(hx + 16, hy - 8, 9);
};
