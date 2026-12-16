// The Gimli world: one three.js scene holding the seven places, sky dome, sun disc, clouds and the cast. Same rig as the engine's World (bridge/world.ts): camera-relative key light frozen per shot,
// two-tone uniforms (TONE / CHAR), tone-map-inverted sky / fog / water, cards from a canvas pool, NOINK layers.
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { staticFile } from "remotion";
import { Kit, V } from "../bridge/build";
import { ctex, cloudHD } from "../bridge/paint";
import { TONE, CHAR, LFB, untone } from "../bridge/shade";
import { NOINK } from "../bridge/ink";
import { Pool, Actor, Fx } from "../bridge/cast";
import { MLIGHTS, MLOOK, LightName } from "./lights";
import { SHOTS, FPS, camAt, ShotDef, kickAt } from "./story";
import { buildSets, Anim } from "./sets";
import { animate } from "./anim";
import { stageAt, Cam } from "./stage";

const KENNEY = ["truck", "construction-cone", "detail-barrier-type-a", "sedan", "suv", "van", "hatchback-sports", "sedan-sports", "suv-luxury",
  "kart-oobi", "kart-oodi", "kart-ooli", "kart-oopi", "kart-oozi", "tree-snow-a", "tree-snow-b", "tree-snow-c"];
let kitP: Promise<Kit> | null = null;
export const loadKit = () => {
  if (!kitP) {
    const loader = new GLTFLoader();
    kitP = Promise.all(KENNEY.map((n) => loader.loadAsync(staticFile(`bridge/kenney/${n}.glb`)).then((g) => [n, g.scene] as const).catch(() => [n, null] as const)))
      .then((list) => Object.fromEntries(list.filter((e) => e[1]).map(([n, s]) => [n, s!])) as Kit);
  }
  return kitP;
};

const discTex = () => ctex("mm_disc", 128, 128, (g) => {
  const gr = g.createRadialGradient(64, 64, 56, 64, 64, 64); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
});
const haloTex = () => ctex("mm_halo", 256, 256, (g) => {
  const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, "rgba(255,255,255,0.6)"); gr.addColorStop(0.3, "rgba(255,255,255,0.22)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
});
const starTex = () => ctex("mm_stars", 1024, 512, (g, r) => {
  g.clearRect(0, 0, 1024, 512);
  for (let i = 0; i < 160; i++) { const s = r() < 0.1 ? 2.6 : 1.4; g.fillStyle = `rgba(255,255,240,${0.5 + r() * 0.5})`; g.beginPath(); g.arc(r() * 1024, r() * 512, s, 0, 7); g.fill(); }
});

export class GWorld {
  private anim: Anim;
  root = new THREE.Group();
  private pool = new Pool();
  private actors: Actor[] = [];
  private fxs: Fx[] = [];
  private sun = new THREE.DirectionalLight("#ffffff", 2.5);
  private hemi = new THREE.HemisphereLight("#cfe6ff", "#6c5c8c", 0.5);
  private skyMat: THREE.ShaderMaterial; private sky: THREE.Mesh;
  private disc: THREE.Sprite; private halo: THREE.Sprite; private stars: THREE.Mesh;
  private fog = new THREE.Fog("#bccbec", 25, 400);
  private clouds: THREE.Mesh[] = [];
  private cloudMaps = new Map<LightName, THREE.Texture[]>();
  private sunCache = new Map<number, THREE.Vector3>();
  private frustum = new THREE.Frustum(); private m4 = new THREE.Matrix4(); private sph = new THREE.Sphere(); private v = new THREE.Vector3();

