// Per-frame posing of the set pieces: cage doors falling open on "the cages open", carriage rocking when the
// emperor jumps in.
import { Anim } from "./sets";
import { OPEN_AT, fr, easeOut } from "./story";

export const animate = (A: Anim, id: number, f: number) => {
  A.doors.forEach((d, i) => {
    const t = (f - OPEN_AT - i * 2) / 7;
    const u = t <= 0 ? 0 : t >= 1 ? 1 : easeOut(t);
    const bounce = t > 1 && t < 2 ? 0.12 * Math.sin((t - 1) * Math.PI * 2) * (2 - t) : 0;
    d.rotation.x = (Math.PI / 2 - 0.05) * u - bounce;
  });
  // the carriage rocks when Napoleon jumps in and again with each rabbit
  const hits = [fr(65.95), fr(66.9), fr(67.3), fr(67.8)];
  let rock = 0;
  for (const h of hits) { const d = f - h; if (d >= 0 && d < 24) rock += 0.05 * Math.sin(d * 0.6) * Math.exp(-d * 0.12); }
  A.parkCarriage.rotation.x = rock;
  void id;
};
