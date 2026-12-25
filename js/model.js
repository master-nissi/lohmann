// 3D-Modell: jede feste Masche der Anleitung wird als eigene Garnschlaufe gesetzt.
import * as T from "../vendor/three.module.min.js";
import { REF, COLORS, profile } from "./pattern.js";

const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
const TAU = Math.PI * 2, lerp = (a, b, t) => a + (b - a) * t, sstep = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647); // fest, damit das Bild gleich bleibt
const col = c => new T.Color(COLORS[c]?.hex || c);

let mats, geo = {};
async function materials() {
  if (mats) return mats;
  const tl = new T.TextureLoader(), load = u => tl.loadAsync(new URL(u, import.meta.url).href);
  const [nm, ao] = await Promise.all([load("../assets/garn-normal.jpg"), load("../assets/garn-schatten.jpg")]);
  for (const t of [nm, ao]) { t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8; }
  ao.colorSpace = T.SRGBColorSpace;
  const yarn = o => new T.MeshStandardMaterial({ map: ao, normalMap: nm, normalScale: new T.Vector2(.75, .75), roughness: .72, envMapIntensity: .55, ...o });
  mats = {
    stitch: yarn({ vertexColors: true }), yarn: yarn({}),
    core: new T.MeshStandardMaterial({ vertexColors: true, roughness: 1, envMapIntensity: .2, side: T.DoubleSide }),
    fuzz: new T.MeshStandardMaterial({ roughness: .9, envMapIntensity: .5, side: T.DoubleSide }),
    black: new T.MeshPhysicalMaterial({ color: "#08080a", roughness: .12, clearcoat: 1, clearcoatRoughness: .04, envMapIntensity: 1.3 }),
    ring: new T.MeshPhysicalMaterial({ color: "#cfd3d4", roughness: .15, clearcoat: 1, transparent: true, opacity: .8, envMapIntensity: 1.2 }),
    glint: new T.MeshBasicMaterial({ color: "#fff" }),
  };
  return mats;
}

// Eine Masche: zwei Garnschenkel in V-Form, Einheitsgröße 1 × 1
function stitchGeo(seg, rad) {
  const key = seg + "/" + rad; if (geo[key]) return geo[key];
  const pos = [], nor = [], uv = [], colr = [], idx = [];
  for (const side of [-1, 1]) {
    const c = new T.CatmullRomCurve3([V(side * .05, -.6, -.2), V(side * .16, -.3, .12), V(side * .27, .04, .24), V(side * .33, .34, .13), V(side * .3, .56, -.2)]);
    const base = pos.length / 3;
    for (let i = 0; i <= seg; i++) {
      const u = i / seg, p = c.getPointAt(u), t = c.getTangentAt(u), b = V(0, 0, 1).cross(t).normalize(), n = t.clone().cross(b).normalize();
      const r = .235 * (.8 + .2 * Math.sin(Math.PI * u));
      for (let j = 0; j <= rad; j++) {
        const a = j / rad * TAU, d = b.clone().multiplyScalar(Math.cos(a)).addScaledVector(n, Math.sin(a) * 1.05);
        const q = p.clone().addScaledVector(d, r); pos.push(q.x, q.y, q.z); nor.push(d.x, d.y, d.z);
        uv.push(u * 1.5 + (side > 0 ? .37 : 0), j / rad * (1));
        const k = lerp(.16, 1, sstep(-.2, .24, q.z)); colr.push(k, k, k);
      }
    }
    for (let i = 0; i < seg; i++) for (let j = 0; j < rad; j++) {
      const a = base + i * (rad + 1) + j, b = a + rad + 1; idx.push(a, a + 1, b, b, a + 1, b + 1);
    }
  }
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(pos, 3)); g.setAttribute("normal", new T.Float32BufferAttribute(nor, 3));
  g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2)); g.setAttribute("color", new T.Float32BufferAttribute(colr, 3)); g.setIndex(idx);
  return geo[key] = g;
}

// Sammelt Maschen, sortiert nach Runde
class Stitches {
  constructor() { this.m = []; this.c = []; this.r = []; }
  add(p, x, y, z, sx, sy, sz, c, ring, wob = 1) {
    const M = new T.Matrix4(), j = wob * .05;
    const rot = new T.Matrix4().makeRotationZ((rnd() - .5) * .16 * wob), k = 1 + (rnd() - .5) * j;
    M.makeBasis(x, y, z).multiply(rot).scale(V(sx * k, sy * k, sz * (1 + (rnd() - .5) * .16 * wob))).setPosition(p);
    const cc = col(c), f = 1 + (rnd() - .5) * .1; cc.multiplyScalar(f); this.m.push(M); this.c.push(cc); this.r.push(ring);
  }
  mesh(g, mat) {
    const n = this.m.length, o = this.r.map((_, i) => i).sort((a, b) => this.r[a] - this.r[b] || a - b);
    const im = new T.InstancedMesh(g, mat, n), end = [];
    o.forEach((k, i) => { im.setMatrixAt(i, this.m[k]); im.setColorAt(i, this.c[k]); end[this.r[k]] = i + 1; });
    for (let i = 0; i < end.length; i++) end[i] ??= end[i - 1] ?? 0;
    im.userData.end = end; im.castShadow = im.receiveShadow = true; im.frustumCulled = false; return im;
  }
}

