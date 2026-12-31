// The approved benchmark for the dream fade, a shaded place, sunset and deep night. One photo, taken by shots[0]; everything it did not show fades into the sky.
import { fbm, mix, sm } from './engine/land.js';
import { paveCourtyard, leafLitter } from './courtyard-paving.js';
import { banyans, hatchback, housing, terrace, tileSigns, glassSign } from './courtyard-props.js';

const pad = [[.85, -4.9], [4.85, -4.85], [7.42, -6.7], [9.76, -8.68], [9.6, -13.7], [1.25, -13.4]];
const slab = (x, z) => .68 + .015 * x - .012 * (z + 7);
const inside = (x, z) => pad.every(([a, b], i) => {
  const [c, d] = pad[(i + 1) % pad.length];
  return (c - a) * (z - b) <= (d - b) * (x - a);
});

const pavement = (x, z) => {
  const fall = -1.7 * (1 - sm(-33, 4, z)) + .15;
  const shoulder = .57 * (1 - sm(-5.2, -2.6, x)) * sm(-14, -1, z);
  const ramp = (1.1 + 1.62 * (1 - sm(-25, -4, z))) * sm(6.9, 11.4, x) * (1 - sm(-3, 6, z));
  const hollow = .34 * Math.exp(-((x - 3.1) ** 2 / 10 + (z + 4) ** 2 / 22));
  return fall + shoulder + ramp - hollow + (fbm(x * .41, z * .35, 2) - .5) * .14;
};
const height = (x, z) => inside(x, z) ? slab(x, z) : pavement(x, z);

