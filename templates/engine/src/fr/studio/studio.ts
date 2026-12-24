// Metteur en scène des shorts : le texte de la voix est découpé en plans, chaque plan démarre tout seul sur son 1er mot,
// et chaque action se cale sur un mot (d.on("mot"), d.at("mot")). Une vidéo = decors(s) + une liste de plans.
import * as THREE from "three"; import { film, fr, FPS, SPEED, V3, ShotDef, Film, clamp01, smooth, easeOut, easeIn, mixv } from "../engine/film"; import { LightName } from "../engine/lights";
import { Batch } from "../bridge/build"; import { Kit } from "../bridge/build"; import { Stage, Place, FxPlace } from "../bridge/cast"; import { Cam, blob, fx as rawFx, hh, motes, puff, burst, q, fkey } from "../engine/kit";
import { Pen, Outfit, Expr, Prop, bodyFront, bodySide, headBlob, SKINS, FrontOpts, SideOpts } from "../bridge/toon"; import { Hd, drawHat } from "./hats"; import { Word } from "../lib/Captions"; import { makeVideo } from "../engine/video";
export { clamp01, smooth, easeOut, easeIn, mixv, q, hh, SKINS, fr }; export type { V3, Outfit, Expr };
// ---------- personnages ----------
export type XC = { p: Pen; hc: number; HH: number; W: number; u: number; chin: number; bot: number; crown: number; back: boolean; side: boolean; look: number; h: Hd };
export type Extra = (c: XC) => void;
export type Who = { i: number; o: Outfit; ok: string; x?: Extra[]; b?: Extra[]; bo: Outfit };
let nWho = 0;
/** personnage : tenue + accessoires dessinés sur la tête (x) ou sur le corps (b) */
export const who = (o: Partial<Outfit> & { jacket: string }, x: Extra[] = [], b: Extra[] = []): Who => { nWho++; const O = { pants: "#3a3a48", boots: "#2a2024", skin: SKINS[nWho % 4], hat: null, ...o } as Outfit; return { i: nWho, ok: "w" + nWho, x, b, o: O, bo: { ...O, hat: O.hat ? "porte" : null } }; }; // bo : corps sans chapeau (dessiné par hats.ts), sourcils un peu plus bas
export type PO = { e?: Expr; lk?: number; w?: number; wl?: number; back?: boolean; ht?: number; y?: number; s?: number; sx?: number; side?: boolean; m?: boolean; r?: number; hold?: boolean; prop?: Prop; mode?: "march" | "stand" | "sit" | "fall" | "stroll"; ph?: number; lift?: number; nb?: boolean; yaw?: number; tilt?: number; fc?: -1 | 0 | 1; stride?: number };
const LID = [0.5, 1, 1, 0.5], blinkAt = (f0: number, i: number) => { const f = Math.round(f0); let s = Math.round(-60 * hh(i, 9)); for (let n = 0; s <= f && n < 400; n++) { const k = f - s; if (k >= 0 && k < 4) return LID[k]; s += Math.round(15 + 54 * hh(i * 31 + n, 13)); } return 0; };
const tier = (d: number): [number, number, number] => d < 3.2 ? [1800, 3000, 3.0] : d < 6.5 ? [1080, 1800, 1.8] : d < 16 ? [480, 800, 0.8] : [240, 400, 0.4];
const rad = (d: number) => (d * Math.PI) / 180, BL: Record<string, number[]> = { adult: [118, 1.1, 1.4], stout: [118, 1.15, 1.32], kid: [112, 0.85, 1.0] };
export const extras = (pen: Pen, w: Who, o: { mode?: string; phase?: number; tilt?: number; headTilt?: number; seed?: number; facing?: number; back?: boolean; look?: number }, side: boolean) => {
  if (!w.x?.length && !w.b?.length && !w.o.hat) return; const [a, to, le] = BL[w.o.build ?? "adult"], H = headBlob(o.seed ?? 1, a, side ? 1 : o.facing ?? 0), W = 2 * H.a, HH = 2 * H.b, u = W / 100, sole = 975, two = Math.PI * 2, ph = o.phase ?? 0;
  const bob = o.mode === "march" ? 0.025 * (1 + to + le) * HH * Math.cos(2 * two * ph) : 0; let hs = 0; if (side) { const st = (o as any).stride ?? 1, leg = (le + 0.12) * HH - 4 * u; let x = 0, k = 1; if (o.mode === "march") { const c = (((ph % 1) + 1) % 1), t = (c < 0.5 ? c : c - 0.5) / 0.5; x = 370 * st * (0.5 - t); k = 1 - 0.035 * Math.sin(Math.PI * t); } hs = sole - 4 * u - (o.mode === "march" ? Math.sqrt(Math.max(1, (leg * k) ** 2 - x * x)) : leg * 0.995); }
  let bot = side ? hs + 0.12 * HH : o.mode === "sit" ? sole - 0.2 * HH : sole - le * HH + bob; const hipY = bot - 0.12 * HH; const chin = bot - to * HH, hc = chin - H.b;
  const A = side ? (o.mode === "march" ? 4 + 3 * Math.cos(2 * two * ph) : 0) : (o.tilt ?? 0) + (o.mode === "march" ? 1.6 * Math.sin(two * ph) : 0), c: XC = { p: pen, hc, HH, W, u, chin, bot, crown: hc - H.b, back: !!o.back, side, look: o.look ?? 0, h: new Hd({ p: pen, H, cx: 300 + (side ? 4 * u : 0), hc, light: (o as any).light ?? -2.1, side, back: !!o.back }) };
  pen.rot = A ? [rad(A), 300, hipY] : null; for (const e of side ? [] : w.b ?? []) e(c); const Ah = A + (o.headTilt ?? 0), ca = Math.cos(rad(A)), sa = Math.sin(rad(A)), cx = 300 - (chin - hipY) * sa, cy = hipY + (chin - hipY) * ca; pen.rot = Ah ? [rad(Ah), 300, chin, cx - 300, cy - chin] : null; drawHat(c.h, w.o); for (const e of w.x ?? []) e(c); pen.rot = null; };
