import { mix } from './engine/land.js';

const TAU = 2 * Math.PI;

// 0.1 to 1: how late the light in a window stays on. Looks pick a threshold with `windows`.
const lateness = (a, c) => .1 + .9 * Math.abs(Math.sin(a * 12.9 + c * 78.2) * 43.7 % 1);

function barredWindow(b, x, y, z, w, h, { glow = 0, shade = '#c2ccd7', bars = true } = {}) {
  b.box(x, y, z, w + .15, h + .14, .07, '#d2d7df', { k: 4 });
  b.box(x, y, z + .043, w, h, .04, shade, { k: 10, ao: .54, em: glow, line: .4 });
  b.box(x, y - h * .5, z + .065, w + .22, .095, .18, '#d1d4db', { k: 4 });
  for (const dx of [-w * .48, 0, w * .48]) b.box(x + dx, y, z + .075, .035, h, .045, '#565657');
  if (bars) {
    for (let dx = -.42 * w; dx <= .43 * w; dx += .13) b.box(x + dx, y, z + .125, .018, h + .02, .022, '#535d61', { line: .2 });
    for (const dy of [-.28, .31]) b.box(x, y + h * dy, z + .128, w, .021, .024, '#535d61', { line: .2 });
  }
}

export function tileSigns(reg, g) {
  for (const [name, w, h, base, rows, cols] of [
    ['tile-side', 680, 410, [226, 228, 224], 64, 136],
    ['tile-front', 430, 410, [238, 236, 224], 63, 65],
    ['tile-annex', 370, 210, [238, 236, 224], 22, 35]
  ]) reg(name, w, h, () => {
    g.fillStyle = 'rgb(204,210,214)';
    g.fillRect(0, 0, w, h);
    const dx = w / cols, dy = h / rows;
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
      const grain = 3 * Math.sin(i * 47.5 + j * 52.3) + 2 * Math.cos(i * 6.9 - j * 1.2);
      const patina = (7 + 5 * Math.sin(i * .19)) * (1 - j / rows) + 4 * Math.sin(i * .039 + j * .079);
      g.fillStyle = 'rgb(' + base.map(n => Math.round(n + grain - patina)).join(',') + ')';
      g.fillRect(i * dx, j * dy, dx - .63, dy - .64);
    }
  });
}

