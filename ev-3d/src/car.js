// Gerçek oranlı otomobil: boy boyunca dizilmiş kesitlerden örülen gövde (davlumbazlı), jantlı lastikler, farlar, plakalar.
// Yerel eksen: +z ön, +x sağ, y yer. t: 0 arka tampon → 1 ön tampon.
import * as THREE from 'three';

// eğim korumalı kübik ara değer (tepe noktalarında taşma yapmaz)
function mono(pts) {
  const n = pts.length, t = pts.map(p => p[0]), v = pts.map(p => p[1]), d = [], m = [];
  for (let i = 0; i < n - 1; i++) d.push((v[i + 1] - v[i]) / (t[i + 1] - t[i]));
  m[0] = d[0]; m[n - 1] = d[n - 2]; for (let i = 1; i < n - 1; i++) m[i] = d[i - 1] * d[i] <= 0 ? 0 : (d[i - 1] + d[i]) / 2;
  for (let i = 0; i < n - 1; i++) { if (!d[i]) { m[i] = m[i + 1] = 0; continue; } const a = m[i] / d[i], b = m[i + 1] / d[i], s = a * a + b * b; if (s > 9) { const k = 3 / Math.sqrt(s); m[i] = k * a * d[i]; m[i + 1] = k * b * d[i]; } }
  return x => { if (x <= t[0]) return v[0]; if (x >= t[n - 1]) return v[n - 1]; let i = 0; while (x > t[i + 1]) i++; const h = t[i + 1] - t[i], s = (x - t[i]) / h, s2 = s * s, s3 = s2 * s; return (2 * s3 - 3 * s2 + 1) * v[i] + (s3 - 2 * s2 + s) * h * m[i] + (3 * s2 - 2 * s3) * v[i + 1] + (s3 - s2) * h * m[i + 1]; };
}
const sst = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); }, inR = (t, r) => !!r && t >= r[0] && t <= r[1];

export const CARS = {
  // Tesla Model Y ölçülerinde elektrikli crossover (markasız): 4,80 × 1,92 m, aynalarla 2,13 m, dingil 2,89 m
  ev: { m: 'carA', L: 4.797, W: 1.92, H: 1.624, wb: 2.89, fo: .93, r: .356, rim: .25, tw: .255, ep: [3.6, 3.2], th: .17,
    top: [[0, .93], [.015, 1.04], [.035, 1.12], [.06, 1.17], [.12, 1.33], [.2, 1.47], [.3, 1.57], [.42, 1.618], [.5, 1.62], [.56, 1.585], [.64, 1.37], [.73, 1.0], [.8, .945], [.9, .875], [.96, .815], [.99, .72], [1, .6]],
    belt: [[0, 1.0], [.1, 1.08], [.3, 1.07], [.55, 1.03], [.73, .99], [1, .9]], bot: [[0, .5], [.04, .26], [.08, .2], [.95, .19], [1, .36]],
    side: [.12, .74], bp: [.4, .43], ws: [.545, .73], rg: [.06, .2], pano: [.2, .545], seam: [.165, .415, .655], hd: [.3, .55], mir: .705,
    hl: [.46, .84, .745, .05], tl: [.42, .86, .985, .08], bar: 1, gr: null, li: [1.05, .08, .38], plate: [.48, .66, 'plateA'], clad: 0, rails: null },
  // küçük şehir otomobili: 3,57 × 1,63 m
  city: { m: 'carB', L: 3.57, W: 1.63, H: 1.49, wb: 2.3, fo: .63, r: .29, rim: .19, tw: .175, ep: [3.4, 3.0], th: .14,
    top: [[0, .9], [.02, 1.05], [.05, 1.2], [.1, 1.36], [.16, 1.44], [.3, 1.485], [.42, 1.49], [.5, 1.475], [.57, 1.42], [.67, 1.18], [.76, .97], [.84, .9], [.92, .84], [.97, .78], [.995, .68], [1, .6]],
    belt: [[0, .92], [.15, 1.0], [.5, .97], [.76, .93], [1, .83]], bot: [[0, .36], [.07, .17], [.93, .16], [1, .36]],
    side: [.15, .76], bp: [.42, .45], ws: [.565, .76], rg: [.04, .12], pano: null, seam: [.435, .665], hd: [.5], mir: .735,
    hl: [.3, .66, .76, .1], tl: [.5, .74, .93, .13], bar: 0, gr: [.5, .05, .6], li: [.8, .12, .35], plate: [.42, .55, 'plateB'], clad: 0, rails: null },
};

