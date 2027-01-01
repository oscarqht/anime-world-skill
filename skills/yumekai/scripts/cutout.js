// Runs inside a browser page, injected by people.mjs. Cuts character drawings into cards for kit.actor.
// Places are pixels of the drawing as it was generated, sizes on a card are metres.
window.cutout = (() => {
  const GAP = 16, MAX = 4096, DEG = Math.PI / 180, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const board = (w, h) => { const g = new OffscreenCanvas(w, h).getContext('2d', { willReadFrequently: true }); g.imageSmoothingQuality = 'high'; return g; };
  const all = g => g.getImageData(0, 0, g.canvas.width, g.canvas.height);
  const encode = async (canvas, type, quality) => { const a = new Uint8Array(await (await canvas.convertToBlob({ type, quality })).arrayBuffer()); let s = ''; for (let i = 0; i < a.length; i += 8192) s += String.fromCharCode(...a.subarray(i, i + 8192)); return btoa(s); };

  // Connected areas of pixels that pass a test, with their bounding boxes
  function areas(w, h, test) {
    const id = new Int32Array(w * h), list = [], stack = [];
    for (let s = 0; s < w * h; s++) {
      if (id[s] || !test(s)) continue;
      const n = list.length + 1, p = { n, area: 0, x0: w, x1: 0, y0: h, y1: 0 }; id[s] = n; stack.push(s); list.push(p);
      while (stack.length) {
        const i = stack.pop(), x = i % w, y = (i / w) | 0; p.area++; p.x0 = Math.min(p.x0, x); p.x1 = Math.max(p.x1, x); p.y0 = Math.min(p.y0, y); p.y1 = Math.max(p.y1, y);
        for (let Y = Math.max(0, y - 1); Y <= Math.min(h - 1, y + 1); Y++) for (let X = Math.max(0, x - 1); X <= Math.min(w - 1, x + 1); X++) { const j = Y * w + X; if (!id[j] && test(j)) { id[j] = n; stack.push(j); } }
      }
    }
    return { id, list };
  }

  // A drawing on a plain background instead of a transparent one. Clears everything joined to the border, and on a strong
  // colour such as green also the closed gaps between arm and body. On white those could be white clothes, so they stay.
  function clearBackground(img) {
    const { width: w, height: h, data: d } = img; let open = 0; for (let i = 3; i < d.length; i += 4) open += d[i] < 20; if (open > w * h * .02) return 'transparent';
    const border = []; for (let x = 0; x < w; x++) border.push(x, (h - 1) * w + x); for (let y = 0; y < h; y++) border.push(y * w, y * w + w - 1);
    const bg = [0, 1, 2].map(k => border.map(i => d[i * 4 + k]).sort((a, b) => a - b)[border.length >> 1]), far = i => Math.max(Math.abs(d[i * 4] - bg[0]), Math.abs(d[i * 4 + 1] - bg[1]), Math.abs(d[i * 4 + 2] - bg[2]));
    if (border.filter(i => far(i) > 16).length > border.length * .2) throw Error('the background is neither transparent nor one plain colour. Ask for a transparent background, or for flat green #00c000');
    const strong = Math.max(...bg) - Math.min(...bg) > 90, key = bg.indexOf(Math.max(...bg)), { id, list } = areas(w, h, i => far(i) < (strong ? 60 : 14));
    const gone = new Set(list.filter(p => p.x0 === 0 || p.y0 === 0 || p.x1 === w - 1 || p.y1 === h - 1 || (strong && p.area > 12)).map(p => p.n)), out = i => gone.has(id[i]), rim = strong ? 4 : 2;
    const src = d.slice(); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = y * w + x, o = i * 4; if (out(i)) { d[o + 3] = 0; continue; }
      let near = false; for (let Y = Math.max(0, y - rim); Y <= Math.min(h - 1, y + rim) && !near; Y++) for (let X = Math.max(0, x - rim); X <= Math.min(w - 1, x + rim); X++) if (out(Y * w + X)) { near = true; break; }
      if (!near) continue; const more = (c, j) => c[j + key] - Math.max(c[j + (key + 1) % 3], c[j + (key + 2) % 3]), a = strong ? 1 - clamp(more(src, o) / more(bg, 0)) : clamp(far(i) / 26); // soft edge without the background colour in it
      for (let k = 0; k < 3; k++) d[o + k] = a > .02 ? clamp((src[o + k] - (1 - a) * bg[k]) / a, 0, 255) : 0; if (strong) d[o + key] = Math.min(d[o + key], Math.max(d[o + (key + 1) % 3], d[o + (key + 2) % 3])); d[o + 3] = 255 * a;
    }
    return strong ? 'plain colour removed' : 'plain light background removed';
  }

  // squeeze: [from row, to row, factor] makes a band of rows shorter. turn: [x, y, degrees] turns the drawing around a spot and adds `pad` pixels on every side
  async function read({ url, squeeze, turn }) {
    const i = new Image(); i.src = url; await i.decode(); const w = i.width, h = i.height; let g = board(w, h), pad = 0; g.drawImage(i, 0, 0); let img = all(g); const background = clearBackground(img);
    if (background !== 'transparent') g.putImageData(img, 0, 0); const clean = g.canvas;
    if (turn) { const [x, y, a] = turn; pad = Math.ceil(Math.max(w, h) * Math.abs(Math.sin(a * DEG))) + 8; g = board(w + 2 * pad, h + 2 * pad); g.translate(x + pad, y + pad); g.rotate(a * DEG); g.drawImage(clean, -x, -y); img = all(g); }
    if (squeeze) { const [a, b, k] = squeeze, m = Math.round((b - a) * k); g = board(w, h); g.drawImage(clean, 0, 0, w, a, 0, 0, w, a); g.drawImage(clean, 0, a, w, b - a, 0, a, w, m); g.drawImage(clean, 0, b, w, h - b, 0, a + m, w, h - b); img = all(g); }
    const { id, list } = areas(img.width, img.height, j => img.data[j * 4 + 3] > 60), least = w * h * .0095;
    return { img, id, list, least, big: list.filter(p => p.area > least).sort((a, b) => a.x0 - b.x0), pad, background, canvas: g.canvas };
  }

  // Lays a larger drawing of the same pose over the full one. match: two spots seen in both, [x, y there, x, y here].
  // They give the first guess, then the fit of the drawn lines decides.
  function lay(full, near, match) {
    const [[x, y, X, Y], [x2, y2, X2, Y2]] = match, w = near.canvas.width, h = near.canvas.height, k0 = Math.hypot(X2 - X, Y2 - Y) / Math.hypot(x2 - x, y2 - y), a0 = (Math.atan2(Y2 - Y, X2 - X) - Math.atan2(y2 - y, x2 - x)) / DEG;
    const bx = Math.max(0, Math.floor(X - x * k0)), by = Math.max(0, Math.floor(Y - y * k0)), bw = Math.min(full.canvas.width, Math.ceil(X + (w - x) * k0)) - bx, bh = Math.min(full.canvas.height, Math.ceil(Y + (h * .86 - y) * k0)) - by, q = Math.min(1, 300 / Math.max(bw, bh)), W = Math.round(bw * q), H = Math.round(bh * q);
    const ink = draw => { const g = board(W, H); draw(g); const d = all(g).data; return Float32Array.from({ length: W * H }, (_, i) => (d[i * 4] * .3 + d[i * 4 + 1] * .59 + d[i * 4 + 2] * .11) * d[i * 4 + 3] / 65025 + .6 * d[i * 4 + 3] / 255); };
    const want = ink(g => g.drawImage(full.canvas, bx, by, bw, bh, 0, 0, W, H)), fit = (dx, dy, a, k) => { const v = ink(g => { g.translate((X + dx - bx) * q, (Y + dy - by) * q); g.rotate(a * DEG); g.scale(k * q, k * q); g.drawImage(near.canvas, -x, -y); }); let n = v.length, sa = 0, sb = 0, aa = 0, bb = 0, ab = 0; for (let i = 0; i < n; i++) { sa += v[i]; sb += want[i]; aa += v[i] ** 2; bb += want[i] ** 2; ab += v[i] * want[i]; } return (ab - sa * sb / n) / Math.sqrt((aa - sa * sa / n) * (bb - sb * sb / n) + 1e-9); };
    let best = [0, 0, a0, k0], score = fit(...best); const first = score; let step = [6 / q, 6 / q, 2, k0 * .03];
    for (let r = 0; r < 7; r++) { for (let again = 0, go = true; go && again < 8; again++) { go = false; for (let i = 0; i < 4; i++) for (const s of [1, -1]) { const t = best.map((v, j) => j === i ? v + s * step[i] : v), v = fit(...t); if (v > score + 1e-5) { best = t; score = v; go = true; } } } step = step.map(v => v / 2); }
    return { x, y, X: X + best[0], Y: Y + best[1], turn: best[2], k: best[3], first, score };
  }

  // ---- watercolour people (paint: 'watercolour'). Colours are 0..255, `al` is 0..1
  const ease = v => (v = clamp(v)) * v * (3 - 2 * v), grey = (p, o) => p[o] * .299 + p[o + 1] * .587 + p[o + 2] * .114;
  function gauss(src, w, h, s, n = 1) { // n channels side by side
    const R = Math.max(1, Math.ceil(s * 3)), K = Float32Array.from({ length: R + 1 }, (_, i) => Math.exp(-i * i / 2 / s / s)), t = new Float32Array(src.length), out = new Float32Array(src.length);
    for (const [a, b, L, M, step, row] of [[src, t, w, h, 1, w], [t, out, h, w, w, 1]]) for (let m = 0; m < M; m++) for (let i = 0; i < L; i++) for (let c = 0; c < n; c++) { let v = 0, q = 0; for (let k = -R; k <= R; k++) { const j = i + k; if (j < 0 || j >= L) continue; const g = K[Math.abs(k)]; v += a[(m * row + j * step) * n + c] * g; q += g; } b[(m * row + i * step) * n + c] = v / q; }
    return out;
  }

  // Edge pixels carry the colour of the paint beside them instead of the white paper
  function cleanEdge(px, raw, w, h) {
    const src = px.slice(), R = 6; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const o = y * w + x; if (raw[o] > 240 || !px[o * 4 + 3]) continue; let best = 1e9, at = -1; for (let Y = Math.max(0, y - R); Y <= Math.min(h - 1, y + R); Y++) for (let X = Math.max(0, x - R); X <= Math.min(w - 1, x + R); X++) if (raw[Y * w + X] > 240) { const d = (X - x) ** 2 + (Y - y) ** 2; if (d < best) { best = d; at = Y * w + X; } }
      if (at < 0) { px[o * 4 + 3] = 0; continue; } const e = clamp((Math.sqrt(best) - .5) / 2); for (let k = 0; k < 3; k++) px[o * 4 + k] = src[o * 4 + k] * (1 - e) + src[at * 4 + k] * e;
    }
  }

  // Small dapples go, the edge between two colours and the large blooms stay. Calm paintings are hardly touched
  function calm(px, al, w, h) {
    const n = w * h, solid = new Float32Array(n), L = new Float32Array(n); for (let i = 0; i < n; i++) { solid[i] = al[i] > .94 ? 1 : 0; L[i] = grey(px, i * 4) * solid[i]; }
    const inner = gauss(solid, w, h, 4), g = s => { const a = gauss(L, w, h, s), b = gauss(solid, w, h, s); return a.map((v, i) => v / Math.max(b[i], 1e-3)); }, a = g(.8), b = g(2.2), c = g(6);
    const spread = (p, q) => { let s = 0, t = 0, m = 0; for (let i = 0; i < n; i++) if (inner[i] > .995) { const v = p[i] - q[i]; s += v; t += v * v; m++; } return m ? Math.sqrt(t / m - (s / m) ** 2) : 0; }, fine = spread(a, b), dapple = spread(b, c), share = clamp((fine - 2.35) / Math.max(fine, .01) * 1.9, .15, .85), range = dapple < 4.6 ? 15 : 24, R = 6;
    let u = Float32Array.from(px); const near = []; for (let Y = -R; Y <= R; Y++) for (let X = -R; X <= R; X++) if (X * X + Y * Y <= R * R) near.push([X, Y, Math.exp(-(X * X + Y * Y) / 2 / 4.2 ** 2)]);
    for (let it = 0; it < 2; it++) { const v = u.slice(); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const o = (y * w + x) * 4; if (al[o / 4] < .02) continue; let r = 0, q = 0, l = 0, s = 0; for (const [X, Y, k] of near) { const i = x + X, j = y + Y; if (i < 0 || j < 0 || i >= w || j >= h) continue; const p = (j * w + i) * 4; if (al[p / 4] < .02) continue; const d = Math.abs(u[p] - u[o]) + Math.abs(u[p + 1] - u[o + 1]) + Math.abs(u[p + 2] - u[o + 2]), t = k * Math.exp(-d * d / 2 / range / range); r += u[p] * t; q += u[p + 1] * t; l += u[p + 2] * t; s += t; } v[o] = r / s; v[o + 1] = q / s; v[o + 2] = l / s; } u = v; }
    for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) px[i * 4 + k] = px[i * 4 + k] * (1 - share) + u[i * 4 + k] * share; return fine;
  }

  // Nobody has a face you could recognise: the skin runs together like paint on wet paper, and in side views forehead, nose, lips and chin
  // become one soft curve. side: the direction of this view, 0 in front, -90 and 90 from the side, 180 behind. looks: 1 when the face points to
  // the right of the picture, -1 to the left. face: [x, y, radius x, radius y] when the head is not at the top of the figure, false for none
  function softFace(px, al, w, h, { crown, head, side, looks, face, skin }) {
    const s = new Float32Array(w * h); let y0 = Math.max(0, Math.round(crown + head * .35)), y1 = Math.min(h - 1, Math.round(crown + head)), cx, cy, rx, ry; const turn = Math.abs(side), flat = turn <= 22;
    for (let i = 0; i < w * h; i++) s[i] = al[i] > .8 ? skin(px[i * 4], px[i * 4 + 1], px[i * 4 + 2]) : 0;
    if (face) [cx, cy, rx, ry] = face; else {
      if (turn > 157) return null; const X = []; cy = crown + head * .71; ry = head * .31; rx = head * (flat ? .31 : turn <= 67 ? .27 : turn <= 112 ? .245 : .125);
      let m = 0; for (let y = Math.round(cy - head * .2); y < cy + head * .15; y++) { let a = -1, b = -1; for (let x = 0; x < w; x++) if (s[y * w + x] > .6) { if (a < 0) a = x; b = x; m++; } if (a >= 0) X.push(flat ? (a + b) / 2 : looks > 0 ? b : a); }
      if (m < head * head * .006 || X.length < head * .08) return null; X.sort((a, b) => a - b); cx = flat ? X[X.length >> 1] : X[Math.floor((X.length - 1) * (looks > 0 ? .8 : .2))] - looks * rx * (turn <= 67 ? .92 : turn <= 112 ? .75 : .45);
    }
    const mean = (rx + ry) / 2, far = Math.ceil(mean * 2), bx = Math.max(0, Math.floor(cx - far)), by = Math.max(0, Math.floor(cy - far)), W = Math.min(w, Math.ceil(cx + far)) - bx, H = Math.min(h, Math.ceil(cy + far)) - by, n = W * H, P = i => ((i / W | 0) + by) * w + i % W + bx, r = i => Math.hypot((i % W + bx - cx) / rx, ((i / W | 0) + by - cy) / ry);
    const rough = () => { const L = new Float32Array(n); for (let i = 0; i < n; i++) L[i] = grey(px, P(i) * 4); const g = gauss(L, W, H, 4); let v = 0, m = 0; for (let i = 0; i < n; i++) if (r(i) < .62 && s[P(i)] > .5) { v += Math.abs(L[i] - g[i]); m++; } return m > 20 ? v / m : 0; }, before = rough();
    const wt = new Float32Array(n), col = new Float32Array(n * 3), low = [[], [], []]; for (let i = 0; i < n; i++) { const p = P(i), q = r(i); wt[i] = (q < 1.3 ? s[p] : 0) + 1e-5; for (let k = 0; k < 3; k++) { col[i * 3 + k] = px[p * 4 + k] * wt[i]; if (q < .85 && s[p] > .6 && (i / W | 0) + by > cy - ry * .1) low[k].push(px[p * 4 + k]); } }
    const S = mean * .42, b = gauss(wt, W, H, S), a = gauss(col, W, H, S, 3), base = low.map(v => v.sort((a, b) => a - b)[v.length >> 1]), cover = new Float32Array(n); for (let i = 0; i < n; i++) { const q = r(i); cover[i] = ease((1.12 - q) / .5) * clamp(s[P(i)] * 1.7 + (q < .7 && al[P(i)] > .8 ? 1 : 0)) * .95; }
    const c = gauss(cover, W, H, 1.6); for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) { const o = P(i) * 4 + k, wet = a[i * 3 + k] / b[i], v = low[0].length > 30 ? wet * .66 + base[k] * .34 : wet; px[o] = px[o] * (1 - c[i]) + v * c[i]; }
    // the outline, where skin meets the background, down to the chin. A strand of hair in front of the cheek stays as it is
    let bump = null; if (!flat && looks) {
      const rows = []; for (let y = Math.round(cy - ry * .35); y < cy + ry * .98 && y < h; y++) { let x = Math.round(cx); while (x > 0 && x < w - 1 && al[y * w + x] >= .5) x += looks; let k = 0; for (let d = 3; d < 9; d++) k += s[y * w + clamp(x - looks * d, 0, w - 1)] > .3; rows.push([y, x, k > 3]); }
      let run = [], best = []; for (const q of rows) { if (!q[2]) run = []; else if (run.length && Math.abs(q[1] - run.at(-1)[1]) > Math.max(2.5, head * .03)) run = [q]; else run.push(q); if (run.length > best.length) best = run; }
      if (best.length > ry * .5) {
        const m = best.length, t = i => i / (m - 1) * 2 - 1, M = [[0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]]; best.forEach(([, x], i) => { const v = [1, t(i), t(i) ** 2]; for (let a = 0; a < 3; a++) { for (let b = 0; b < 3; b++) M[a][b] += v[a] * v[b]; M[a][3] += v[a] * x; } });
        for (let i = 0; i < 3; i++) { const d = M[i][i]; M[i] = M[i].map(v => v / d); for (let j = 0; j < 3; j++) if (j !== i) { const f = M[j][i]; M[j] = M[j].map((v, k) => v - f * M[i][k]); } }
        const fit = i => M[0][3] + M[1][3] * t(i) + M[2][3] * t(i) ** 2, e0 = best[0][1] - fit(0), e1 = best[m - 1][1] - fit(m - 1), line = best.map((_, i) => { const k = i / (m - 1); return fit(i) + e0 * clamp(1 - k / .3) ** 2 + e1 * clamp((k - .7) / .3) ** 2; }); bump = Math.max(...best.map(([, x], i) => Math.abs(x - line[i])));
        const inner = best.map(([y, x], i) => { const q = Math.round(looks > 0 ? Math.min(x, line[i]) : Math.max(x, line[i])) - looks * 5, v = [0, 0, 0]; for (let d = 0; d < 6; d++) for (let k = 0; k < 3; k++) v[k] += px[(y * w + clamp(q - looks * d, 0, w - 1)) * 4 + k] / 6; return { q, v }; });
        best.forEach(([y, x], i) => { const near = inner.slice(Math.max(0, i - 3), i + 4), v = [0, 1, 2].map(k => near.reduce((a, b) => a + b.v[k], 0) / near.length), { q } = inner[i], to = Math.ceil(Math.abs((looks > 0 ? Math.max(x, line[i]) : Math.min(x, line[i])) - q)) + 14; for (let d = 0; d <= to; d++) { const X = q + looks * d; if (X < 0 || X >= w) break; const o = (y * w + X) * 4, e = clamp(d / 5); for (let k = 0; k < 3; k++) px[o + k] = px[o + k] * (1 - e) + v[k] * e; al[o / 4] = ease(((line[i] - X) * looks + 2.2) / 4.4); px[o + 3] = al[o / 4] * 255; } });
      }
    }
    return { at: [cx, cy, rx, ry], before, after: rough(), bump };
  }

  // One figure: clean edges, size and place on the card, rounded form for the light
  function cut(sheet, f) {
    const { img, id, list, big, least, pad } = sheet, W = img.width, H = img.height, main = f.pick == null ? big.reduce((a, b) => b.area > a.area ? b : a, { area: 0 }) : big[f.pick]; if (!main?.area) throw Error(`figure ${(f.pick ?? 0) + 1} not found, the drawing has ${big.length}`);
    const own = new Set([main.n]); for (const p of list) if (p.area < least && p.area > 3 && p.x0 > main.x0 - 8 && p.x1 < main.x1 + 8 && p.y0 > main.y0 - 8 && p.y1 < main.y1 + 8) own.add(p.n);
    const low = f.cut == null ? main.y1 : Math.min(main.y1, f.cut + pad), x0 = Math.max(0, main.x0 - 4), x1 = Math.min(W - 1, main.x1 + 4), y0 = Math.max(0, main.y0 - 4), y1 = Math.min(H - 1, low + (f.cut == null ? 4 : 0)), w = x1 - x0 + 1, h = y1 - y0 + 1, px = new Uint8ClampedArray(w * h * 4), al = new Float32Array(w * h), wash = f.paint === 'watercolour', raw = wash && new Uint8Array(w * h), [lo, hi] = f.edge || [72, 232];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = (y + y0) * W + x + x0, o = y * w + x; let a = wash ? ease((img.data[i * 4 + 3] - lo) / (hi - lo)) : clamp((img.data[i * 4 + 3] - 40) / 190); if (wash) raw[o] = img.data[i * 4 + 3];
      if (a && id[i] && !own.has(id[i])) a = 0;
      if (a && !id[i]) { let ok = false; for (let Y = Math.max(0, y + y0 - 2); Y <= Math.min(H - 1, y + y0 + 2) && !ok; Y++) for (let X = Math.max(0, x + x0 - 2); X <= Math.min(W - 1, x + x0 + 2); X++) if (own.has(id[Y * W + X])) { ok = true; break; } if (!ok) a = 0; }
      al[o] = a; for (let k = 0; k < 3; k++) px[o * 4 + k] = img.data[i * 4 + k]; px[o * 4 + 3] = a * 255;
    }
    let fine; if (wash) { cleanEdge(px, raw, w, h); for (let i = 0; i < w * h; i++) if (!px[i * 4 + 3]) al[i] = 0; fine = calm(px, al, w, h); }
    // Feet, body axis, crown and scale. The axis is the middle between the feet. A standing person ends at the crown above it, a pose at its highest point
    let sole = f.sole ?? main.y1, axis = f.axis == null ? null : f.axis + pad, crown, scale = f.scale; const tall = sole - main.y0;
    if (axis == null) { let s = 0, n = 0; for (let y = Math.round(sole - .045 * tall); y < sole - .012 * tall; y++) { let a = 1e9, b = -1; for (let x = 0; x < w; x++) if (al[(y - y0) * w + x] > .5) { a = Math.min(a, x); b = Math.max(b, x); } if (b >= 0) { s += (a + b) / 2; n++; } } axis = n ? x0 + s / n : (x0 + x1) / 2; }
    if (f.level) { const [[r1, m1], [r2, m2]] = f.level; scale = (m1 - m2) / (r2 - r1); sole = r1 + pad + m1 / scale; }
    if (f.pose) crown = main.y0; else { crown = sole; for (let x = Math.round(axis - .045 * tall); x < axis + .045 * tall; x++) for (let y = 0; y < h; y++) if (al[y * w + x - x0] > .5) { crown = Math.min(crown, y + y0); break; } }
    scale ??= f.height / (sole - crown); // metres per pixel
    const hsv = (r, g, b) => { const M = Math.max(r, g, b), m = Math.min(r, g, b), d = M - m || 1; return [M === m ? -1 : M === r ? 60 * (g - b) / d : 180, (M - m) / (M || 1), M]; }, own1 = f.skin && hsv(...[1, 3, 5].map(i => parseInt(f.skin.slice(i, i + 2), 16)));
    const isSkin = (r, g, b) => { const [hue, sat, M] = hsv(r, g, b); return own1 ? Math.abs(hue - own1[0]) < 12 && Math.abs(sat - own1[1]) < .2 && M > own1[2] * .6 && M < own1[2] * 1.25 : M > 175 && hue > 6 && hue < 32 && sat > .09 && sat < .46; };
    const face = wash && f.face !== false && softFace(px, al, w, h, { crown: crown - y0, head: (f.head || .235) / scale, side: f.side ?? 0, looks: f.looks ?? 0, face: f.face && [f.face[0] + pad - x0, f.face[1] + pad - y0, f.face[2], f.face[3]], skin: own1 ? (r, g, b) => +isSkin(r, g, b) : (r, g, b) => clamp((r - b - 4) / 22) * clamp((r * .299 + g * .587 + b * .114 - 138) / 30) });
    // Rounded form: a membrane over the silhouette, its square root is as round as a body
    const Q = 4, gw = Math.ceil(w / Q) + 2, gh = Math.ceil(h / Q) + 2, inside = new Uint8Array(gw * gh), u = new Float32Array(gw * gh);
    for (let y = 1; y < gh - 1; y++) for (let x = 1; x < gw - 1; x++) inside[y * gw + x] = al[Math.min(h - 1, (y - 1) * Q + 2) * w + Math.min(w - 1, (x - 1) * Q + 2)] > .5 ? 1 : 0;
    for (let it = 0; it < 420; it++) for (let c = 0; c < 2; c++) for (let y = 1; y < gh - 1; y++) for (let x = 1 + ((y + c) & 1); x < gw - 1; x += 2) { const i = y * gw + x; if (inside[i]) u[i] += 1.9 * ((u[i - 1] + u[i + 1] + u[i - gw] + (f.cut != null && y === gh - 2 ? u[i - gw] : u[i + gw]) + 1) / 4 - u[i]); }
    const z = u.map(v => Math.sqrt(Math.max(0, 2 * v))), at = (x, y) => { x = clamp(x, 0, gw - 1.001); y = clamp(y, 0, gh - 1.001); const i = x | 0, j = y | 0, a = x - i, b = y - j, o = j * gw + i; return (z[o] * (1 - a) + z[o + 1] * a) * (1 - b) + (z[o + gw] * (1 - a) + z[o + gw + 1] * a) * b; };
    // Red and green hold the direction a spot faces, blue marks skin, which stays warmer in the shade
    const fw = Math.ceil(w / 2), fh = Math.ceil(h / 2), form = new Uint8ClampedArray(fw * fh * 4);
    for (let y = 0; y < fh; y++) for (let x = 0; x < fw; x++) {
      const gx = x * 2 / Q + 1, gy = y * 2 / Q + 1, nx = -(at(gx + .8, gy) - at(gx - .8, gy)) / 1.6, ny = (at(gx, gy + .8) - at(gx, gy - .8)) / 1.6, l = Math.hypot(nx, ny, 1), o = (y * fw + x) * 4; let skin = 0;
      for (let k = 0; k < 4; k++) { const i = (Math.min(h - 1, y * 2 + (k >> 1)) * w + Math.min(w - 1, x * 2 + (k & 1))) * 4; if (isSkin(px[i], px[i + 1], px[i + 2])) skin += .25; }
      form[o] = 128 + 127 * nx / l; form[o + 1] = 128 + 127 * ny / l; form[o + 2] = 255 * skin; form[o + 3] = 255;
    }
    const edge = [main.x0 < 2 && 'left', main.x1 > W - 3 && 'right', main.y0 < 2 && 'top', f.cut == null && main.y1 > H - 3 && 'bottom'].filter(Boolean);
    return { w, h, fw, fh, px, form, box: [x0 - pad, y0 - pad, w, h], axis: axis - pad, sole: sole - pad, crown: crown - pad, perMetre: 1 / scale, edge, fine, face: face ? { ...face, at: [face.at[0] + x0 - pad, face.at[1] + y0 - pad, face.at[2], face.at[3]] } : face, m: { left: (x0 - axis) * scale, right: (x1 + 1 - axis) * scale, top: (sole - y0) * scale, bottom: (sole - y1 - 1) * scale } };
  }

  // figures: one entry per different drawing. Puts all of them in one row of one picture
  async function cast(figures) {
    const sheets = new Map(), open = async f => { const k = [f.file, f.squeeze, f.turn].join('|'); if (!sheets.has(k)) sheets.set(k, await read(f)); return sheets.get(k); }, out = [];
    for (const f of figures) {
      let o, s, laid; const label = f.file + (f.pick == null ? '' : ' figure ' + (f.pick + 1));
      try {
        if (f.match) { const base = out[f.base], b = base.sheet; laid = lay(b, await open({ ...f, squeeze: null }), f.match); const per = base.perMetre / laid.k; s = await open({ ...f, turn: [laid.x, laid.y, laid.turn] }); o = cut(s, { ...f, pose: true, scale: 1 / per, axis: laid.x - (laid.X - base.axis) / laid.k, sole: laid.y + (base.sole - laid.Y) / laid.k + s.pad }); }
        else { s = await open(f); o = cut(s, f); }
      } catch (e) { throw Error(`${label}: ${e.message}`); }
      out.push({ ...o, sheet: s, laid, found: s.big.length, background: s.background });
    }
    const k = Math.min(1, (MAX - (GAP + 2) * (out.length + 1)) / out.reduce((s, o) => s + o.w, 0)), size = v => Math.round(v * k), TH = Math.max(...out.map(o => size(o.h))) + GAP * 2, TW = out.reduce((s, o) => { s += size(o.w) + GAP; return s + (s & 1); }, GAP), art = board(TW, TH), form = board(TW >> 1, TH >> 1); form.fillStyle = 'rgb(128,128,0)'; form.fillRect(0, 0, TW, TH); let X = GAP; const cards = [];
    for (const o of out) {
      const w = size(o.w), h = size(o.h), a = board(o.w, o.h), b = board(o.fw, o.fh); a.putImageData(new ImageData(o.px, o.w, o.h), 0, 0); b.putImageData(new ImageData(o.form, o.fw, o.fh), 0, 0);
      if (k === 1) { art.drawImage(a.canvas, X, GAP); form.drawImage(b.canvas, X / 2, GAP / 2); } else { art.drawImage(a.canvas, X, GAP, w, h); form.drawImage(b.canvas, X / 2, GAP / 2, w / 2, h / 2); }
      cards.push({ uv: [X / TW, 1 - (GAP + h) / TH, w / TW, h / TH], m: o.m, box: o.box, axis: o.axis, sole: o.sole, crown: o.crown, perMetre: o.perMetre * k, edge: o.edge, found: o.found, background: o.background, face: o.face, ...(o.laid && { fit: [o.laid.first, o.laid.score] }) }); X += w + GAP; X += X & 1;
    }
    return { art: await encode(art.canvas, 'image/webp', .93), form: await encode(form.canvas, 'image/webp', .86), size: [TW, TH], cards };
  }

  // ---- for character sheets
  const dataURL = async g => 'data:image/png;base64,' + await encode(g.canvas, 'image/png');
  async function single(f) { const o = cut(await read(f), f), g = board(o.w, o.h); g.putImageData(new ImageData(o.px, o.w, o.h), 0, 0); return { url: await dataURL(g), w: o.w, h: o.h, axis: o.axis - o.box[0], sole: o.sole - o.box[1], crown: o.crown - o.box[1] }; }

  async function place(f) { const o = cut(await read(f), f); return { axis: o.axis, sole: o.sole, crown: o.crown }; }

  // The main colour in a small square around a spot
  async function colour({ url }, x, y, r = 12) {
    const { img } = await read({ url }), bins = new Map(); for (let Y = Math.max(0, y - r); Y <= Math.min(img.height - 1, y + r); Y++) for (let X = Math.max(0, x - r); X <= Math.min(img.width - 1, x + r); X++) { const c = img.data.slice((Y * img.width + X) * 4, (Y * img.width + X) * 4 + 4); if (c[3] < 230) continue; const k = [c[0], c[1], c[2]].map(v => Math.round(v / 12.75)).join(); if (!bins.has(k)) bins.set(k, []); bins.get(k).push(c); }
    const top = [...bins.values()].sort((a, b) => b.length - a.length)[0]; if (!top) return null; return '#' + [0, 1, 2].map(k => top.map(c => c[k]).sort((a, b) => a - b)[top.length >> 1].toString(16).padStart(2, '0')).join('');
  }

  // Part of a drawing, enlarged. Inked lines stay crisp: pixels are read a little away from the nearest line. Watercolour is cut first and stays soft
  async function enlarge(f, [x0, y0, x1, y1], F) {
    const s0 = await read({ url: f.url }), wash = f.paint === 'watercolour'; let img = s0.img; if (wash) { const o = cut(s0, f), g = board(img.width, img.height); g.putImageData(new ImageData(o.px, o.w, o.h), o.box[0], o.box[1]); img = all(g); }
    const w = x1 - x0, h = y1 - y0, s = new Float32Array(w * h * 4), lum = new Float32Array(w * h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const X = x + x0, Y = y + y0, o = (y * w + x) * 4; if (X < 0 || Y < 0 || X >= img.width || Y >= img.height) continue; const i = (Y * img.width + X) * 4, a = wash ? img.data[i + 3] / 255 : clamp((img.data[i + 3] - 40) / 190); for (let k = 0; k < 3; k++) s[o + k] = img.data[i + k] / 255 * a; s[o + 3] = a; lum[o / 4] = s[o] * .3 + s[o + 1] * .59 + s[o + 2] * .11 + a * .6; }
    const at = (A, n, k, u, v) => { u = clamp(u, 0, w - 1.001); v = clamp(v, 0, h - 1.001); const i = u | 0, j = v | 0, a = u - i, b = v - j, o = (j * w + i) * n + k; return (A[o] * (1 - a) + A[o + n] * a) * (1 - b) + (A[o + w * n] * (1 - a) + A[o + w * n + n] * a) * b; };
    const L = (u, v) => at(lum, 1, 0, u, v), E = (u, v) => wash ? 0 : Math.min(1, Math.hypot(L(u + .75, v) - L(u - .75, v), L(u, v + .75) - L(u, v - .75)) * 2.2), W = Math.round(w * F), H = Math.round(h * F), out = new ImageData(W, H);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const u = (x + .5) / F - .5, v = (y + .5) / F - .5, U = u - (E(u + .75, v) - E(u - .75, v)) * .8, V = v - (E(u, v + .75) - E(u, v - .75)) * .8, o = (y * W + x) * 4, a = at(s, 4, 3, U, V); for (let k = 0; k < 3; k++) out.data[o + k] = 255 * at(s, 4, k, U, V) / Math.max(a, .001); out.data[o + 3] = 255 * a; }
    const g = board(W, H); g.putImageData(out, 0, 0); return dataURL(g);
  }

  // ---- in the world: how well a card on the screen shows its drawing. on and off: screenshots with and without the person,
  // corners: the card on the screen in fractions, clockwise from the top left, uv: its place in the picture (width negative when mirrored)
  async function compare({ art, on, off, corners, uv, wash }) {
    const pic = async u => { const i = new Image(); i.src = u; await i.decode(); return i; }, [A, S, O] = await Promise.all([pic(art), pic(on), pic(off)]), sw = S.width, sh = S.height, screen = i => { const g = board(sw, sh); g.drawImage(i, 0, 0); return all(g).data; }, a = screen(S), b = screen(O);
    const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = corners.map(([x, y]) => [x * sw, y * sh]), w = Math.round(Math.hypot(x1 - x0, y1 - y0)), h = Math.round(Math.hypot(x3 - x0, y3 - y0)), g = board(w, h), [u, v, du, dv] = uv; if (du < 0) { g.translate(w, 0); g.scale(-1, 1); } g.drawImage(A, Math.min(u, u + du) * A.width, (1 - v - dv) * A.height, Math.abs(du) * A.width, dv * A.height, 0, 0, w, h); const d = all(g).data;
    const n = w * h, solid = new Uint8Array(n), want = new Float32Array(n), got = new Float32Array(n), luma = (d, o) => d[o] * .3 + d[o + 1] * .59 + d[o + 2] * .11; let area = 0, seen = 0; const skin = [0, 0, 0, 0, 0, 0, 0];
    // a card that leans back is a trapezium on the screen
    const ex = x1 - x2, ey = y1 - y2, fx = x3 - x2, fy = y3 - y2, sx = x0 - x1 + x2 - x3, sy = y0 - y1 + y2 - y3, q0 = ex * fy - fx * ey, G = (sx * fy - fx * sy) / q0, I = (ex * sy - sx * ey) / q0, map = (s, t) => { const k = G * s + I * t + 1; return [((x1 - x0 + G * x1) * s + (x3 - x0 + I * x3) * t + x0) / k, ((y1 - y0 + G * y1) * s + (y3 - y0 + I * y3) * t + y0) / k]; };
    for (let i = 0; i < n; i++) { if (d[i * 4 + 3] < 250) continue; const [X, Y] = map((i % w + .5) / w, (((i / w) | 0) + .5) / h).map(Math.floor); if (X < 0 || Y < 0 || X >= sw || Y >= sh) continue; const o = (Y * sw + X) * 4; area++; if (Math.max(Math.abs(a[o] - b[o]), Math.abs(a[o + 1] - b[o + 1]), Math.abs(a[o + 2] - b[o + 2])) < 5) continue; seen++; solid[i] = 1; want[i] = luma(d, i * 4); got[i] = luma(a, o); const r = d[i * 4], q = d[i * 4 + 1], l = d[i * 4 + 2], sat = (r - l) / (r || 1); if (r > 175 && r > q && q > l && sat > .12 && sat < .46) { for (let k = 0; k < 3; k++) { skin[k] += d[i * 4 + k]; skin[k + 3] += a[o + k]; } skin[6]++; } }
    // only the fine lines count, whatever the light does to the colours. A watercolour has none, so there the larger shapes count
    const fine = A => { const R = wash ? Math.max(5, Math.round(w / 8)) : 5, I = new Float64Array((w + 1) * (h + 1)), C = new Float64Array((w + 1) * (h + 1)), out = new Float32Array(n); for (let y = 0; y < h; y++) { let r = 0, c = 0; for (let x = 0; x < w; x++) { const i = y * w + x; r += solid[i] ? A[i] : 0; c += solid[i]; I[(y + 1) * (w + 1) + x + 1] = I[y * (w + 1) + x + 1] + r; C[(y + 1) * (w + 1) + x + 1] = C[y * (w + 1) + x + 1] + c; } } for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const l = Math.max(0, x - R), t = Math.max(0, y - R), r = Math.min(w, x + R + 1), m = Math.min(h, y + R + 1), s = J => J[m * (w + 1) + r] - J[t * (w + 1) + r] - J[m * (w + 1) + l] + J[t * (w + 1) + l], c = s(C); out[y * w + x] = c ? A[y * w + x] - s(I) / c : 0; } return out; };
    // sharpness of a watercolour person, compared with the scenery right around them
    let soft = null; if (wash) {
      const L = A => { const v = new Float32Array(sw * sh); for (let i = 0; i < sw * sh; i++) v[i] = luma(A, i * 4); const g = gauss(v, sw, sh, 1.2); return v.map((a, i) => Math.abs(a - g[i])); }, A = L(a), B = L(b), hit = new Float32Array(sw * sh); for (let i = 0; i < sw * sh; i++) hit[i] = Math.max(Math.abs(a[i * 4] - b[i * 4]), Math.abs(a[i * 4 + 1] - b[i * 4 + 1]), Math.abs(a[i * 4 + 2] - b[i * 4 + 2])) > 12 ? 1 : 0;
      const near = gauss(hit, sw, sh, 14), deep = gauss(hit, sw, sh, 2.5); let s = 0, n = 0, t = 0, m = 0; for (let i = 0; i < sw * sh; i++) { if (deep[i] > .98) { s += A[i]; n++; } else if (!hit[i] && near[i] > .02 && deep[i] < .02) { t += B[i]; m++; } } soft = n > 300 && m > 300 ? s / n / Math.max(t / m, .2) : null;
    }
    const p = fine(want), q = fine(got); let pp = 0, qq = 0, pq = 0; for (let i = 0; i < n; i++) if (solid[i]) { pp += p[i] ** 2; qq += q[i] ** 2; pq += p[i] * q[i]; } const hex = c => '#' + c.map(v => Math.round(v / skin[6]).toString(16).padStart(2, '0')).join('');
    return { seen: seen / (area || 1), detail: pq / Math.sqrt(pp * qq + 1e-6), soft, skin: skin[6] > 200 ? [hex(skin.slice(0, 3)), hex(skin.slice(3, 6))] : null };
  }

  return { cast, single, place, colour, enlarge, compare };
})();