export function housing(kit, ground) {
  const { b, sign, light } = kit;
  const pink = '#ba9896', tile = '#dee3e6', trim = '#dbdfe6';
  const houseYaw = .139;
  b.push(-10.22, -.43, -11.98, houseYaw);
  const w = 8.9, d = 17.5, h = 9.05, front = d / 2, side = w / 2;
  b.box(0, h / 2 - .3, 0, w, h + .6, d, tile, { k: 3, gnd: 1 });
  b.quad([-side, -.26, front + .005], [side, -.26, front + .005], [side, h, front + .005], [-side, h, front + .005], '#fff', { k: 9, uv: kit.A.uv('tile-front'), line: .2 });
  b.quad([side + .005, -.55, front], [side + .005, -.55, -front], [side + .005, h, -front], [side + .005, h, front], '#fff', { k: 9, uv: kit.A.uv('tile-side'), line: .2 });
  for (const y of [2.94, 6.26]) {
    b.box(0, y, 0, w + .12, .13, d + .14, '#d0d2d9', { k: 4 });
    b.box(0, y - .12, 0, w + .16, .115, d + .15, pink, { k: 4 });
  }
  b.box(0, h + .06, 0, w + .4, .22, d + .4, trim, { k: 4 });
  for (const x of [-2.7, -.25, 2.4]) for (const y of [1.83, 4.37, 7.55]) {
    barredWindow(b, x, y, front + .018, 1.05, 1.36, { glow: y > 3 ? lateness(x, y) : 0 });
  }
  b.push(side + .019, 0, 0, Math.PI / 2);
  for (const x of [-6.9, -3.6, -.1, 3.36, 6.62]) for (const y of [1.15, 4.45, 7.52]) {
    barredWindow(b, x, y, 0, y < 2 ? .72 : .97, y < 2 ? .92 : 1.36, { glow: x > -4 && y > 3 ? lateness(x, y) : 0 });
    if (y > 3 && x === -3.6) b.box(x - .52, y, .24, .51, 1.34, .035, '#78938f', { ry: -.57, k: 4 });
    if (y < 2) b.box(x, y + .57, .15, 1, .085, .34, pink, { rx: -.10 });
  }
  for (const x of [-4.5, 2.73, 6.44]) {
    b.tube([[x, .21, .12], [x, 3.7, .12], [x + .16, 4.05, .11], [x + .16, 8.9, .11]], .038, 6, '#c2c9d1', { k: 4 });
    for (const y of [1.55, 3.0, 5.7, 8.1]) b.box(x + (y > 4 ? .16 : 0), y, .105, .12, .036, .10, '#d8dee4');
  }
  for (const [x, y] of [[-5.35, 2.25], [1.6, 5.96], [5, 1.65]]) {
    b.box(x, y, .17, .61, .41, .27, '#dfe4eb', { k: 4 });
    b.disc([x - .06, y, .312], [0, 0, 1], .15, 14, '#b7bec7');
    for (let a = -.095; a <= .095; a += .035) b.box(x - .06, y + a, .32, .24, .009, .01, '#ccd2db');
  }
  sign(-6.48, 2.36, .04, 0, .36, .20, 'lane-number', .45);
  b.pop(); b.pop();

  b.push(-6.18, .38, -2.34, .05);
  b.box(0, .87, 0, 4.52, 2.12, 1.18, tile, { k: 4, gnd: 1 });
  b.quad([-2.26, -.14, .598], [2.26, -.14, .598], [2.26, 1.93, .598], [-2.26, 1.93, .598], '#fff', { k: 9, uv: kit.A.uv('tile-annex'), line: .25 });
  b.box(0, 1.99, .03, 4.76, .15, 1.49, '#b17f77', { k: 4 });
  b.box(.95, .93, .63, .76, 1.94, .08, '#385a59', { k: 4, gnd: 1 });
  for (const x of [.56, 1.34]) b.box(x, .94, .68, .05, 1.93, .045, '#c0c4c9');
  b.box(1.19, .94, .69, .065, .13, .027, '#cbcfd5');
  b.box(.95, -.04, .79, .89, .10, .4, '#d4d8df', { k: 4 });
  b.tube([[-1.63, .04, .66], [-1.63, 2.36, .66], [-1.1, 2.36, .66]], .032, 6, '#ccd1d7');
  b.pop();

  const block = (x, z, y, width, depth, roof, levels, wall) => {
    b.push(x, y, z, -.06);
    const hh = 2.76 * levels;
    b.box(0, hh / 2, 0, width, hh, depth, wall, { k: 3, gnd: 1 });
    for (let i = 1; i < levels; i++) {
      b.box(0, i * 2.76 -.16, 0, width + .09, .12, depth + .11, '#bb9190');
    }
    b.box(0, hh + .06, 0, width + .25, .18, depth + .25, roof, { k: 4 });
    b.box(0, hh + .30, -depth * .35, width, .36, depth * .3, '#dadce6', { k: 3 });
    for (let i = 0; i < levels; i++) for (let a = -width * .37; a < width * .42; a += 2.1) {
      barredWindow(b, a, 1.25 + i * 2.76, depth / 2 + .029, .98, 1.40, { glow: i && a > -2.9 ? lateness(a + x, i * 3) : 0 });
    }
    b.pop();
  };
  block(10.95, -22.2, .46, 9.7, 6.1, '#c1bfc7', 3, '#ebf1f4');
  block(17.7, -23.7, 1.4, 6.6, 6, '#b49291', 3, '#ceaaa2');
  block(-7.8, -35.9, -2, 5.1, 4.7, '#bcc3cd', 2, '#d7dee4');
  b.push(16.7, 1.06, -4.9, Math.PI * 1.5);
  b.box(0, 2.60, 0, 8.6, 5.2, 5, '#dcdfe6', { k: 3, gnd: 1 });
  b.box(0, 2.44, 0, 8.72, .12, 5.1, '#bb9895', { k: 4 });
  b.box(0, 5.25, 0, 8.9, .16, 5.2, '#c2c6cf', { k: 4 });
  for (const x of [-2.9, 0, 2.9]) {
    barredWindow(b, x, 3.48, 2.53, 1.14, 1.38, { glow: lateness(x, 5) });
    barredWindow(b, x, 1.49, 2.53, .83, 1.06);
  }
  b.pop();
  const backWallY = ground(5.2, 12.9);
  b.push(5.2, backWallY, 12.9, .05);
  b.box(0, .67, 0, 10.9, 1.34, .30, '#c4c9d0', { k: 6, gnd: 1 });
  b.box(0, 1.36, 0, 11, .13, .46, '#d0d5dc', { k: 4 });
  for (const x of [-4.6, 4.76]) b.box(x, .89, 0, .42, 1.79, .42, '#c7ccd3', { k: 4, gnd: 1 });
  b.pop();
  for (const [x, z, r] of [[6.56, 11.8, .86], [3.7, 13.4, .74], [9.67, 10.36, 1.05], [14, -3.03, .79]]) kit.bush(x, z, r);
  kit.house(10.1, 18.1, { yaw: Math.PI + .21, w: 6.7, d: 5, roof: '#bec5d0', wall: '#d7dbe1' });

  b.push(7.84, .76, -14.72, -.05);
  b.box(0, 1.30, -1.26, 10.9, 2.60, .27, '#c6cbd2', { k: 4, gnd: 1 });
  b.box(5.27, 1.27, -.10, .32, 2.7, 2.89, '#c8ccd3', { k: 4, gnd: 1 });
  b.box(-5.25, 1.27, -.10, .32, 2.65, 2.89, '#ccd1d7', { k: 4, gnd: 1 });
  b.box(0, 2.57, .06, 11.13, .115, 3.81, '#b9bdc6', { k: 5, rx: .025 });
  b.box(0, 2.49, 1.90, 11.18, .18, .105, '#5e5356', { k: 4 });
  for (const x of [-4.95, -.55, 4.95]) {
    b.box(x, 1.25, 1.68, .12, 2.5, .15, '#70584e', { gnd: 1 });
    b.box(x, .11, 1.68, .24, .23, .23, '#c0c3cc', { k: 4 });
  }
  b.box(3.85, .92, 1.7, 1.25, 1.82, .13, '#723f44', { k: 5, gnd: 1 });
  b.box(3.47, .98, 1.78, .075, .035, .04, '#dddee2');
  b.pop();
  light(4.7, 2.8, -13.35, 10, [1.1, .78, .46]);
  kit.streetLamp(-5.18, ground(-5.18, -10.1), -10.1, Math.PI / 2, 4.15);
  for (const [x, z] of [[-9.1, -30], [1.8, -22], [13.95, -20.7]]) {
    const y = ground(x, z);
    b.cyl([x, y, z], [x, y + 6.2, z], .09, .07, 8, '#cad0d8', { k: 4, gnd: 1 });
  }
  kit.span([-6.22, 4.2, -19.5], [1.8, ground(1.8, -22) + 6.1, -22], .42, .019);
  kit.span([-8.3, 5.5, -30], [13.95, ground(13.95, -20.7) + 6.1, -20.7], .83, .020);
  kit.span([-.95, 3.2, -12.8], [6.2, 9.65, -7.3], .36, .036);
  kit.span([-1.25, 3.3, -12.9], [6.17, 9.49, -7.3], .45, .022);

  for (let i = 0; i < 11; i++) {
    const z = -21.5 - i * .92, x = -.75 - i * .07, y = ground(x, z);
    b.box(x, y + .21, z, .36, .70, 1.0, '#c4c9cf', { k: 6, gnd: 1 });
    b.box(x, y + .55, z, .43, .092, 1.0, '#ced3d8', { k: 4 });
    if (i % 2 === 0) b.cyl([x, y + .53, z], [x, y + 1.75, z], .034, .034, 6, '#bac3ca');
  }
  const gateTop = ground(-1, -26) + 1.68;
  kit.span([-.71, gateTop, -21.5], [-1.45, gateTop - .36, -30.85], .10, .015);

  // Low garden walls, drain, and covered materials close to the lane entrance.
  b.box(-6.95, .43, 2.17, .42, 1.38, 5.5, '#b9bcc1', { k: 6, gnd: 1, ry: -.10 });
  b.box(-6.95, 1.13, 2.17, .53, .12, 5.51, '#cacfd3', { k: 4, ry: -.10 });
  for (const [x, z, w1, d1] of [[2.57, 4.75, 1.64, .95], [3.61, 5.35, 2.41, 1.14], [-4.00, 3.38, 1.03, .32]]) {
    b.box(x, ground(x, z) + .08, z, w1, .28, d1, '#bbc1c8', { k: 6, ry: .13 });
    b.box(x, ground(x, z) + .244, z, w1 + .04, .06, d1 + .04, '#c8cdd3', { k: 4, ry: .13 });
  }
  const pile = [[-4.55, .34, 3.79], [-3.38, .29, 3.33], [-3.52, .92, 2.62], [-4.37, 1.10, 2.26], [-5.04, .31, 2.77]];
  const cloth = ['#619896', '#6ea5a3', '#7eaea9', '#659693', '#27665e'];
  for (let i = 0; i < pile.length; i++) {
    const a = pile[i], c = pile[(i + 1) % pile.length];
    b.quad(a, c, [-4.21, 1.41, 2.47], [-4.21, 1.41, 2.47], cloth[i], { k: 13, line: .26, uv: [[0, .23], [1, .2], [.5, 0], [.5, 0]] });
  }
}

