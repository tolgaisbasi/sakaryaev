// Ev ve parsel. Tüm ölçüler çizim PDF'lerinin vektör verisinden (cm → m).
import * as THREE from 'three';
import { Builder } from './geo.js';
import { furnish } from './furniture.js';

export const KOT = { b: -2.65, g: .6, f: 3.6, top: 6.45 };
const C = a => a.map(v => v / 100);

export const ROOMS = [
  { id: 'antre', lv: 'g', name: 'Antre', area: 14.15, fl: 'floor', rects: [[31, 340, 405, 615]], spot: [70, 470, 90], lamps: [[170, 470], [330, 440]] },
  { id: 'salon', lv: 'g', name: 'Salon', area: 35.0, fl: 'floorHB', rects: [[436, 355, 1205, 810], [1205, 545, 1250, 635, 'n'], [420, 380, 436, 615]], spot: [462, 480, 72], lamps: [[595, 590, 1.05], [850, 590], [1060, 590], [500, 440], [670, 750]] },
  { id: 'mutfak', lv: 'g', name: 'Mutfak', area: 21.0, fl: 'floor', rects: [[15, 630, 405, 1160], [405, 825, 420, 1160, 'n']], spot: [345, 680, -22], lamps: [[236, 875], [236, 975], [330, 720], [330, 1090]] },
  { id: 'kveranda', lv: 'g', name: 'Misafir / oturma odası', area: 18.75, fl: 'floorHB', rects: [[620, 15, 1205, 340]], spot: [690, 215, 88], lamps: [[780, 180], [1060, 180]] },
  { id: 'gbanyo', lv: 'g', name: 'Banyo', area: 6.0, wet: 1, rects: [[276, 15, 605, 205]], spot: [305, 180, 118], lamps: [[440, 115]] },
  { id: 'gkoridor', lv: 'g', name: 'Koridor', fl: 'floor', rects: [[276, 220, 605, 340]], spot: [320, 300, 90], lamps: [[440, 280]] },
  { id: 'aveb', lv: 'g', name: 'Veranda', area: 27.5, out: 1, rects: [], spot: [500, 1080, 112], lamps: [[660, 1000], [1000, 1000]] },
  { id: 'hol', lv: 'f', name: 'Üst hol', area: 13.5, rects: [[31, 340, 405, 550], [275, 550, 405, 680], [275, 220, 590, 340]], spot: [350, 480, -90], lamps: [[210, 450], [430, 280], [340, 610]] },
  { id: 'ebeveyn', lv: 'f', name: 'Ebeveyn yatak odası', area: 25.2, rects: [[740, 370, 1204, 810], [605, 220, 954, 355], [740, 355, 954, 370, 'n']], spot: [790, 420, 52], lamps: [[970, 590], [780, 285]] },
  { id: 'giyinme', lv: 'f', name: 'Giyinme odası', area: 9.0, rects: [[909, 15, 1204, 205], [970, 205, 1204, 355]], spot: [1010, 320, 170], lamps: [[1070, 130], [1070, 270]] },
  { id: 'ebanyo', lv: 'f', name: 'Ebeveyn banyosu', area: 5.1, wet: 1, rects: [[605, 31, 895, 205]], spot: [745, 188, 128], lamps: [[750, 120]] },
  { id: 'oda2', lv: 'f', name: 'Oda (13,5 m²)', area: 13.5, rects: [[420, 355, 725, 810]], spot: [465, 480, 30], lamps: [[572, 590]] },
  { id: 'oda1', lv: 'f', name: 'Oda (16,9 m²)', area: 16.9, rects: [[15, 755, 405, 1160], [405, 825, 420, 1160, 'n'], [275, 695, 405, 755]], spot: [335, 800, -24], lamps: [[215, 960]] },
  { id: 'camasir', lv: 'f', name: 'Çamaşır odası', area: 4.0, fl: 'floorWet', rects: [[31, 565, 260, 695], [15, 695, 260, 740]], spot: [200, 578, -26], lamps: [[140, 650]] },
  { id: 'fbanyo', lv: 'f', name: 'Banyo', area: 5.5, wet: 1, rects: [[275, 31, 590, 205]], spot: [492, 122, -112], lamps: [[430, 120]] },
  { id: 'balkon', lv: 'f', name: 'Balkon', out: 1, rects: [], spot: [-70, 520, -60], lamps: [] },
  // bodrum (planı yok): girişten uzanan otopark şeridi, mutfak altı depo, banyo + misafir odası altı spor salonu (kullanıcı tarifi)
  { id: 'otopark', lv: 'b', name: 'Otopark', area: 47.5, rects: [[405, 340, 1190, 795], [31, 340, 405, 700], [31, 31, 276, 340]], spot: [1150, 760, -118], lamps: [[200, 520], [620, 565], [960, 565]] },
  { id: 'spor', lv: 'b', name: 'Spor salonu', area: 28.2, fl: 'rubber', rects: [[276, 31, 1190, 340]], spot: [330, 300, 105], lamps: [[470, 185], [790, 185], [1080, 185]] },
  { id: 'depo', lv: 'b', name: 'Depo', area: 16.1, rects: [[31, 715, 405, 1145]], spot: [300, 760, -40], lamps: [[218, 930]] },
];
const WET = new Set(ROOMS.filter(r => r.wet).map(r => r.id));
const WIN = { // açıklıklar: [a0,a1,denizlik,üst kot,kanat,tip]
  g: { 1: [[300, 350, 175, 225, 1]], A: [[390, 540, 0, 210, 0, 'door']], 5: [[111, 330, 0, 250, 3]], B: [[845, 1005, 0, 250, 2]], 4: [[465, 655, 0, 250, 2, 'slide'], [765, 925, 0, 250, 2], [975, 1135, 0, 250, 2]], D: [[100, 260, 0, 250, 2], [415, 495, 0, 250, 1], [685, 765, 0, 250, 1]] },
  f: { 1: [[55, 115, 0, 230, 1, 'r'], [175, 235, 0, 230, 1, 'r'], [300, 350, 175, 225, 1], [629, 680, 175, 225, 1]], A: [[390, 540, 0, 230, 2, 'open']], 5: [[110, 330, 0, 250, 3, 'r']], B: [], 4: [[495, 634, 0, 230, 2, 'r'], [774, 914, 0, 230, 2, 'r'], [984, 1125, 0, 230, 2, 'r']], D: [[415, 495, 0, 230, 1, 'r'], [685, 765, 0, 230, 1, 'r']] },
};
const op = list => list.map(o => C(o.slice(0, 4)));

