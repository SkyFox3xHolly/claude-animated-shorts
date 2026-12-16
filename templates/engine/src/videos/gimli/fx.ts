// Our own flat FX sprites for the Gimli Glider, drawn with the engine's Pen (same ink, weights, flat fills).
import { Pen, INK, mul, bodyFront, bodySide, Outfit, Expr, FrontOpts, SideOpts } from "../bridge/toon";

type P2 = [number, number];
export const pop = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : 1 + 2.2 * (t - 1) ** 3 + 1.2 * (t - 1) ** 2);
const rad = (d: number) => (d * Math.PI) / 180;

/** iron weight with a label, 400 x 400: "LB" or "KG" */
export const fxWeight = (p: Pen, label: string, col = "#5a6070") => {
  p.poly([[70, 360], [330, 360], [290, 140], [110, 140]], col, 12);
  p.poly([[90, 350], [150, 350], [130, 160], [116, 160]], mul(col, [1.35, 1.35, 1.35]), 0);
  p.arc(200, 135, 60, 70, 180, 360, 22);
  const g = p.g; g.fillStyle = "#ffffff"; g.font = "bold 120px Arial, Helvetica, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
  g.lineWidth = 14; g.strokeStyle = INK; g.strokeText(label, 200, 268); g.fillText(label, 200, 268);
};
/** big red X, 300 x 300 */
export const fxCross = (p: Pen) => { p.line([[50, 50], [250, 250]], "#e23a2f", 36); p.line([[250, 50], [50, 250]], "#e23a2f", 36); };
/** green tick, 300 x 300 */
export const fxTick = (p: Pen) => p.line([[50, 160], [120, 230], [250, 60]], "#3fbf5a", 36);
/** round fuel gauge, 400 x 400; needle angle a (rad, 0 = up), cracked glass */
export const fxGauge = (p: Pen, a: number, crack = false, label = "FUEL") => {
  p.ell(200, 200, 170, 170, "#2a2f3c", 14);
  p.ell(200, 200, 140, 140, "#f4f1e6", 8);
  for (let k = -4; k <= 4; k++) { const b = rad(k * 25) - Math.PI / 2; p.stroke([[200 + 112 * Math.cos(b), 200 + 112 * Math.sin(b)], [200 + 132 * Math.cos(b), 200 + 132 * Math.sin(b)]], k % 2 ? 6 : 10); }
  p.ell(110, 120, 22, 22, "#e23a2f", 0);
  const g = p.g; g.fillStyle = INK; g.font = "bold 40px Arial, Helvetica, sans-serif"; g.textAlign = "center"; g.fillText(label, 200, 290);
  g.font = "bold 46px Arial, Helvetica, sans-serif"; g.fillText("E", 95, 215); g.fillText("F", 305, 215);
  p.line([[200, 200], [200 + 110 * Math.sin(a), 200 - 110 * Math.cos(a)]], "#e23a2f", 14);
  p.ell(200, 200, 18, 18, INK, 0);
  if (crack) { p.stroke([[150, 80], [190, 150], [170, 190], [230, 240], [210, 300]], 7, "#ffffff"); p.stroke([[190, 150], [250, 120]], 6, "#ffffff"); p.stroke([[150, 80], [190, 150], [170, 190], [230, 240], [210, 300]], 3); }
};
/** clipboard with scribbled sums, 400 x 520 */
export const fxClipboard = (p: Pen, lines = 5) => {
  p.poly([[40, 60], [360, 60], [360, 500], [40, 500]], "#b0773c", 12);
  p.poly([[70, 100], [330, 100], [330, 470], [70, 470]], "#fbf6e8", 8);
  p.poly([[140, 40], [260, 40], [260, 90], [140, 90]], "#c9ccd2", 8);
  const g = p.g; g.fillStyle = INK; g.font = "bold 44px 'Comic Sans MS', 'Arial', sans-serif"; g.textAlign = "left";
  const rows = ["4917 L", "x 1.77", "= 8703", "22300?", "OK!"];
  for (let i = 0; i < Math.min(lines, rows.length); i++) g.fillText(rows[i], 100, 160 + i * 66);
  if (lines >= 3) p.stroke([[96, 252], [300, 252]], 6);
};
/** the dipstick: long thin pole with depth marks, 120 x 1000 */
export const fxStick = (p: Pen) => {
  p.poly([[44, 20], [76, 20], [76, 980], [44, 980]], "#d9dde2", 9);
  for (let y = 80; y < 940; y += 70) p.stroke([[44, y], [70, y]], 7);
};
/** fuel tank cut-away, 400 x 300; fill k 0..1 */
export const fxTank = (p: Pen, k: number) => {
  p.poly([[30, 60], [370, 60], [370, 260], [30, 260]], "#e8e6e0", 12);
  const top = 260 - 190 * k; p.poly([[42, top], [358, top], [358, 250], [42, 250]], "#f0a32c", 0);
  for (let i = 0; i < 4; i++) p.stroke([[30, 60 + i * 50 + 50], [60, 60 + i * 50 + 50]], 6);
  p.poly([[30, 60], [370, 60], [370, 260], [30, 260]], null, 12);
  p.stroke([[30, 160], [370, 160]], 5, "#e23a2f");
};
/** red warning lamp with rays, 400 x 400; on = blink state */
export const fxAlarm = (p: Pen, on: boolean) => {
  if (on) for (let k = 0; k < 10; k++) { const b = rad(k * 36); p.line([[200 + 120 * Math.cos(b), 200 + 120 * Math.sin(b)], [200 + 185 * Math.cos(b), 200 + 185 * Math.sin(b)]], "#ffd34a", 18); }
  p.ell(200, 200, 100, 100, on ? "#ff3a2a" : "#7a2a2a", 12);
  p.ell(170, 168, 34, 26, on ? "#ffb4a8" : "#9a4a4a", 0);
};
/** "!" mark, 160 x 300 */
export const fxBang = (p: Pen) => { p.poly([[50, 20], [120, 20], [100, 200], [70, 200]], "#d42f2f", 9); p.ell(85, 255, 26, 26, "#d42f2f", 9); };
/** "?" mark, 200 x 300 */
export const fxQuestion = (p: Pen) => {
  p.line([[50, 90], [60, 50], [100, 30], [145, 45], [155, 90], [130, 125], [100, 150], [100, 190]], "#2f6ab0", 34);
  p.ell(100, 255, 24, 24, "#2f6ab0", 9);
};
/** grey-white smoke puff for engines, 300 x 300 */
export const fxSmoke = (p: Pen, t: number) => {
  for (let i = 0; i < 6; i++) {
    const a = rad(150 + i * 50), d = 30 + 80 * t, r = (38 + 18 * (i % 2)) * (1 - 0.5 * t);
    p.ell(150 + d * Math.cos(a), 160 + d * 0.6 * Math.sin(a), r, r * 0.85, `rgba(120,118,128,${(0.95 * (1 - t)).toFixed(3)})`, 0);
  }
};
/** sparkle star, 300 x 300 */
export const fxSparkle = (p: Pen, t: number) => {
  const s = Math.sin(Math.min(1, t) * Math.PI), pts: P2[] = [];
  for (let k = 0; k < 8; k++) { const r = k % 2 ? 22 * s : 130 * s, b = rad(k * 45); pts.push([150 + r * Math.cos(b), 150 + r * Math.sin(b)]); }
  if (s > 0.02) p.poly(pts, "#fff7c8", 6);
};
/** thought bubble with a little sailplane inside, 600 x 500 */
export const fxThought = (p: Pen, t: number) => {
  p.ell(80, 460, 18, 14, "#ffffff", 6); p.ell(130, 420, 28, 22, "#ffffff", 7);
  const pts: P2[] = []; for (let k = 0; k < 14; k++) { const b = (k / 14) * Math.PI * 2, r = 1 + 0.12 * Math.cos(k * 3.1); pts.push([330 + 240 * r * Math.cos(b), 200 + 160 * r * Math.sin(b)]); }
  p.poly(pts, "#ffffff", 9);
  // the glider: slim body, long wings, T tail, swooping
  const dx = 40 * Math.sin(t * 6), dy = 18 * Math.cos(t * 6);
  p.poly([[180 + dx, 200 + dy], [440 + dx, 190 + dy], [470 + dx, 200 + dy], [440 + dx, 212 + dy], [190 + dx, 212 + dy]], "#f4f4f0", 7);
  p.poly([[300 + dx, 196 + dy], [330 + dx, 196 + dy], [360 + dx, 110 + dy], [345 + dx, 108 + dy]], "#e2453c", 6);
  p.poly([[300 + dx, 210 + dy], [330 + dx, 210 + dy], [345 + dx, 290 + dy], [330 + dx, 292 + dy]], "#e2453c", 6);
  p.poly([[190 + dx, 204 + dy], [200 + dx, 150 + dy], [215 + dx, 150 + dy], [212 + dx, 204 + dy]], "#f4f4f0", 6);
  p.ell(420 + dx, 196 + dy, 18, 9, "#5c7fb0", 4);
};
/** waving chequered flag on a stick, 500 x 600; ph = wave phase */
export const fxFlag = (p: Pen, ph: number) => {
  const W = 300, H = 210, x0 = 120, y0 = 60, n = 6, m = 4;
  const Q = (i: number, j: number): P2 => [x0 + (W * i) / n + 10 * Math.sin(ph + j * 0.9), y0 + (H * j) / m + 22 * Math.sin(ph * 1.3 + i * 0.8)];
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) p.poly([Q(i, j), Q(i + 1, j), Q(i + 1, j + 1), Q(i, j + 1)], (i + j) % 2 ? INK : "#ffffff", 0);
  const border: P2[] = []; for (let i = 0; i <= n; i++) border.push(Q(i, 0)); for (let j = 0; j <= m; j++) border.push(Q(n, j)); for (let i = n; i >= 0; i--) border.push(Q(i, m)); for (let j = m; j >= 0; j--) border.push(Q(0, j));
  p.poly(border, null, 9);
  p.line([[x0 - 4, 40], [x0 - 4, 580]], "#c9a24a", 16);
};
/** shower of sparks, 600 x 400; t anim time */
export const fxSparks = (p: Pen, t: number, seed = 1) => {
  for (let i = 0; i < 18; i++) {
    const h = Math.sin(i * 12.9898 + seed * 78.233) * 43758.5453, r = h - Math.floor(h);
    const a = rad(190 + r * 70), d = 60 + ((t * 400 + i * 37) % 300), x = 560 + d * Math.cos(a) * 1.6, y = 330 + d * Math.sin(a) * 0.9;
    p.line([[x, y], [x - 30 * Math.cos(a), y - 18 * Math.sin(a)]], i % 3 ? "#ffd24a" : "#fff4c0", 9, false);
  }
};
/** snow spray fan, 600 x 400; t 0..1 */
export const fxSnowSpray = (p: Pen, t: number) => {
  for (let i = 0; i < 14; i++) {
    const a = rad(200 + i * 10), d = 60 + 260 * t * (0.6 + 0.4 * ((i * 7) % 5) / 5), r = (26 + (i % 3) * 10) * (1 - 0.5 * t);
    p.ell(300 + d * Math.cos(a) * 1.2, 360 + d * Math.sin(a), r, r * 0.85, i % 3 ? "#ffffff" : "#dce8fa", 0);
  }
};
/** fuel gauge of the van (dash), 400 x 260: needle on E, "E" big */
export const fxVanGauge = (p: Pen, a: number) => {
  p.poly([[20, 40], [380, 40], [380, 240], [20, 240]], "#2a2f3c", 12);
  p.arc(200, 220, 140, 140, 200, 340, 10, "#f4f1e6");
  const g = p.g; g.fillStyle = "#f4f1e6"; g.font = "bold 50px Arial, Helvetica, sans-serif"; g.textAlign = "center"; g.fillText("E", 80, 200); g.fillText("F", 320, 200);
  p.line([[200, 220], [200 + 130 * Math.cos(a), 220 - 130 * Math.sin(a)]], "#e23a2f", 12, false);
  p.ell(200, 220, 14, 14, "#f4f1e6", 0);
};
/** red slide unrolling from a door, 300 x 600 (side view) */
export const fxSlide = (p: Pen) => {
  p.poly([[40, 30], [120, 30], [290, 560], [180, 580]], "#f0c23a", 10);
  p.stroke([[80, 40], [235, 565]], 8, "#d99a1a");
};

