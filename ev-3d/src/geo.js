// Geometri üretici: her şey metre cinsinden. x: A→D aksı, z: 1→5 aksı, y: ±0.00 = 50.05
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

export function rng(seed) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const breaks = (a, b, step, forced = []) => {
  const pts = [a, ...forced.filter(f => f > a + .004 && f < b - .004), b].sort((p, q) => p - q);
  const out = [a];
  for (let i = 1; i < pts.length; i++) {
    const L = pts[i] - pts[i - 1]; if (L < .004) continue;
    const n = Math.max(1, Math.ceil(L / step - 1e-6));
    for (let k = 1; k <= n; k++) out.push(pts[i - 1] + L * k / n);
  }
  return out;
};
const rcache = new Map();
export class Builder {
  constructor() { this.buckets = new Map(); this.solids = []; this.colliders = []; this.segs = []; this.surfaces = []; this.mirrors = []; this.planRects = { b: [], g: [], f: [] }; this.fx = {}; this.fz = {}; }
  bucket(group, mat) {
    const k = group + '|' + mat;
    if (!this.buckets.has(k)) this.buckets.set(k, { group, mat, pos: [], nor: [], uv: [], idx: [], nudge: [] });
    return this.buckets.get(k);
  }
  // eksene dik yüzey; ax: normal ekseni, s: ±1
  face(group, mat, ax, s, c, a0, a1, b0, b1, step = .3, fa = [], fb = []) {
    const B = this.bucket(group, mat), A = breaks(a0, a1, step, fa), V = breaks(b0, b1, step, fb), base = B.pos.length / 3;
    for (const b of V) for (const a of A) {
      if (ax === 'x') { B.pos.push(c, b, a); B.nor.push(s, 0, 0); B.uv.push(a, b); }
      else if (ax === 'y') { B.pos.push(a, c, b); B.nor.push(0, s, 0); B.uv.push(a, b); }
      else { B.pos.push(a, b, c); B.nor.push(0, 0, s); B.uv.push(a, b); }
      B.nudge.push(1);
    }
    const w = A.length, flip = ax === 'z' ? s < 0 : s > 0;
    for (let j = 0; j < V.length - 1; j++) for (let i = 0; i < w - 1; i++) {
      const p = base + j * w + i, q = p + 1, r = p + w, t = r + 1;
      flip ? B.idx.push(p, r, q, q, r, t) : B.idx.push(p, q, r, q, t, r);
    }
  }
  box(group, mat, x0, y0, z0, x1, y1, z1, o = {}) {
    const st = o.step ?? .3, m = o.mats ?? {}, sk = o.skip ?? '', fx = o.fx ?? [], fz = o.fz ?? [], fy = o.fy ?? [];
    if (!sk.includes('W')) this.face(group, m.W ?? mat, 'x', -1, x0, z0, z1, y0, y1, st, fz, fy);
    if (!sk.includes('E')) this.face(group, m.E ?? mat, 'x', 1, x1, z0, z1, y0, y1, st, fz, fy);
    if (!sk.includes('N')) this.face(group, m.N ?? mat, 'z', -1, z0, x0, x1, y0, y1, st, fx, fy);
    if (!sk.includes('S')) this.face(group, m.S ?? mat, 'z', 1, z1, x0, x1, y0, y1, st, fx, fy);
    if (!sk.includes('D')) this.face(group, m.D ?? mat, 'y', -1, y0, x0, x1, z0, z1, st, fx, fz);
    if (!sk.includes('U')) this.face(group, m.U ?? mat, 'y', 1, y1, x0, x1, z0, z1, st, fx, fz);
    if (o.solid !== false) this.solids.push([x0, y0, z0, x1, y1, z1]);
    if (o.collide !== false) this.colliders.push([x0, y0, z0, x1, y1, z1]);
  }
  // eğik dörtgen yüzey (köşeler [x,y,z]); normal yukarı/dışa n yönüne çevrilir
  quad(group, mat, p00, p10, p11, p01, dir, step = .6, uvMode = 'top') {
    const B = this.bucket(group, mat), v = a => new THREE.Vector3(...a), a = v(p00), b = v(p10), c = v(p11), d = v(p01);
    const nu = Math.max(1, Math.ceil(Math.max(a.distanceTo(b), d.distanceTo(c)) / step)), nv = Math.max(1, Math.ceil(Math.max(a.distanceTo(d), b.distanceTo(c)) / step));
    const n = b.clone().sub(a).cross(d.clone().sub(a)); if (n.lengthSq() < 1e-9) n.copy(c.clone().sub(b).cross(d.clone().sub(c))); n.normalize();
    const flip = n.dot(v(dir)) < 0; if (flip) n.negate();
    const base = B.pos.length / 3, Lu = a.distanceTo(b), Lv = a.distanceTo(d);
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
      const s = i / nu, t = j / nv, p = a.clone().lerp(b, s).lerp(d.clone().lerp(c, s), t);
      B.pos.push(p.x, p.y, p.z); B.nor.push(n.x, n.y, n.z); uvMode === 'top' ? B.uv.push(p.x, p.z) : B.uv.push(s * Lu, t * Lv); B.nudge.push(0);
    }
    const w = nu + 1;
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const p = base + j * w + i, q = p + 1, r = p + w, t = r + 1; flip ? B.idx.push(p, r, q, q, r, t) : B.idx.push(p, q, r, q, t, r); }
  }
  add(group, mat, geo, M) {
    const B = this.bucket(group, mat), base = B.pos.length / 3, p = geo.attributes.position, n = geo.attributes.normal, u = geo.attributes.uv;
    const N = new THREE.Matrix3().getNormalMatrix(M ?? new THREE.Matrix4()), v = new THREE.Vector3();
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i); if (M) v.applyMatrix4(M); B.pos.push(v.x, v.y, v.z);
      v.fromBufferAttribute(n, i); if (M) v.applyMatrix3(N).normalize(); B.nor.push(v.x, v.y, v.z);
      u ? B.uv.push(u.getX(i), u.getY(i)) : B.uv.push(0, 0); B.nudge.push(0);
    }
    if (geo.index) for (let i = 0; i < geo.index.count; i++) B.idx.push(base + geo.index.getX(i)); else for (let i = 0; i < p.count; i++) B.idx.push(base + i);
  }
  // duvar: uzun kenar boyunca açıklıklar [a0,a1,h0,h1] (h: y0'dan itibaren, m)
  wall(group, mat, x0, z0, x1, z1, y0, y1, ops = [], o = {}) {
    const alongX = (x1 - x0) >= (z1 - z0), a0 = alongX ? x0 : z0, a1 = alongX ? x1 : z1;
    const seg = (s, e, lo, hi, op) => { if (e - s < .002 || hi - lo < .002) return;
      alongX ? this.box(group, mat, s, lo, z0, e, hi, z1, { ...o, ...op }) : this.box(group, mat, x0, lo, s, x1, hi, e, { ...o, ...op }); };
    let cur = a0;
    for (const [s, e, h0, h1] of [...ops].sort((p, q) => p[0] - q[0])) {
      seg(cur, s, y0, y1); seg(s, e, y0, y0 + h0); seg(s, e, y0 + h1, y1);
      if (h0 === 0 && o.sill) alongX ? this.face(group, o.sill, 'y', 1, y0 + .001, s, e, z0, z1, .3) : this.face(group, o.sill, 'y', 1, y0 + .001, x0, x1, s, e, .3);
      cur = e;
    }
    seg(cur, a1, y0, y1);
    if (o.plan) this.planRects[o.plan].push({ r: [x0, z0, x1, z1], alongX, ops });
  }
  rect(x0, z0, x1, z1, y) { this.surfaces.push((x, z) => x >= x0 && x <= x1 && z >= z0 && z <= z1 ? y : null); }
  local(group, x, y, z, rot = 0) {
    const self = this, M = new THREE.Matrix4().makeRotationY(rot).setPosition(x, y, z), T = (cx, cy, cz, rx = 0, ry = 0, rz = 0) =>
      M.clone().multiply(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx, ry, rz)).setPosition(cx, cy, cz));
    const api = {
      b(mat, cx, y0, cz, w, h, d, r = .012, rx = 0, ry = 0, rz = 0) {
        if (mat === 'mirror') { self.mirrors.push({ group, w, h, m: T(cx, y0 + h / 2, cz + d / 2 + .002, rx, ry, rz) }); return api; }
        r = Math.min(r, w / 2.01, h / 2.01, d / 2.01); const k = [w, h, d, r].map(q => q.toFixed(4)).join();
        if (!rcache.has(k)) { const big = Math.max(w, h, d) > .7, sg = v => big ? Math.min(6, Math.max(1, Math.round(v / .4))) : 1; let g = r <= .0041 ? new THREE.BoxGeometry(w, h, d, sg(w), sg(h), sg(d)) : new RoundedBoxGeometry(w, h, d, 2, r); boxUV(g); rcache.set(k, r <= .0041 ? g : mergeVertices(g)); }
        self.add(group, mat, rcache.get(k), T(cx, y0 + h / 2, cz, rx, ry, rz)); return api;
      },
      c(mat, cx, y0, cz, r, h, r2 = r, seg = 20, rx = 0, rz = 0) { self.add(group, mat, new THREE.CylinderGeometry(r2, r, h, seg), T(cx, y0 + h / 2, cz, rx, 0, rz)); return api; },
      s(mat, cx, cy, cz, r, sx = 1, sy = 1, sz = 1, seg = 14) { self.add(group, mat, new THREE.SphereGeometry(r, seg, Math.ceil(seg * .7)), T(cx, cy, cz).scale(new THREE.Vector3(sx, sy, sz))); return api; },
      t(mat, cx, cy, cz, R, r, rx = 0, ry = 0) { self.add(group, mat, new THREE.TorusGeometry(R, r, 8, 28), T(cx, cy, cz, rx, ry)); return api; },
      col(w, h, d, cx = 0, cz = 0, y0 = 0) { const q = Math.abs(Math.sin(rot)) > .7, p = new THREE.Vector3(cx, 0, cz).applyMatrix4(M), W = (q ? d : w) / 2, D = (q ? w : d) / 2;
        self.colliders.push([p.x - W, y + y0, p.z - D, p.x + W, y + y0 + h, p.z + D, 1]); return api; },
    };
    return api;
  }
  // iki nokta arasında eğimli çubuk
  bar(group, mat, a, b, w, h = w) {
    const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), L = d.length(); d.normalize();
    const X = d, Z = new THREE.Vector3().crossVectors(X, new THREE.Vector3(0, 1, 0)); if (Z.lengthSq() < 1e-6) Z.set(0, 0, 1); Z.normalize(); const Y = new THREE.Vector3().crossVectors(Z, X);
    const g = new THREE.BoxGeometry(L, h, w); boxUV(g);
    this.add(group, mat, g, new THREE.Matrix4().makeBasis(X, Y, Z).setPosition(A.add(B).multiplyScalar(.5)));
  }
}
export function boxUV(g) {
  const p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv;
  for (let i = 0; i < p.count; i++) { const x = Math.abs(n.getX(i)), y = Math.abs(n.getY(i)), z = Math.abs(n.getZ(i));
    if (x > y && x > z) u.setXY(i, p.getZ(i), p.getY(i)); else if (y > z) u.setXY(i, p.getX(i), p.getZ(i)); else u.setXY(i, p.getX(i), p.getY(i)); }
}