export function buildModel() {
  const B = new Builder(), doors = [], lamps = [];
  const glass = (g, x0, y0, z0, x1, y1, z1) => { B.box(g, 'glass', x0, y0, z0, x1, y1, z1, { step: 9, solid: false }); };

  /* ---------- duvarlar ---------- */
  const H = { b: [KOT.b, .45], g: [KOT.g, 3.45], f: [KOT.f, 6.45] };
  const fx = { g: C([276, 405, 436, 605, 620, 1205]), f: C([260, 275, 405, 420, 590, 605, 725, 740, 895, 909, 954, 970, 1204]), b: [] };
  const fz = { g: C([31, 205, 220, 340, 355, 615, 630, 810]), f: C([31, 205, 220, 340, 355, 370, 550, 565, 680, 695, 740, 755, 810]), b: [] };
  const W = (lv, x0, z0, x1, z1, ops = [], mat = 'paint') => B.wall(lv, mat, ...C([x0, z0, x1, z1]), ...H[lv], op(ops), { plan: lv, sill: 'sill', fx: fx[lv], fz: fz[lv], mats: { U: 'cut' } });

  // ZEMİN – dış
  const g = WIN.g, f = WIN.f;
  W('g', 0, 0, 436, 31, g[1].slice(0, 1)); W('g', 436, 0, 605, 15); W('g', 605, 0, 741, 31); W('g', 741, 0, 1220, 15);
  W('g', 0, 31, 31, 695, g.A); W('g', 0, 695, 15, 1145);
  W('g', 0, 1160, 436, 1175, g[5]); W('g', 0, 1145, 60, 1160); W('g', 375, 1145, 436, 1160);
  W('g', 420, 825, 436, 1145, g.B); W('g', 405, 615, 436, 825);
  W('g', 436, 810, 1220, 825, g[4]); W('g', 680, 795, 740, 810); W('g', 1160, 795, 1205, 810);
  W('g', 1205, 15, 1220, 810, [g.D[0], g.D[1], [545, 635, 0, 120], g.D[2]]); W('g', 1190, 15, 1205, 60); W('g', 1190, 340, 1205, 400);
  // ZEMİN – iç
  W('g', 260, 31, 276, 340); W('g', 276, 205, 605, 220, [[286, 366, 0, 220]]); W('g', 605, 31, 620, 340, [[235, 325, 0, 220]]);
  W('g', 445, 340, 1205, 355); W('g', 405, 340, 445, 380); W('g', 680, 355, 740, 370);
  W('g', 405, 380, 420, 615, [[400, 535, 0, 220]]); W('g', 31, 615, 405, 630, [[300, 390, 0, 220]]);
  W('g', 160, 630, 170, 705); W('g', 260, 555, 276, 615); W('g', 260, 630, 276, 705); W('g', 31, 310, 32, 311);
  // 1. KAT – dış
  W('f', 0, 0, 895, 31, f[1]); W('f', 895, 0, 1220, 15); W('f', 0, 31, 31, 695, f.A); W('f', 0, 695, 15, 1145);
  W('f', 0, 1160, 436, 1175, f[5]); W('f', 0, 1145, 60, 1160); W('f', 375, 1145, 436, 1160);
  W('f', 420, 825, 436, 1145); W('f', 405, 615, 436, 825);
  W('f', 436, 810, 1220, 825, f[4]); W('f', 680, 795, 740, 810); W('f', 1160, 795, 1204, 810);
  W('f', 1204, 15, 1220, 810, f.D); W('f', 1190, 15, 1204, 60); W('f', 1190, 370, 1204, 400);
  // 1. KAT – iç
  W('f', 260, 31, 275, 340); W('f', 275, 205, 970, 220, [[440, 520, 0, 220], [720, 800, 0, 220]]);
  W('f', 590, 31, 605, 205); W('f', 590, 220, 605, 340, [[235, 325, 0, 220]]); W('f', 895, 15, 909, 205);
  W('f', 954, 220, 970, 355, [[230, 310, 0, 220]]); W('f', 954, 355, 1204, 370); W('f', 445, 340, 740, 355); W('f', 405, 340, 445, 380); W('f', 680, 355, 725, 370);
  W('f', 405, 380, 420, 615, [[430, 520, 0, 220]]); W('f', 31, 550, 275, 565, [[160, 250, 0, 220]]);
  W('f', 260, 565, 275, 740); W('f', 275, 680, 405, 695, [[300, 390, 0, 220]]); W('f', 15, 740, 275, 755); W('f', 725, 355, 740, 810);
  // BODRUM (plan verilmedi: kesitlerden + üst katın taşıyıcı izinden)
  W('b', 0, 0, 1220, 31); W('b', 0, 31, 31, 1145, [[330, 700, 0, 260]]); W('b', 0, 1145, 436, 1175); W('b', 405, 825, 436, 1145);
  W('b', 436, 795, 1220, 825); W('b', 1190, 31, 1220, 795); W('b', 405, 615, 436, 825);
  W('b', 405, 340, 445, 380); W('b', 680, 340, 740, 370); W('b', 260, 31, 276, 340);
  W('b', 31, 700, 405, 715, [[295, 385, 0, 210]]); // depo duvarı (öneri)
  // spor salonu cam bölmesi (öneri): siyah profil, cam, kapı üstü vasistas
  const glassWall = (x0, x1, z0, z1, gaps = []) => { const y0 = KOT.b, y1 = .1, zm = (z0 + z1) / 2, o = { solid: false, collide: false, step: 3 }, segs = []; let cur = x0;
    for (const [a, b] of gaps) { segs.push([cur, a]); cur = b; B.box('b', 'glass', a, y0 + 2.14, zm - .005, b, y1 - .04, zm + .005, { ...o, step: 9 }); B.box('b', 'black', a, y0 + 2.1, z0 + .02, b, y0 + 2.14, z1 - .02, o); } segs.push([cur, x1]);
    B.box('b', 'black', x0, y1 - .04, z0, x1, y1, z1, o);
    for (const [a, b] of segs) { if (b - a < .02) continue; B.box('b', 'black', a, y0, z0, b, y0 + .05, z1, o); const n = Math.max(1, Math.round((b - a) / 1.2)); for (let i = 0; i <= n; i++) { const m = a + (b - a) * i / n; B.box('b', 'black', Math.max(a, m - .022), y0, z0 + .02, Math.min(b, m + .022), y1, z1 - .02, o); }
      B.box('b', 'glass', a, y0 + .05, zm - .005, b, y1 - .04, zm + .005, { ...o, step: 9 }); B.colliders.push([a, y0, z0, b, y1, z1]); }
    B.planRects.b.push({ r: [x0, z0, x1, z1], alongX: true, ops: [...segs.map(([a, b]) => [a, b, 0, 2.7]), ...gaps.map(([a, b]) => [a, b, 0, 2.1])] }); };
  glassWall(2.76, 4.05, 3.4, 3.52, [[2.86, 3.76]]); glassWall(4.45, 6.8, 3.4, 3.52); glassWall(7.4, 11.9, 3.4, 3.52);
  // iç mekân süpürgeliği (zemin ve 1. kat): duvar tabanlarının odaya bakan yüzleri; ıslak hacim ve kapı boşlukları hariç
  { const N0 = B.solids.length; for (const lv of ['g', 'f']) { const y = KOT[lv], S0 = B.solids.slice(0, N0).filter(s => Math.abs(s[1] - y) < .01 && s[4] > y + .2), dry = ROOMS.filter(r => r.lv === lv && !r.wet && r.id !== 'camasir').flatMap(r => r.rects.map(q => q.slice(0, 4).map(v => v / 100))), inR = (x, z) => dry.some(q => x > q[0] - .002 && x < q[2] + .002 && z > q[1] - .002 && z < q[3] + .002) || lv === 'g' && x > 2.6 && x < 2.76 && z > 3.1 && z < 3.4, inS = (x, z) => S0.some(q => x > q[0] && x < q[3] && z > q[2] && z < q[5]);
      for (const q of S0) for (const [ax, c, s, a0, a1] of [['x', q[0], -1, q[2], q[5]], ['x', q[3], 1, q[2], q[5]], ['z', q[2], -1, q[0], q[3]], ['z', q[5], 1, q[0], q[3]]]) { let run = null; const n = Math.max(1, Math.round((a1 - a0) / .05)), end = b => { if (run !== null && b - run > .03) { const lo = Math.min(c, c + s * .014), hi = Math.max(c, c + s * .014); ax === 'x' ? B.box(lv, 'base', lo, y, run, hi, y + .09, b, { solid: false, collide: false, step: .4, skip: 'D' }) : B.box(lv, 'base', run, y, lo, b, y + .09, hi, { solid: false, collide: false, step: .4, skip: 'D' }); } run = null; };
        for (let i = 0; i < n; i++) { const t = a0 + (i + .5) * (a1 - a0) / n, x = ax === 'x' ? c + s * .03 : t, z = ax === 'x' ? t : c + s * .03, ok = inR(x, z) && !inS(x, z); if (ok && run === null) run = a0 + i * (a1 - a0) / n; if (!ok) end(a0 + i * (a1 - a0) / n); } end(a1); } } }
  // süpürgelik
  const skirt = (x0, z0, x1, z1) => B.box('b', 'skirt', x0, KOT.b, z0, x1, KOT.b + .09, z1, { solid: false, collide: false, step: 2 });
  skirt(4.36, 7.935, 11.9, 7.95); skirt(11.885, 3.52, 11.9, 7.95); skirt(4.36, 6.15, 4.375, 7.95); skirt(4.035, 6.15, 4.05, 7.0); skirt(.31, 6.985, 2.95, 7.0); skirt(3.85, 6.985, 4.05, 7.0);
  skirt(2.76, .31, 11.9, .325); skirt(2.76, .31, 2.775, 3.4); skirt(.31, 7.15, .325, 11.45); skirt(.31, 11.435, 4.05, 11.45); skirt(4.035, 7.15, 4.05, 11.45); skirt(.31, 7.15, 2.95, 7.165); skirt(3.85, 7.15, 4.05, 7.165);
  // spor salonu: doğu duvarında ahşap çıta
  B.box('b', 'slatBk', 11.893, KOT.b, .45, 11.9, .45, 3.3, { solid: false, collide: false, step: 1 }); for (let z = .5; z + .04 <= 3.26; z += .07) B.box('b', 'oak', 11.855, KOT.b, z, 11.893, .45, z + .04, { solid: false, collide: false, step: 1 });
  // kirişler (35 cm)
  const beam = (lv, x0, z0, x1, z1) => B.box(lv + 'C', 'ceil', ...C([x0]), H[lv][1] - .35, z0 / 100, x1 / 100, H[lv][1], z1 / 100, { skip: 'U', collide: false });
  beam('g', 710, 370, 740, 795); beam('g', 710, 15, 740, 340); beam('g', 31, 340, 405, 370); beam('g', 15, 664, 405, 694);
  beam('f', 31, 340, 405, 370); beam('f', 710, 370, 725, 795); beam('f', 710, 220, 740, 340); beam('f', 740, 340, 954, 370);
  beam('b', 710, 370, 740, 795); beam('b', 710, 31, 740, 340); beam('b', 31, 340, 405, 370); beam('b', 31, 692, 405, 722); beam('b', 445, 340, 680, 370); beam('b', 740, 340, 1190, 370); beam('b', 405, 380, 435, 615);

  /* ---------- döşeme / tavan ---------- */
  const FL = { g: 'floorHB', f: 'floorUp', b: 'epoxy' }; // floor: seramik, floorUp: parke
  for (const r of ROOMS) for (const [x0, z0, x1, z1, n] of r.rects) {
    const c = C([x0, x1, z0, z1]), [ya, yb] = H[r.lv], stair = r.id === 'otopark' && x0 === 31 && z1 === 340 && x1 === 276;
    B.face(r.lv, r.fl ?? (r.wet ? 'floorWet' : FL[r.lv]), 'y', 1, ya, ...c, .25);
    if (!stair && !(n && r.id === 'salon')) B.face(r.lv + 'C', 'ceil', 'y', -1, yb, ...c, .25);
    B.rect(c[0] - .16, c[2] - .16, c[1] + .16, c[3] + .16, ya);
    if (!n) for (const l of []) lamps.push(l);
  }
  B.face('fC', 'ceil', 'y', -1, 6.45, .31, 2.6, .31, 3.4, .25); // merdiven üstü
  for (const r of ROOMS) for (const [lx, lz, k = 1] of r.lamps) lamps.push({ lv: r.lv, p: [lx / 100, H[r.lv][1] - (r.out ? .75 : r.id === 'ebeveyn' || r.id === 'salon' ? .55 : .3), lz / 100], k: k * (r.id === 'ebeveyn' ? 1.1 : 1) * (r.lv === 'b' ? .8 : r.wet ? .75 : r.out ? .8 : .9), room: r.id });
  // cephe ve bahçe ışıkları (gece): saçak spotları, giriş aplikleri, yol ışıkları
  const SOF = [[.55, 12.1], [3.82, 12.1], [7.04, 8.62], [9.49, 8.62], [11.72, 8.62], [12.58, 1.5], [12.58, 3.3], [12.58, 6.72], [-.36, 1.9], [-.36, 7.6], [-.36, 10.3], [4.74, 9.9], [2.6, -.36], [7.2, -.36], [10.5, -.36]]; for (const [x, z] of SOF) lamps.push({ lv: 'r', p: [x, 6.3, z], k: 1.1, room: 'sacak' }); for (const [x, y, z, k] of [[-.32, 2.75, 3.62, .3], [-.32, 2.75, 5.68, .3], [-.32, 2.05, 3.62, .3], [-.32, 2.05, 5.68, .3], [-.8, 3.2, 4.65, .5], [2.45, .55, 15.2, .22], [5.2, .55, 14.35, .22], [8.95, .55, 13.3, .22], [11.6, .55, 14.25, .22], [14.8, .55, 14.05, .22], [18.25, .55, 12.4, .22], [-.9, .55, 9.2, .22], [-.9, .55, 12.6, .22], [-3.4, 1.2, 5, .8]]) lamps.push({ lv: 's', p: [x, y, z], k, room: 'dis' });
  // merdiven boşluğu alınları
  for (const [lv, y] of [['g', .45], ['f', 3.45]]) { B.face(lv, 'paint', 'z', -1, 3.4, .31, 2.6, y, y + .15, .3); B.face(lv, 'paint', 'z', 1, .31, .31, 2.6, y, y + .15, .3); B.face(lv, 'paint', 'x', 1, .31, .31, 3.4, y, y + .15, .3); B.face(lv, 'paint', 'x', -1, 2.6, .31, 3.4, y, y + .15, .3); }

  // ıslak hacim seramik kaplaması
  const lining = (lv, x0, z0, x1, z1, ops, h = 2.5) => { const [y0] = H[lv], o = { solid: false, collide: false, step: .25 }, t = 1;
    const L = (a, b, c, d, w) => B.wall(lv, 'wallTile', ...C([a, b, c, d]), y0, y0 + h, op(w ?? []), o);
    L(x0, z0, x1, z0 + t, ops.N); L(x0, z1 - t, x1, z1, ops.S); L(x0, z0, x0 + t, z1, ops.W); L(x1 - t, z0, x1, z1, ops.E); };
  lining('g', 276, 31, 436, 205, { N: [g[1][0]], S: [[286, 366, 0, 220]], E: [[33, 204, 0, 250]] }); lining('g', 436, 15, 605, 205, { W: [[17, 204, 0, 250]] });
  lining('f', 275, 31, 590, 205, { N: [f[1][2]], S: [[440, 520, 0, 220]] }); lining('f', 605, 31, 895, 205, { N: [f[1][3]], S: [[720, 800, 0, 220]] });

  /* ---------- dış cephe: kırık beyaz sıva; mutfak kütlesi ve baca traverten görünümlü taş; giriş aksı iki kat ahşap çıta (öneri) ---------- */
  const sk = (lv, side, x0, z0, x1, z1, y0, y1, ops, mat = 'facade') => B.wall(lv, mat, ...C([x0, z0, x1, z1]), y0, y1, ops, { collide: false, step: .5, sill: 'sill' });
  const inside = (ops, a, b) => ops.filter(q => q[0] >= a - .01 && q[1] <= b + .01);
  for (const lv of ['g', 'f']) {
    const y0 = lv === 'g' ? .45 : 3.45, y1 = y0 + 3, d = .15, w = WIN[lv], o = l => l.map(q => [q[0] / 100, q[1] / 100, q[2] / 100 + d, q[3] / 100 + d]), A = o(w.A);
    const N = o(w[1]); sk(lv, 1, -5, -5, 260, 0, y0, y1, inside(N, -.05, 2.6), 'clad'); sk(lv, 1, 260, -5, 1225, 0, y0, y1, inside(N, 2.6, 12.25));
    sk(lv, 'A', -5, 0, 0, 310, y0, y1, inside(A, 0, 3.1)); sk(lv, 'A', -5, 310, 0, 620, y0, y1, inside(A, 3.1, 6.2), 'slatBk'); sk(lv, 'A', -5, 620, 0, 825, y0, y1, inside(A, 6.2, 8.25)); sk(lv, 'A', -5, 825, 0, 1175, y0, y1, inside(A, 8.25, 11.75), 'clad');
    sk(lv, 5, -5, 1175, 441, 1180, y0, y1, o(w[5]), 'clad'); sk(lv, 'B', 436, 830, 441, 1175, y0, y1, o(w.B), 'clad');
    sk(lv, 4, 436, 825, 1225, 830, y0, y1, o(w[4])); sk(lv, 'D', 1220, 0, 1225, 825, y0, y1, [...o(w.D), ...(lv === 'g' ? [[5.45, 6.35, d, 1.35]] : [])]);
    // şömine / baca çıkıntısı (taş)
    const yb = lv === 'g' ? -1.6 : 3.45;
    if (lv === 'g') { B.box(lv, 'clad', 12.5, yb, 5.3, 12.7, y1, 6.5, { step: .5 }); B.box(lv, 'clad', 12.2, yb, 5.25, 12.7, y1, 5.45, { step: .5 }); B.box(lv, 'clad', 12.2, yb, 6.35, 12.7, y1, 6.55, { step: .5 }); B.box(lv, 'clad', 12.2, 1.8, 5.45, 12.5, 3.45, 6.35, { collide: false }); }
    else B.box(lv, 'clad', 12.2, 3.45, 5.25, 12.7, 6.45, 6.55, { step: .5 });
  }
  B.box('g', 'frame', 4.41, 3.43, 8.3, 12.25, 3.47, 8.312, { solid: false, collide: false, step: 2 }); B.box('g', 'frame', 12.25, 3.43, 0, 12.262, 3.47, 8.3, { solid: false, collide: false, step: 2 }); B.box('g', 'frame', 2.6, 3.43, -.062, 12.25, 3.47, -.05, { solid: false, collide: false, step: 2 });
  // giriş aksı: koyu zemin üstünde dikey ahşap çıtalar (kapı ve balkon kapısı açıklıkları kesilir)
  const batt = (lv, y0, y1, holes) => { for (let z = 3.13; z + .045 <= 6.19; z += .07) { let cur = y0; const bx = (a, b) => B.box(lv, 'slat', -.095, a, z, -.05, b, z + .045, { solid: false, collide: false, step: 1 });
    for (const [a, b, lo, hi] of holes) if (z + .045 > a && z < b) { if (lo > cur + .01) bx(cur, lo); cur = Math.max(cur, hi); } if (y1 > cur + .01) bx(cur, y1); } };
  batt('g', .6, 3.45, [[3.9, 5.4, .6, 2.7]]); batt('f', 3.6, 6.45, [[3.9, 5.4, 3.6, 5.9]]);
  sk('b', 1, -5, -5, 1225, 0, -1.7, .45, [], 'plinth'); sk('b', 'D', 1220, 0, 1225, 825, -1.7, .45, [], 'plinth'); sk('b', 5, -5, 1175, 441, 1180, -.1, .45, [], 'plinth');
  sk('b', 'A', -5, 0, 0, 1175, -2.65, .45, [[3.3, 7, 0, 2.6]], 'plinth');

  /* ---------- pencereler ---------- */
  const sides = { 1: ['z', .1], A: ['x', .1], 5: ['z', 11.65], B: ['x', 4.26], 4: ['z', 8.15], D: ['x', 12.1] };
  const out = { 1: -1, A: -1, 5: 1, B: 1, 4: 1, D: 1 }, surf = { 1: -.05, A: -.05, 5: 11.8, B: 4.41, 4: 8.3, D: 12.25 };
  const boxed = (lv, s, tip) => tip !== 'door' && s !== 'A' && !(lv === 'g' && s === '4'); // zemin kat salon camları pergola altında: kutusuz
  for (const lv of ['g', 'f']) for (const [s, list] of Object.entries(WIN[lv])) for (const [a0, a1, h0, h1, n, tip] of list) {
    if (tip === 'door') continue;
    const [ax, c] = sides[s], y0 = KOT[lv] + h0 / 100, y1 = KOT[lv] + h1 / 100, p = a0 / 100, q = a1 / 100, fr = .055, dp = .035;
    const bx = (mat, s0, s1, lo, hi, d0, d1, o = { solid: false, collide: false, step: 3 }) => ax === 'z' ? B.box(lv, mat, s0, lo, c + d0, s1, hi, c + d1, o) : B.box(lv, mat, c + d0, lo, s0, c + d1, hi, s1, o);
    bx('frame', p, p + fr, y0, y1, -dp, dp); bx('frame', q - fr, q, y0, y1, -dp, dp); bx('frame', p, q, y1 - fr, y1, -dp, dp); bx('frame', p, q, y0, y0 + fr, -dp, dp);
    for (let i = 1; i < n; i++) { const m = p + (q - p) * i / n; bx('frame', m - .04, m + .04, y0, y1, -dp, dp); }
    for (let i = 0; i < n; i++) { const m0 = p + (q - p) * i / n, m1 = p + (q - p) * (i + 1) / n;
      if (tip === 'slide' && i === 0) { const o = { step: 9, solid: false }; bx('glass', m1, q, y0, y1, .045, .055, o); bx('frame', m1, m1 + .05, y0, y1, .03, .07); continue; }
      if (tip === 'open' && i === 0) { // içeri açık balkon kanadı
        const L = m1 - m0 - .1; B.box(lv, 'glass', c + .05, y0 + .1, p + .05, c + .05 + L, y1 - .06, p + .062, { step: 9, solid: false, collide: false });
        for (const [u, v, lo, hi] of [[0, .05, y0 + .06, y1 - .06], [L - .05, L, y0 + .06, y1 - .06], [0, L, y0 + .06, y0 + .12], [0, L, y1 - .12, y1 - .06]]) B.box(lv, 'frame', c + .05 + u, lo, p + .04, c + .05 + v, hi, p + .08, { step: 3, solid: false, collide: false }); continue; }
      bx(tip === 'f' ? 'glassF' : 'glass', m0, m1, y0, y1, -.006, .006, { step: 9, solid: false }); }
    const so = out[s], bxd = boxed(lv, s, tip);
    if (h0 && !bxd) { const d0 = so < 0 ? -.2 : .05, d1 = so < 0 ? -.05 : .2; bx('sill', p - .03, q + .03, y0 - .03, y0, d0, d1); }
    if (bxd) { const f0 = surf[s] - c, f1 = f0 + so * .2, d0 = Math.min(f0, f1), d1 = Math.max(f0, f1), t = .06, o = { solid: false, collide: false, step: 2 }; // antrasit çerçeve kutu
      bx('frame', p - t, q + t, y1, y1 + t, d0, d1, o); bx('frame', p - t, q + t, y0 - t, y0, d0, d1, o); bx('frame', p - t, p, y0, y1, d0, d1, o); bx('frame', q, q + t, y0, y1, d0, d1, o); }
    if (tip === 'r') { const e = so * .16, o = { solid: false, collide: false, step: 9 }; bx('glass', p + .02, q - .02, y0 + .06, y0 + .98, e - .006, e + .006, o); bx('frame', p, q, y0 + .98, y0 + 1.02, e - .02, e + .02); bx('frame', p, q, y0, y0 + .06, e - .02, e + .02); }
  }

  /* ---------- kapılar ---------- */
  // [kat, açıklık ekseni, sabit koordinat (duvar ortası), a0,a1, menteşe ucu, açılma yönü, tip, duvar kalınlığı]
  const D = (lv, ax, c, a0, a1, hinge, dir, tip = 'ic', t = 15, h = 220) => {
    const [y0] = H[lv], cc = c / 100, p = a0 / 100, q = a1 / 100, j = .035, th = t / 200 + .012, hh = h / 100, o = { solid: false, collide: false, step: 3 }, m = tip === 'dis' ? 'frame' : tip === 'cam' ? 'black' : 'doorW';
    const bx = (s0, s1, lo, hi) => ax === 'x' ? B.box(lv, m, s0, y0 + lo, cc - th, s1, y0 + hi, cc + th, o) : B.box(lv, m, cc - th, y0 + lo, s0, cc + th, y0 + hi, s1, o);
    bx(p, p + j, 0, hh); bx(q - j, q, 0, hh); bx(p, q, hh - j, hh);
    for (const s of [-1, 1]) { const e0 = s * th, e1 = s * (th + .012), lo = Math.min(e0, e1), hi = Math.max(e0, e1);
      for (const [u, v, a, b] of [[p - .05, p + .01, 0, hh + .05], [q - .01, q + .05, 0, hh + .05], [p - .05, q + .05, hh - .01, hh + .05]])
        ax === 'x' ? B.box(lv, m, u, y0 + a, cc + lo, v, y0 + b, cc + hi, o) : B.box(lv, m, cc + lo, y0 + a, u, cc + hi, y0 + b, v, o); }
    const leaf = (hg, w, sgn) => doors.push({ lv, ax, y: y0, c: cc + dir * (t / 200 - .02), hinge: hg, w, h: hh - j - .01, sgn, dir, tip, mid: [ax === 'x' ? (p + q) / 2 : cc, y0 + 1.1, ax === 'x' ? cc : (p + q) / 2] });
    if (hinge === 'cift') { leaf(p + j, (q - p) / 2 - j, 1); leaf(q - j, (q - p) / 2 - j, -1); }
    else if (hinge === 'ana') { leaf(p + j, .42, 1); leaf(q - j, q - p - 2 * j - .425, -1); }
    else leaf(hinge === 0 ? p + j : q - j, q - p - 2 * j, hinge === 0 ? 1 : -1);
  };
  D('g', 'z', 15.5, 390, 540, 'ana', 1, 'dis', 31, 210); D('g', 'x', 212.5, 286, 366, 0, -1); D('g', 'z', 612.5, 235, 325, 1, 1); D('g', 'z', 412.5, 400, 535, 'cift', 1); D('g', 'x', 622.5, 300, 390, 1, 1);
  D('f', 'x', 212.5, 440, 520, 0, -1); D('f', 'x', 212.5, 720, 800, 0, -1); D('f', 'z', 597.5, 235, 325, 1, 1); D('f', 'z', 962, 230, 310, 1, 1); D('f', 'z', 412.5, 430, 520, 0, 1); D('f', 'x', 557.5, 160, 250, 1, 1); D('f', 'x', 687.5, 300, 390, 1, 1);
  D('b', 'x', 346, 286, 376, 0, -1, 'cam', 12, 210); D('b', 'x', 707.5, 295, 385, 1, 1);

  /* ---------- merdivenler: 18 rıht, 25 cm basamak, ara sahanlık ---------- */
  const stair = (lv, y0, y1) => {
    const h = (y1 - y0) / 18, prof = (pts, x0, x1) => { // pts: [z,y]
      const s = new THREE.Shape(pts.map(([z, y]) => new THREE.Vector2(-z, y))), ge = new THREE.ExtrudeGeometry(s, { depth: x1 - x0, bevelEnabled: false });
      B.add(lv, 'paint', ge, new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 0, -1), new THREE.Vector3(0, 1, 0), new THREE.Vector3(1, 0, 0)).setPosition(x0, 0, 0)); };
    const R = [], L = [];
    for (let i = 0; i < 8; i++) R.push([3.39 - .25 * i, y0 + h * (i + 1)]);
    for (let i = 0; i < 9; i++) L.push([1.42 + .25 * i, y0 + h * (i + 10)]);
    const pr = [[3.39, y0]], pl = [[1.37, y0 + 9 * h]];
    R.forEach(([z, y]) => pr.push([z, y - .03], [z - .25, y - .03])); pr.push([1.37, y0 + 9 * h - .2], [1.5, y0 + 8 * h - .2], [3.2, y0 + .0]);
    L.forEach(([z, y], i) => { pl.push([z, pl.at(-1)[1]], [z, y - .03]); if (i < 8) pl.push([z + .25, y - .03]); }); pl.push([3.6, y1 - .03], [3.6, y1 - .15], [3.35, y1 - .28], [1.37, y0 + 9 * h - .2]);
    prof(pr, 1.6, 2.6); prof(pl, .31, 1.33);
    B.box(lv, 'paint', .31, y0 + 9 * h - .2, .31, 2.6, y0 + 9 * h - .03, 1.37, { skip: 'U', collide: false });
    const tr = (x0, x1, z0, z1, y) => { B.box(lv, 'tread', x0, y - .03, z0, x1, y, z1, { collide: false, solid: false, step: .5 }); B.rect(x0, z0, x1, z1, y); };
    tr(.31, 2.6, .31, 1.395, y0 + 9 * h);
    R.forEach(([z, y]) => tr(1.6, 2.6, z - .25, z + .025, y)); L.slice(0, 8).forEach(([z, y]) => tr(.31, 1.33, z - .025, z + .25, y));
    // ahşap korkuluk
    const post = (x, z, y, H = 1.02) => B.box(lv, 'tread', x - .035, y - .05, z - .035, x + .035, y + H, z + .035, { solid: false, collide: false, step: 3 });
    const xr = 1.63, xl = 1.3; post(xr, 3.36, y0 + h); post(xr, 1.4, y0 + 9 * h); post(xl, 1.4, y0 + 9 * h); post(xl, 3.42, y1);
    B.bar(lv, 'tread', [xr, y0 + h + .95, 3.36], [xr, y0 + 9 * h + .95, 1.4], .05, .07); B.bar(lv, 'tread', [xl, y0 + 9 * h + .95, 1.4], [xl, y1 + .95, 3.42], .05, .07); B.bar(lv, 'tread', [xr, y0 + 9 * h + .95, 1.4], [xl, y0 + 9 * h + .95, 1.4], .05, .07);
    const bal = (x, z, y, yt) => B.box(lv, 'tread', x - .012, y, z - .012, x + .012, yt, z + .012, { solid: false, collide: false, step: 3 });
    R.forEach(([z, y], i) => { for (const k of [.06, .18]) bal(xr, z - k, y, y0 + h + .93 + (3.36 - z + k) / 1.96 * 8 * h); }); L.slice(0, 8).forEach(([z, y]) => { for (const k of [.06, .18]) bal(xl, z + k, y, y0 + 9 * h + .93 + (z + k - 1.4) / 2.02 * 9 * h); });
    B.colliders.push([1.33, y0, 1.4, 1.6, y1 + 1, 3.39]);
  };
  stair('g', KOT.g, KOT.f); stair('b', KOT.b, KOT.g);
  B.colliders.push([.31, KOT.b, .31, 1.33, KOT.b + 1.2, 3.55], [1.33, KOT.b, .31, 2.6, KOT.b + 1.05, 1.3], [.31, KOT.g, 3.36, 1.33, KOT.g + .2, 3.38]);
  // üst kat merdiven boşluğu korkuluğu
  B.box('f', 'tread', 1.6, KOT.f + .92, 3.4, 2.6, KOT.f + .99, 3.45, { solid: false, step: 3 }); for (let x = 1.7; x < 2.6; x += .11) B.box('f', 'tread', x - .012, KOT.f, 3.413, x + .012, KOT.f + .92, 3.437, { solid: false, collide: false, step: 3 });
  B.colliders.push([1.6, KOT.f, 3.38, 2.6, KOT.f + 1, 3.47]);

  /* ---------- çatı: iki kademeli kırma, %33, gizli dere ---------- */
  const slab = [[-50, -50, 1270, 875], [-50, 875, 485, 1225], [-140, 260, -50, 670]];
  for (const [x0, z0, x1, z1] of slab) B.face('r', 'cut', 'y', 1, 6.6, x0 / 100, x1 / 100, z0 / 100, z1 / 100, 2);
  const sof = [[-50, -50, 1270, -5], [-50, 830, 1270, 875, 'k'], [-50, -5, -5, 875], [1225, -5, 1270, 830], [-50, 875, -5, 1225], [441, 875, 485, 1225], [-5, 1180, 441, 1225], [-140, 260, -50, 670]];
  for (const [x0, z0, x1, z1, k] of sof) B.face('r', 'soffit', 'y', -1, 6.45, (k ? 441 : x0) / 100, x1 / 100, z0 / 100, z1 / 100, .5);
  B.box('r', 'cut', -.05, 6.45, -.05, 12.25, 6.6, 8.3, { collide: false, skip: 'UD', step: 2 }); B.box('r', 'cut', -.05, 6.45, 8.3, 4.41, 6.6, 11.8, { collide: false, skip: 'UD', step: 2 });
  const par = (x0, z0, x1, z1) => B.box('r', 'fascia', x0 / 100, 6.45, z0 / 100, x1 / 100, 7, z1 / 100, { step: 1, collide: false, mats: { U: 'cut' } });
  par(-50, -50, 1270, -30); par(1250, -30, 1270, 855); par(465, 855, 1270, 875); par(465, 875, 485, 1225); par(-50, 1205, 465, 1225); par(-50, -30, -30, 260); par(-50, 670, -30, 1205); par(-140, 260, -30, 280); par(-140, 650, -30, 670); par(-140, 280, -120, 650);
  const e = 6.62, t = 8.01, w = 7.4, R1 = [3.34, t, 4.12], R2 = [8.86, t, 4.12], U = [0, 1, 0];
  const roofTri = (pts, axis) => { // axis: mahya yönü (uv)
    const v = pts.map(p => new THREE.Vector3(...p)), n = v[1].clone().sub(v[0]).cross(v[2].clone().sub(v[0])).normalize(); if (n.y < 0) { v.reverse(); n.negate(); }
    const k = B.bucket('r', 'roof'), b = k.pos.length / 3, cs = Math.hypot(n.x, n.z) ? 1 / n.y : 1;
    v.forEach(p => { k.pos.push(p.x, p.y, p.z); k.nor.push(n.x, n.y, n.z); axis === 'x' ? k.uv.push(p.x * Math.sign(n.z), -p.z * cs * Math.sign(n.z)) : k.uv.push(-p.z * Math.sign(n.x), -p.x * cs * Math.sign(n.x)); k.nudge.push(0); });
    for (let i = 1; i < v.length - 1; i++) k.idx.push(b, b + i, b + i + 1); };
  const x0 = -.3, x1 = 12.5, z0 = -.3, z1 = 8.55;
  roofTri([[x0, e, z1], [x1, e, z1], R2, R1], 'x'); roofTri([[x0, e, z0], R1, R2, [x1, e, z0]], 'x'); roofTri([[x0, e, z0], [x0, e, z1], R1], 'z'); roofTri([[x1, e, z1], [x1, e, z0], R2], 'z');
  const Q1 = [2.17, w, 6.06], Q2 = [2.17, w, 9.59]; roofTri([[x0, e, 8.55], [x0, e, 12.05], Q2, Q1], 'z'); roofTri([[4.65, e, 12.05], [4.65, e, 8.55], Q1, Q2], 'z'); roofTri([[x0, e, 12.05], [4.65, e, 12.05], Q2], 'x');
  const ridge = (a, b) => { const n = Math.round(Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) / .36), A = new THREE.Vector3(...a), V = new THREE.Vector3(...b).sub(A), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), V.clone().normalize());
    for (let i = 0; i < n; i++) B.add('r', 'ridge', new THREE.CylinderGeometry(.085, .105, .4, 10), new THREE.Matrix4().compose(A.clone().addScaledVector(V, (i + .5) / n), q, new THREE.Vector3(1, 1, 1))); };
  ridge(R1, R2); ridge([x0, e, z0], R1); ridge([x0, e, z1], R1); ridge([x1, e, z0], R2); ridge([x1, e, z1], R2); ridge(Q1, Q2); ridge([x0, e, 12.05], Q2); ridge([4.65, e, 12.05], Q2);
  const baca = (x0, z0, x1, z1, y0, y1, m = 'clad') => { B.box('r', m, x0, y0, z0, x1, y1, z1, { collide: false, step: .6 }); B.box('r', 'fascia', x0 - .06, y1, z0 - .06, x1 + .06, y1 + .07, z1 + .06, { collide: false, step: 1 }); };
  baca(4.4, 7.7, 4.8, 8.1, 6.6, 7.6); baca(12.18, 5.23, 12.72, 6.57, 6.45, 8.2);
  // yağmur inişleri
  for (const [x, z] of [[-.13, -.13], [12.33, -.13], [12.33, 8.2], [-.13, 11.88], [4.49, 11.88]]) B.add('r', 'frame', new THREE.CylinderGeometry(.045, .045, z > 8.5 || z > 8 ? 6.4 : 8, 10), new THREE.Matrix4().makeTranslation(x, z > 8 ? 3.25 : 2.45, z));

  /* ---------- giriş sahanlığı, balkon, veranda ---------- */
  const rail = (g, a, b, y, h = 1.1, mat = 'iron', col = 'stdRail') => { // ferforje: yatay/dikey
    const A = new THREE.Vector3(a[0], y, a[1]), V = new THREE.Vector3(b[0] - a[0], (b[2] ?? y) - y, b[1] - a[1]); if (a[2] !== undefined) { A.y = a[2]; V.y = b[2] - a[2]; }
    const L = Math.hypot(V.x, V.z), P = (s, dy) => [A.x + V.x * s, A.y + V.y * s + dy, A.z + V.z * s], n = Math.max(1, Math.round(L / 1.4));
    for (let i = 0; i <= n; i++) B.bar(g, mat, P(i / n, 0), P(i / n, h), .04);
    B.bar(g, mat, P(0, h), P(1, h), .05, .03); B.bar(g, mat, P(0, .1), P(1, .1), .025); const m = Math.round(L / .12); for (let i = 1; i < m; i++) B.bar(g, mat, P(i / m, .1), P(i / m, h), .014);
    B.segs.push([a[0], a[1], b[0], b[1], Math.min(A.y, A.y + V.y), Math.max(A.y, A.y + V.y) + h]); };
  const grail = (g, a, b, y, h = 1.05) => { const P = dy => [[a[0], y + dy, a[1]], [b[0], y + dy, b[1]]]; // çerçevesiz cam, antrasit alt profil ve küpeşte
    B.bar(g, 'frame', ...P(.045), .06, .09); B.bar(g, 'glass', ...P(.09 + (h - .13) / 2), .014, h - .13); B.bar(g, 'frame', ...P(h - .02), .05, .04); B.segs.push([a[0], a[1], b[0], b[1], y, y + h]); };
  B.box('g', 'stoneTile', -1.4, .45, 3.1, 0, .6, 7.25, { step: .4 }); B.rect(-1.4, 3.1, .4, 7.25, .6); B.box('g', 'plinth', -1.4, .1, 3.1, -1.15, .45, 7.25, { collide: false });
  for (let i = 0; i < 3; i++) { const z = 7.25 + i * .3, y = .45 - i * .15; B.box('g', 'stoneTile', -1.16, i === 2 ? 0 : 0, z, 0, y, z + .3, { collide: false, step: .4 }); B.rect(-1.16, z, 0, z + .3, y); }
  grail('g', [-1.37, 3.13], [-1.37, 7.25], .6); grail('g', [-1.37, 3.13], [-.06, 3.13], .6); grail('g', [-1.37, 7.22], [-1.2, 7.22], .6);
  B.box('f', 'stoneTile', -1.5, 3.45, 3.1, 0, 3.6, 6.2, { step: .4, mats: { D: 'soffit' } }); B.rect(-1.5, 3.1, .4, 6.2, 3.6); grail('f', [-1.46, 3.14], [-1.46, 6.16], 3.6); grail('f', [-1.46, 3.14], [-.06, 3.14], 3.6); grail('f', [-1.46, 6.16], [-.06, 6.16], 3.6);
  B.box('site', 'plinth', 4.36, -1.7, 8.25, 12.2, .57, 11.75, { step: .6, mats: { U: 'stoneTile' } }); B.box('g', 'stoneTile', 4.36, .57, 8.25, 12.24, .6, 11.78, { step: .4, collide: false, solid: false }); B.rect(4.2, 8.05, 12.2, 11.75, .6);
  for (let i = 0; i < 3; i++) { const z = 11.75 + i * .3, y = .45 - i * .15; B.box('site', 'stoneTile', 4.41, -.1, z, 12.2, y, z + .3, { collide: false, step: .5 }); B.rect(4.41, z, 12.2, z + .3, y); }
  grail('g', [12.16, 8.35], [12.16, 11.35], .6);
  // ahşap gölgelik
  for (const x of [7.95, 11.85]) B.box('g', 'clad', x, .6, 11.4, x + .35, 3.12, 11.75, { step: .4 });
  B.box('f', 'frame', 4.41, 3.12, 11.4, 12.24, 3.36, 11.75, { step: .6, collide: false }); B.box('f', 'frame', 4.41, 3.16, 8.3, 12.24, 3.36, 8.38, { step: .6, collide: false }); B.box('f', 'frame', 12.16, 3.16, 8.38, 12.24, 3.36, 11.4, { step: .6, collide: false }); B.box('f', 'frame', 8.08, 3.16, 8.38, 8.16, 3.36, 11.4, { step: .6, collide: false }); B.box('g', 'glow', 4.5, 3.112, 11.56, 12.1, 3.12, 11.58, { step: 3, collide: false, solid: false });
  for (let x = 4.46; x < 12.2; x += .14) B.box('f', 'timber', x, 3.36, 8.3, x + .045, 3.5, 11.85, { step: 1.0, collide: false });

  /* ---------- parsel ---------- */
  const S = 'site', zs = x => 18.17 - (x + 5.7) * .0567, zb = x => -6.83 + (x + 4.1) * .066, yb = -1.55, low = -4.4;
  const top = (mat, a, b, c, d, st = .6) => B.quad(S, mat, a, b, c, d, U, st);
  // ön bahçe ±0.00
  top('grass', [0, 0, 11.75], [12.2, 0, 11.75], [12.2, 0, zs(12.2)], [0, 0, zs(0)]); top('grass', [12.2, 0, 11.75], [22.37, 0, 11.17], [22.51, 0, 16.57], [12.2, 0, zs(12.2)]);
  top('pave', [-1.16, 0, 7.5], [0, 0, 7.5], [0, 0, 11.75], [-1.16, 0, 11.75]); top('pave', [-1.16, 0, 11.75], [0, 0, 11.75], [0, 0, zs(0)], [-1.16, 0, zs(-1.16)]);
  top('pave', [0, .02, 14.6], [8.6, .02, 14.6], [8.6, .02, 15.9], [0, .02, 15.9]); top('pave', [.8, .025, 15.9], [2.1, .025, 15.9], [2.1, .025, zs(2.1)], [.8, .025, zs(.8)]); top('pave', [7.3, .02, 12.65], [8.6, .02, 12.65], [8.6, .02, 14.6], [7.3, .02, 14.6]);
  top('pave', [8.6, .02, 14.6], [17.9, .02, 14.1], [17.9, .02, 15.3], [8.6, .02, 15.9]); top('pave', [16.72, .02, 11.46], [17.92, .02, 11.46], [17.9, .02, 14.1], [16.72, .02, 14.16]);
  B.surfaces.push((x, z) => x > -1.2 && x < 22.6 && z < zs(x) + .2 && (z > 11.75 || x > 12.2 || (x < 0 && z > 7.5)) && z > (x > 12.2 ? 11.72 - (x - 12.2) * .057 : 0) - (x > 16.72 && x < 17.92 ? .02 : 0) ? 0 : null);
  top('pebble', [4.41, .03, 12.65], [12.2, .03, 12.65], [12.2, .03, 13.25], [4.41, .03, 13.25]); top('pebble', [0, .03, 11.8], [4.41, .03, 11.8], [4.41, .03, 12.25], [0, .03, 12.25]); top('pebble', [12.25, -1.53, .1], [13.7, -1.53, .1], [13.7, -1.53, 9.0], [12.25, -1.53, 9.0]); top('pebble', [0, -1.53, -.95], [12.3, -1.53, -.95], [12.3, -1.53, -.05], [0, -1.53, -.05]);
  // şev taşı (yonca: 0.00 → -1.55)
  const zt = x => 11.75 - (x - 12.2) * .057, zd = x => 9.32 - (x - 12.2) * .057;
  for (const [a, b] of [[12.2, 16.72], [17.92, 22.35]]) { B.quad(S, 'rubble', [a, 0, zt(a)], [b, 0, zt(b)], [b, yb, zd(b)], [a, yb, zd(a)], [0, 1, -1], .6, 'uv'); }
  B.surfaces.push((x, z) => x > 12.2 && x < 22.4 && z <= zt(x) && z >= zd(x) && !(x > 16.72 && x < 17.92) ? yb * (zt(x) - z) / (zt(x) - zd(x)) : null);
  for (let i = 0; i < 10; i++) { const y = -.155 * i, z = 11.46 - .27 * i; B.box(S, 'stoneTile', 16.72, yb - .1, z - .27, 17.92, y - .0, z, { collide: false, step: .4 }); B.rect(16.72, z - .27, 17.92, z, y); }
  for (const x of [16.6, 17.92]) B.quad(S, 'plinth', [x, .03, 11.48], [x + .12, .03, 11.48], [x + .12, yb + .03, 8.95], [x, yb + .03, 8.95], [0, 1, -1], 1);
  for (const [x, d] of [[16.6, -1], [16.72, 1], [17.92, -1], [18.04, 1]]) B.quad(S, 'plinth', [x, .03, 11.48], [x, yb + .03, 8.95], [x, yb - .2, 8.95], [x, yb - .2, 11.48], [d, 0, 0], 1);
  // arka bahçe -1.55
  top('grass', [0, yb, zb(0)], [12.2, yb, zb(12.2)], [12.2, yb, 0], [0, yb, 0]); top('grass', [12.2, yb, zb(12.2)], [21.96, yb, -5.11], [22.31, yb, 8.75], [12.2, yb, 9.32]); top('grass', [-5.45, yb, -6.75], [0, yb, zb(0)], [0, yb, 0], [-5.45, yb, 0]);
  B.surfaces.push((x, z) => x > -5.5 && x < 22.4 && z > zb(x) - .2 && (z < .2 || (x > 12.2 && z < zd(x))) ? yb : null);
  // rampa + otopark önü
  const ry = z => z > 14.97 ? -.41 + (z - 14.97) / 3.1 * .21 : z > 7.5 ? -2.65 + (z - 7.5) / 7.47 * 2.24 : -2.65;
  top('pave', [-5.45, -2.65, .25], [0, -2.65, .25], [0, -2.65, 7.25], [-5.45, -2.65, 7.25]); top('pave', [-5.45, -2.65, 7.25], [-1.41, -2.65, 7.25], [-1.41, -2.65, 7.5], [-5.45, -2.65, 7.5]);
  top('pave', [-5.45, -2.65, 7.5], [-1.41, -2.65, 7.5], [-1.41, -.41, 14.97], [-5.45, -.41, 14.97]); top('pave', [-5.45, -.41, 14.97], [-1.41, -.41, 14.97], [-1.41, -.2, zs(-1.41)], [-5.45, -.2, zs(-5.45)]);
  for (const z of [7.28]) { B.box(S, 'iron', -5.45, -2.66, z, -1.41, -2.64, z + .26, { collide: false, step: 1 }); } B.box(S, 'iron', -.28, -2.66, 3.05, 0, -2.64, 7.25, { collide: false, step: 1 });
  B.surfaces.push((x, z) => x > -5.45 && x < .35 && z > .2 && z < 7.5 ? -2.65 : x > -5.45 && x < -1.41 && z >= 7.5 && z < zs(x) + .1 ? ry(z) : null);
  // istinat duvarları
  const wallq = (mat, x0, z0, x1, z1, y, b = low) => B.box(S, mat, x0, b, z0, x1, y, z1, { step: .6, mats: { U: 'coping' } });
  wallq('stone', -5.7, 5.61, -5.45, 18.15, 0); wallq('stone', -5.7, -6.9, -5.45, 5.61, yb); wallq('stone', -5.45, 0, 0, .25, yb); wallq('stone', -1.41, 7.24, 0, 7.5, 0, -2.75); wallq('stone', -1.41, 7.5, -1.16, zs(-1.2) - .1, 0);
  B.quad(S, 'plinth', [0, 0, 7.5], [0, 0, 11.75], [0, -.2, 11.75], [0, -.2, 7.5], [-1, 0, 0]);
  // arka taş duvar (60 cm taç)
  const bz = (x, o = 0) => zb(x) + o, bx0 = -5.7, bx1 = 22;
  B.quad(S, 'coping', [bx0, yb + .02, bz(bx0)], [bx1, yb + .02, bz(bx1)], [bx1, yb + .02, bz(bx1, .6)], [bx0, yb + .02, bz(bx0, .6)], U); B.quad(S, 'stone', [bx0, yb + .02, bz(bx0)], [bx1, yb + .02, bz(bx1)], [bx1, low, bz(bx1, -.35)], [bx0, low, bz(bx0, -.35)], [0, 0, -1], .6, 'uv');
  // korkuluklar
  rail(S, [-1.28, 7.35], [-1.28, zs(-1.28) - .15], 0); rail(S, [-5.58, 5.65], [-5.58, 18.0], 0); rail(S, [-5.58, -6.7], [-5.58, 5.55], yb); rail(S, [-5.45, .12], [-.1, .12], yb); rail(S, [-5.5, bz(-5.5, .3)], [21.9, bz(21.9, .3)], yb);
  // bahçe çiti (yatay ahşap, 120 cm) + yaya kapısı
  const fence = (xa, xb) => { const L = xb - xa, n = Math.max(1, Math.round(L / 2)), P = (x, y) => [x, y, zs(x) - .13];
    for (let i = 0; i <= n; i++) { const x = xa + L * i / n; B.bar(S, 'frame', P(x, 0), P(x, 1.32), .07); } for (let k = 0; k < 8; k++) B.bar(S, 'timber', P(xa, .2 + k * .14), P(xb, .2 + k * .14), .025, .1); B.segs.push([xa, zs(xa) - .13, xb, zs(xb) - .13, -.5, 1.3]); B.bar(S, 'plinth', P(xa, -.1), P(xb, -.1), .25, .4); };
  fence(-1.2, .94); fence(1.95, 22.4);
  B.bar(S, 'timber', [.97, .62, zs(1) - .15], [1.25, .62, zs(1) - 1.05], .04, 1.05);
  // otopark bahçe kapısı (iki kanat, açık)
  for (const x of [-5.36, -1.5]) { const z = zs(x) - .15; B.bar(S, 'frame', [x, -.25, z], [x, 1.25, z], .09); for (const y of [.05, 1.1]) B.bar(S, 'frame', [x, y - .1, z], [x, y - .1, z - 1.85], .04, .05); for (let k = 0; k < 14; k++) B.bar(S, 'timber', [x, -.05, z - .12 - k * .13], [x, 1.0, z - .12 - k * .13], .025, .07); }
  // komşu parsel mevcut istinat duvarı (batı, foto ile uyumlu kademeli)
  const xw = z => 21.96 + (z + 5.11) / 21.68 * .55;
  for (const [za, zc, y] of [[10.5, 16.57, .35], [3.5, 10.5, 0], [-5.11, 3.5, -.55]]) {
    const a = xw(za), b = xw(zc); B.quad(S, 'concrete', [a, y, za], [b, y, zc], [b, low, zc], [a, low, za], [-1, 0, 0], .6); B.quad(S, 'concrete', [a, y, za], [b, y, zc], [b + .3, y, zc], [a + .3, y, za], U, 1); B.quad(S, 'concrete', [a, y, za], [a + .3, y, za], [a + .3, low, za], [a, low, za], [0, 0, -1], 1); B.quad(S, 'concrete', [b, y, zc], [b + .3, y, zc], [b + .3, low, zc], [b, low, zc], [0, 0, 1], 1);
    for (let k = 0; k < 8; k++) B.bar(S, 'frame', [a + .15, y + .12 + k * .14, za + .02], [b + .15, y + .12 + k * .14, zc - .02], .03, .11); B.segs.push([a, za, b, zc, -3, 2]);
  }
  B.segs.push([bx0, bz(bx0, .3), bx1, bz(bx1, .3), -3, -.4]);

  // garaj kapısı (yukarı katlanmış)
  B.box('b', 'frame', .06, -.2, 3.3, .14, -.05, 7, { solid: false, collide: false, step: 2 }); for (let i = 0; i < 4; i++) B.box('b', 'doorG', .35 + i * .56, .02, 3.32, .35 + i * .56 + .54, .06, 6.98, { solid: false, collide: false, step: 2 });

  const archOrder = B.buckets.size;
  // aydınlatma armatürleri
  for (const l of lamps) { if (l.room === 'sacak') { B.add('r', 'black', new THREE.CylinderGeometry(.05, .05, .02, 20), new THREE.Matrix4().makeTranslation(l.p[0], 6.442, l.p[2])); B.add('r', 'glow', new THREE.CylinderGeometry(.036, .036, .01, 16), new THREE.Matrix4().makeTranslation(l.p[0], 6.434, l.p[2])); continue; } if (l.room === 'dis' || !['gkoridor', 'camasir'].includes(l.room) && l.lv !== 'b') continue; const lin = l.lv === 'b'; B.add(l.lv + 'C', 'glow', lin ? new THREE.BoxGeometry(1.3, .035, .07) : new THREE.CylinderGeometry(.11, .11, .02, 28), new THREE.Matrix4().makeTranslation(l.p[0], lin ? .43 : l.p[1] + .148, l.p[2])); }
  furnish(B, KOT, ROOMS);
  return { B, doors, lamps, archOrder, zs, zb, yard: { yb } };
}
