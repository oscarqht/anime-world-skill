// Shape of the approved countryside: road, paddies, plot, hills. rx(z) and ry(z) are the road centre and height.
import { hex } from './engine/core.js'; import { sm, vn, fbm, grassTone, mix } from './engine/land.js';
export const RAIL = -38; export const rx = z => { const q = Math.max(-110, Math.min(36, z)); return 2 * Math.cos((q + 38) / 24) - 2; };
export const ry = z => .45 + .78 * (1 - sm(3.4, 15, Math.abs(z - RAIL))) + 3.4 * sm(-66, -106, z);
export const LEV = [12, -7.5, -23, -50.5, -66], LEVX = [27, 54];
const levee = (x, z) => { let b = 0; for (const k of LEV) b = Math.max(b, 1 - sm(.34, .72, Math.abs(z - k))); for (const k of LEVX) b = Math.max(b, 1 - sm(.34, .72, Math.abs(x - k))); return b; };
export const plot = (x, z) => x < rx(z) - 3.6 && x > -31 && z < -5 && z > -31.5;
export const hill = (x, z) => { const n = fbm(x * .013 + 3, z * .013 + 7, 3); const a = sm(-84, -150, z + (n - .5) * 26) * (11 + 11 * n), b = sm(94, 150, x + (n - .5) * 22) * (9 + 14 * n), c = sm(-50, -108, x + (n - .5) * 22) * (11 + 14 * n), d = sm(48, 110, z + (n - .5) * 20) * 13; return Math.max(a, b, c, d); };
export function H(x, z) { const dx = x - rx(z), r = ry(z), ad = Math.abs(dx); let y;
  if (dx > 0) { y = dx > 4.3 ? .30 * levee(x, z) : 0; if (z > 27) y = Math.max(y, .1); } else { y = z > -4.6 && z < 34 ? (dx > -13 ? .30 : .30 * levee(x, z)) : 0; if (z <= -4.6 && z > -31.5 && x > -32) y = 1.36 * (1 - sm(-31, -32, x)) ; if (z < -43) y = .30 * levee(x, z); }
  const isP = plot(x, z), e = 1.12 * (1 - sm(2.5, 5.2, Math.abs(z - RAIL))); y = Math.max(y, e);
  const edge = dx > 0 ? sm(4.4, 2.8, ad) : (isP || (z <= -4.6 && z > -31.5) ? sm(3.72, 3.5, ad) : sm(4.2, 2.6, ad)); y = mix(y, r - .07, edge);
  if (dx > 2.72 && dx < 3.52 && z < 26 && (z > RAIL + 5.4 || z < RAIL - 5.4) && z > -80) y = Math.min(y, r - .8);
  const h = hill(x, z) * (1 - .92 * (1 - sm(3, 14, ad)) * (z > -118 ? 1 : 0)); return y + h; }
export const pathD = (x, z) => { const zc = Math.max(-46, Math.min(18, z)); return Math.hypot(x - rx(zc), z - zc); };
export const HOUSES = [[-13, -72, .2, 9, 7, '#7488b4'], [8.8, -81, -.12, 10, 7, '#8a90a6'], [35.5, -83, .1, 8.5, 6.5, '#b0705e'], [-29, -82, .35, 9, 7, '#6d7f9f'], [48, -88, -.3, 9, 7, '#7e92ad'], [65, -84, .2, 9, 7, '#93849b'], [-46, -70, .5, 9, 7, '#80879c'], [79, -72, -.5, 9, 7, '#6f86ad']];
export const nearHouse = (x, z, m) => HOUSES.some(h => Math.abs(x - h[0]) < h[3] / 2 + m && Math.abs(z - h[1]) < h[4] / 2 + m);
export function rice(x, z) { const dx = x - rx(z); if (hill(x, z) > .25 || nearHouse(x, z, 5)) return 0; if (Math.abs(z - RAIL) < 6.1) return 0; if (dx > 0) { if (dx < 4.75 || z > 27 || z < -78 || x > 92) return 0; } else { if (z > -4.6 ? (dx > -13.6 || z > 30) : (z > RAIL ? x > -33 : dx > -4.6)) return 0; if (x < -48 || z < -76) return 0; } for (const k of LEV) if (Math.abs(z - k) < .78) return 0; for (const k of LEVX) if (Math.abs(x - k) < .78) return 0; if (dx < 0 && z > -5) return Math.abs(x + 27) < .78 ? 0 : 1; return 1; }
const RC = hex('#e8d993'), RC2 = hex('#cbd088'), FL = hex('#8aa670');
export const riceTone = (x, z) => { const f = vn(Math.floor(x / 27) * 3.7 + 1.3, Math.floor((z + 7.5) / 15.5) * 2.9 + .7), k = Math.min(1, Math.max(0, f * .9 + (fbm(x * .05, z * .05, 2) - .5) * .7)); return RC.map((v, i) => mix(v, RC2[i], k)); };
// what the ground mesh asks for at each point
export const at = (x, z) => {  const r = rice(x, z), hl = hill(x, z); let y = H(x, z); const pd = pathD(x, z); if (r) y += mix(.16, .66, sm(24, 48, pd)); let c = grassTone(x, z); if (hl > .4) c = c.map((v, q) => mix(v, FL[q], sm(.4, 4, hl))); if (r) c = riceTone(x, z);
  const dx = x - rx(z); let dirt = 0; if (plot(x, z)) dirt = .75 * (1 - sm(-24, -27, x)) * sm(-29, -26, z) * (x > -8.2 ? .25 : 1); if (dx < -4.6 && dx > -12.8 && z > -3.6 && z < 9) dirt = Math.sin(z * 5.2) > .1 ? .15 : .95; if (Math.abs(z - RAIL) < 3) dirt = .9; if (nearHouse(x, z, 3)) dirt = .8; if (r) dirt = 0; return { y, color: c, dirt, crop: r, hill: hl }; };