export default {
  title: '榕蔭斜巷・夢境',
  lang: 'zh-HK',
  ui: {
    play: '播放巡遊',
    stop: '停止巡遊',
    tip: '拖曳望四周 · WASD 行路 · 滾輪縮放 · F 切換夢境 · H 收起介面',
    load: '載入榕蔭斜巷…',
    dream: ['夢境淡出', 'AI 補全'],
    reach: '淡出範圍',
    fail: '瀏覽器暫時顯示唔到 3D 場景。 ',
    walkLabel: '行路',
    walk: [
      ['KeyW', '↑', '向前行'], ['KeyA', '←', '向左行'],
      ['KeyS', '↓', '向後行'], ['KeyD', '→', '向右行']
    ]
  },
  looks: { day: '日光', evening: '日落', night: '深夜', rain: '落雨', snow: '落雪' },
  lookOverrides: {
    day: { from: 'shaded', az: 156 }, // most of the lane is in canopy shade
    evening: { from: 'sunset', az: 169 }, // low sun straight down the lane
    night: { az: 184, el: 29 } // moon over the lane
  },
  height,
  bounds: [-7.5, 14, -28, 10],
  dream: { from: [0], bounds: [-20, 24, -38, 28], clouds: 1, turn: 15 }, // the wider bounds let the viewer step out of the photo and look back
  focus: { near: [0, -9], far: [0, -37] },
  sky: { turn: 42, clouds: .42 },
  dirt: '#cfd6de',
  shotSeconds: 4.4,
  shots: [
    { n: '相片角度', p: [0, 1.82, 8], t: [-.56, .56, -20], f: 55, a: 2528 / 1856, roll: -Math.PI / 15, move: [.22, .03, -1.2] },
    { n: '榕樹下', p: [1.62, 1.26, .32], t: [5.1, 2.7, -8.7], f: 57, move: [.54, .03, -.53] },
    { n: '斜巷回望', p: [-4.86, .86, -19.3], t: [1.8, 2.0, -2.6], f: 52, move: [-.45, .04, .25] },
    { n: '夢境邊緣', p: [-4, 1.9, -6], t: [8, 2.2, 3], f: 58, move: [.9, .05, .5] },
    { n: '退後一步', p: [.4, 2.9, 12.5], t: [-.4, 2.7, -10], f: 58, move: [.1, .5, 3] },
    { n: '半空望落', p: [14, 12, 17], t: [.6, 2.4, -6], f: 50, move: [-3, .4, .8] }
  ],
  signs(reg, tx, bg, g) {
    tileSigns(reg, g);
    glassSign(reg, g);
    reg('lane-number', 200, 108, (w, h) => {
      bg('#3d6485', w, h);
      tx('榕樹里', w / 2, 31, 28, '#f0f3ed');
      tx('12', w / 2, 75, 43, '#f0f3ed');
    });
    reg('tree-notice', 124, 160, (w, h) => {
      bg('#3c6879', w, h);
      tx('古榕', w / 2, 35, 31, '#d5ece7');
      tx('請勿攀爬', w / 2, 82, 21, '#d5ece7');
      tx('────────', w / 2, 120, 15, '#a9c7c1');
    });
    reg('car-plate', 256, 84, (w, h) => {
      bg('#295785', w, h);
      tx('R · 2076', w / 2, h / 2, 54, '#f3f3ee');
    });
  },
  build(kit) {
    const { b, rnd, pal } = kit;
    kit.seed(4281);
    housing(kit, pavement);
    terrace(kit, pad, slab, pavement);
    banyans(kit, slab);

    const silverYaw = Math.PI - .065;
    const slope = Math.atan2(pavement(.27, -2.35) - pavement(-.01, -6.35), 4);
    hatchback(kit, .13, pavement(.13, -4.35) - .035, -4.35, silverYaw, '#e6ebf0', 1, slope);
    hatchback(kit, -4.94, pavement(-4.94, -28.4), -28.4, Math.PI + .08, '#a9cbe0', .88);
    hatchback(kit, 8.9, slab(8.9, -12.8), -12.8, 1.1, '#3e4653', .91);
    kit.bicycle(7.1, slab(7.1, -11.6), -11.6, -.95);
    kit.person(-5.73, pavement(-5.73, -18.3), -18.3, .36, { h: 1.60, skirt: 1, top: '#ba6639', bottom: '#b14e38', hair: '#39262c' });

    const edge = (x, z) => (x < -4.45 + .12 * (z + 2) && z > -10)
      || (z < -24 && (x < -7 || x > -1.9))
      || (x > 13.2 && z > -12);
    const ground = kit.ground((x, z) => ({ y: pavement(x, z), dirt: edge(x, z) ? .3 : 1 }), { n: 116, inner: 23, outer: 90 });
    paveCourtyard(ground);
    leafLitter(kit, pavement, inside, slab);

    const foliage = pal.of(['#7da863', '#9cc76b', '#b6d676', '#c9e187', '#6c9660']);
    for (const [x, z, h, r, n, size] of [
      [-10.35, -3.75, 10.1, 5.4, 1850, .84], [-10.8, -16, 10, 4.7, 1500, .8],
      [-2.3, -23.7, 9.4, 4.4, 1400, .76], [-6.3, -32, 9.8, 5.7, 1400, .83],
      [2.4, -33.5, 11, 6.6, 1450, .91], [14.4, -19.7, 7.4, 4.2, 1000, .69],
      [18, 1.5, 9.3, 4.8, 1200, .9], [-11.8, 7.5, 10.7, 5.75, 1550, .87],
      [9.6, 14.5, 9.7, 4.6, 1200, .68], [-4.5, 17.5, 10.4, 5.2, 1150, .79],
      [18.4, -7.6, 8.3, 5, 1200, .89], [11.2, 16.0, 7.9, 4.5, 950, .73]
    ]) kit.tree(x, z, h, r, foliage, 0, n, size);
    const shadeTree = pal.of(['#86ad62', '#9dc06c', '#b2d077', '#739a60']);
    kit.tree(10.2, 3.2, 9.0, 4.2, shadeTree, 0, 1500, .83);
    kit.tree(6.4, 9.3, 9.8, 3.7, shadeTree, 1, 1100, .7);
    for (const [x, z, r] of [[-6.1, 1.8, .62], [-6.7, -9, .44], [-7.7, -30.1, 1.2],
      [-.55, -27.5, 1.12], [1.65, -24.9, .9], [13.8, -9.8, .55],
      [14.8, -11.8, .86], [14.7, 1.35, 1.0]]) kit.bush(x, z, r, foliage);
    for (let i = 0; i < 13; i++) {
      const x = rnd(-6.2, -4.8), z = rnd(-1.8, 3.3);
      if (edge(x, z)) kit.rock(x, z, rnd(.06, .28));
    }
    kit.turf({ h: (x, z) => edge(x, z) ? .16 * sm(.29, .68, fbm(x * .9, z * .9)) : 0,
      near: [[-4, 3], [-5, -19], [12, -9]], x0: -10, x1: 17, z0: -34, z1: 7, reach: 8 });
    kit.drift([-8, 13, .3, 8, -21, 8], 52);
    b.box(12.96, height(12.96, -10.2) + .34, -10.2, .34, .51, .34, '#a86b52', { k: 4 });
  }
};