const ellipse = (P, q) => { // Halbachsen aus Umfang und Verhältnis
  const h = ((1 - q) / (1 + q)) ** 2, per = Math.PI * (1 + q) * (1 + 3 * h / (10 + Math.sqrt(4 - 3 * h))); const a = P / per; return [a, a * q];
};
function even(a, b, n, off) { // Winkel mit gleichem Bogenabstand
  const S = 180, L = [0]; for (let i = 1; i <= S; i++) { const t = (i - .5) / S * TAU; L.push(L[i - 1] + Math.hypot(a * Math.sin(t), b * Math.cos(t))); }
  const out = []; let j = 0;
  for (let i = 0; i < n; i++) { const s = (((i + off) / n) % 1) * L[S]; j = 0; let lo = 0, hi = S; while (hi - lo > 1) { j = (lo + hi) >> 1; L[j] > s ? hi = j : lo = j; } out.push((lo + (s - L[lo]) / (L[hi] - L[lo])) / S * TAU); }
  return out;
}
const at = (R, t) => R.o.clone().addScaledVector(R.x, R.a * Math.cos(t)).addScaledVector(R.z, R.b * Math.sin(t));

// Ringe → Maschen + dunkler Kern darunter
function knit(rings, w, h, group, { gmesh, capA = true, capB = true, extra } = {}) {
  const S = new Stitches(), N = rings.length;
  const frame = (i, t) => {
    const p = at(rings[i], t), lo = at(rings[Math.max(0, i - 1)], t), hi = at(rings[Math.min(N - 1, i + 1)], t);
    const R = rings[i], tan = R.x.clone().multiplyScalar(-R.a * Math.sin(t)).addScaledVector(R.z, R.b * Math.cos(t)).normalize();
    let up = hi.sub(lo); if (up.lengthSq() < 1e-6) up = V(0, 1, 0); up.addScaledVector(tan, -up.dot(tan)).normalize();
    const n = tan.clone().cross(up).normalize(); // zeigt je nach Drehsinn nach innen oder außen
    const out = p.clone().sub(R.o); if (i === 0 && capA) out.addScaledVector(R.dir, -R.a);
    if (n.dot(out) < 0) n.negate(); return { p, tan, up, n };
  };
  rings.forEach((R, i) => {
    even(R.a, R.b, R.n, i * .18).forEach(t => {
      const f = frame(i, t), x = f.up.clone().cross(f.n).normalize();
      const per = Math.PI * (3 * (R.a + R.b) - Math.sqrt((3 * R.a + R.b) * (R.a + 3 * R.b)));
      S.add(f.p, x, f.up, f.n, Math.min(per / R.n, w * 1.3) * 1.02, h * 1.04, w, R.c, i);
    });
  });
  extra?.(S);
  const M = 40, pos = [], cl = [], idx = [], push = (p, c) => { pos.push(p.x, p.y, p.z); cl.push(c.r, c.g, c.b); };
  rings.forEach((R, i) => { const c = col(R.c).multiplyScalar(.16); for (let j = 0; j <= M; j++) { const f = frame(i, j / M * TAU); push(f.p.addScaledVector(f.n, -w * .1), c); } });
  const row = M + 1, nV = N * row; push(rings[0].o, col(rings[0].c).multiplyScalar(.16)); push(rings[N - 1].o, col(rings[N - 1].c).multiplyScalar(.16));
  const seg = []; if (capA) for (let j = 0; j < M; j++) idx.push(nV, j, j + 1); seg[0] = idx.length;
  for (let i = 1; i < N; i++) { for (let j = 0; j < M; j++) { const a = (i - 1) * row + j, b = a + row; idx.push(a, b, a + 1, a + 1, b, b + 1); } seg[i] = idx.length; }
  if (capB) { for (let j = 0; j < M; j++) idx.push(nV + 1, (N - 1) * row + j, (N - 1) * row + j + 1); seg[N - 1] = idx.length; }
  const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(pos, 3)); g.setAttribute("color", new T.Float32BufferAttribute(cl, 3)); g.setIndex(idx); g.computeVertexNormals();
  const core = new T.Mesh(g, mats.core); core.receiveShadow = true; core.userData.seg = seg; core.frustumCulled = false;
  const st = S.mesh(gmesh, mats.stitch); group.add(core, st); return { st, core, frame };
}

function tube(points, r, c, { seg = 28, rep = null, mat, closed = false } = {}) {
  const cu = points.getPoint ? points : new T.CatmullRomCurve3(points, closed), g = new T.TubeGeometry(cu, seg, r, 8, closed), L = cu.getLength(), uv = g.attributes.uv;
  const k = rep ?? L / (r * TAU * .7); for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * k);
  const m = (mat || mats.yarn).clone(); m.color = col(c); const o = new T.Mesh(g, m); o.castShadow = o.receiveShadow = true; o.userData.own = true; return o;
}
const basis = (o, x, y, z, p) => { o.matrixAutoUpdate = false; o.matrix.makeBasis(x, y, z).setPosition(p); return o; };