export function terrace(kit, border, top, ground) {
  const { b, rnd } = kit;
  const center = [5.6, -8.8];
  const surface = ([x, z]) => [x, top(x, z), z];
  for (let i = 0; i < border.length; i++) {
    const a = border[i], c = border[(i + 1) % border.length];
    const p = surface(a), q = surface(c), middle = surface(center);
    b.quad(p, q, middle, middle, '#c3c8cf', { k: 4, ao: .9, line: .10 });
    const base = ([x, z]) => [x, ground(x, z) - .09, z];
    b.quad(base(c), base(a), p, q, '#bdc2c9', { k: 6, gnd: 1, ao: [.86, .84, .97, .97] });
    const l = Math.hypot(c[0] - a[0], c[1] - a[1]);
    const yaw = Math.atan2(a[1] - c[1], c[0] - a[0]);
    const n = Math.ceil(l / .72);
    for (let j = 0; j < n; j++) {
      const m = (j + .5) / n, x = mix(a[0], c[0], m), z = mix(a[1], c[1], m);
      b.box(x, top(x, z) + .017, z, l / n - .021, .14, .32, ['#c6cbd0', '#ced3d8', '#c8cdd3'][j % 3], { k: 4, ry: yaw, line: .3 });
    }
  }
  for (let j = 0; j < 46; j++) {
    const x = rnd(1.5, 8.7), z = rnd(-12.8, -7.0);
    b.box(x, top(x, z) + .011, z, rnd(.26, .77), .03, rnd(.29, .61), j % 4 ? '#bec3c9' : '#c6cbd0', { k: 4, ry: rnd(-.7, .7), line: .13 });
  }
  const x = 2.67, z = -3.17, y = ground(x, z);
  b.push(x, y, z, -.08);
  for (const u of [-.95, .91]) {
    b.box(u, .18, 0, .27, .42, .39, '#c5cad0', { k: 6, gnd: 1 });
    b.box(u, .055, .02, .40, .11, .47, '#bac0c5', { k: 4, gnd: 1 });
  }
  b.box(0, .46, 0, 2.45, .17, .55, '#d1d5db', { k: 4, line: .5 });
  b.pop();
  for (let i = 0; i < 3; i++) {
    const stepX = 6.43 + i * .38, stepZ = -5.65 + i * .23, stepY = .31 - i * .18;
    b.box(stepX, stepY - .42, stepZ, .63, .84, 1.15, '#d0d5dc', { k: 6, ry: -.66 });
  }
}

