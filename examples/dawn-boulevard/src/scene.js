import { fbm, path, sm } from './engine/land.js';

const start = 22;
const end = -340;
const leftCurb = -17;
const rightCurb = 3.55;
const verge = (x, z) => sm(3.5, 11, x) * (1.05 + 2.5 * fbm(x * .14, z * .064));
const height = (x, z) => verge(x, z) - .08;
const straight = x => path([[x, start], [x, end]]);
const boulevard = straight(-9.32);
const footway = straight(rightCurb / 2);

function doubleLamp(kit, x, z) {
  const { b } = kit;
  const steel = '#8699a5';
  b.push(x, 0, z);
  b.box(0, .64, 0, .29, 1.28, .29, '#8b9dab', { k: 4 });
  for (const y of [3.1, 7.2, 11.1, 14.3]) {
    b.box(0, y, 0, .26, .07, .09, steel);
  }
  for (const side of [-1, 1]) {
    b.cyl([side * .12, .3, 0], [side * .12, 14.35, 0], .057, .046, 7, steel);
    b.tube([
      [side * .12, 14.29, 0], [side * .29, 15.03, 0], [side * .69, 15.57, 0],
      [side * 1.27, 15.99, 0], [side * 2.08, 16.32, 0], [side * 3.0, 16.54, 0],
    ], .047, 6, steel);
    b.sph(side * 3.30, 16.61, 0, .49, .087, .19, 12, 6, '#667b8c');
    b.box(side * 3.31, 16.54, 0, .54, .028, .17, '#f5eee1', { em: 1, line: 0, rz: side * .17 });
    kit.light(x + side * 3.3, 16.2, z, 21);
  }
  b.pop();
}

// Small groups of leaves leave the forked trunks and the sky visible.
function sapling(kit, x, z, h, foliage) {
  const { b, blob, rnd } = kit;
  const y = height(x, z);
  const bark = '#827881';
  b.tube([[x, y, z], [x + .08, y + h * .41, z], [x - .15, y + h * .78, z],
    [x + .20, y + h, z + .18]], [h * .012, h * .009, h * .005, .009], 6, bark);
  for (let i = 0; i < 8; i++) {
    const a = i * 2.4 + rnd(-.23, .23);
    const up = .40 + i * .069;
    const r = h * (.22 - i * .016);
    const twig = [x + Math.cos(a) * r, y + (up + .115) * h, z + Math.sin(a) * r];
    const base = [x, y + up * h, z];
    const elbow = base.map((v, k) => (v + twig[k]) / 2);
    elbow[1] -= h * .021;
    b.tube([base, elbow, twig], [h * .004, h * .0025, .009], 5, bark);
    for (const [cx, cy, cz] of [elbow, twig]) {
      blob(cx, cy + h * .026, cz, r * .67, h * .031, r * .36, 35, h * .032,
        foliage, 1, { mix: .15 });
    }
  }
  for (const [dx, dz] of [[-.85, .52], [.85, .34], [.15, -.82]]) {
    b.cyl([x + dx, y, z + dz], [x + .05, y + 1.65, z], .047, .037, 5, '#a39483');
  }
}

function deliveryTruck(kit, x, z) {
  const { b } = kit;
  b.push(x, 0, z);
  b.box(0, .78, 0, 2.15, .31, 5.5, '#656c81');
  b.box(0, 1.9, .58, 2.28, 2.13, 4, '#a1acb7', { k: 5 });
  b.box(0, 1.45, -1.95, 2.10, 1.60, 1.52, '#b7c7ce');
  b.box(0, 1.89, -2.72, 1.85, .64, .035, '#71829b', { k: 10 });
  b.box(0, 1.92, 2.60, 1.99, 1.95, .08, '#a7adba', { k: 5 });
  b.box(0, 1.92, 2.65, .034, 1.91, .04, '#75849a');
  for (const side of [-1, 1]) {
    b.box(side * .84, .78, 2.68, .23, .12, .045, '#d16b68', { em: .45 });
    for (const axle of [-1.87, 1.48]) {
      b.cyl([side * .81, .43, axle], [side * 1.12, .43, axle], .42, .42, 12, '#50566c');
    }
  }
  b.pop();
}

