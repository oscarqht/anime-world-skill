// The approved countryside scene. Use it as the quality bar and as a source of layouts; write new worlds in the same way.
import { H, rx, ry, RAIL, rice, plot, hill, LEV, HOUSES, nearHouse, riceTone, pathD, at } from './land.js'; import { sm, vn, fbm } from './engine/land.js';
export default {
  title: '稻穗坂 — 3D 動漫鄉郊', lang: 'zh-HK',
  ui: { play: '播放', stop: '停止', tip: '撳一下鎖定滑鼠睇四周（Esc 解除），WASD 行，滾輪縮放，H 收起介面', tipLocked: '郁滑鼠睇四周，Esc 解除鎖定', load: '畫緊風景…', fail: '呢個瀏覽器開唔到 3D 場景：' },
  looks: { day: '日間', evening: '黃昏' }, bounds: [-90, 110, -130, 60], focus: { near: [-2, -14], far: [0, -60] }, height: H, hill,
  shots: [
    { n: '坡道', p: [-1.35, 1.85, 13.6], t: [-.2, 3.75, -30], f: 43 }, { n: '巴士站', p: [.5, 1.5, 4.9], t: [-6.5, 1.85, -1.5], f: 43 }, { n: '平交道', p: [-1.75, 1.55, -21.5], t: [1.1, 3.55, -40], f: 44 },
    { n: '稻田', p: [2.35, 1.25, -4.2], t: [17, 2.35, -34], f: 40 }, { n: '老屋', p: [2.6, 2.5, -3.6], t: [-15.2, 3.7, -17.4], f: 40 }, { n: '鳥居', p: [24.2, 1.9, -66.8], t: [22.0, 5.7, -97], f: 35 } ],
  build(kit) {
  const { b, A, rnd, seed, hex, blob, tree, cedar, pal, lily, cosmos, pampas, patch, span } = kit, { green: GR, olive: OL, autumn: PER, hedge: HED, of: P } = pal, PI = Math.PI, CON = '#c9c6c9', RED = '#cf4a40', WD = '#a98a74';
  // ---- road, canal, guard rail
  { const rows = [], zs = []; for (let z = 40; z > -110; z -= z > -50 ? .8 : 2) zs.push(z); for (const z of zs) { const c = rx(z), s = (rx(z - .5) - rx(z + .5)); const r = []; for (const o of [-2.15, -1.9, -1, 0, 1, 1.9, 2.15]) r.push([c + o, ry(z) + .02 - Math.abs(o) * .014 - (Math.abs(o) > 2 ? .06 : 0), z + o * s]); rows.push(r); } const off = [-2.15, -1.9, -1, 0, 1, 1.9, 2.15]; b.strip(rows, '#c6c0c6', { k: 7, up: 1, uvf: (i, j) => [off[j], zs[i]] });
    const canal = (z0, z1) => { const R = []; for (let z = z0; z > z1; z -= 1) R.push(z); const pr = [[2.72, -.10], [2.72, -.02], [2.84, -.02], [2.84, -.62], [3.40, -.62], [3.40, -.02], [3.52, -.02], [3.52, -.30]]; for (let i = 0; i < R.length - 1; i++) { const a = R[i], d = R[i + 1]; for (let k = 0; k < pr.length - 1; k++) { const q = (o, z) => [rx(z) + o[0], ry(z) + o[1], z], g = i % 2 ? '#c4c1c6' : '#cdc9c9'; b.quad(q(pr[k], a), q(pr[k + 1], a), q(pr[k + 1], d), q(pr[k], d), g, { k: 4, ao: k === 2 || k === 4 ? .7 : k === 3 ? .5 : 1, line: .4 }); } b.quad([rx(a) + 2.84, ry(a) - .36, a], [rx(a) + 3.40, ry(a) - .36, a], [rx(d) + 3.40, ry(d) - .36, d], [rx(d) + 2.84, ry(d) - .36, d], '#7fa3b4', { k: 11, line: 0 }); } };
    canal(26, RAIL + 5.4); canal(RAIL - 5.4, -80); for (const z of [5.5, -19]) for (let i = 0; i < 3; i++) b.box(rx(z) + 3.12, ry(z) + .03, z - i * .62, .92, .09, .58, '#d2cdcb', { k: 4 });
    const gr = (z0, z1, dx) => { const pts = []; for (let z = z0; z >= z1; z -= 2) { const x = rx(z) + dx, y = ry(z); b.cyl([x, y - .3, z], [x, y + .78, z], .055, .055, 8, '#e4e4e8', { gnd: 1 }); pts.push([x, y, z]); } for (let i = 0; i < pts.length - 1; i++) { const p = pts[i], q = pts[i + 1], s = [[.40, 0], [.46, .05], [.52, .05], [.57, 0], [.62, .05], [.68, .05], [.74, 0]]; for (let k = 0; k < 6; k++) { const w = (o, r) => [o[0] - .07 - r[1], o[1] + r[0], o[2]]; b.quad(w(p, s[k]), w(q, s[k]), w(q, s[k + 1]), w(p, s[k + 1]), '#f1efee', { line: .35, ao: k === 2 || k === 3 ? .82 : 1 }); } } b.sph(pts[0][0] - .07, pts[0][1] + .57, pts[0][2] + .02, .06, .18, .1, 8, 6, '#e98a4a'); }; gr(-11, -31, 2.48); gr(-45, -57, 2.48);
    { const z0 = -29.4, u = A.R.road, y = z => ry(z) + .012; for (let i = 0; i < 8; i++) { const a = z0 + i * .72, d = a + .72, v0 = u[1] + (u[3] - u[1]) * i / 8, v1 = u[1] + (u[3] - u[1]) * (i + 1) / 8, x = z => rx(z) - 1.0; b.quad([x(d) - .72, y(d) + .012, d], [x(d) + .72, y(d) + .012, d], [x(a) + .72, y(a) + .012, a], [x(a) - .72, y(a) + .012, a], '#c6c0c6', { k: 15, line: 0, uv: [[u[0], v1], [u[2], v1], [u[2], v0], [u[0], v0]] }); } b.quad([rx(-31) - 1.9, ry(-31) + .03, -30.8], [rx(-31) - .1, ry(-31) + .03, -30.8], [rx(-31) - .1, ry(-31.3) + .03, -31.25], [rx(-31) - 1.9, ry(-31.3) + .03, -31.25], '#eeebe8', { line: 0 }); } }
  // ---- plot wall, steps, hedge
  { for (let z = -5; z > -31; z -= 1.3) { if (z < -15.5 && z > -18.5) continue; const z1 = Math.max(-31, z - 1.3), x = rx(z) - 3.62, x1 = rx(z1) - 3.62, y0 = ry(z) - .25, y1 = ry(z1) - .25, t = 1.52; b.quad([x + .16, y0, z], [x1 + .16, y1, z1], [x1, t, z1], [x, t, z], '#c0b6b2', { k: 6, uo: -z, ao: [.6, .6, 1, 1] }); b.quad([x, t, z], [x1, t, z1], [x1 - .34, t, z1], [x - .34, t, z], '#cfc8c4', { k: 4 }); }
    b.quad([-30, .1, -4.9], [rx(-5) - 3.46, .1, -4.9], [rx(-5) - 3.62, 1.52, -5], [-30, 1.52, -5], '#c0b6b2', { k: 6, ao: [.6, .6, 1, 1] }); b.quad([-30, 1.52, -5], [rx(-5) - 3.6, 1.52, -5], [rx(-5) - 3.6, 1.52, -5.34], [-30, 1.52, -5.34], '#cfc8c4', { k: 4 });
    for (let i = 0; i < 5; i++) b.box(rx(-17) - 2.95 - i * .32, ry(-17) - .1 + .19 * i + .1, -17, .34, .2, 2.6, '#cdc6c3', { k: 4 }); for (const z of [-15.3, -18.7]) { const x = rx(z) - 3.85; b.box(x, 2.15, z, .42, 1.6, .42, '#d2cbc6', { k: 4 }); b.box(x, 3.0, z, .56, .12, .56, '#bdb8bb', { k: 4 }); }
    for (let z = -6; z > -14.6; z -= .42) blob(rx(z) - 4.35, 2.02, z, .42, .55, .4, 13, .46, HED, 4, { mix: .2 }); for (let z = -19.6; z > -30.4; z -= .42) blob(rx(z) - 4.35, 2.02, z, .42, .55, .4, 13, .46, HED, 4, { mix: .2 }); for (let x = -9; x > -29; x -= .5) if (x < -19) blob(x, 1.95, -5.7, .4, .5, .42, 11, .46, HED, 4, { mix: .2 }); }
  // ---- houses
  kit.farmhouse(-16.6, 1.36, -17.2, .20); kit.laundry(-20.6, 1.36, -9.9, .20); kit.storehouse(-26.4, 1.36, -25.5, .2);
  for (const [x, z, yaw, W, D, tc] of HOUSES) { kit.house(x, z, { yaw, w: W, d: D, roof: tc, y: Math.max(.35, H(x, z) - .1) }); for (let i = 0; i < 3; i++) { const a = rnd(6.28), tx = x + Math.cos(a) * (W * .5 + 3.2), tz = z + Math.sin(a) * (D * .5 + 3) - 1; blob(tx, H(tx, tz) + 1.6, tz, 1.5, 1.7, 1.5, 46, .95, i ? GR : OL, 5, { mix: .3 }); } }
  // ---- bus stop, vending, post
  { const z0 = .6, X = rx(z0) - 4.0, y = .36; b.box(X - .1, y + .02, z0 - .9, 2.7, .14, 6.6, '#cbc5c4', { k: 4 }); kit.busShelter(X - .25, y + .08, z0, PI / 2); kit.busSign(rx(3.1) - 2.75, .3, 3.1); kit.vending(X - .5, y + .09, -2.35, PI / 2, 'v1', '#d9584d'); kit.vending(X - .5, y + .09, -3.5, PI / 2, 'v2', '#dfe6ea'); kit.bin(X - .25, y + .09, -1.62); kit.postBox(X + .72, .3, 4.55, PI / 2); kit.shopFlag(X + .95, .3, -4.35); kit.bicycle(rx(-1) - 2.95, .40, -1.9, PI / 2 + .05); }
  // ---- curve mirror, stop sign, crossing and railway
  kit.mirror(rx(6.8) - 2.62, .3, 6.8); kit.stopSign(rx(-29) - 2.75, .3, -29.2); kit.crossing(-2.95, ry(RAIL + 3.9) - .05, RAIL + 3.9, 1); kit.crossing(2.95, ry(RAIL - 3.9) - .05, RAIL - 3.9, -1);
  { const x = 3.3, z = RAIL + 3.4; b.box(x + .1, ry(z) + .55, z, .8, 1.3, .55, '#d8d9dc', {}); b.box(x + .1, ry(z) + 1.23, z, .9, .06, .65, '#b7bcc8'); b.quad([x - .25, ry(z) + .9, z + .28], [x + .45, ry(z) + .9, z + .28], [x + .45, ry(z) + 1.08, z + .28], [x - .25, ry(z) + 1.08, z + .28], '#fff', { k: 9, uv: A.uv('sotoba'), line: 0 }); }
  kit.track(1.12, RAIL); kit.train(1.48, RAIL);
  // ---- poles and wires
  { const tops = [29, 9.6, -12.4, -33.2, -56, -78, -100].map((z, i) => kit.pole(rx(z) - (i === 2 ? 3.0 : 2.85), z, { trafo: i % 2 ? (i === 1 ? 2 : 1) : 0, lamp: i === 1 || i === 3 })); kit.powerLine(tops);
    const p2 = tops[2]; for (const s of [0, .22]) span([p2[0] - .16, p2[1] + 7.6 - s, p2[2]], [-10.6, 5.55 - s, -14.8], .30, .012); // cross-field line on the right
    const far = [[4.6, -33.6]]; for (let i = 0; i < 8; i++) { const x = 19 + i * 19, z = -31.6; kit.woodPole(x, H(x, z) - .1, z); far.push([x, z]); } for (let i = 1; i < far.length; i++) for (const s of [-.55, .55]) { const a = far[i - 1], q = far[i], y = (o, k) => k === 0 ? 9.0 : H(o[0], o[1]) + 7.2; if (i === 1) span([tops[3][0] + .85, tops[3][1] + 8.4, tops[3][2]], [q[0], y(q, 1), q[1] + s], .7, .010); else span([a[0], y(a, 1), a[1] + s], [q[0], y(q, 1), q[1] + s], .5, .010); } }
  // ---- torii and steps
  { const x = 22, z = -97, y = H(x, z); kit.torii(x, y, z, -.18); for (let i = 0; i < 26; i++) { const zz = z - 1.5 - i * .62; b.box(x + .3 + i * .1, Math.max(H(x, zz), y + i * .26) + .02, zz, 3.2, .34, .7, '#c9c4c4', { k: 4 }); } }
  // ---- scarecrow, garden stakes
  kit.scarecrow(8.6, 0, -11.5);
  for (let i = 0; i < 5; i++) { const z = 7.4 - i * 1.21; for (let x = -7.2; x > -12.2; x -= .62) blob(x + rnd(-.1, .1) - .6, .52, z + .05, .27, .2, .27, 9, .40, i % 2 ? P(['#8fbf6a', '#a6cc78', '#79ac5e']) : P(['#7fae70', '#98bf80', '#6b9c66']), 3, { mix: 0 }); }
  // ---- trees
  seed(41); tree(4.3, 10.0, 9.0, 3.5, GR, 0, 560, .86, { blobs: 15 }); tree(-8.6, -8.2, 6.2, 2.7, PER, 3, 520, .66, { blobs: 13 }); for (let i = 0; i < 74; i++) { const a = rnd(6.28), u = rnd(-.9, .55), q = Math.sqrt(1 - u * u), r = 2.55; b.sph(-8.6 + Math.cos(a) * q * r, H(-8.6, -8.2) + 6.2 * .60 + u * 1.75, -8.2 + Math.sin(a) * q * r, .085, .075, .085, 9, 6, '#f08a3c', { line: 0 }); }
  tree(-25.5, -12.5, 8.5, 3.4, OL, 1, 700, .85); tree(-30.5, -20, 10.5, 4.0, GR, 1, 800, .95); tree(-23, -30.2, 9.5, 3.6, GR, 0, 700, .95); tree(-10.8, -28.4, 7.5, 2.7, OL, 1, 480, .8); tree(-36, -10, 9, 3.8, GR, 1, 650, 1); tree(7.4, -48, 7.5, 3.0, GR, 1, 420, .95); tree(-9.5, -52, 9, 3.6, OL, 1, 500, 1.05);
  for (const [x, z, h] of [[-33, -27, 14], [-35.5, -23, 16], [-31.5, -30.5, 12.5], [-37.5, -28, 15]]) cedar(x, z, h, 70, 2.1);
  seed(97); let nt = 0; for (let i = 0; i < 15000 && nt < 3000; i++) { const x = rnd(-190, 200), z = rnd(-215, 90), h = hill(x, z); if (h < 1.0 + rnd(1.5)) continue; if (Math.abs(x - 22) < 3.4 && z < -92 && z > -116) continue; if (Math.abs(x - rx(z)) < 6 && z > -118) continue; const d = Math.hypot(x + 2, z + 10); if (d > 215) continue; nt++; const y = H(x, z), ced = fbm(x * .03 + 5, z * .03, 2) > .52; if (ced) cedar(x, z, rnd(8, 12.5), 11, 3.7); else { const r = rnd(2.4, 3.9), c = [x, y + r * .9, z]; blob(c[0], c[1] + r * .5, c[2], r, r * .85, r, 13, r * 1.02, pal.far, 5, { mix: .2 }); } }
  // roadside tall clumps (drawn by the grass system)
  const tus = [];
  for (let i = 0; i < 1500; i++) { const z = rnd(22, -90), s = rnd() < .5 ? 1 : -1, dx = s > 0 ? rnd(3.7, 4.6) : rnd(-3.5, -2.5), x = rx(z) + dx; if (Math.abs(z - RAIL) < 5 || (s < 0 && (z < 5.6 && z > -4.6)) || (s < 0 && plot(x - .3, z)) || Math.abs(x) > 60) continue; if (vn(x * .9, z * .35) < .42) continue; const h = rnd(.35, .72); rnd(); rnd(); rnd(); tus.push([x, z, h]); }
  // ---- flowers: red spider lily, cosmos, pampas
  for (const [z, n] of [[10.4, 34], [7.0, 46], [2.6, 54], [-1.4, 40], [-6.9, 60], [-10.5, 30], [-15, 46], [-21, 40], [-25.5, 30], [-49, 40], [-58, 30]]) patch(rx(z) + 4.12, z, n, .36, 1.5, (x, q) => lily(x, q)); for (const z of LEV) for (let k = 0; k < 9; k++) patch(5.5 + k * 4.4 + rnd(2), z, 15, 1.4, .3, lily); for (let k = 0; k < 9; k++) patch(27, 6 - k * 5.5, 14, .3, 1.5, lily); for (const x of [8, 13, 19, 25, 33, 42]) patch(x, RAIL + 4.7, 22, 1.8, .7, lily); patch(-5.95, 9.8, 26, .42, .8, lily); patch(-4.75, -27, 0, 1, 1, lily);
  patch(-6.6, 11.6, 150, 1.1, 1.7, cosmos); patch(-9.8, 11.4, 190, 2.2, 1.4, cosmos); patch(-14.5, -3.2, 170, 4, 1.0, cosmos);
  for (const [x, z, n] of [[1.2, 11.1, 16], [1.75, 5.2, 12], [26.6, -7.5, 14], [6.5, -33, 18], [12, -33.2, 12], [-6.6, 14.2, 12], [5.2, -45, 12], [-6.5, -44.4, 14], [30, -33.4, 14]]) pampas(x, z, n);
  kit.ground(at); kit.range();
  // ---- blades
  seed(5);
  const gm = (x, z) => { const dx = x - rx(z), ad = Math.abs(dx); if (ad < 2.02) return 0; if (dx > 2.68 && dx < 3.56 && z < 26 && z > -80 && Math.abs(z - RAIL) > 5.4) return 0; if (Math.abs(z - RAIL) < 2.1) return 0; if (rice(x, z)) return 0; const X = rx(.6) - 4; if (x > X - 1.5 && x < X + 1.3 && z > -4.3 && z < 4.0) return 0; if (plot(x, z)) return x > -7.6 - .0 && dx < -4 ? .12 : (z > -7.2 || x < -25 || z < -28 ? .16 : 0); if (dx < -4.6 && dx > -12.9 && z > -3.6 && z < 9) return 0; if (nearHouse(x, z, 3)) return 0; if (ad < 2.7) return .10 + .12 * sm(2.0, 2.7, ad); return .22; };
  // density: verges and the ground in front of each view are full, open land is thinner with wider blades
  const HOT = [[23, -86, 20, .7], [8, -4.5, 7, .8], [-15, -4, 9, .8], [6.5, -38, 9, .9]], dq = (x, z) => { const d = pathD(x, z); let k = .10 + .90 * (1 - sm(5.6, 12, d)); for (const [a, b, r, v] of HOT) k = Math.max(k, v * (1 - sm(.6, 1, Math.hypot(x - a, z - b) / r))); return hill(x, z) > 2 ? Math.min(k, .10) : k; };
  const hm = (x, z) => { let h = gm(x, z); if (!h) return 0; const r = Math.abs(z - RAIL); if (r > 2 && r < 5.4) h *= 1.4; return h * 1.45; };
  kit.turf({ hm, dq, tus }); seed(1918260311); // fixed so the rice below keeps its layout
  kit.rice({ area: [-46, 88, -77, 29], at: rice, dist: pathD, tone: riceTone }); kit.drift([-9, 14, .8, 5, -34, 13]);
  kit.lights.length = 0; // the approved evening has no lamp pools
  kit.counts.trees = nt; return kit.railway('叫火車');
  },
};
