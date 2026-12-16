// Our own flat FX sprites for Operation Mincemeat, drawn with the engine's Pen (same ink, weights, flat fills).
// Text-free like the reference: every idea is a picture (ticket stub, heart letter, red-stamped bill, ID card).
import { Pen, INK, mul } from "../bridge/toon";

type P2 = [number, number];
const pop = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : 1 + 2.2 * (t - 1) ** 3 + 1.2 * (t - 1) ** 2); // ease-out with overshoot

/** little red crab, side-walking; 300 x 200 canvas; ph = leg phase */
export const fxCrab = (p: Pen, ph: number) => {
  const RED = "#e0503a";
  for (const s of [-1, 1]) for (let k = 0; k < 3; k++) {
    const x = 150 + s * (40 + k * 18), w = 10 * Math.sin(ph * 6.283 + k + (s > 0 ? 1.5 : 0));
    p.stroke([[x, 130], [x + s * 26, 150 + w], [x + s * 34, 186]], 9, INK);
  }
  for (const s of [-1, 1]) { // claws
    p.stroke([[150 + s * 50, 112], [150 + s * 86, 70]], 12, INK);
    p.ell(150 + s * 96, 56, 26, 20, RED, 8, 0, 360, s * 30);
    p.stroke([[150 + s * 96, 56], [150 + s * 120, 44]], 6, INK);
  }
  p.ell(150, 130, 70, 44, RED, 9);
  p.ell(150, 120, 46, 18, mul(RED, [1.25, 1.2, 1.1]), 0);
  for (const s of [-1, 1]) { p.stroke([[150 + s * 16, 96], [150 + s * 22, 66]], 6); p.ell(150 + s * 22, 62, 11, 11, "#ffffff", 5); p.dot(150 + s * 24, 62, 4.5); }
};

/** military ID card, 520 x 340 canvas: portrait of the major, stamp, lines; t = pop-in 0..1 */
export const fxIdCard = (p: Pen) => {
  p.poly([[20, 20], [500, 20], [500, 320], [20, 320]], "#efe6c8", 10);
  p.poly([[50, 60], [200, 60], [200, 270], [50, 270]], "#c9c2ad", 7);
  p.ell(125, 140, 46, 44, "#e6ddd0", 6);                       // face
  p.poly([[79, 120], [171, 120], [165, 96], [85, 96]], "#7b6c43", 6); // cap
  p.stroke([[105, 140], [117, 140]], 5); p.stroke([[133, 140], [145, 140]], 5); p.stroke([[114, 160], [136, 160]], 5);
  p.poly([[70, 270], [180, 270], [168, 196], [82, 196]], "#8d7d4f", 6);
  for (let i = 0; i < 4; i++) p.stroke([[240, 80 + i * 40], [i === 3 ? 380 : 460, 80 + i * 40]], 9, "#8a7f6a");
  p.ell(400, 250, 52, 52, null, 7); p.arc(400, 250, 52, 52, 0, 360, 8, "#5a6fb0"); p.arc(400, 250, 34, 34, 0, 360, 5, "#5a6fb0");
};

/** torn theatre ticket, 420 x 220 */
export const fxTicket = (p: Pen) => {
  const pts: P2[] = [[20, 30], [400, 30], [400, 90], [380, 110], [400, 130], [400, 190], [20, 190], [20, 130], [40, 110], [20, 90]];
  p.poly(pts, "#f3c64a", 9);
  for (let y = 44; y < 186; y += 18) p.dot(300, y, 4.5);
  p.ell(160, 110, 54, 40, "#c8443a", 7);            // theatre mask
  p.dot(140, 102, 8); p.dot(180, 102, 8); p.arc(160, 120, 22, 12, 20, 160, 6);
  p.stroke([[330, 70], [380, 70]], 8, "#9a7a2a"); p.stroke([[330, 150], [370, 150]], 8, "#9a7a2a");
};