  constructor(kit: Kit) {
    const R = this.root;
    this.skyMat = new THREE.ShaderMaterial({
      uniforms: { c0: { value: new THREE.Color() }, c1: { value: new THREE.Color() }, c2: { value: new THREE.Color() }, c3: { value: new THREE.Color() }, c4: { value: new THREE.Color() }, e: { value: new THREE.Vector4() } },
      vertexShader: "varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
      fragmentShader: `uniform vec3 c0, c1, c2, c3, c4; uniform vec4 e; varying vec3 vP;
        void main(){ float el = asin(clamp(normalize(vP).y, -1.0, 1.0));
          vec3 c = mix(c0, c1, smoothstep(0.0, e.x, el)); c = mix(c, c2, smoothstep(e.x, e.y, el));
          c = mix(c, c3, smoothstep(e.y, e.z, el)); c = mix(c, c4, smoothstep(e.z, e.w, el)); gl_FragColor = vec4(c, 1.0); }`,
      side: THREE.BackSide, depthWrite: false, fog: false,
    });
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(1100, 48, 24), this.skyMat);
    this.sky.renderOrder = -1; this.sky.frustumCulled = false; this.sky.layers.set(NOINK); R.add(this.sky);
    this.stars = new THREE.Mesh(new THREE.SphereGeometry(1000, 32, 16, 0, Math.PI * 2, 0, Math.PI * 0.42),
      new THREE.MeshBasicMaterial({ map: starTex(), transparent: true, depthWrite: false, fog: false, side: THREE.BackSide }));
    this.stars.renderOrder = -0.8; this.stars.frustumCulled = false; this.stars.layers.set(NOINK); R.add(this.stars);
    this.disc = new THREE.Sprite(new THREE.SpriteMaterial({ map: discTex(), fog: false, depthWrite: false }));
    this.halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTex(), fog: false, depthWrite: false, transparent: true, blending: THREE.AdditiveBlending }));
    this.disc.renderOrder = -0.5; this.halo.renderOrder = 5;
    for (const m of [this.disc, this.halo]) { m.frustumCulled = false; m.layers.set(NOINK); R.add(m); }
    this.sun.castShadow = true; this.sun.shadow.mapSize.set(4096, 4096);
    R.add(this.sun, this.sun.target, this.hemi);
    for (let i = 0; i < 10; i++) {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, fog: false, color: new THREE.Color(1.05, 1.05, 1.05) }));
      m.layers.set(NOINK); m.userData.k = i; this.clouds.push(m); R.add(m);
    }
    this.anim = buildSets(R, kit);
  }

  /** key light direction for a shot: mean view direction turned az toward screen right, lifted el (engine rule) */
  private shotSun(s: ShotDef) {
    let v = this.sunCache.get(s.id);
    if (v) return v;
    let fx = 0, fz = 0;
    for (let f = s.a; f < s.b; f += 3) { const c = camAt(s.id, f), x = c.look[0] - c.pos[0], z = c.look[2] - c.pos[2], n = Math.hypot(x, z) || 1; fx += x / n; fz += z / n; }
    const n = Math.hypot(fx, fz) || 1; fx /= n; fz /= n;
    const L = MLIGHTS[s.light], az = THREE.MathUtils.degToRad(s.sunAz ?? L.az), el = THREE.MathUtils.degToRad(s.sunEl ?? L.el);
    const hx = fx * Math.cos(az) - fz * Math.sin(az), hz = fz * Math.cos(az) + fx * Math.sin(az);
    v = new THREE.Vector3(hx * Math.cos(el), Math.sin(el), hz * Math.cos(el)).normalize();
    this.sunCache.set(s.id, v);
    return v;
  }
  private cloudsFor(l: LightName) {
    let m = this.cloudMaps.get(l);
    if (!m) { m = [0, 1, 2, 3].map((k) => cloudHD(k + 10 * l.length, MLOOK[l].cloud)); this.cloudMaps.set(l, m); }
    return m;
  }
  private actor(i: number) { while (this.actors.length <= i) this.actors.push(new Actor(this.root)); return this.actors[i]; }
  private fx(i: number) { while (this.fxs.length <= i) this.fxs.push(new Fx(this.root)); return this.fxs[i]; }

  update(id: number, f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const s = SHOTS[id - 1], L = MLIGHTS[s.light], K = MLOOK[s.light], t = f / FPS;
    const c = camAt(id, f);
    cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look); cam.rotateZ(c.roll + 0.012 * kickAt(f)); cam.translateY(0.06 * kickAt(f));
    cam.fov = c.fov; cam.near = 0.05; cam.far = 1500; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    cam.layers.enable(NOINK);
    const focus = V(...c.look), dist = cam.position.distanceTo(focus), sunDir = this.shotSun(s);
    // ---- light rig ----
    this.hemi.color.set(L.sky); this.hemi.groundColor.set(L.ground); this.hemi.intensity = L.hemiI;
    this.sun.color.set(L.sunCol); this.sun.intensity = L.sunI;
    const Rr = THREE.MathUtils.clamp(dist * 1.2 + 6, 8, 60);
    this.sun.position.copy(focus).addScaledVector(sunDir, 200); this.sun.target.position.copy(focus);
    const sc = this.sun.shadow.camera;
    sc.left = -Rr; sc.right = Rr; sc.top = Rr; sc.bottom = -Rr; sc.near = 20; sc.far = 420; sc.updateProjectionMatrix();
    this.sun.shadow.bias = L.bias; this.sun.shadow.normalBias = L.normalBias * (Rr / 12);
    TONE.uLitCol.value.set(...L.lit); TONE.uShadeCol.value.set(...L.shade); TONE.uShadeLift.value.set(...L.lift);
    TONE.uLambert.value = L.lambert; TONE.uSideK.value = L.sideK; TONE.uTerm.value = L.term; TONE.uBounce.value.set(...K.bounce); TONE.uSat.value = K.sat;
    CHAR.uCharTint.value.set(...L.charTint); CHAR.uCharShade.value = L.charShade; CHAR.uGrad.value = L.charGrad;
    CHAR.uBodyGrad.value = L.bodyGrad; CHAR.uSideTint.value.set(...L.sideTint);
    // ---- sky, stars, sun / moon, fog, clouds ----
    const su = this.skyMat.uniforms;
    K.sky.c.forEach((h, i) => untone(h, su["c" + i].value));
    const e = K.sky.e.map((d) => THREE.MathUtils.degToRad(d)); su.e.value.set(e[1], e[2], e[3], e[4]);
    this.sky.position.copy(cam.position); this.stars.position.copy(cam.position);
    this.stars.visible = false;
    untone(L.fog, this.fog.color); this.fog.near = L.fogNear; this.fog.far = L.fogFar; scene.fog = this.fog; scene.background = null;
    this.disc.visible = this.halo.visible = s.light === "high" || s.light === "golden" || s.light === "dusk";
    if (this.disc.visible) {
      const moon = false, dir = moon ? sunDir : V(sunDir.x, Math.max(0.03, sunDir.y * 0.4), sunDir.z).normalize();
      this.disc.position.copy(cam.position).addScaledVector(dir, 900);
      this.disc.scale.setScalar(2 * 900 * Math.tan(THREE.MathUtils.degToRad(moon ? 1.6 : 2.0)));
      (this.disc.material as THREE.SpriteMaterial).color.set(moon ? "#f6f3e6" : L.sunDisc).multiplyScalar(moon ? 1.6 : 4.5);
      this.halo.position.copy(this.disc.position); this.halo.scale.setScalar(2 * 900 * Math.tan(THREE.MathUtils.degToRad(moon ? 9 : 22)));
      (this.halo.material as THREE.SpriteMaterial).color.set(moon ? "#9fb4ff" : L.sunDisc).multiplyScalar(moon ? 0.5 : 1.1);
    }
    const maps = this.cloudsFor(s.light);
    for (const m of this.clouds) {
      const k = m.userData.k as number, a = (k / 10) * Math.PI * 2 + 0.4 + t * 0.004, d = 640 + (k % 3) * 60, w = 140 + (k % 4) * 35;
      m.position.set(cam.position.x + Math.cos(a) * d, 70 + (k % 4) * 34, cam.position.z + Math.sin(a) * d); m.scale.set(w, w / 2, 1);
      m.lookAt(cam.position.x, m.position.y, cam.position.z);
      (m.material as THREE.MeshBasicMaterial).map = maps[k % 4];
      m.visible = s.light !== "cabin" && s.light !== "cabinDark";
    }
    animate(this.anim, id, f);
    // ---- cast + effects ----
    const right = V(0, 0, 0).setFromMatrixColumn(cam.matrixWorld, 0), up = V(0, 0, 0).setFromMatrixColumn(cam.matrixWorld, 1);
    const fwd = V(0, 0, 0).setFromMatrixColumn(cam.matrixWorld, 2).negate();
    const info: Cam = { pos: cam.position.clone(), right, up, fwd, sun: sunDir, light: s.light };
    const st = stageAt(id, f, info);
    this.frustum.setFromProjectionMatrix(this.m4.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
    let ai = 0;
    const used: Actor[] = [];
    for (const p of st.places) {
      const k = p.scale ?? 1;
      if (!this.frustum.intersectsSphere(this.sph.set(this.v.set(p.x, p.y + 1.1 * k, p.z), 2.5 * k))) continue;
      const a = this.actor(ai++), [w, h, kk] = p.size ?? [300, 500, 0.5];
      a.r = this.pool.req(p.key, w, h, kk, p.draw);
      a.mesh.visible = true; a.mesh.position.set(p.x, p.y, p.z);
      a.mesh.rotation.set(0, p.yaw ?? Math.atan2(cam.position.x - p.x, cam.position.z - p.z), p.roll ?? 0);
      a.mesh.scale.set(p.mirror ? -k : k, k, k);
      a.mesh.castShadow = L.actorShadow;
      used.push(a);
    }
    for (let i = ai; i < this.actors.length; i++) this.actors[i].mesh.visible = false;
    let fi = 0;
    const fused: Fx[] = [];
    for (const p of st.fx) {
      if (!this.frustum.intersectsSphere(this.sph.set(this.v.set(p.x, p.y, p.z), Math.max(p.w, p.h)))) continue;
      const e2 = this.fx(fi++);
      e2.r = this.pool.req(p.key, p.cw, p.ch, 1, p.draw);
      e2.use(!!p.soft); e2.mesh.visible = true; e2.mesh.position.set(p.x, p.y, p.z);
      if (p.flat) e2.mesh.rotation.set(-Math.PI / 2, 0, p.rot ?? 0);
      else { e2.mesh.quaternion.copy(cam.quaternion); e2.mesh.rotateZ(p.rot ?? 0); }
      e2.mesh.scale.set(p.w, p.h, 1);
      fused.push(e2);
    }
    for (let i = fi; i < this.fxs.length; i++) this.fxs[i].mesh.visible = false;
    this.pool.flush();
    for (const a of used) a.bind();
    for (const e3 of fused) e3.bind();
    return focus;
  }
}

