// Per-frame posing of the set pieces: the price board crashing, the wheat growing, the windmill, the trucks.
import { Anim } from "./sets";
import { fr, FARM, PLAIN, CAMP, clamp01, easeOut, smooth, chaseX, truckArrive, shotK } from "./story";

const bump = (f: number, k: number) => Math.sin(f * 1.7 + k) * 0.6 + Math.sin(f * 0.93 + k * 2) * 0.4;
export const chaseTruck = (f: number) => {
  const stop = fr(47.7);
  const x = f < stop ? chaseX(f) : chaseX(stop) + 2 * easeOut((f - stop) / 20);
  return { x, rolling: f < stop };
};

export const animate = (A: Anim, id: number, f: number) => {
  const k = shotK(id);
  // price board: hangs straight, then drops off its right hook on "crashed" and swings
  const d = f - fr(15.51);
  A.priceBoard.rotation.z = d < 0 ? 0 : -(Math.PI / 2 - 0.25) * easeOut(d / 6) + (d > 6 ? 0.18 * Math.sin((d - 6) * 0.45) * Math.exp(-(d - 6) * 0.08) : 0);
  // wheat grows on "grow wheat" in shot 4 (otherwise ripe)
  const g = k === "farm" ? 0.06 + 0.94 * smooth((f - fr(12.2)) / (fr(13.0) - fr(12.2))) : 1;
  for (const w of A.wheat) w.scale.y = g;
  A.mill.rotation.z = -f * 0.06;
  A.firedBoard.visible = false;
  for (const w of A.wheels) w.rotation.z = 0;
  for (const t of A.trucks) t.visible = false;
  // the army truck arriving at the camp (shots 8-9)
  if (k === "army" || k === "easy") {
    const u = easeOut(truckArrive(f)), t = A.truckFarm;
    t.visible = true; t.rotation.y = Math.PI; t.position.set(FARM[0] + CAMP[0] - 3.2 + 22 * (1 - u), 0, FARM[2] + CAMP[2] + 3.4);
    const body = t.userData.body; body.rotation.x = u < 1 ? 0.02 * Math.sin(f * 1.3) : 0;
    t.userData.wheelsSpin = (1 - u);
  }
  // the gun bolted on the truck (shot 15): drives off on "chase"
  if (k === "bolt") {
    const t = A.gunTruck as any; t.visible = true;
    const u = clamp01((f - fr(41.6)) / 20);
    t.position.set(FARM[0] + CAMP[0] + 9 + 6 * u * u, 0, FARM[2] + CAMP[2] + 1);
    t.userData.body.rotation.x = u > 0 ? 0.03 * bump(f, 1) : 0;
  }
  // the chase (shots 16-17): bumpy field, the truck bucks and rolls
  if (k === "chase" || k === "wait") {
    const t = A.truckChase, c = chaseTruck(f);
    t.visible = true; t.position.set(PLAIN[0] + c.x, c.rolling ? 0.06 * Math.abs(bump(f, 3)) : 0, PLAIN[2]);
    t.userData.body.rotation.set(c.rolling ? 0.07 * bump(f, 5) : 0, 0, c.rolling ? 0.05 * bump(f, 7) : 0);
    for (const w of A.wheels) w.rotation.z = c.rolling ? -f * 0.7 : 0;
  }
  // the army goes home at sunset (shot 20)
  if (k === "home") {
    const t = A.truckHome, u = smooth((f - fr(66.4)) / (fr(67.38) - fr(66.4)));
    t.visible = true; t.rotation.y = 0.72;
    t.position.set(FARM[0] + CAMP[0] + 5 + 8 * u, 0, FARM[2] + CAMP[2] - 1 - 7 * u);
    t.userData.body.rotation.x = u > 0 && u < 1 ? 0.02 * bump(f, 9) : 0;
  }
};