export async function makeModel(d) {
  await materials(); seed = 7;
  const { P, w, h, s, kid, look: F } = d, root = new T.Group(), parts = {}, mm = x => x * s;
  const G = d.total > 24000 ? stitchGeo(3, 4) : d.total > 10000 ? stitchGeo(5, 5) : stitchGeo(9, 8), small = stitchGeo(5, 6);
  const part = id => { const g = new T.Group(); g.userData.id = id; root.add(g); return parts[id] = { g, meshes: [] }; };
  const Y = P.legH; // Füße stehen auf y = 0

  // Körper und Kopf
  const ratio = z => z < P.neckZ ? (r => lerp(lerp(.66, .8, sstep(0, 25, r)), .86, sstep(22, 80, r)))(z / P.neckZ * 89) : lerp(.88, .93, sstep(0, 14, (z - P.neckZ) / s));
  const br = P.bodyZ.map((q, i) => { const [a, b] = ellipse(TAU * q.r, ratio(q.z)); return { o: V(0, Y + q.z, 0), x: V(1), z: V(0, 0, 1), dir: V(0, 1), a, b, n: P.body[i].n, c: P.body[i].c }; });
  const lp = profile(P.leg.map(r => r.n), w, h, true), lr = Math.max(...lp.map(q => q.r)), lx = br[0].a - lr * 1.02;
  const body = part("koerper");
  const under = S => { // Unterseite zwischen den Beinen
    const R = br[0]; for (let k = 1; R.b - k * h * .95 > -h * .4; k++) {
      const a = R.a - k * h * .95, b = Math.max(h * .12, R.b - k * h * .95), n = Math.max(6, Math.round(2 * Math.PI * Math.sqrt((a * a + b * b) / 2) / w));
      even(a, b, n, k * .3).forEach(t => { const x = a * Math.cos(t), z = b * Math.sin(t); if (Math.hypot(Math.abs(x) - lx, z) < lr * .92) return;
        const tan = V(-a * Math.sin(t), 0, b * Math.cos(t)).normalize(), nn = V(0, -1, 0), up = nn.clone().cross(tan).normalize();
        S.add(V(x, Y - w * .1 * Math.min(k, 2), z), up.clone().cross(nn), up, nn, w, h, w, F.hose, 0); }); } };
  const bk = knit(br, w, h, body.g, { gmesh: G, extra: under }); body.meshes.push(bk);
  const surf = (z, x) => { // Punkt auf dem Körper: Höhe über Schritt, seitlicher Abstand (vorn)
    let i = 1; while (i < br.length - 1 && P.bodyZ[i].z < z) i++; const f = Math.min(1, Math.max(0, (z - P.bodyZ[i - 1].z) / (P.bodyZ[i].z - P.bodyZ[i - 1].z)));
    const t = Math.acos(Math.min(1, Math.max(-1, x / lerp(br[i - 1].a, br[i].a, f)))), A = bk.frame(i - 1, t), B = bk.frame(i, t);
    return { p: A.p.lerp(B.p, f), n: A.n.lerp(B.n, f).normalize() };
  };
  const side = (z, phi) => { let i = 0; while (i < br.length - 1 && P.bodyZ[i].z < z) i++; return bk.frame(i, Math.PI / 2 - phi); }; // phi: 0 vorn, + nach links der Figur

  // Trikotstreifen: zwei Linien aus Kettmaschen
  if (F.streifen) { const g = part("streifen").g, z0 = P.bodyZ[P.rim].z + h * .4, z1 = P.neckZ - mm(3);
    [["schwarz", 13.5], ["weiss", 17]].forEach(([c, x]) => { const n = Math.round((z1 - z0) / (w * .8)), S = new Stitches();
      for (let i = 0; i < n; i++) { const z = lerp(z0, z1, (i + .5) / n), f = surf(z, mm(x)), up = surf(z + 1, mm(x)).p.sub(surf(z - 1, mm(x)).p).normalize(); S.add(f.p.addScaledVector(f.n, w * .12), up.clone().cross(f.n), up, f.n, mm(3.4), w * .95, w * .8, c, i, .5); }
      g.add(S.mesh(G, mats.stitch)); }); }

  // Hosenbund
  const rim = part("bund"), RS = new Stitches(), rr = br[P.rim - 1];
  even(rr.a + w * .3, rr.b + w * .3, P.body[P.rim - 1].n, 0).forEach(t => {
    const R = { ...rr, a: rr.a + w * .3, b: rr.b + w * .3 }, p = at(R, t).add(V(0, h * .72)), tan = V(-R.a * Math.sin(t), 0, R.b * Math.cos(t)).normalize(), n = V(Math.cos(t) * R.b, 0, Math.sin(t) * R.a).normalize();
    RS.add(p, tan.clone().cross(n), tan, n, h * 1.05, w * .95, w * .95, F.hose, 0, .5);
  }); rim.g.add(RS.mesh(G, mats.stitch));

  // Beine
  const legs = part("beine");
  for (const sx of [-1, 1]) { const g = new T.Group(); legs.g.add(g);
    legs.meshes.push(knit(lp.map((q, i) => ({ o: V(sx * lx, q.z, 0), x: V(1), z: V(0, 0, 1), dir: V(0, 1), a: q.r, b: q.r, n: P.leg[i].n, c: P.leg[i].c })), w, h, g, { gmesh: G, capB: false })); }

  // Angesetzte Teile entlang einer Biegung: Basis im Körper, Rd 1 an der Spitze
  const limb = (id, rows, base, sx, e0, e1, fz, flat) => {
    const pr = profile(rows.map(r => r.n), w, h, true), L = pr.at(-1).z, pts = []; let p = base.clone(), last = L;
    for (let i = pr.length - 1; i >= 0; i--) { const e = lerp(e0, e1, 1 - pr[i].z / L) * Math.PI / 180, dir = V(sx * Math.cos(e), Math.sin(e), fz).normalize();
      p = p.clone().addScaledVector(dir, last - pr[i].z); last = pr[i].z; const X = V(0, 0, 1).cross(dir).normalize(), Z = X.clone().cross(dir).normalize(), k = flat ? sstep(L * .74, L, pr[i].z) : 0;
      pts[i] = { o: p, x: X, z: Z, dir: dir.clone().negate(), a: pr[i].r * (1 + .25 * k), b: pr[i].r * (1 - .6 * k), n: rows[i].n, c: rows[i].c }; }
    const g = new T.Group(); parts[id].g.add(g); parts[id].meshes.push(knit(pts, w, h, g, { gmesh: G })); return pts;
  };
  part("hoerner"); for (const sx of [-1, 1]) { const f = side(P.at(REF.horn.z), sx * Math.PI / 2 * .96); limb("hoerner", P.horn, f.p.addScaledVector(f.n, -w * .5), sx, 20, 52, .06); }
  part("arme"); const az = P.neckZ - mm(9);
  { const f = side(az, -Math.PI / 2), g = side(az, Math.PI / 2 * .98); limb("arme", P.arm, f.p.addScaledVector(f.n, -w * .3), -1, 32, 58, .16, true); limb("arme", P.arm, g.p.addScaledVector(g.n, -w * .3), 1, -42, -56, .16, true); }

  // Schnauze
  const mz = part("schnauze"), mp = profile(P.muzzle.map(r => r.n), w, h, true), mL = mp.at(-1).z, mf = surf(P.at(REF.muzzleZ), 0);
  { const out = mf.n.clone().add(V(0, -.05, .6)).normalize(), X = V(1), Z = X.clone().cross(out).normalize(), o = mf.p.clone().addScaledVector(out, -mm(3.6));
    const g = new T.Group(); mz.g.add(g);
    const rg = mp.map((q, i) => ({ o: o.clone().addScaledVector(out, mL - q.z), x: X, z: Z, dir: out.clone().negate(), a: q.r * 1.03, b: q.r * .97, n: P.muzzle[i].n, c: P.muzzle[i].c }));
    const k = knit(rg, w, h, g, { gmesh: G, capB: false }); mz.meshes.push(k);
    mz.nose = new T.Group(); g.add(mz.nose); const Rm = rg.at(-1).a;
    for (const sx of [-1, 1]) { const pt = (x, y) => { const rad = Math.hypot(x, y) * Rm; let i = 0; while (i < rg.length - 1 && rg[i].a < rad) i++; const f = k.frame(i, Math.atan2(-y, x)); return f.p.addScaledVector(f.n, w * .3); };
      mz.nose.add(tube([pt(sx * .44, .3), pt(sx * .36, .47), pt(sx * .22, .54), pt(sx * .12, .5)], w * .24, "schwarz", { seg: 16 })); } }

  // Ohren: gefalteter Kreis
  const ears = part("ohren"), eR = P.ear.length * h * .98;
  for (const sx of [-1, 1]) { const f = side(P.at(41), sx * (Math.PI / 2 + .12)), out = V(sx, .12, -.12).normalize(), g = new T.Group(); ears.g.add(g);
    const nn = V(0, -.86, .5); nn.addScaledVector(out, -nn.dot(out)).normalize(); const U = out.clone().cross(nn).normalize(), o = f.p.clone().addScaledVector(out, -h * .7);
    const sheet = (x, y, off) => { const v = (y + eR) / (2 * eR), K = lerp(eR * .34, eR * .8, sstep(0, .8, v)), a = x / K, wrap = Math.min(1.9, Math.abs(a)) * Math.sign(a);
      const N = nn.clone().multiplyScalar(Math.cos(wrap)).addScaledVector(U, -Math.sin(wrap));
      return { p: o.clone().addScaledVector(out, y + eR).addScaledVector(U, K * Math.sin(wrap)).addScaledVector(nn, K * (1 - Math.cos(wrap))).addScaledVector(N, off), N }; };
    const S = new Stitches();
    P.ear.forEach((r, i) => { const rad = (i + .62) * h * .98; for (let j = 0; j < r.n; j++) for (const face of [1, -1]) {
      const t = (j + i * .3) / r.n * TAU, a = sheet(rad * Math.sin(t), rad * Math.cos(t), face * w * .16), b = sheet((rad + .3) * Math.sin(t), (rad + .3) * Math.cos(t), face * w * .16), up = b.p.sub(a.p).normalize(), n = a.N.multiplyScalar(face);
      n.addScaledVector(up, -n.dot(up)).normalize(); S.add(a.p, up.clone().cross(n), up, n, TAU * rad / r.n, h * 1.05, w * .8, r.c, i); } });
    const st = S.mesh(G, mats.stitch); g.add(st); ears.meshes.push({ st }); }

  // Augen und Brauen
  const eyes = part("augen"), er = d.eye.mm / 2;
  for (const sx of [-1, 1]) { const f = surf(P.at(REF.eyeZ), sx * mm(REF.eyeGap) / 2), n = f.n.clone().add(V(0, 0, .45)).normalize(), X = V(0, 1).cross(n).normalize(), Z = X.clone().cross(n).normalize(), g = new T.Group();
    basis(g, X, n, Z, f.p.clone().addScaledVector(n, w * .28)); eyes.g.add(g);
    if (kid) { const S = new Stitches(), k = Math.max(2, Math.round(er / (h * .8))); for (let i = 0; i < k; i++) for (let j = 0; j < 6 * (i + 1); j++) { const r = (i + .55) * er / k, t = j / (6 * (i + 1)) * TAU, up = V(Math.sin(t), 0, Math.cos(t));
        S.add(up.clone().multiplyScalar(r).setY(w * .1), up.clone().cross(V(0, 1)), up, V(0, 1), TAU * r / (6 * (i + 1)) * 1.1, er / k * 1.1, w * .7, "schwarz", 0); }
      g.add(S.mesh(small, mats.stitch)); const gl = tube([V(-er * .5, w * .62, -er * .32), V(-er * .2, w * .68, -er * .5)], w * .2, "weiss", { seg: 6 }); g.add(gl); }
    else { const dome = new T.SphereGeometry(1, 32, 14, 0, TAU, 0, Math.PI / 2), a = new T.Mesh(dome, mats.black), b = new T.Mesh(dome, mats.ring), c = new T.Mesh(new T.TorusGeometry(er * .97, er * .06, 8, 40), mats.ring);
      a.scale.set(er * .76, er * .62, er * .76); b.scale.set(er, er * .38, er); c.rotation.x = Math.PI / 2; a.castShadow = true;
      const gl = new T.Mesh(new T.SphereGeometry(er * .11, 12, 8), mats.glint); gl.position.set(-er * .28, er * .54, -er * .32); g.add(a, b, c, gl);
      const arc = []; for (let i = 0; i <= 8; i++) { const t = lerp(-.5, 1.5, i / 8); arc.push(V(sx * Math.cos(t) * er * 1.1, 0, Math.sin(t) * er * 1.1)); } g.add(tube(arc, w * .17, "weiss", { seg: 16 })); } }
  const brows = part("brauen");
  for (const sx of [-1, 1]) { const y0 = REF.eyeZ + 7.4, pts = [[4.5, 5.2], [9, 5.4], [14, 3.6], [19, .2]].map(([x, y]) => { const f = surf(P.at(y0 + y), sx * mm(x)); return f.p.addScaledVector(f.n, w * .3); }); brows.g.add(tube(pts, w * .22, "schwarz", { seg: 20 })); }

  // Band aus drei Streifen: Schal
  const scarf = part("schal"), SS = new Stitches(), sw = mm(3.5), cols = [F.schal, "weiss", "schwarz"];
  const ribbon = (pts, normal, closed) => { const cu = new T.CatmullRomCurve3(pts, closed), L = cu.getLength(), n = Math.round(L / (w * .92));
    for (let i = 0; i < n; i++) { const u = (i + .5) / n, p = cu.getPointAt(u), t = cu.getTangentAt(u), N = normal(p, u).clone(); N.addScaledVector(t, -N.dot(t)).normalize(); const W = t.clone().cross(N).normalize();
      if (closed && W.y < 0) W.negate();
      cols.forEach((c, k) => { const X = t.clone().cross(N).normalize(); SS.add(p.clone().addScaledVector(W, (1 - k) * sw), X, t, N, sw * 1.12, w * .98, w * .95, c, k, .6);
        SS.add(p.clone().addScaledVector(W, (1 - k) * sw).addScaledVector(N, -w * .2), X.clone().negate(), t, N.clone().negate(), sw * 1.12, w * .98, w * .8, c, k, .6); }); } return cu; };
  { const nz = P.neckZ - mm(2.4), i = P.neck, a = br[i].a + w * .55, b = br[i].b + w * .55, pts = []; for (let j = 0; j < 24; j++) { const t = -j / 24 * TAU; pts.push(V(a * Math.cos(t), Y + nz, b * Math.sin(t))); }
    ribbon(pts, p => V(p.x / (a * a), 0, p.z / (b * b)), true);
    const phi = 2.45, kp = V(a * Math.sin(phi), Y + nz - mm(1), b * Math.cos(phi)), out = V(Math.sin(phi), 0, Math.cos(phi)), tg = V(Math.cos(phi), 0, -Math.sin(phi)), up = V(0, 1);
    const q = (r, u, t) => kp.clone().addScaledVector(out, mm(r)).addScaledVector(up, mm(u)).addScaledVector(tg, mm(t));
    const kr = 6.2, loop = []; for (let j = 0; j < 14; j++) { const t = j / 14 * TAU; loop.push(q(2.4 + Math.cos(t) * 4.2, Math.sin(t) * kr, 0)); }
    const kc = q(2.4, 0, 0); { const cu = loop; const keep = cols.slice(); ribbon(cu, p => p.clone().sub(kc)); void keep; }
    const ends = [[q(4, -2, 1), q(8, -9, 5), q(9, -20, 9), q(8, -32, 11)], [q(4, -2, -1), q(8.5, -8, -5), q(10, -18, -10), q(9.5, -28, -16)]];
    for (const e of ends) { const cu = ribbon(e, () => out), end = cu.getPointAt(1), t = cu.getTangentAt(1), W = t.clone().cross(out).normalize();
      cols.forEach((c, k) => { for (let j = 0; j < 2; j++) { const o = end.clone().addScaledVector(W, (1 - k) * sw + (j - .5) * sw * .4), L = mm(kid ? 7 : 15 + rnd() * 6);
        scarf.g.add(tube([o.clone().addScaledVector(t, -mm(2)), o.clone().addScaledVector(t, L * .5).addScaledVector(W, mm(rnd() * 3 - 1.5)), o.clone().addScaledVector(t, L).addScaledVector(W, mm(rnd() * 7 - 3.5)).addScaledVector(out, mm(rnd() * 3))], w * .2, c, { seg: 12 })); } }); }
    scarf.g.add(SS.mesh(d.total > 10000 ? small : G, mats.stitch)); }

  // Schwanz
  const tail = part("schwanz"); { const f = side(P.bodyZ[P.rim - 1].z, Math.PI), o = f.p, q = (x, y, z) => o.clone().add(V(mm(x), mm(y), mm(z)));
    const cu = new T.CatmullRomCurve3([q(0, 0, 1), q(-1, 1, -6), q(-5, -8, -11), q(-10, -22, -11), q(-13, -36, -8)]), n = 90, fr = cu.computeFrenetFrames(n), R = w * .3;
    for (let k = 0; k < 3; k++) { const pts = []; for (let i = 0; i <= n; i++) { const a = i / n * TAU * 5.5 + k * TAU / 3; pts.push(cu.getPointAt(i / n).addScaledVector(fr.normals[i], Math.cos(a) * R).addScaledVector(fr.binormals[i], Math.sin(a) * R)); } tail.g.add(tube(pts, w * .31, F.fell, { seg: 160 })); }
    const e = cu.getPointAt(1), L = mm(REF.tassel); tail.g.add(new T.Mesh(new T.SphereGeometry(w * .75, 14, 10), Object.assign(mats.yarn.clone(), { color: col(F.quaste) })).translateX(e.x).translateY(e.y).translateZ(e.z));
    for (let k = 0; k < 22; k++) { const a = k * 2.4, r = Math.sqrt(k / 22), dx = Math.cos(a) * r, dz = Math.sin(a) * r; tail.g.add(tube([e.clone(), e.clone().add(V(dx * mm(3), -L * .3, dz * mm(3))), e.clone().add(V(dx * mm(6), -L * (.9 + rnd() * .1), dz * mm(5)))], w * .19, F.quaste, { seg: 8 })); } }

  // Locken
  const hair = part("locken"); { const c = kid ? F.locke : F.draht[1], fib = [], N = V(), B = V(), Tn = V();
    // Pfeifenputzer: drei Büschel aus umgebogenen Schlaufen
    const strands = kid ? [[-7, -.5], [0, 0], [7, .5]] : [[-6.5, -.55, 13, 2.6], [-4, -.12, 11, 2.3], [.5, .06, 15, 2.5], [5, .75, 12, 2.4], [6.5, 1.15, 13, 3]];
    for (const [x, lean, hh, ww] of strands) { const f = surf(P.at(57.5), mm(x)), pts = [], H = mm(kid ? 9 : hh);
      if (kid) { pts.push(f.p.clone().add(V(0, -mm(2), 0))); for (let i = 0; i <= 34; i++) { const t = i / 34, a = t * TAU * 3.2; pts.push(f.p.clone().add(V(lean * H * t * 1.6 + Math.cos(a) * mm(2.6), H * .4 + H * t * 1.1, mm(2) + Math.sin(a) * mm(2.6)))); } }
      else { const ax = V(Math.sin(lean), Math.cos(lean), .12), sd = V(Math.cos(lean), -Math.sin(lean), 0); for (let i = 0; i <= 14; i++) { const t = i / 14, q = Math.sin(Math.PI * t), k = -Math.sin(TAU * t) * (.35 + .65 * q); pts.push(f.p.clone().addScaledVector(ax, H * q - mm(1.5)).addScaledVector(sd, mm(ww) * k).add(V(0, 0, mm(2.2) * Math.cos(Math.PI * t) * (1 - q * .4)))); } }
      const cu = new T.CatmullRomCurve3(pts), r = mm(kid ? 1.5 : 1.45); hair.g.add(tube(cu, r, c, { seg: 90, mat: kid ? mats.yarn : mats.fuzz }));
      if (!kid) { const n = 60, fr = cu.computeFrenetFrames(n); for (let k = 0; k < 1500; k++) { const i = Math.floor(rnd() * (n + 1)), a = rnd() * TAU, p = cu.getPointAt(Math.min(1, (i + rnd() - .5) / n < 0 ? 0 : (i + rnd() * .9) / n));
        const dirv = fr.normals[i].clone().multiplyScalar(Math.cos(a)).addScaledVector(fr.binormals[i], Math.sin(a)).addScaledVector(fr.tangents[i], (rnd() - .5) * .7).normalize(); fib.push([p, dirv, r + mm(.75 + rnd() * .55)]); } } }
    if (fib.length) { const im = new T.InstancedMesh(new T.ConeGeometry(mm(.24), 1, 3).translate(0, .5, 0), mats.fuzz, fib.length), q = new T.Quaternion(), M = new T.Matrix4(); fib.forEach(([p, dv, L], i) => { q.setFromUnitVectors(V(0, 1), dv); im.setMatrixAt(i, M.compose(p, q, V(1, L, 1))); im.setColorAt(i, col(c).multiplyScalar(.72 + rnd() * .6)); }); im.castShadow = true; im.frustumCulled = false; hair.g.add(im); } }

  root.userData = { parts, height: P.height };
  return root;
}