export function banyans(kit, ground) {
  const { b, blob, rnd, pal, sign } = kit;
  const bark = '#7b6d72', ridges = ['#927e7b', '#72666e', '#887877', '#9b9092', '#6d636d'];
  const crowns = pal.of(['#6f9160', '#7fa066', '#8cae6a', '#5f8259', '#a0bd74', '#a9c67a']);
  const outer = pal.of(['#8fb45a', '#a8c865', '#bcd770', '#7fa457', '#c9e07f']);
  const centerA = [2.94, ground(2.94, -8.35), -8.35];
  const centerB = [7.86, ground(7.86, -8.85), -8.85];
  const stem = (base, nodes, widths) => {
    const pts = nodes.map(p => p.map((v, i) => v + base[i]));
    b.tube(pts, widths, 15, bark, { k: 4, gnd: 1, ao: .74, line: .36 });
    for (let j = 0; j < 15; j++) {
      const a = j / 15 * TAU + rnd(-.13, .13), scale = rnd(.82, 1);
      const p = pts.map(([x, y, z], i) => [
        x + Math.cos(a + i * .10 + .19 * Math.sin(i*.93 + a)) * widths[i] * scale,
        y + Math.sin(a + i*.47) * widths[i] * .23,
        z + Math.sin(a + i * .13 + .15 * Math.cos(i*.87 + a)) * widths[i] * scale
      ]);
      b.tube(p, widths.map(r => Math.max(.015, r * rnd(.08, .19))), 5, ridges[j % ridges.length], { k: 4, gnd: 1, ao: .77, line: .23 });
    }
    for (let j = 0; j < 9; j++) {
      const a = j * TAU / 9 + rnd(-.22, .22), dx = Math.cos(a), dz = Math.sin(a);
      const len = rnd(1.14, 2.15), x = base[0] + dx * len, z = base[2] + dz * len;
      b.tube([[base[0] + dx * .32, base[1] + rnd(.42, .66), base[2] + dz * .35],
        [base[0] + dx * len * .67, base[1] + .15, base[2] + dz * len * .68], [x, ground(x, z) + .003, z]],
      [rnd(.23, .41), rnd(.12, .24), .027], 8, ridges[j % ridges.length], { k: 4, gnd: 1, line: .32 });
    }
  };
  stem(centerA, [[0, -.14, 0], [.08, .92, .04], [-.21, 2.53, -.04], [-.38, 4.28, -.35], [-.31, 6.4, -.65], [-.97, 8.3, -.48]], [.98, .67, .53, .55, .48, .26]);
  stem(centerB, [[0, -.12, 0], [-.34, .71, -.03], [-1.08, 1.72, -.14], [-2.06, 2.81, -.12], [-3.52, 4.38, -.48], [-4.57, 6.03, -.64], [-4.30, 7.47, -.2]], [1.02, .79, .64, .56, .43, .33, .18]);

  const branches = [
    [[2.83, 5.02, -8.68], [1.51, 6.46, -8.22], [-.6, 7.48, -7.26], [-3.7, 7.8, -5.25], [-6.5, 8.15, -4.2]],
    [[2.79, 6.13, -8.82], [1.2, 7.36, -7.32], [.15, 7.92, -4.0], [-.2, 8.22, -.3]],
    [[2.51, 5.53, -8.55], [3.65, 7.71, -9.72], [6.2, 8.55, -11.1], [10.3, 9.2, -11.64]],
    [[5.95, 3.48, -9], [5.29, 4.7, -8.3], [4.48, 6.38, -6.63], [4.36, 7.38, -4.44], [3.83, 8.05, -1.65]],
    [[4.43, 5.55, -9.11], [5.24, 7.5, -8.9], [7.72, 8.4, -7.25], [10.77, 8.49, -5.92], [13, 8.83, -6.02]],
    [[6.44, 2.98, -9.3], [6.01, 4.08, -10.36], [4.98, 5.1, -11.78], [4.32, 6.9, -13.77]],
    [[2.78, 7.28, -8.76], [2.35, 8.56, -11.76], [.69, 9.25, -15.18], [-1.8, 9.7, -17.4]]
  ];
  branches.forEach((p, i) => b.tube(p, p.map((_, j) => (i % 3 ? .47 : .62) * (1 - .93 * j / (p.length - 1))), 10, ridges[i % ridges.length], { k: 4, line: .36 }));

  const foliage = [
    [-6.6, 7.45, -5.4, 3.55, 1.55, 3.1], [-4.25, 8.1, -3.96, 3.35, 1.65, 2.75], [-2.1, 8.75, -.62, 3.3, 1.55, 3.9],
    [.44, 8.65, -4.44, 3.2, 1.6, 3.05], [2.66, 9.75, -9.5, 4, 2.4, 4.2], [4.9, 7.68, -5.6, 2.7, 1.42, 3.5],
    [4.35, 8.45, -2.4, 3.0, 1.5, 1.9], [7.7, 9.17, -7.45, 3.5, 1.7, 3.7], [10.5, 8.25, -6.14, 2.9, 1.42, 3.1],
    [12.98, 8.64, -6.2, 3.05, 1.65, 3.2], [8.5, 9.35, -11.2, 3.7, 1.46, 3.2], [4, 8.06, -13.86, 3.5, 1.75, 3.1],
    [1.88, 9.34, -15.25, 3.7, 1.75, 3.1], [-1.67, 9.3, -16.2, 2.75, 1.6, 3.1],
    [-6.5, 4.98, -5.8, 2.4, 1.3, 2.2], [-7.4, 5.52, -1.85, 2.9, 1.65, 2.3]
  ];
  foliage.forEach(([x, y, z, rx, ry, rz], i) => {
    const palette = i < 3 || i > 13 ? outer : crowns;
    for (let j = 0; j < 10; j++) {
      const a = j * 2.4, rad = rnd(.35, .89);
      const px = x + Math.cos(a) * rx * rad, pz = z + Math.sin(a) * rz * rad, py = y + rnd(-.73, .74) * ry;
      blob(px, py, pz, rx * rnd(.29, .55), ry * rnd(.35, .67), rz * rnd(.30, .51),
        100 + (i === 0 ? 46 : 0), rnd(.39, .68), palette, j % 2 ? 1 : 0, { c: [x, y, z], mix: .38 });
    }
  });

  // Dense curtains alternate with gaps so the brighter buildings remain visible.
  const curtains = [[-3.45, -8.1, 1.45, .7, 42], [-1.3, -7.16, .68, .52, 28], [.25, -7.6, .53, 1, 46],
    [1.52, -7.16, .55, .64, 57], [2.67, -7.82, .43, .78, 53], [4.1, -7.7, .63, .6, 37],
    [5.74, -8.0, .8, .63, 47], [7.59, -7.6, .52, .62, 48], [9.23, -7.35, .68, .65, 43],
    [11.15, -8.72, .78, .62, 37], [3.04, -3.57, .86, .56, 33], [-.19, -5.35, .7, .52, 31]];
  for (const [x, z, rx, rz, count] of curtains) for (let j = 0; j < count; j++) {
    const xx = x + rnd(-rx, rx), zz = z + rnd(-rz, rz), y = rnd(7.0, 8.45);
    const length = rnd(2.2, 6.0) + (j % 9 === 0 ? 1.03 : 0), end = Math.max(ground(xx, zz) + rnd(-.03, .17), y - length);
    const dx = rnd(-.24, .23), dz = rnd(-.19, .19), r = j % 11 === 0 ? rnd(.027, .057) : rnd(.006, .025);
    b.tube([[xx, y, zz], [xx + dx * .55, mix(y, end, .44), zz + dz], [xx + dx, end, zz + dz * .70]],
      [r, r * .69, .003], j % 11 === 0 ? 6 : 4, ridges[j % ridges.length], { ao: .85, cap: 0, line: .12 });
  }
  for (const [x, y, z, w, h, color] of [[2.62, 2.28, -7.71, .20, .17, '#658b68'], [2.66, 2.53, -7.72, .20, .15, '#6c9680']]) {
    b.box(x, y, z, w, h, .032, color, { k: 4 });
  }
  sign(2.96, 2.51, -7.70, -.06, .28, .37, 'tree-notice', .31);
}

