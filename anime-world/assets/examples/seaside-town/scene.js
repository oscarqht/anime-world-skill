// Seaside slope town. The short example: copy this one, then replace terrain, roads, props and shots with what the reference shows.
import { sm, fbm, path, level } from './engine/land.js';
import student from './cast/student.js';
import commuter from './cast/commuter.js';

// 1. Ground. base() is the raw shape, level() beds the roads into it. The sea is at y = 0 to the north (-z).
const hill = (x, z) => { const n = fbm(x * .013 + 3, z * .013 + 7, 3); return Math.max(sm(34, 110, Math.abs(x) + (n - .5) * 24) * sm(-34, 10, z), sm(52, 110, z + (n - .5) * 20)) * (10 + 14 * n); };
const base = (x, z) => -2.6 + 4.4 * sm(-46, -35, z) + 8.5 * sm(-24, 48, z) + hill(x, z);
const slope = path([[1.5, 62], [.6, 34], [-1.2, 6], [.2, -14], [0, -28]], base), coast = path([[-96, -27], [-45, -30], [0, -30.4], [46, -31], [100, -27]], base);
const H = level(base, [[slope, 2.1], [coast, 2.4]]), at = (x, z, up) => [x, H(x, z) + up, z];

export default {
  title: '汐見坂', lang: 'zh-HK',
  ui: { play: '播放', stop: '停止', tip: '拖曳睇四周，WASD 行，滾輪縮放，F 切換夢境，H 收起介面', load: '畫緊風景…', dream: ['夢境淡出', 'AI 補全'], reach: '淡出範圍', walkLabel: '行路', walk: [['KeyW', '↑', '向前行'], ['KeyA', '←', '向左行'], ['KeyS', '↓', '向後行'], ['KeyD', '→', '向右行']] },
  looks: { day: '日間', evening: '黃昏', night: '夜晚', rain: '落雨', snow: '落雪' }, // buttons cycle through these, first one is the start
  height: H, hill, bounds: [-80, 80, -34, 58], focus: { near: [0, -6], far: [0, -40] }, sky: { turn: -8 },
  dream: { from: [0], bounds: [-80, 80, -34, 74] }, // shots taken from the reference. What they never show fades into the sky
  shots: [
    { n: '斜坡', p: at(.9, 27, 1.7), t: [-.4, 1.9, -46], f: 40 },
    { n: '街角', p: at(-2.0, -29.4, 1.5), t: [3.2, 5.4, 4], f: 46 },
    { n: '海堤', p: at(-19, -31.6, 1.7), t: [12, 3.2, -52], f: 42, move: [1.2, .1, 0] },
    { n: '夢境邊緣', p: at(-13, 3, 2.2), t: [6, 4.5, 12], f: 56 }, // views across the edge of what the reference shows
    { n: '退後一步', p: at(1.2, 36, 3.2), t: [-.4, 4.5, -20], f: 56, move: [0, .5, 3] },
    { n: '半空望落', p: [22, 26, 44], t: [-1, 2, -6], f: 50, move: [-3, .4, .8] } ],
  signs: (reg, tx, bg) => reg('cafe', 384, 90, (w, h) => { bg('#f7f1e2', w, h); tx('喫茶 しおみ', w / 2, h / 2 + 3, 48, '#4d5b82'); }),

  build(kit) {
    const { pal, seed, rnd } = kit, W = Math.PI / 2, E = -W; seed(23);
    // 2. Roads and what stands beside them. Fronts face +z at yaw 0, so W faces the road from the left side and E from the right.
    kit.road(slope); kit.road(coast, { half: 2.4 });
    kit.wall([[-90, -33.4], [-45, -33.2], [0, -33.6], [46, -34], [90, -31]], { h: .85, t: .4, k: 4, color: '#cbc7c8' });
    kit.wall([[-3.1, 32], [-3.5, 8]], { h: 1.0 }); kit.hedge([[-3.7, 31], [-4.1, 9]]); kit.guardRail([[2.8, 34], [2.6, 30], [2.2, 26], [1.9, 22]]);
    kit.building(9.0, -20.4, { yaw: E, w: 9, d: 7.5, floors: 2, color: '#f3ead9', shop: '#4d7fa8', sign: 'cafe', lit: .7 });
    kit.building(-9.6, -19.2, { yaw: W, w: 10, d: 8, floors: 3, color: '#dfe3e4', lit: .5 }); kit.building(-22.5, -20.5, { yaw: 0, w: 9, d: 8, floors: 2, color: '#ecd9c8', lit: .4 });
    kit.house(9.6, -7.5, { yaw: E, roof: '#6d7f9f' }); kit.house(9.8, 5.2, { yaw: E, roof: '#b0705e', w: 8.5 }); kit.house(-10.4, -4.5, { yaw: W, roof: '#7488b4' }); kit.house(-12, 18, { yaw: W, roof: '#8a90a6' }); kit.house(16.5, 17, { yaw: E, roof: '#6d7f9f' }); kit.house(24, -18, { roof: '#93849b' });
    const y = (x, z) => H(x, z); kit.vending(4.1, y(4.1, -13.7), -13.7, E, 'v1', '#d9584d'); kit.vending(4.1, y(4.1, -12.5), -12.5, E, 'v2', '#dfe6ea'); kit.bicycle(3.4, y(3.4, -17.6), -17.6, W + .08); kit.mirror(-3.7, y(-3.7, -26.0), -26.0, .5); kit.postBox(3.3, y(3.3, -25.2), -25.2, 0); kit.stopSign(2.9, y(2.9, -24.4), -24.4, 0);
    kit.car(-15, y(-15, -29) + .05, -29.2, W, '#e9eef2'); kit.bench(-14, y(-14, -32.7), -32.7, Math.PI);
    // Drawn people. These two belong to the example: put the people of your reference here instead, or nobody
    kit.actor({ cast: student, x: -.95, y: y(-.95, 15.5), z: 15.5, yaw: .75 }); kit.actor({ cast: commuter, x: 2.75, y: y(2.75, -13.4), z: -13.4, yaw: W });
    kit.powerLine([[-2.8, 44], [-3.0, 22], [-3.9, 2], [-2.8, -21]].map(([x, z], i) => kit.pole(x, z, { trafo: i % 2, lamp: i === 1 })));
    kit.powerLine([[-70, -26], [-46, -27], [-26, -27.6], [-4.4, -27.8], [20, -28.2], [46, -28]].map(([x, z]) => kit.pole(x, z, { yaw: W })));
    kit.streetLamp(3.0, y(3, 11), 11, E); kit.streetLamp(-3.2, y(-3.2, -11), -11, W); kit.streetLamp(-24, y(-24, -33), -32.9, 0); kit.streetLamp(14, y(14, -33), -33.1, 0);
    // 3. Plants
    kit.tree(7.2, 13.2, 7.5, 3.0, pal.green, 0); kit.tree(-7.4, 6.2, 6.5, 2.7, pal.olive, 1); kit.tree(-17, -9, 8.5, 3.4, pal.green, 1); kit.tree(16.5, -9, 8, 3.2, pal.olive, 0); kit.tree(6.4, 30, 8, 3.3, pal.green, 1); kit.tree(-8, 31, 8.5, 3.4, pal.green, 0);
    for (const [x, z, r] of [[-4.6, -.5, .7], [4.4, -1.2, .8], [4.6, 10.5, .7], [-5, 13, .8], [5, 16, .7], [-15.5, -24.6, .9], [15, -25.5, .9]]) kit.bush(x, z, r);
    kit.patch(3.7, 24, 90, .8, 5, (x, z) => kit.cosmos(x, z)); kit.patch(-2.7, -8, 40, .3, 3, (x, z) => kit.lily(x, z)); kit.woods((x, z) => hill(x, z) > 2 ? 1 : 0, { n: 1500, area: [-170, 170, -30, 120] });
    for (let i = 0; i < 46; i++) kit.rock(rnd(-60, 60), rnd(-39, -35.4), rnd(.35, 1.1));
    // 4. Ground, sea, horizon, grass. turf() keeps off roads and footprints by itself
    kit.ground((x, z) => ({ dirt: z < -33.8 ? 1 : 0 })); kit.water(-1600, 1600, -1700, -35, 0); kit.range({ open: [0, 72] });
    kit.turf({ h: (x, z) => z < -33.4 ? 0 : .3, near: [[1, 24], [-3, -27], [-17, -32]], x0: -60, x1: 60, z0: -34, z1: 56 });
    kit.drift([-9, 9, 1, 8, -30, 30]);
  },
};