// Welche Teile zu welchem Bild gehören
const SHOW = {
  alles: null, beine: ["beine"], koerper: ["beine", "koerper", "bund"], kopf: ["beine", "koerper", "bund", "streifen"], schnauze: ["schnauze"], hoerner: ["hoerner"], ohren: ["ohren"],
  arme: ["arme"], schwanz: ["schwanz"], schal: ["schal"], locken: ["locken"],
};
const ONE = { beine: 0, hoerner: 1, ohren: 1, arme: 1 };

export class Studio {
  constructor() {
    this.r = new T.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
    const r = this.r; r.toneMapping = T.NeutralToneMapping; r.toneMappingExposure = 1.05; r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap; r.shadowMap.autoUpdate = false;
    this.scene = new T.Scene(); this.cam = new T.PerspectiveCamera(24, 1, 1, 5000);
    const env = new T.Scene(); env.background = new T.Color("#8a9099"); const box = (x, y, z, sx, sy, k) => { const m = new T.Mesh(new T.PlaneGeometry(sx, sy), new T.MeshBasicMaterial({ color: new T.Color(k, k, k), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); env.add(m); };
    box(-5, 6, 6, 5, 5, 7); box(7, 3, 2, 2, 6, 3); box(0, 8, -3, 8, 3, 3); box(0, -6, 0, 12, 12, .25);
    const pm = new T.PMREMGenerator(r); this.scene.environment = pm.fromScene(env, .03).texture; pm.dispose();
    this.scene.add(new T.HemisphereLight("#ffffff", "#7c6f68", .9));
    this.key = new T.DirectionalLight("#fff6ea", 2.5); this.key.castShadow = true; this.key.shadow.mapSize.set(2048, 2048); this.key.shadow.radius = 5; this.key.shadow.normalBias = .6; this.key.shadow.bias = -.0006;
    this.back = new T.DirectionalLight("#dfeaff", 1.5); this.scene.add(this.key, this.key.target, this.back);
    this.floor = new T.Mesh(new T.CircleGeometry(1, 48), new T.ShadowMaterial({ opacity: .2 })); this.floor.rotation.x = -Math.PI / 2; this.floor.receiveShadow = true; this.scene.add(this.floor);
    this.last = null;
  }
  setModel(m) {
    if (this.model) { this.scene.remove(this.model); this.model.traverse(o => { if (o.isInstancedMesh) o.dispose(); else if (o.isMesh && !Object.values(mats).includes(o.material)) o.material.dispose(); if (o.geometry && !Object.values(geo).includes(o.geometry)) o.geometry.dispose(); }); }
    this.model = m; this.scene.add(m); this.last = null; this.boxes = {};
    const H = m.userData.height, c = this.key.shadow.camera; this.key.position.set(-H * .75, H * 3.1, H * 1.5); this.key.target.position.set(0, H * .5, 0); this.back.position.set(H, H * 1.4, -H * 1.6);
    Object.assign(c, { left: -H * .8, right: H * .8, top: H * .8, bottom: -H * .8, near: H * .5, far: H * 5 }); c.updateProjectionMatrix(); this.floor.scale.setScalar(H * 1.5); this.floor.position.y = -.4;
    this.key.shadow.normalBias = H * .0035;
  }
  arrange(id, upto) {
    const k = id + "|" + upto; if (this.last === k) return; this.last = k; const { parts } = this.model.userData, show = SHOW[id];
    for (const p in parts) { const P = parts[p]; P.g.visible = !show || show.includes(p); const own = p === id || (id === "kopf" && p === "koerper");
      P.g.children.forEach((g, i) => { if (ONE[p] !== undefined) g.visible = id !== p || i === ONE[p]; });
      P.meshes.forEach(m => { const e = m.st.userData.end, cut = own && upto != null ? Math.max(-1, Math.min(upto, e.length - 1)) : e.length - 1; m.st.count = cut < 0 ? 0 : e[cut]; if (m.core) { m.core.visible = cut >= 0; m.core.geometry.setDrawRange(0, cut < 0 ? 0 : m.core.userData.seg[cut]); } });
      if (P.nose) P.nose.visible = !own || upto == null || upto >= P.meshes[0].st.userData.end.length - 1; }
    if (parts.bund && show) parts.bund.g.visible = show.includes("bund") && (id === "kopf" || upto == null || upto >= this.rimAt);
    this.floor.visible = id === "alles"; this.r.shadowMap.needsUpdate = true;
  }
  box(id) { // fester Bildausschnitt, unabhängig vom Fortschritt
    if (this.boxes[id]) return this.boxes[id]; this.arrange(id, null); const b = new T.Box3(), t = new T.Box3(), M = new T.Matrix4(), p = V(); this.model.updateMatrixWorld(true);
    this.model.traverseVisible(o => { if (o.isInstancedMesh) { const step = Math.max(1, Math.floor(o.count / 1500)); for (let i = 0; i < o.count; i += step) { o.getMatrixAt(i, M); b.expandByPoint(p.setFromMatrixPosition(M).applyMatrix4(o.matrixWorld)); } } else if (o.isMesh) { o.geometry.computeBoundingBox(); b.union(t.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld)); } });
    return this.boxes[id] = b;
  }
  draw(v) { // v: {canvas,id,upto,yaw,pitch,zoom,pad}
    if (!this.model) return; const cv = v.canvas, dpr = Math.min(2, devicePixelRatio || 1), W = Math.round(cv.clientWidth * dpr), Hh = Math.round(cv.clientHeight * dpr); if (!W || !Hh) return;
    const b = this.box(v.id), c = b.getCenter(V()), sz = b.getSize(V()); this.arrange(v.id, v.upto ?? null);
    if (cv.width !== W || cv.height !== Hh) { cv.width = W; cv.height = Hh; }
    const full = v.id === "alles", rx = full ? Math.max(sz.x, sz.z) / 2 : Math.hypot(sz.x, sz.z) / 2, ry = sz.y / 2 + (full ? 0 : Math.hypot(sz.x, sz.z) * .5 * Math.abs(Math.sin(v.pitch)));
    const cam = this.cam, tan = Math.tan(cam.fov * Math.PI / 360); cam.aspect = W / Hh;
    const dist = Math.max(ry / tan, rx / (tan * cam.aspect)) * (v.pad || 1.12) / (v.zoom || 1) + (full ? sz.z * .3 : rx * .6);
    if (full) { c.x = c.z = 0; if (v.lookY != null) c.y = b.min.y + sz.y * v.lookY; }
    cam.position.set(c.x + dist * Math.sin(v.yaw) * Math.cos(v.pitch), c.y + dist * Math.sin(v.pitch), c.z + dist * Math.cos(v.yaw) * Math.cos(v.pitch)); cam.near = dist * .05; cam.far = dist * 5; cam.lookAt(c); cam.updateProjectionMatrix();
    if (this.w !== W || this.h !== Hh) { this.r.setSize(W, Hh, false); this.w = W; this.h = Hh; }
    this.r.render(this.scene, cam); const x = cv.getContext("2d"); x.clearRect(0, 0, W, Hh); x.drawImage(this.r.domElement, 0, 0);
  }
}

// Drehen mit Maus, Finger und Pfeiltasten. Senkrechtes Wischen scrollt weiter die Seite.
export function orbit(v, redraw) {
  const el = v.canvas, pts = new Map(); let pinch = 0; el.style.touchAction = "pan-y"; el.tabIndex = 0;
  const upd = () => { v.pitch = Math.max(-1.35, Math.min(1.45, v.pitch)); v.zoom = Math.max(.7, Math.min(5, v.zoom || 1)); v.touched = true; redraw(v); };
  el.addEventListener("pointerdown", e => { pts.set(e.pointerId, [e.clientX, e.clientY]); el.setPointerCapture(e.pointerId); el.classList.add("grab"); pinch = 0; });
  el.addEventListener("pointermove", e => { const p = pts.get(e.pointerId); if (!p) return; const dx = e.clientX - p[0], dy = e.clientY - p[1]; pts.set(e.pointerId, [e.clientX, e.clientY]);
    if (pts.size === 2) { const [a, b] = [...pts.values()], D = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch) v.zoom = (v.zoom || 1) * D / pinch; pinch = D; } else { v.yaw -= dx * .009; v.pitch += dy * .008; } upd(); });
  for (const n of ["pointerup", "pointercancel"]) el.addEventListener(n, e => { pts.delete(e.pointerId); pinch = 0; if (!pts.size) el.classList.remove("grab"); });
  el.addEventListener("wheel", e => { if (!e.ctrlKey) return; e.preventDefault(); v.zoom = (v.zoom || 1) * Math.exp(-e.deltaY * .004); upd(); }, { passive: false });
  el.addEventListener("keydown", e => { const k = { ArrowLeft: [-.15, 0], ArrowRight: [.15, 0], ArrowUp: [0, .12], ArrowDown: [0, -.12] }[e.key]; if (k) { v.yaw += k[0]; v.pitch += k[1]; } else if (e.key === "+") v.zoom = (v.zoom || 1) * 1.15; else if (e.key === "-") v.zoom = (v.zoom || 1) / 1.15; else return; e.preventDefault(); upd(); });
}
