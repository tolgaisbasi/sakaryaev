// Paketlenmiş varlıklar (CC0: Poly Haven, ambientCG). Hem tarayıcı hem ışık hesabı (node) aynı geometriyi okur.
import * as THREE from 'three';
let J = null, U8 = null; const cache = {};
export const setAssets = (j, u8) => { J = j; U8 = u8; };
export const texInfo = n => J.tex[n];
export const texBlob = n => { const [o, l] = J.tex[n]; return new Blob([U8.subarray(o, o + l)], { type: 'image/webp' }); };
export const modelMats = () => [...new Set(Object.values(J.geo).flat().map(p => p.m))];
export function model(name) { // [{m, g}]
  return cache[name] ??= J.geo[name].map(p => { const at = (C, o, n) => new C(U8.buffer.slice(U8.byteOffset + o, U8.byteOffset + o + n * C.BYTES_PER_ELEMENT)), P = at(Uint16Array, p.p, p.n * 3), N = at(Int8Array, p.q, p.n * 3), V = at(Uint16Array, p.u, p.n * 2), X = p.n < 65536 ? at(Uint16Array, p.x, p.i) : at(Uint32Array, p.x, p.i), pos = new Float32Array(p.n * 3), nor = new Float32Array(p.n * 3), uv = new Float32Array(p.n * 2), s = p.lo.map((l, a) => (p.hi[a] - l) / 65535);
    for (let i = 0; i < p.n; i++) { for (let a = 0; a < 3; a++) { pos[i * 3 + a] = p.lo[a] + P[i * 3 + a] * s[a]; nor[i * 3 + a] = N[i * 3 + a] / 127; } for (let a = 0; a < 2; a++) uv[i * 2 + a] = p.lo[3 + a] + V[i * 2 + a] * s[3 + a]; }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(new THREE.BufferAttribute(X, 1)); return { m: p.m, g }; });
}
