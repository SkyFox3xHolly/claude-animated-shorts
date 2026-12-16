// Rabbits and ducks drawn with the engine's Pen in the cast's style: flat fills, plum ink (#241726) outline
// thicker on the shadow side, bean shapes, the same dot eyes and simple mouths as the people. 600 x 600 canvas,
// feet at y 560, centred on x 300.
import { Pen, INK, mul } from "../bridge/toon";
type P2 = [number, number];
const rad = (d: number) => (d * Math.PI) / 180;
const blob = (cx: number, cy: number, rx: number, ry: number, n = 40, wob = 0, seed = 0): P2[] => {
  const pts: P2[] = [];
  for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, w = 1 + wob * Math.sin(a * 3 + seed); pts.push([cx + rx * Math.cos(a) * w, cy + ry * Math.sin(a) * w]); }
  return pts;
};
export const FUR = [
  { base: "#f4f1ea", belly: "#ffffff", inner: "#f2a4b0" },   // white
  { base: "#b9a48a", belly: "#ece2d0", inner: "#e89aa6" },   // sandy
  { base: "#8c7a6c", belly: "#d8cfc2", inner: "#e0909c" },   // grey-brown
  { base: "#d8b48a", belly: "#f6ead6", inner: "#f0a0aa" },   // tan
  { base: "#5e5458", belly: "#cfc6c6", inner: "#d88a96" },   // dark
];
export type RabbitPose = { view: "front" | "side"; hop: number; fur: number; mood?: "cute" | "hungry" | "angry"; blink?: number; light?: number; look?: number };
/** a rabbit; hop 0..1 = one bound (0 = crouched on the ground, 0.5 = stretched in the air) */
export const rabbit = (p: Pen, o: RabbitPose) => {
  const F = FUR[o.fur % FUR.length], sh = mul(F.base, [0.72, 0.7, 0.82]);
  const air = Math.sin(o.hop * Math.PI), lift = 70 * air, str = 1 + 0.22 * air, sq = 1 - 0.12 * air;
  const light = o.light ?? -2.1, ow = 13;
  p.ol = ow;
  // contact shadow handled by the stage; body y
  if (o.view === "front") {
    const by = 430 - lift, hx = 300, hy = by - 120 * sq;
    // ears (behind head), tilting with the bound
    const ea = rad(10 + 12 * air);
    for (const s of [-1, 1]) {
      const ex = hx + s * 42, ey = hy - 70;
      const ear: P2[] = blob(0, 0, 26, 92, 30).map(([x, y]) => [ex + x * Math.cos(s * ea) - (y - 60) * Math.sin(s * ea), ey + x * Math.sin(s * ea) + (y - 60) * Math.cos(s * ea) - 30] as P2);
      p.shadedFill(ear, F.base, sh, light, 90);
      p.poly(ear, null, ow);
      const inn: P2[] = blob(0, 0, 12, 66, 24).map(([x, y]) => [ex + x * Math.cos(s * ea) - (y - 60) * Math.sin(s * ea), ey + x * Math.sin(s * ea) + (y - 60) * Math.cos(s * ea) - 22] as P2);
      p.poly(inn, F.inner, 0);
    }
    // body
    const body = blob(300, by, 112 / str, 118 * str, 44, 0.02);
    p.shadedFill(body, F.base, sh, light, 130); p.poly(body, null, ow);
    p.poly(blob(300, by + 22 * str, 62 / str, 76 * str, 30), F.belly, 0);
    // feet
    for (const s of [-1, 1]) { const f = blob(300 + s * 58, by + 112 * str + 8, 40, 20, 24); p.shadedFill(f, F.base, sh, light, 40); p.poly(f, null, ow * 0.8); }
    // head
    const head = blob(hx, hy, 98, 84, 44, 0.015);
    p.shadedFill(head, F.base, sh, light, 110); p.poly(head, null, ow);
    // face: same language as the people (dot eyes, simple mouth), cheeks + nose + whiskers
    const lk = (o.look ?? 0) * 10, ey = hy - 6, lid = o.blink ?? 0;
    for (const s of [-1, 1]) {
      if (lid > 0.7) p.stroke([[hx + s * 32 - 9 + lk, ey], [hx + s * 32 + 9 + lk, ey]], 7);
      else if (o.mood === "angry") { p.dot(hx + s * 32 + lk, ey + 2, 11); p.stroke([[hx + s * 50, ey - 24], [hx + s * 18, ey - 14]], 8); }
      else { p.dot(hx + s * 32 + lk, ey, o.mood === "hungry" ? 13 : 11); if (o.mood === "hungry") p.dot(hx + s * 32 + lk - 3, ey - 4, 3.5, "#ffffff"); }
    }
    p.ell(hx + lk * 0.5, hy + 24, 11, 8, "#e8798c", 5);
    p.stroke([[hx + lk * 0.5, hy + 32], [hx + lk * 0.5, hy + 40]], 5);
    if (o.mood === "hungry") p.ell(hx + lk * 0.5, hy + 52, 13, 15, "#7a2a3a", 6);
    else p.arc(hx + lk * 0.5, hy + 40, 16, 10, 20, 160, 5);
    for (const s of [-1, 1]) for (const k of [-1, 1]) p.stroke([[hx + s * 30, hy + 30 + k * 6], [hx + s * 78, hy + 26 + k * 14]], 3.5);
  } else {
    // side view, facing +x (mirror the card for -x); stretched when airborne
    const by = 430 - lift, rot = rad(-14 * Math.sin(o.hop * Math.PI * 2) * (air > 0.05 ? 1 : 0));
    const R = (pts: P2[]): P2[] => pts.map(([x, y]) => [300 + (x - 300) * Math.cos(rot) - (y - by) * Math.sin(rot), by + (x - 300) * Math.sin(rot) + (y - by) * Math.cos(rot)]);
    // hind leg (big, back) + front paws
    const hind = R(blob(232 - 30 * air, by + 70 - 10 * air, 64 + 30 * air, 38, 26));
    p.shadedFill(hind, F.base, sh, light, 60); p.poly(hind, null, ow);
    const body = R(blob(290, by + 10, 132 * str, 96 * sq, 44, 0.02));
    p.shadedFill(body, F.base, sh, light, 130); p.poly(body, null, ow);
    p.poly(R(blob(300, by + 46, 80 * str, 40, 26)), F.belly, 0);
    const paw = R(blob(388 + 40 * air, by + 92 - 30 * air, 30, 16, 20));
    p.shadedFill(paw, F.base, sh, light, 30); p.poly(paw, null, ow * 0.8);
    // tail
    p.ell(...(R([[160 - 10 * air, by - 10]])[0]), 30, 28, F.belly, ow * 0.8);
    // head + ears (swept back in the air)
    const [hx, hy] = R([[410 + 10 * air, by - 70]])[0];
    for (const k of [0, 1]) {
      const ea = rad(-30 - 40 * air - k * 14), ex = hx - 20 - k * 16, ey = hy - 40;
      const ear: P2[] = blob(0, 0, 24, 88, 30).map(([x, y]) => [ex + x * Math.cos(ea) - (y - 70) * Math.sin(ea), ey + x * Math.sin(ea) + (y - 70) * Math.cos(ea)] as P2);
      p.shadedFill(ear, k ? sh : F.base, sh, light, 80); p.poly(ear, null, ow);
      if (!k) p.poly(blob(0, 0, 10, 60, 20).map(([x, y]) => [ex + x * Math.cos(ea) - (y - 70) * Math.sin(ea), ey + x * Math.sin(ea) + (y - 70) * Math.cos(ea)] as P2), F.inner, 0);
    }
    const head = blob(hx, hy, 86, 72, 40, 0.015);
    p.shadedFill(head, F.base, sh, light, 100); p.poly(head, null, ow);
    if ((o.blink ?? 0) > 0.7) p.stroke([[hx + 20, hy - 10], [hx + 40, hy - 10]], 7); else p.dot(hx + 30, hy - 10, 11);
    if (o.mood === "angry") p.stroke([[hx + 12, hy - 34], [hx + 46, hy - 26]], 8);
    p.ell(hx + 82, hy + 12, 10, 8, "#e8798c", 5);
    p.arc(hx + 66, hy + 30, 12, 8, 30, 150, 5);
    for (const k of [-1, 1]) p.stroke([[hx + 70, hy + 18 + k * 5], [hx + 120, hy + 12 + k * 14]], 3.5);
  }
};
/** mallard-ish duck, side view facing +x; flap 0..1 */
export const duck = (p: Pen, flap: number, quack: boolean, blink = 0, light = -2.1, female = false) => {
  const ow = 12, body = female ? "#b08a62" : "#e9e2d2", sh = mul(body, [0.72, 0.7, 0.82]);
  p.ol = ow;
  const b = blob(290, 430, 150, 82, 44);
  p.shadedFill(b, body, sh, light, 150); p.poly(b, null, ow);
  // wing
  const wa = rad(-35 * flap);
  const w: P2[] = blob(0, 0, 90, 40, 30).map(([x, y]) => [250 + x * Math.cos(wa) - y * Math.sin(wa), 410 + x * Math.sin(wa) + y * Math.cos(wa)] as P2);
  p.shadedFill(w, female ? "#8a6a4a" : "#a8a6a0", sh, light, 90); p.poly(w, null, ow);
  p.poly([[150, 420], [110, 380], [150, 400]], body, ow); // tail
  // neck + head
  const head = blob(420, 300, 62, 56, 36);
  p.poly([[380, 400], [400, 320], [450, 320], [440, 410]], female ? body : "#2f8a5a", 0);
  p.shadedFill(head, female ? body : "#2f8a5a", female ? sh : "#1f5a3a", light, 70); p.poly(head, null, ow);
  if (!female) p.stroke([[392, 352], [448, 352]], 10, "#f4f1ea");
  // bill (open when quacking)
  p.poly(quack ? [[470, 296], [540, 286], [474, 306]] : [[470, 296], [540, 300], [470, 312]], "#f0b030", 9);
  if (quack) p.poly([[472, 312], [534, 326], [470, 320]], "#f0b030", 9);
  if (blink > 0.7) p.stroke([[426, 288], [446, 288]], 6); else p.dot(436, 288, 9);
  // feet
  p.poly([[300, 510], [330, 545], [270, 545]], "#f0b030", 8);
};
/** sack of bread with a slice popping out, 400 x 400 */
export const breadBag = (p: Pen) => {
  p.poly([[110, 120], [290, 110], [320, 370], [80, 375]], "#e9d9b4", 10);
  p.stroke([[120, 150], [280, 140]], 6, "#c9b48a");
  p.poly([[160, 60], [250, 50], [262, 130], [150, 135]], "#d9a060", 9);
  p.poly([[172, 74], [240, 66], [248, 122], [164, 126]], "#f6e2b4", 0);
};
export const _i = INK;
