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

  // One figure: clean edges, size and place on the card, rounded form for the light
  function cut(sheet, f) {
    const { img, id, list, big, least, pad } = sheet, W = img.width, H = img.height, main = f.pick == null ? big.reduce((a, b) => b.area > a.area ? b : a, { area: 0 }) : big[f.pick]; if (!main?.area) throw Error(`figure ${(f.pick ?? 0) + 1} not found, the drawing has ${big.length}`);
    const own = new Set([main.n]); for (const p of list) if (p.area < least && p.area > 3 && p.x0 > main.x0 - 8 && p.x1 < main.x1 + 8 && p.y0 > main.y0 - 8 && p.y1 < main.y1 + 8) own.add(p.n);
    const low = f.cut == null ? main.y1 : Math.min(main.y1, f.cut + pad), x0 = Math.max(0, main.x0 - 4), x1 = Math.min(W - 1, main.x1 + 4), y0 = Math.max(0, main.y0 - 4), y1 = Math.min(H - 1, low + (f.cut == null ? 4 : 0)), w = x1 - x0 + 1, h = y1 - y0 + 1, px = new Uint8ClampedArray(w * h * 4), al = new Float32Array(w * h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = (y + y0) * W + x + x0, o = y * w + x; let a = clamp((img.data[i * 4 + 3] - 40) / 190);
      if (a && id[i] && !own.has(id[i])) a = 0;
      if (a && !id[i]) { let ok = false; for (let Y = Math.max(0, y + y0 - 2); Y <= Math.min(H - 1, y + y0 + 2) && !ok; Y++) for (let X = Math.max(0, x + x0 - 2); X <= Math.min(W - 1, x + x0 + 2); X++) if (own.has(id[Y * W + X])) { ok = true; break; } if (!ok) a = 0; }
      al[o] = a; for (let k = 0; k < 3; k++) px[o * 4 + k] = img.data[i * 4 + k]; px[o * 4 + 3] = a * 255;
    }
    // Feet, body axis, crown and scale. The axis is the middle between the feet. A standing person ends at the crown above it, a pose at its highest point
    let sole = f.sole ?? main.y1, axis = f.axis == null ? null : f.axis + pad, crown, scale = f.scale; const tall = sole - main.y0;
    if (axis == null) { let s = 0, n = 0; for (let y = Math.round(sole - .045 * tall); y < sole - .012 * tall; y++) { let a = 1e9, b = -1; for (let x = 0; x < w; x++) if (al[(y - y0) * w + x] > .5) { a = Math.min(a, x); b = Math.max(b, x); } if (b >= 0) { s += (a + b) / 2; n++; } } axis = n ? x0 + s / n : (x0 + x1) / 2; }
    if (f.level) { const [[r1, m1], [r2, m2]] = f.level; scale = (m1 - m2) / (r2 - r1); sole = r1 + pad + m1 / scale; }
    if (f.pose) crown = main.y0; else { crown = sole; for (let x = Math.round(axis - .045 * tall); x < axis + .045 * tall; x++) for (let y = 0; y < h; y++) if (al[y * w + x - x0] > .5) { crown = Math.min(crown, y + y0); break; } }
    scale ??= f.height / (sole - crown); // metres per pixel
    // Rounded form: a membrane over the silhouette, its square root is as round as a body
    const Q = 4, gw = Math.ceil(w / Q) + 2, gh = Math.ceil(h / Q) + 2, inside = new Uint8Array(gw * gh), u = new Float32Array(gw * gh);
    for (let y = 1; y < gh - 1; y++) for (let x = 1; x < gw - 1; x++) inside[y * gw + x] = al[Math.min(h - 1, (y - 1) * Q + 2) * w + Math.min(w - 1, (x - 1) * Q + 2)] > .5 ? 1 : 0;
    for (let it = 0; it < 420; it++) for (let c = 0; c < 2; c++) for (let y = 1; y < gh - 1; y++) for (let x = 1 + ((y + c) & 1); x < gw - 1; x += 2) { const i = y * gw + x; if (inside[i]) u[i] += 1.9 * ((u[i - 1] + u[i + 1] + u[i - gw] + (f.cut != null && y === gh - 2 ? u[i - gw] : u[i + gw]) + 1) / 4 - u[i]); }
    const z = u.map(v => Math.sqrt(Math.max(0, 2 * v))), at = (x, y) => { x = clamp(x, 0, gw - 1.001); y = clamp(y, 0, gh - 1.001); const i = x | 0, j = y | 0, a = x - i, b = y - j, o = j * gw + i; return (z[o] * (1 - a) + z[o + 1] * a) * (1 - b) + (z[o + gw] * (1 - a) + z[o + gw + 1] * a) * b; };
    // Red and green hold the direction a spot faces, blue marks skin, which stays warmer in the shade
    const hsv = (r, g, b) => { const M = Math.max(r, g, b), m = Math.min(r, g, b), d = M - m || 1; return [M === m ? -1 : M === r ? 60 * (g - b) / d : 180, (M - m) / (M || 1), M]; }, own1 = f.skin && hsv(...[1, 3, 5].map(i => parseInt(f.skin.slice(i, i + 2), 16)));
    const isSkin = (r, g, b) => { const [hue, sat, M] = hsv(r, g, b); return own1 ? Math.abs(hue - own1[0]) < 12 && Math.abs(sat - own1[1]) < .2 && M > own1[2] * .6 && M < own1[2] * 1.25 : M > 175 && hue > 6 && hue < 32 && sat > .09 && sat < .46; };
    const fw = Math.ceil(w / 2), fh = Math.ceil(h / 2), form = new Uint8ClampedArray(fw * fh * 4);
    for (let y = 0; y < fh; y++) for (let x = 0; x < fw; x++) {
      const gx = x * 2 / Q + 1, gy = y * 2 / Q + 1, nx = -(at(gx + .8, gy) - at(gx - .8, gy)) / 1.6, ny = (at(gx, gy + .8) - at(gx, gy - .8)) / 1.6, l = Math.hypot(nx, ny, 1), o = (y * fw + x) * 4; let skin = 0;
      for (let k = 0; k < 4; k++) { const i = (Math.min(h - 1, y * 2 + (k >> 1)) * w + Math.min(w - 1, x * 2 + (k & 1))) * 4; if (isSkin(px[i], px[i + 1], px[i + 2])) skin += .25; }
      form[o] = 128 + 127 * nx / l; form[o + 1] = 128 + 127 * ny / l; form[o + 2] = 255 * skin; form[o + 3] = 255;
    }
    const edge = [main.x0 < 2 && 'left', main.x1 > W - 3 && 'right', main.y0 < 2 && 'top', f.cut == null && main.y1 > H - 3 && 'bottom'].filter(Boolean);
    return { w, h, fw, fh, px, form, box: [x0 - pad, y0 - pad, w, h], axis: axis - pad, sole: sole - pad, crown: crown - pad, perMetre: 1 / scale, edge, m: { left: (x0 - axis) * scale, right: (x1 + 1 - axis) * scale, top: (sole - y0) * scale, bottom: (sole - y1 - 1) * scale } };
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
      cards.push({ uv: [X / TW, 1 - (GAP + h) / TH, w / TW, h / TH], m: o.m, box: o.box, axis: o.axis, sole: o.sole, crown: o.crown, perMetre: o.perMetre * k, edge: o.edge, found: o.found, background: o.background, ...(o.laid && { fit: [o.laid.first, o.laid.score] }) }); X += w + GAP; X += X & 1;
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

  // Part of a drawing, enlarged. Pixels are read a little away from the nearest line, so inked lines stay crisp
  async function enlarge({ url }, [x0, y0, x1, y1], F) {
    const { img } = await read({ url }), w = x1 - x0, h = y1 - y0, s = new Float32Array(w * h * 4), lum = new Float32Array(w * h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const X = x + x0, Y = y + y0, o = (y * w + x) * 4; if (X < 0 || Y < 0 || X >= img.width || Y >= img.height) continue; const i = (Y * img.width + X) * 4, a = clamp((img.data[i + 3] - 40) / 190); for (let k = 0; k < 3; k++) s[o + k] = img.data[i + k] / 255 * a; s[o + 3] = a; lum[o / 4] = s[o] * .3 + s[o + 1] * .59 + s[o + 2] * .11 + a * .6; }
    const at = (A, n, k, u, v) => { u = clamp(u, 0, w - 1.001); v = clamp(v, 0, h - 1.001); const i = u | 0, j = v | 0, a = u - i, b = v - j, o = (j * w + i) * n + k; return (A[o] * (1 - a) + A[o + n] * a) * (1 - b) + (A[o + w * n] * (1 - a) + A[o + w * n + n] * a) * b; };
    const L = (u, v) => at(lum, 1, 0, u, v), E = (u, v) => Math.min(1, Math.hypot(L(u + .75, v) - L(u - .75, v), L(u, v + .75) - L(u, v - .75)) * 2.2), W = Math.round(w * F), H = Math.round(h * F), out = new ImageData(W, H);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const u = (x + .5) / F - .5, v = (y + .5) / F - .5, U = u - (E(u + .75, v) - E(u - .75, v)) * .8, V = v - (E(u, v + .75) - E(u, v - .75)) * .8, o = (y * W + x) * 4, a = at(s, 4, 3, U, V); for (let k = 0; k < 3; k++) out.data[o + k] = 255 * at(s, 4, k, U, V) / Math.max(a, .001); out.data[o + 3] = 255 * a; }
    const g = board(W, H); g.putImageData(out, 0, 0); return dataURL(g);
  }

  // ---- in the world: how well a card on the screen shows its drawing. on and off: screenshots with and without the person,
  // corners: the card on the screen in fractions, clockwise from the top left, uv: its place in the picture (width negative when mirrored)
  async function compare({ art, on, off, corners, uv }) {
    const pic = async u => { const i = new Image(); i.src = u; await i.decode(); return i; }, [A, S, O] = await Promise.all([pic(art), pic(on), pic(off)]), sw = S.width, sh = S.height, screen = i => { const g = board(sw, sh); g.drawImage(i, 0, 0); return all(g).data; }, a = screen(S), b = screen(O);
    const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = corners.map(([x, y]) => [x * sw, y * sh]), w = Math.round(Math.hypot(x1 - x0, y1 - y0)), h = Math.round(Math.hypot(x3 - x0, y3 - y0)), g = board(w, h), [u, v, du, dv] = uv; if (du < 0) { g.translate(w, 0); g.scale(-1, 1); } g.drawImage(A, Math.min(u, u + du) * A.width, (1 - v - dv) * A.height, Math.abs(du) * A.width, dv * A.height, 0, 0, w, h); const d = all(g).data;
    const n = w * h, solid = new Uint8Array(n), want = new Float32Array(n), got = new Float32Array(n), luma = (d, o) => d[o] * .3 + d[o + 1] * .59 + d[o + 2] * .11; let area = 0, seen = 0; const skin = [0, 0, 0, 0, 0, 0, 0];
    // a card that leans back is a trapezium on the screen
    const ex = x1 - x2, ey = y1 - y2, fx = x3 - x2, fy = y3 - y2, sx = x0 - x1 + x2 - x3, sy = y0 - y1 + y2 - y3, q0 = ex * fy - fx * ey, G = (sx * fy - fx * sy) / q0, I = (ex * sy - sx * ey) / q0, map = (s, t) => { const k = G * s + I * t + 1; return [((x1 - x0 + G * x1) * s + (x3 - x0 + I * x3) * t + x0) / k, ((y1 - y0 + G * y1) * s + (y3 - y0 + I * y3) * t + y0) / k]; };
    for (let i = 0; i < n; i++) { if (d[i * 4 + 3] < 250) continue; const [X, Y] = map((i % w + .5) / w, (((i / w) | 0) + .5) / h).map(Math.floor); if (X < 0 || Y < 0 || X >= sw || Y >= sh) continue; const o = (Y * sw + X) * 4; area++; if (Math.max(Math.abs(a[o] - b[o]), Math.abs(a[o + 1] - b[o + 1]), Math.abs(a[o + 2] - b[o + 2])) < 5) continue; seen++; solid[i] = 1; want[i] = luma(d, i * 4); got[i] = luma(a, o); const r = d[i * 4], q = d[i * 4 + 1], l = d[i * 4 + 2], sat = (r - l) / (r || 1); if (r > 175 && r > q && q > l && sat > .12 && sat < .46) { for (let k = 0; k < 3; k++) { skin[k] += d[i * 4 + k]; skin[k + 3] += a[o + k]; } skin[6]++; } }
    // only the fine lines count, whatever the light does to the colours
    const fine = A => { const R = 5, I = new Float64Array((w + 1) * (h + 1)), C = new Float64Array((w + 1) * (h + 1)), out = new Float32Array(n); for (let y = 0; y < h; y++) { let r = 0, c = 0; for (let x = 0; x < w; x++) { const i = y * w + x; r += solid[i] ? A[i] : 0; c += solid[i]; I[(y + 1) * (w + 1) + x + 1] = I[y * (w + 1) + x + 1] + r; C[(y + 1) * (w + 1) + x + 1] = C[y * (w + 1) + x + 1] + c; } } for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const l = Math.max(0, x - R), t = Math.max(0, y - R), r = Math.min(w, x + R + 1), m = Math.min(h, y + R + 1), s = J => J[m * (w + 1) + r] - J[t * (w + 1) + r] - J[m * (w + 1) + l] + J[t * (w + 1) + l], c = s(C); out[y * w + x] = c ? A[y * w + x] - s(I) / c : 0; } return out; };
    const p = fine(want), q = fine(got); let pp = 0, qq = 0, pq = 0; for (let i = 0; i < n; i++) if (solid[i]) { pp += p[i] ** 2; qq += q[i] ** 2; pq += p[i] * q[i]; } const hex = c => '#' + c.map(v => Math.round(v / skin[6]).toString(16).padStart(2, '0')).join('');
    return { seen: seen / (area || 1), detail: pq / Math.sqrt(pp * qq + 1e-6), skin: skin[6] > 200 ? [hex(skin.slice(0, 3)), hex(skin.slice(3, 6))] : null };
  }

  return { cast, single, place, colour, enlarge, compare };
})();