function tower(kit, x, z, w, h, color) {
  const { b } = kit;
  b.push(x, 0, z);
  b.box(0, h / 2, 0, w, h, w * .58, color, { k: 3, line: .12 });
  b.box(-w * .05, h + .75, -.25, w * .69, 1.5, w * .49, color, { k: 4 });
  for (const side of [-1, 1]) {
    for (let y = 3.4; y < h - 1; y += 2.9) {
      b.box(0, y, side * (w * .29 + .013), w * .88, .76, .03, '#a8bbce', { k: 10, line: 0 });
    }
  }
  b.pop();
}

export default {
  title: '晨光大道',
  lang: 'zh-HK',
  ui: {
    play: '播放巡遊',
    stop: '停止巡遊',
    tip: '拖曳望四周 · WASD 行路 · 滾輪縮放 · F 切換夢境 · H 收起介面',
    load: '載入晨光大道…',
    fail: '瀏覽器暫時顯示唔到 3D 場景。 ',
    dream: ['夢境淡出', '補全風景'],
    reach: '淡出範圍',
    walkLabel: '行路',
    walk: [['KeyW', '↑', '向前行'], ['KeyA', '←', '向左行'],
      ['KeyS', '↓', '向後行'], ['KeyD', '→', '向右行']],
  },
  looks: { day: '清晨', evening: '日落', night: '深夜', rain: '落雨', snow: '落雪' },
  lookOverrides: {
    day: { from: 'shaded', az: 5.5, el: 8.0, haze: .0049, haze0: '#becff0',
      haze1: '#f0f5fc', sky: ['#fcf9f0', '#dbeafa', '#9dc4f0', '#628ccf'],
      sunC: '#fff5e4', flare: .16, glow: .48, para: .075 },
    evening: { from: 'sunset', az: 340, el: 9 },
    night: { az: 324, el: 30 },
  },
  height,
  hill: verge,
  dirt: '#ad9b98',
  bounds: [-25, 22, -170, 18],
  dream: { from: [0], bounds: [-31, 30, -185, 21], clouds: .16, turn: -70 },
  focus: { near: [-1, -18], far: [0, -105] },
  sky: { turn: -72, clouds: .12 },
  shots: [
    { n: '相片角度', p: [1.03, 1.62, 0], t: [-3.53, 2.72, -20], f: 58, a: 4 / 3, move: [.05, 0, -2.1] },
    { n: '沿住晨光', p: [1.62, 1.54, -17], t: [9.4, 3.5, -45], f: 54, move: [.07, 0, -2.6] },
    { n: '花槽旁', p: [-4.6, 1.72, -23], t: [3.5, 1.65, -12], f: 62, move: [-.68, .1, -1] },
    { n: '退後一步', p: [1.55, 2.24, 7], t: [-3.9, .84, -21], f: 51, move: [-.1, .15, 2.2] },
    { n: '半空望落', p: [20, 17.5, 4.5], t: [-4.0, 1.0, -30], f: 49, move: [-1.4, .4, -1.7] },
  ],
  build(kit) {
    const { b, rnd, pal } = kit;
    kit.seed(731);
    kit.road(boulevard, { half: 7.6, color: '#a7b5c6', lines: false });
    kit.road(footway, { half: rightCurb / 2, color: '#d1cbc3', lines: false });

    for (const x of [leftCurb + .27, -1.86]) {
      b.box(x, .027, (start + end) / 2, .12, .009, start - end, '#e3e6dc', { line: 0 });
    }
    for (let z = start; z > end + 2; z -= 12) {
      for (const x of [-12.1, -7.0]) {
        b.box(x, .035, z - 2.6, .13, .009, 5.2, '#e4e7dc', { line: 0 });
      }
    }
    for (const x of [leftCurb, -1.64, 0, rightCurb]) {
      for (let z = start; z > end; z -= 2) {
        b.box(x, .038, z - 1, .15, .22, 1.98, '#b9bdc6', { k: 4, gnd: 1 });
        b.box(x, .151, z - 1, .145, .020, 1.98, '#e6e3dc', { k: 4, line: 0 });
      }
    }
    b.box(-.82, -.02, (start + end) / 2, 1.5, .095, start - end, '#938984', { k: 4, line: .05 });

    for (let z = -37; z > end; z -= 33.5) doubleLamp(kit, leftCurb - .48, z);
    tower(kit, 15, -152, 9.6, 24.5, '#aebbcf');
    tower(kit, -30, -144, 12, 18.5, '#a9bacc');
    deliveryTruck(kit, -5.1, -91);

    const shrubs = pal.of(['#5c8959', '#6d9955', '#83ad60', '#acc477', '#6b996f']);
    const grove = pal.of(['#638c68', '#789c65', '#8eb175', '#9bb478', '#719b78']);
    const shadeTrees = pal.of(['#567859', '#739359', '#819b66', '#6a8d6f']);
    const saplings = pal.of(['#78915a', '#8ca968', '#9bb77c', '#bad091']);
    for (let z = start; z > end + 10; z -= 2.85) {
      const r = rnd(.49, .79);
      kit.bush(-.84 + rnd(-.13, .11), z, r, shrubs);
      if (z > -75) {
        kit.bush(-.80 + rnd(-.12, .12), z - .82, r * .67, shrubs);
        kit.bush(rnd(3.65, 5.45), z, rnd(.67, 1.18), grove);
      }
    }

    kit.bush(-1.03, -2.45, .65, shrubs);
    kit.bush(-1.15, -1.76, .51, shrubs);
    for (const [x, z, h] of [[-18.3, -20, 9.3], [-18.7, -29, 11.5],
      [-18.9, -49, 15], [-18.4, -73, 15], [-18.9, -89, 16], [-18.7, -109, 16],
      [-19.1, -126, 18], [-18.1, -145, 17], [-18.6, -170, 16]]) {
      sapling(kit, x, z, h, saplings);
    }
    for (let z = 12; z > -111; z -= 8) {
      kit.tree(rnd(-23.4, -20.1), z + rnd(-1.4, 1.4), rnd(4.8, 6.7), rnd(2.6, 3.8),
        grove, 0, 270, .77);
      kit.bush(-19.8, z + 2.7, rnd(.8, 1.3), grove);
    }
    for (let z = 5; z > -110; z -= 6.4) {
      const x = rnd(8.4, 10.8);
      const lowerCanopy = 2.15 * sm(-30, -11, z);
      kit.tree(x, z + rnd(-1.0, 1.0), rnd(6.4, 8.9) - lowerCanopy, rnd(2.9, 4.2),
        shadeTrees, 0, 430, .82);
      if (z > -55) kit.tree(x + 3.4, z - 3.2, rnd(6.8, 9.4) - lowerCanopy,
        3.75, shadeTrees, 1, 310, .96);
      kit.bush(x - 2.0, z - 1.4, rnd(1.2, 1.9), grove);
    }
    kit.woods(() => 1, { n: 140, area: [9, 65, -306, -77], pal: grove, cedars: 0 });
    kit.woods(() => 1, { n: 125, area: [-66, -19, -310, -89], pal: grove, cedars: 0 });

    for (let i = 0; i < 85; i++) {
      const z = rnd(-48, 8);
      const x = rnd() < .6 ? rnd(.08, .48) : rnd(rightCurb - .34, rightCurb - .09);
      const span = rnd(.022, .10);
      const angle = rnd(-3, 3);
      const y = .026 + .012 * rnd();
      b.push(x, y, z, angle);
      b.quad([-span, 0, 0], [0, 0, span * .35], [span, 0, 0],
        [0, .02, -span * .35], i % 3 ? '#999f78' : '#c6b38b', { line: .14 });
      b.pop();
    }
    for (const z of [-4.1, -18, -32.8]) {
      b.box(rightCurb - .17, .026, z, .19, .012, .33, '#788394', { k: 5 });
      for (let i = 0; i < 5; i++) {
        b.box(rightCurb - .17, .034, z - .118 + i * .059, .17, .009, .021, '#a5adba', { line: 0 });
      }
    }

    kit.ground((x, z) => ({ dirt: x < -17 && x > -19.5 ? .55 : .20 }),
      { n: 126, cx: -4, cz: -33, inner: 45, outer: 290 });
    kit.range({ gap: 0, height: .48 });
    kit.turf({ h: (x, z) => x > 3.5 || x < -17.15
      ? .19 * sm(.24, .66, fbm(x * .82, z * .59)) : 0,
      near: [[3.8, -3], [4.0, -17], [-18.5, -33]], x0: -23, x1: 12,
      z0: -65, z1: 14, reach: 6, thin: .07 });
  },
};