// ---------- décor ----------
export class Sets { b = new Batch(); A: Record<string, any> = {}; anims: ((f: number) => void)[] = []; tog = new Set<string>(); constructor(public root: THREE.Object3D, public kit: Kit) {}
  at(p: V3) { const g = new THREE.Group(); g.position.set(...p); this.root.add(g); return g; }
  /** objet nommé, caché sauf dans les plans qui appellent d.show(nom) */
  opt(name: string, parent: THREE.Object3D, p: V3 = [0, 0, 0]) { const g = new THREE.Group(); g.position.set(...p); parent.add(g); this.A[name] = g; this.tog.add(name); g.userData.p0 = p; return g; }
  keep(name: string, o: any) { this.A[name] = o; return o; } }
// ---------- plan ----------
export type Cut = { t: string; p: V3; l: LightName; c: [V3, V3, number, number?][]; a?: (d: D) => void; o?: Partial<ShotDef>; k?: [string, number][] };
const norm = (s: string) => s.toLowerCase().replace(/œ/g, "oe").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]/g, "");
const mot = (w: string) => norm(w.replace(/^(qu|[a-zA-Z])['’]/i, ""));
const toks = (t: string) => { const out: string[] = []; for (const w of t.trim().split(/\s+/)) if (/^[«»?!:;.…]+$/.test(w) && out.length) out[out.length - 1] += " " + w; else out.push(w); return out; };
let CUR: Record<string, any> = {};
export class D {
  constructor(public f: number, public a: number, public b: number, public O: V3, public cam: Cam, public out: Stage, private ws: { n: string; f: number; e: number }[], private S: Sets) {}
  get A() { return this.S.A; } get u() { return clamp01((this.f - this.a) / (this.b - this.a)); } get s() { return (this.f - this.a) / FPS; }
  /** image où un mot du plan est prononcé (n-ième occurrence) */
  at(w: string, n = 1) { const k = norm(w); let c = 0; for (const x of this.ws) if (x.n.startsWith(k) && ++c === n) return x.f; throw new Error("mot absent du plan : " + w); }
  on(w: string, off = 0, n = 1) { return this.f >= this.at(w, n) + off * FPS; }
  /** 0 -> 1 en dur secondes à partir d'un mot */
  ramp(w: string, dur = 0.3, off = 0, n = 1) { return clamp01((this.f - this.at(w, n) - off * FPS) / (dur * FPS)); }
  P(x: number, z: number, y = 0): V3 { return [this.O[0] + x, this.O[1] + y, this.O[2] + z]; }
  show(...n: string[]) { let g: any; for (const k of n) { g = this.S.A[k]; if (!g) throw new Error("décor absent : " + k); g.visible = true; } return g as THREE.Group; }
  /** objet qui surgit (échelle élastique) sur un mot */
  pop(name: string, w?: string, off = 0) { const g = this.S.A[name] as THREE.Group; const t = w ? (this.f - this.at(w) - off * FPS) / 8 : 1; g.visible = t > 0; const k = clamp01(t); g.scale.setScalar(Math.max(0.01, k < 1 ? 1.25 * Math.sin(k * 1.9) / Math.sin(1.9) * (k < 0.8 ? 1 : 1) - 0.25 * k * k : 1)); return g; }
  man(w: Who, x: number, z: number, o: PO = {}) {
    const p = this.P(x, z, o.y ?? 0), sc = o.s ?? 1, c = this.cam, f = this.f, dd = c.pos.distanceTo(new THREE.Vector3(p[0], p[1] + 1.1 * sc, p[2])) / sc, [cw, ch, k] = tier(dd), roll = o.r ?? 0, mir = !!o.m;
    const la = Math.atan2(-c.sun.dot(c.up), c.sun.dot(c.right) * (mir ? -1 : 1)) + roll, light = Math.round(la / (Math.PI / 4)) * (Math.PI / 4), seed = (w.i % 7) + 1, blink = blinkAt(f, w.i), e = o.e ?? "neutral";
    const fo: FrontOpts = { mode: o.mode ?? "stand", expr: e, look: q(o.lk ?? 0, 6), wave: o.w === undefined ? undefined : q(o.w, 8), waveL: o.wl === undefined ? undefined : q(o.wl, 8), back: o.back, headTilt: q(o.ht ?? 0, 1), tilt: q(o.tilt ?? 0, 1), hold: o.hold, prop: o.prop ?? null, phase: q(o.ph ?? 0, 24), lift: o.lift ?? 60, facing: o.fc ?? 0, blink, light, seed };
    const so: SideOpts = { mode: (o.mode === "march" ? "march" : "stand") as any, expr: e, phase: q(o.ph ?? 0, 24), stride: o.stride ?? 1, blink, light, seed };
    const pl: Place = { key: (o.side ? "S|" + w.ok + "|" + fkey(so) : "F|" + w.ok + "|" + fkey(fo)), x: p[0], y: p[1], z: p[2], scale: sc, mirror: mir, yaw: o.yaw, roll, size: [cw, ch, k], draw: (pen) => { if (o.side) { bodySide(pen, w.bo, so); extras(pen, w, { ...so, seed } as any, true); } else { bodyFront(pen, w.bo, fo); extras(pen, w, { ...fo, seed } as any, false); } } };
    this.out.places.push(pl); if (!o.nb && Math.abs(o.y ?? 0) < 0.2) blob(this.out, c, [p[0], this.O[1], p[2]], sc); return this; }
  /** marche de A à B entre deux images ; à l'arrivée, pose normale */
  walk(w: Who, a: [number, number], b: [number, number], f0: number, f1: number, o: PO = {}, sp = 1) { const u = clamp01((this.f - f0) / (f1 - f0)), x = mixv(a[0], b[0], u), z = mixv(a[1], b[1], u); if (u > 0 && u < 1) { const dx = (b[0] - a[0]) * this.cam.right.x + (b[1] - a[1]) * this.cam.right.z, dz = (b[0] - a[0]) * this.cam.fwd.x + (b[1] - a[1]) * this.cam.fwd.z; if (Math.abs(dx) > Math.abs(dz) * 0.6) this.man(w, x, z, { ...o, side: true, m: dx < 0, mode: "march", ph: (this.f * 0.07 * sp) % 1 }); else this.man(w, x, z, { ...o, back: dz > 0, mode: "march", ph: (this.f * 0.07 * sp) % 1 }); } else this.man(w, x, z, o); return u; }
  /** course sur place (la caméra ou le décor avance) */
  run(w: Who, x: number, z: number, o: PO = {}, sp = 1) { return this.man(w, x, z, { side: true, mode: "march", ph: (this.f * 0.09 * sp + (o.ph ?? 0)) % 1, stride: 1.5, ...o, ...(o.ph !== undefined ? { ph: (this.f * 0.09 * sp + o.ph) % 1 } : {}) }); }
  dance(w: Who, x: number, z: number, e: Expr = "grin", amp = 1, sp = 1, o: PO = {}) { const ph = ((this.f * 0.052 * sp + w.i * 0.37) % 1 + 1) % 1, s = Math.sin(ph * 6.283); return this.man(w, x, z, { e, r: q(0.09 * s * amp, 60), mode: "march", ph: q(ph, 16), lift: 125 * amp, tilt: -7 * s * amp, ht: 9 * s * amp, w: q(0.55 + 0.45 * Math.sin(ph * 6.283 + 1), 5), wl: q(0.55 - 0.45 * Math.sin(ph * 6.283 + 1), 5), y: 0.1 * Math.abs(s) * amp, ...o }); }
  /** dessin 2D plaqué dans la scène */
  fx(key: string, cw: number, ch: number, draw: (p: Pen) => void, x: number, y: number, z: number, w: number, h = (w * ch) / cw, rot = 0, extra: Partial<FxPlace> = {}) { rawFx(this.out, "st|" + key, cw, ch, draw, this.P(x, z, y), w, h, { rot, ...extra }); return this; }
  /** objet tenu devant un personnage placé en x, z */
  hold(key: string, cw: number, ch: number, draw: (p: Pen) => void, x: number, z: number, y: number, w: number, rot = 0) { const p = this.P(x, z, y), c = this.cam.fwd; rawFx(this.out, "st|" + key, cw, ch, draw, [p[0] - c.x * 0.09, p[1], p[2] - c.z * 0.09], w, (w * ch) / cw, { rot }); return this; }
  puff(w: string | number, x: number, z: number, y = 0.4, size = 2.2) { puff(this.out, this.f, typeof w === "string" ? this.at(w) : w, this.P(x, z, y), size); return this; }
  burst(w: string | number, x: number, z: number, y = 1.6, size = 1.6, col?: string) { burst(this.out, this.f, typeof w === "string" ? this.at(w) : w, this.P(x, z, y), size, col); return this; }
  motes(n = 14) { motes(this.out, this.cam, this.f, n); return this; }
}
export const make = (o: { words: Word[]; audio: string; sets: (s: Sets) => void; cuts: Cut[] }) => {
  let i = 0; const W = o.words, seg = o.cuts.map((c) => { const n = toks(c.t).length, w = W.slice(i, i + n); if (!w.length || norm(w[0].w) !== norm(toks(c.t)[0])) throw new Error(`texte décalé au plan « ${c.t.slice(0, 40)} » : ${w[0]?.w}`); i += n; return w; }); if (i !== W.length) throw new Error(`texte incomplet : ${i}/${W.length}`);
  const st = seg.map((w, k) => (k ? Math.max(0, w[0].s - 0.07) : 0)), end = W[W.length - 1].e + 1.0, S2 = new WeakMap<object, Sets>();
  const raw = o.cuts.map((c, k) => { const a = k ? fr(st[k]) : 0, b = k + 1 < st.length ? fr(st[k + 1]) : fr(end), n = c.c.length; return { k: "p" + k, a, b, place: c.p, light: c.l, cInf: 0.6, keys: c.c.map(([pos, look, fov, roll], j) => ({ f: n === 1 ? a : a + ((b - a) * j) / (n - 1), pos: [c.p[0] + pos[0], c.p[1] + pos[1], c.p[2] + pos[2]] as V3, look: [c.p[0] + look[0], c.p[1] + look[1], c.p[2] + look[2]] as V3, fov, roll: roll ?? 0, e: (n > 2 ? "io" : "lin") as "io" | "lin" })), ...c.o } as Omit<ShotDef, "id">; });
  const kicks: [number, number][] = o.cuts.flatMap((c, k) => (c.k ?? []).map(([w, a]) => { const x = seg[k].find((y) => mot(y.w).startsWith(norm(w))); if (!x) throw new Error("secousse : mot absent " + w); return [x.s, a] as [number, number]; }));
  let cur: Sets; const F = film({ raw, end, flash: st[Math.max(0, o.cuts.findIndex((c) => /^Tu vois/.test(c.t)))], kicks, words: W, audio: o.audio,
    buildSets: (root, kit) => { const s = new Sets(root, kit); o.sets(s); s.b.build(root); S2.set(s.A, s); return s.A; },
    animate: (A, _k, f) => { cur = S2.get(A)!; for (const n of cur.tog) { const g = cur.A[n]; g.visible = false; g.scale.setScalar(1); g.position.set(...(g.userData.p0 as V3)); g.rotation.set(0, 0, 0); } for (const a of cur.anims) a(f); },
    stage: (k, f, c) => { const n = +k.slice(1), out: Stage = { places: [], fx: [] }, r = raw[n], d = new D(f, r.a, r.b, r.place, c, out, seg[n].map((w) => ({ n: mot(w.w), f: fr(w.s), e: fr(w.e) })), cur); o.cuts[n].a?.(d); return out; } });
  return { film: F, Comp: makeVideo(F) }; }; void CUR; void SPEED; export type { Film };