/** love letter: envelope + red heart, 400 x 300 */
export const fxLove = (p: Pen) => {
  p.poly([[20, 40], [380, 40], [380, 270], [20, 270]], "#f6efe6", 9);
  p.poly([[20, 40], [200, 160], [380, 40]], null, 7);
  const h: P2[] = [];
  for (let i = 0; i <= 40; i++) { const a = (i / 40) * Math.PI * 2; h.push([200 + 9 * 16 * Math.sin(a) ** 3, 170 - 6.5 * (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a))]); }
  p.poly(h, "#e0405a", 8);
};

/** unpaid bill: paper, number columns, big red stamp, 360 x 440 */
export const fxBill = (p: Pen) => {
  p.poly([[30, 20], [330, 20], [330, 420], [30, 420]], "#fbf8ef", 9);
  for (let i = 0; i < 8; i++) { p.stroke([[60, 70 + i * 36], [200, 70 + i * 36]], 7, "#9a9488"); p.stroke([[240, 70 + i * 36], [300, 70 + i * 36]], 7, "#9a9488"); }
  p.stroke([[60, 370], [300, 370]], 10, INK);
  p.rot = [-0.35, 180, 250];
  p.arc(185, 250, 120, 50, 0, 360, 12, "#d42f2f");
  p.stroke([[110, 225], [260, 275]], 12, "#d42f2f"); p.stroke([[110, 275], [260, 225]], 12, "#d42f2f");
  p.rot = null;
};

/** fat red arrow lying on the map (flat FX), 800 x 300 canvas; k = how much of it has been drawn 0..1 */
export const fxArrow = (p: Pen, k: number, col = "#d42f2f") => {
  if (k <= 0) return;
  const x1 = 40 + 700 * k;
  p.poly([[40, 120], [x1 - 70, 120], [x1 - 70, 70], [x1 + 20, 150], [x1 - 70, 230], [x1 - 70, 180], [40, 180]], col, 10);
};

/** a "click" of a lock: small ink sparks, 300 x 300, t 0..1 */
export const fxClick = (p: Pen, t: number) => {
  const e = 1 - (1 - t) ** 3;
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + 0.3, r0 = 50 + 40 * e, r1 = r0 + 50 * (1 - t);
    p.stroke([[150 + r0 * Math.cos(a), 150 + r0 * Math.sin(a)], [150 + r1 * Math.cos(a), 150 + r1 * Math.sin(a)]], 12 * (1 - t) + 3);
  }
};

/** white shoreline foam band, 1024 x 128 (soft card) */
export const fxFoam = (p: Pen, seed: number) => {
  const g = p.g;
  for (let i = 0; i < 46; i++) {
    const x = ((i * 97 + seed * 31) % 1024), w = 30 + ((i * 53) % 60), y = 50 + ((i * 29) % 40);
    g.fillStyle = "rgba(255,255,255,0.9)"; g.beginPath(); g.ellipse(x, y, w, 10 + (i % 3) * 4, 0, 0, Math.PI * 2); g.fill();
  }
  g.fillStyle = "rgba(255,255,255,0.75)"; g.fillRect(0, 54, 1024, 16);
};

/** speed lines for a whip pan / flying letter, 500 x 200 */
export const fxSpeed = (p: Pen) => { for (let i = 0; i < 5; i++) p.stroke([[40 + i * 30, 40 + i * 30], [300 + i * 30, 40 + i * 30]], 8, "rgba(255,255,255,0.9)"); };

/** sweat drop over a head (fx, 120 x 160) */
export const fxDrop = (p: Pen) => p.poly([[60, 10], [100, 100], [60, 150], [20, 100]], "#9fd4ff", 7);

/** red "!" shock mark, 160 x 300 */
export const fxBang = (p: Pen) => { p.poly([[50, 20], [120, 20], [100, 200], [70, 200]], "#d42f2f", 9); p.ell(85, 255, 26, 26, "#d42f2f", 9); };

export { pop };