export function hatchback(kit, x, y, z, yaw, paint, scale = 1, pitch = 0) {
  const { b } = kit;
  const lower = '#85898e', black = '#32343c', glass = '#354658';
  b.push(x, y, z, yaw, pitch, 0, scale);
  const section = [
    [-2.14, .76, .42, 1.24], [-1.84, .87, .34, 1.34], [-.85, .90, .32, 1.32],
    [.94, .884, .32, 1.22], [1.69, .85, .36, 1.04], [2.12, .72, .44, .82]
  ];
  for (let i = 1; i < section.length; i++) {
    const [a, aw, al, ah] = section[i - 1], [c, cw, cl, ch] = section[i];
    for (const s of [-1, 1]) b.quad([s * aw, al, a], [s * cw, cl, c], [s * cw, ch, c], [s * aw, ah, a], paint, { ao: [.72, .75, 1, 1], line: .42 });
    b.quad([-aw, ah, a], [aw, ah, a], [cw, ch, c], [-cw, ch, c], paint, { line: .22 });
  }
  b.box(0, .64, 0, 1.46, .51, 4.1, black, { line: .12 });
  b.quad([.78, .42, -2.14], [-.78, .42, -2.14], [-.76, 1.27, -2.14], [.76, 1.27, -2.14], paint, { line: .56 });
  b.box(0, .42, -2.15, 1.53, .18, .115, lower, { k: 4 });
  b.box(0, .32, -2.13, 1.41, .084, .08, black);
  b.box(0, .92, -2.16, .39, .039, .026, '#707582');
  b.box(.02, .99, -2.17, .075, .042, .024, '#d1d7d4', { em: .13 });
  if (scale === 1) kit.sign(0, .635, -2.18, Math.PI, .46, .15, 'car-plate', .52);
  else b.box(0, .71, -2.17, .39, .128, .018, '#697b92');
  const frame = { k: 10, ao: .40, line: .40 };
  b.quad([.76, 1.12, -2.166], [-.76, 1.12, -2.166], [-.68, 1.814, -1.969], [.68, 1.814, -1.969], black, { ao: .81, line: .18 });
  b.quad([.685, 1.16, -2.162], [-.685, 1.16, -2.162], [-.612, 1.763, -1.989], [.612, 1.763, -1.989],
    '#fff', { k: 9, uv: kit.A.uv('rear-glass'), line: .24 });
  b.box(0, 1.142, -2.164, 1.45, .061, .026, '#696f78', { ao: .9 });
  b.quad([-.79, 1.06, 1.16], [.79, 1.06, 1.16], [.65, 1.83, .24], [-.65, 1.83, .24], glass, frame);
  b.quad([-.65, 1.82, .24], [.65, 1.82, .24], [.65, 1.82, -1.96], [-.65, 1.82, -1.96], paint, { k: 4 });
  b.box(0, 1.821, -1.965, 1.40, .066, .17, paint);
  for (const s of [-1, 1]) {
    b.quad([s * .79, 1.07, 1.16], [s * .795, 1.19, -2.12], [s * .65, 1.82, -1.98], [s * .65, 1.82, .24], glass, frame);
    b.tube([[s*.78, 1.09, 1.16], [s*.65, 1.82, .24], [s*.65, 1.82, -1.96], [s*.78, 1.15, -2.14]], .036, 6, paint);
    b.tube([[s*.87, 1.16, -1.89], [s*.86, 1.1, .78]], .018, 6, '#57606b');
    for (const k of [-1.48, -.55, .45]) b.tube([[s * .80, 1.13, k], [s * .65, 1.82, k - .14]], .036, 6, k < -1 ? paint : black);
    for (const k of [-.7, .29]) b.box(s * .893, 1.03, k, .035, .042, .14, '#6d757d');
    b.box(s * .92, 1.24, .75, .21, .12, .17, paint);
    b.quad([s*.779, .67, -2.176], [s*.655, .68, -2.177], [s*.64, 1.18, -2.169], [s*.754, 1.19, -2.158],
      '#a23541', { em: .14, line: .46 });
    b.quad([s*.748, 1.18, -2.165], [s*.641, 1.18, -2.169], [s*.623, 1.69, -2.024], [s*.684, 1.713, -2.018],
      '#9b303e', { em: .14, line: .40 });
    b.box(s * .71, .88, -2.183, .11, .069, .018, '#d1ab9b', { rx: -.16 });
    b.box(s*.44, .77, 2.12, .46, .145, .073, '#d0d2c1', { em: .27 });
    for (const zz of [-1.27, 1.27]) {
      const a = .695 * s, c = .915 * s;
      b.cyl([a, .334, zz], [c, .334, zz], .318, .318, 18, '#303039', { cap: 2, line: .34 });
      b.disc([c + s * .012, .335, zz], [s, 0, 0], .201, 16, '#9e9fa3');
      b.disc([c + s * .016, .335, zz], [s, 0, 0], .165, 14, '#616671');
      for (let i = 0; i < 5; i++) {
        const a = TAU * i / 5;
        b.tube([[c + s*.026, .335, zz], [c + s*.026, .335 + .166*Math.cos(a), zz + .166*Math.sin(a)]], .022, 5, paint);
      }
    }
  }
  b.tube([[-.06, 1.18, -2.171], [-.37, 1.28, -2.142], [-.53, 1.296, -2.137]], .014, 6, '#272831');
  b.tube([[-.58, 1.298, -2.139], [-.35, 1.276, -2.145]], .012, 5, '#32333b');
  b.box(0, .57, 2.109, 1.52, .17, .12, lower, { k: 4 });
  b.pop();
}