// ---------------- characters with props (cards) ----------------
/** kid riding a bike, side view (faces +x on the canvas), 600 x 1000 design canvas, soles at y 975 */
export const kidOnBike = (p: Pen, o: Outfit, expr: Expr, ph: number, light: number, blink: number, seed: number) => {
  const wy = 880, r = 82, xa = 150, xb = 470;
  for (const x of [xa, xb]) { p.ell(x, wy, r, r, null, 12); p.ell(x, wy, r - 20, r - 20, null, 5); for (let k = 0; k < 6; k++) { const b = ph * 6 + (k * Math.PI) / 3; p.stroke([[x, wy], [x + (r - 18) * Math.cos(b), wy + (r - 18) * Math.sin(b)]], 4); } }
  const frame = "#2f9ad0";
  p.line([[xa, wy], [300, wy - 10], [250, 700], [xa, wy]], frame, 14);
  p.line([[300, wy - 10], [430, 700], [xb, wy]], frame, 14);
  p.line([[250, 700], [430, 700]], frame, 14);
  p.line([[430, 700], [420, 640], [470, 630]], "#2a2a33", 12);
  p.ell(240, 680, 40, 14, "#2a2a33", 6);
  // the rider: side body seated on the saddle (swing pose gives the seated legs), shifted onto the bike
  p.g.save(); p.g.translate(-40, -120);
  bodySide(p, o, { mode: "swing", pose: 0.2, expr, light, seed, blink } as SideOpts);
  p.g.restore();
};
/** skier, front view coming down: body + two skis under the feet, poles */
export const skierFront = (p: Pen, o: Outfit, fo: FrontOpts) => {
  bodyFront(p, o, fo);
  p.line([[200, 978], [270, 968]], "#e2453c", 22); p.line([[330, 968], [400, 978]], "#e2453c", 22);
  p.line([[140, 520], [120, 960]], "#9aa0ac", 9); p.line([[460, 520], [480, 960]], "#9aa0ac", 9);
};
/** skier turned sideways (side view, skis across the slope), crouched */
export const skierSide = (p: Pen, o: Outfit, so: SideOpts) => {
  p.g.save(); p.g.translate(300, 975); p.g.rotate(-0.18); p.g.translate(-300, -975);
  bodySide(p, o, so);
  p.g.restore();
  p.line([[60, 985], [560, 965]], "#e2453c", 22);
  p.line([[120, 560], [40, 950]], "#9aa0ac", 9);
};
export const _u = { bodyFront, INK };