export function addCar(B, group, px, py, pz, rot, S) {
  const { L, W, r, wb, fo, m, tw } = S, hw = W / 2, yT = mono(S.top), yL = mono(S.belt), yB = mono(S.bot), zf = L / 2 - fo, axles = [zf - wb, zf], ra = r + .055;
  const M = new THREE.Matrix4().makeRotationY(rot).setPosition(px, py, pz);
  const plan = t => { const u = 2 * t - 1, p = u < 0 ? S.ep[0] : S.ep[1]; return hw * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(u), p)), 1 / p); };
  const ring = t => { // yarım kesit P0 (alt orta) … P12 (üst orta)
    const w = plan(t), T = yT(t), yb = yB(t), bl = Math.min(yL(t), T - .003), hs = Math.max(.02, bl - yb), gh = sst(.04, .2, T - bl), c = Math.max(0, T - bl), rw = Math.max(.3 * w, .94 * w - S.th);
    const P = [[0, yb], [.8 * w, yb], [.93 * w, yb + Math.min(.05, .2 * hs)], [.985 * w, yb + .28 * hs], [w, yb + .55 * hs], [.975 * w, yb + .82 * hs], [.94 * w, bl]];
    const cab = [[.925 * w, bl + .015], [(.94 * w + rw) / 2, (bl + T) / 2], [rw, T - .065], [rw - .035, T - .018], [rw * .5, T - .002], [0, T]];
    const dck = [[.92 * w, bl + .3 * c], [.8 * w, bl + .6 * c], [.66 * w, bl + .82 * c], [.5 * w, bl + .93 * c], [.26 * w, bl + .99 * c], [0, T]];
    for (let k = 0; k < 6; k++) P.push([dck[k][0] + (cab[k][0] - dck[k][0]) * gh, dck[k][1] + (cab[k][1] - dck[k][1]) * gh]);
    const z = -L / 2 + t * L, up = new Array(13).fill(0);
    for (const za of axles) { const d = z - za; if (Math.abs(d) < ra) { const ya = r + Math.sqrt(ra * ra - d * d); for (let k = 1; k <= 4; k++) if (P[k][1] < ya) { P[k][1] = ya; up[k] = 1; } } }
    for (let k = 2; k <= 6; k++) if (P[k][1] < P[k - 1][1]) P[k][1] = P[k - 1][1];
    return { P, gh, up, z };
  };
  // gövde ağı
  const N = 150, nr = 24, ts = [], rings = [];
  for (let i = 0; i <= N; i++) { const a = i / N; ts.push(.55 * a + .45 * (.5 - .5 * Math.cos(Math.PI * a))); }
  const pos = new Float32Array((N + 1) * nr * 3);
  ts.forEach((t, i) => { const R = ring(t); rings.push(R); for (let j = 0; j < nr; j++) { const k = j <= 12 ? j : 24 - j, [x, y] = R.P[k]; pos.set([(j <= 12 ? 1 : -1) * x, y, R.z], (i * nr + j) * 3); } });
  const matOf = (e, t, A, Bq) => {
    const gh = Math.min(A.gh, Bq.gh), cz = (A.z + Bq.z) / 2, cy = (A.P[e][1] + A.P[e + 1][1] + Bq.P[e][1] + Bq.P[e + 1][1]) / 4, arch = axles.some(za => Math.hypot(cz - za, cy - r) < ra - .004);
    if (e === 0 || (e <= 4 && arch)) return 'carUnder';
    if (e <= 2) return S.clad ? 'carTrim' : e === 1 ? 'carUnder' : m;
    if (e <= 5) return m;
    const cab = gh > .5;
    if (e === 6) return cab && inR(t, S.side) ? 'carTrim' : m;
    if (e === 7 || e === 8) return cab && inR(t, S.side) ? (inR(t, S.bp) ? 'carTrim' : 'carGlass') : m;
    if (e === 9) return m;
    return inR(t, S.ws) || inR(t, S.rg) || inR(t, S.pano) ? 'carGlass' : m;
  };
  const idx = [], fm = [];
  for (let i = 0; i < N; i++) for (let j = 0; j < nr; j++) { const a = i * nr + j, b = i * nr + (j + 1) % nr, c = a + nr, d = b + nr, mt = matOf(j < 12 ? j : 23 - j, (ts[i] + ts[i + 1]) / 2, rings[i], rings[i + 1]); idx.push(a, b, c, b, d, c); fm.push(mt, mt); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); const nor = g.attributes.normal.array, by = {};
  fm.forEach((mt, f) => (by[mt] ??= []).push(idx[f * 3], idx[f * 3 + 1], idx[f * 3 + 2]));
  for (const [mt, list] of Object.entries(by)) { const map = new Map(), P = [], Nn = [], U = [], I = [];
    for (const v of list) { let n = map.get(v); if (n === undefined) { n = map.size; map.set(v, n); P.push(pos[v * 3], pos[v * 3 + 1], pos[v * 3 + 2]); Nn.push(nor[v * 3], nor[v * 3 + 1], nor[v * 3 + 2]); U.push(pos[v * 3 + 2], pos[v * 3 + 1]); } I.push(n); }
    const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); q.setAttribute('normal', new THREE.Float32BufferAttribute(Nn, 3)); q.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); q.setIndex(I); B.add(group, mt, q, M); }

  // tekerlekler: lastik (dönel profil), jant dişleri, fren diski
  const rr = S.rim, V2 = (a, b) => new THREE.Vector2(a, b);
  const tyre = new THREE.LatheGeometry([[rr + .005, -tw * .42], [rr + .022, -tw * .5], [r - .055, -tw * .5], [r - .022, -tw * .47], [r - .005, -tw * .4], [r, -tw * .3], [r, tw * .3], [r - .005, tw * .4], [r - .022, tw * .47], [r - .055, tw * .5], [rr + .022, tw * .5], [rr + .005, tw * .42]].map(([a, b]) => V2(a, b)), 44);
  const disk = new THREE.CylinderGeometry(rr - .004, rr - .004, .012, 40), lip = new THREE.TorusGeometry(rr - .012, .013, 8, 44), spoke = new THREE.BoxGeometry(rr - .06, .024, .034), hub = new THREE.CylinderGeometry(.068, .074, .03, 24), cap = new THREE.CylinderGeometry(.03, .03, .012, 20), brake = new THREE.CylinderGeometry(rr * .7, rr * .7, .022, 32), cal = new THREE.BoxGeometry(.07, .05, .12);
  const tr = (x, y, z) => new THREE.Matrix4().makeTranslation(x, y, z);
  for (const za of axles) for (const sx of [1, -1]) {
    const Mw = M.clone().multiply(tr(sx * (hw - .03 - tw / 2), r, za)).multiply(new THREE.Matrix4().makeRotationZ(-sx * Math.PI / 2)), add = (mt, geo, T) => B.add(group, mt, geo, T ? Mw.clone().multiply(T) : Mw);
    add('tire', tyre); add('carUnder', disk, tr(0, tw * .28, 0)); add('rim', lip, tr(0, tw * .43, 0).multiply(new THREE.Matrix4().makeRotationX(Math.PI / 2)));
    for (let k = 0; k < 10; k++) { const a = Math.floor(k / 2) * Math.PI * 2 / 5 + (k % 2 ? .1 : -.1); add('rim', spoke, new THREE.Matrix4().makeRotationY(a).multiply(tr((rr - .06) / 2 + .05, tw * .4, 0))); }
    add('rim', hub, tr(0, tw * .41, 0)); add('carTrim', cap, tr(0, tw * .43, 0)); add('steel', brake, tr(0, tw * .05, 0)); add('carTrim', cal, new THREE.Matrix4().makeRotationY(sx * .9).multiply(tr(rr * .6, tw * .12, 0)));
  }

  // ayrıntılar (yerel koordinatta kutular)
  const a = B.local(group, px, py, pz, rot);
  const sideX = (t, y) => { const R = ring(t); let best = 0; for (let k = 0; k < 12; k++) { const [x0, y0] = R.P[k], [x1, y1] = R.P[k + 1]; if (y1 !== y0 && (y - y0) * (y - y1) <= 0) best = Math.max(best, x0 + (x1 - x0) * (y - y0) / (y1 - y0)); } return best; };
  const endZ = (x, y, s) => { for (let k = 0; k <= 1000; k++) { const t = s > 0 ? 1 - k * .001 : k * .001; if (sideX(t, y) >= Math.abs(x)) return -L / 2 + t * L; } return 0; };
  const strip = (mt, s, X0, X1, y, h, d = .05, inset = .012) => { const n = Math.max(1, Math.round((X1 - X0) / .09)); for (let i = 0; i < n; i++) { const x0 = X0 + (X1 - X0) * i / n, x1 = X0 + (X1 - X0) * (i + 1) / n; for (const sx of [1, -1]) { const z0 = endZ(x0, y, s), z1 = endZ(x1, y, s), ry = Math.atan2(-(z1 - z0), sx * (x1 - x0)), nx = s * sx * Math.sin(ry), nz = s * sx * Math.cos(ry), k = d / 2 - inset;
    a.b(mt, sx * (x0 + x1) / 2 - nx * k, y - h / 2, (z0 + z1) / 2 - nz * k, Math.hypot(x1 - x0, z1 - z0) + .01, h, d, Math.min(.01, h / 2.2), 0, ry, 0); } } };
  { const [x0, x1, y, h] = S.hl; strip('carLight', 1, x0, x1, y, h); strip('white', 1, x0 + .02, x1, y + h / 2 - .006, .012, .05, .016); }
  { const [x0, x1, y, h] = S.tl; strip('tail', -1, x0, x1, y, h); if (S.bar) strip('tail', -1, .02, x0 + .01, y + h / 2 - .012, .018, .05, .008); }
  if (S.gr) { const [w, h, y] = S.gr; a.b('carTrim', 0, y - h / 2, endZ(w / 2, y, 1) - .02, w, h, .05, .008); }
  { const [w, h, y] = S.li; a.b('carTrim', 0, y - h / 2, endZ(w / 2, y, 1) - .022, w, h, .05, .01); a.b('carTrim', 0, .3, endZ(w / 2, .34, -1) + .02, w * 1.05, .07, .05, .01); }
  { const [yf, yr, pm] = S.plate; a.b(pm, 0, yf - .056, endZ(.27, yf, 1) - .004, .52, .112, .012, .003); a.b(pm, 0, yr - .056, endZ(.27, yr, -1) + .004, .52, .112, .012, .003, 0, Math.PI, 0); }
  // aynalar
  { const t = S.mir, R = ring(t), xb = R.P[6][0], y = R.P[6][1] + .05; for (const sx of [1, -1]) { a.b(m, sx * (xb + .115), y, R.z, .19, .115, .1, .04, 0, sx * .1, 0); a.b('carTrim', sx * (xb + .03), y + .02, R.z + .015, .09, .035, .06, .012); a.b('carGlass', sx * (xb + .115), y + .014, R.z - .052, .16, .085, .01, .004, 0, sx * .1, 0); } }
  // kapı kolları ve kapı aralıkları
  for (const t of S.hd) { const y = yL(t) - .085, x = sideX(t, y), z = -L / 2 + t * L; for (const sx of [1, -1]) a.b('carTrim', sx * (x + .004), y - .0125, z, .016, .025, .17, .007); }
  const toW = (x, y, z) => new THREE.Vector3(x, y, z).applyMatrix4(M).toArray();
  for (const t of S.seam) { const R = ring(t); for (let k = 2; k < 7; k++) { const [x0, y0] = R.P[k], [x1, y1] = R.P[k + 1], l = Math.hypot(x1 - x0, y1 - y0); if (l < .01) continue; const nx = (y1 - y0) / l * .0015, ny = -(x1 - x0) / l * .0015; for (const sx of [1, -1]) B.bar(group, 'carSeam', toW(sx * (x0 + nx), y0 + ny, R.z), toW(sx * (x1 + nx), y1 + ny, R.z), .006, .003); } }
  // çarpışma kutusu (aynalar dahil)
  const q = Math.abs(Math.sin(rot)) > .7, hx = q ? L / 2 : hw + .1, hz = q ? hw + .1 : L / 2; B.colliders.push([px - hx, py, pz - hz, px + hx, py + S.H, pz + hz, 1]);
}