export function glassSign(reg, g) {
  reg('rear-glass', 292, 126, (w, h) => {
    const tint = g.createLinearGradient(0, 0, 12, h);
    tint.addColorStop(0, '#a2b1b0');
    tint.addColorStop(.26, '#637779');
    tint.addColorStop(.65, '#465559');
    tint.addColorStop(1, '#303741');
    g.fillStyle = tint;
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 84; i++) {
      const x = (i * 47.65) % w, y = (i * 37.21) % (h * .88);
      const wave = Math.sin(x * .016 + y * .026) * .5 + .5;
      g.fillStyle = i % 6 === 0 ? '#b7c4bc' : i % 3 === 0 ? '#9ca8a7' : '#354545';
      g.globalAlpha = (.15 + .53 * wave) * (1 - y / (h * 1.19));
      g.beginPath();
      g.ellipse(x, y, 2 + (i * 11 % 16), 1 + (i * 13 % 7), -.52, 0, TAU);
      g.fill();
    }
    g.globalAlpha = .39;
    g.fillStyle = '#232a31';
    for (const x of [37, 114, 199]) {
      g.beginPath();
      g.roundRect(x, 68, 45, 49, 11);
      g.fill();
    }
    g.globalAlpha = .20;
    g.strokeStyle = '#d9bf9b';
    for (let y = 19.5; y < h; y += 9) {
      g.beginPath();
      g.moveTo(0, y);
      g.lineTo(w, y);
      g.stroke();
    }
    g.globalAlpha = 1;
  });
}
