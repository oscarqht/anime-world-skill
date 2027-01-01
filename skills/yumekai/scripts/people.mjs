// Drawn people, used by aw.mjs. cast: cut drawings into views. sheet: lay out character sheets. people: check them in the world.
// See references/people.md for cast/cast.config.mjs. The picture work runs inside Chrome, so nothing else has to be installed.
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath, pathToFileURL } from 'node:url'; import { TEXT, sheet as layout, heights, layoutProblems } from './sheet.mjs';
const HERE = path.dirname(fileURLToPath(import.meta.url)), TYPES = { '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg' }, n4 = v => +v.toFixed(4);
// Camera angle around the person: 0 in front, -90 at their right side, 90 at their left side, 180 behind
const AT = { 0: [-22, 22], '-45': [-67, -22], '-90': [-112, -67], '-135': [-157, -112], 180: [157, 203], 45: [22, 67], 90: [67, 112], 135: [112, 157] }, middle = v => ((v.at[0] + v.at[1]) / 2 + 540) % 360 - 180, WASH = 'watercolour';

export default ({ argv, die, ff, only, browser, open, closeSoon }) => {
  const config = async () => { const f = path.resolve('cast/cast.config.mjs'); if (!fs.existsSync(f)) die('no cast/cast.config.mjs here. Run inside the world folder and see references/people.md'); const m = await import(pathToFileURL(f).href), list = m.default.filter(p => !argv.length || argv.includes(p.name)); if (!list.length) die(argv.length ? 'nobody called ' + argv.join(', ') : 'cast/cast.config.mjs has nobody in it yet'); return { list, text: m.text || {} }; };
  const drawing = name => { const f = Object.keys(TYPES).map(e => `cast/drawings/${name}${e}`).find(f => fs.existsSync(f)) || die(`cast/drawings/${name}.png is missing`); return `data:${TYPES[path.extname(f)]};base64,` + fs.readFileSync(f).toString('base64'); };
  // right and left are the two standard turnaround sheets. Watercolours: four figures each, front to right back, and back to left front.
  // Otherwise, and whenever the right one is mirrored because there is no left one: five on the right, front to back, and three on the left
  const fours = p => p.paint === WASH && p.left, viewsOf = p => p.views || (!p.right ? die(`${p.name}: give right (and left), or views`) : fours(p) ? [[p.right, [0, -45, -90, -135]], [p.left, [180, 135, 90, 45]]].flatMap(([from, a]) => a.map((a, i) => ({ at: AT[a], from, pick: i }))) : [...[0, -45, -90, -135, 180].map((a, i) => ({ at: AT[a], from: p.right, pick: i })), ...[45, 90, 135].map((a, i) => p.left ? { at: AT[a], from: p.left, pick: i } : { at: AT[a], from: p.right, pick: i + 1, mirror: true })]);
  const figure = (p, v) => ({ file: v.from, url: drawing(v.from), pick: v.pick, axis: v.axis, level: v.level, cut: v.cut, squeeze: v.squeeze, skin: p.skin, height: v.h ?? p.h, pose: !!p.pose, paint: p.paint, edge: v.edge, face: v.face, head: p.head, side: v.at && middle(v), looks: v.at && (middle(v) < 0) !== !!v.mirror ? 1 : -1 });
  const inPage = async (page, name, ...args) => page.evaluate(([n, a]) => window.cutout[n](...a), [name, args]).catch(e => die(e.message.split('\n')[0].replace(/^page\.evaluate: (Error: )?/, '')));
  const blank = async mode => { const o = await browser(mode, 1920, 1200, 1.25), page = await o.context.newPage(); await page.goto('about:blank'); await page.addScriptTag({ path: path.join(HERE, 'cutout.js') }); return { o, page }; };
  // every direction needs exactly one drawing
  const gaps = views => { const bad = []; for (let d = 0; d < 360; d++) { const n = views.filter(v => ((d + .5 - v.at[0]) % 360 + 360) % 360 < v.at[1] - v.at[0]).length; if (n !== 1) bad.push([d > 180 ? d - 360 : d, n]); } return bad.length ? `${bad.length} degrees ${bad.some(b => !b[1]) ? 'without a drawing' : 'with two drawings'}, for example at ${bad[0][0]}` : ''; };

  return {
    async cast() {
      const { list } = await config(), { o, page } = await blank('quick'), problems = []; fs.mkdirSync('src/cast', { recursive: true });
      try {
        for (const p of list) {
          const views = viewsOf(p), cuts = [], key = v => [v.from, v.pick, v.cut, v.squeeze].join('|'), of = new Map(), bad = m => problems.push(`${p.name}: ${m}`), g = gaps(views); if (g) bad(g);
          for (const v of views) if (!of.has(key(v))) { of.set(key(v), cuts.length); cuts.push(figure(p, v)); }
          for (const v of views) if (v.close) { v.near = cuts.length; cuts.push({ ...figure(p, { at: v.at, mirror: v.mirror, ...v.close }), match: v.close.match || die(`${p.name}: close needs match, two spots on both drawings`), base: of.get(key(v)) }); }
          const r = await inPage(page, 'cast', cuts), out = [], box = (c, v) => { const right = v.axis == null ? 0 : (c.axis - v.axis) / c.perMetre, a = c.m.left + right, b = c.m.right + right; return (v.mirror ? [-b, c.m.bottom, -a, c.m.top] : [a, c.m.bottom, b, c.m.top]).map(n4); };
          const card = (c, v, more) => ({ at: v.at, box: box(c, v), uv: c.uv.map(x => +x.toFixed(6)), ...(v.mirror && { mirror: true }), ...more, ...(v.shift && { shift: v.shift }), ...(v.sway && { sway: v.sway }) });
          for (const v of views) { const c = r.cards[of.get(key(v))]; out.push(card(c, v)); if (v.near != null) out.push(card(r.cards[v.near], { ...v, axis: null, sway: null }, { close: true })); }
          for (const [ext, data] of [['.webp', r.art], ['-form.webp', r.form]]) fs.writeFileSync(`src/cast/${p.name}${ext}`, Buffer.from(data, 'base64'));
          const json = JSON.stringify({ name: p.name, title: p.title || p.name, h: p.h, ...(p.paint && { paint: p.paint }), size: r.size, views: out }, null, 1).replace(/\[\s+([^\[\]{}]+?)\s+\]/g, (_, a) => '[' + a.replace(/\s+/g, ' ') + ']');
          fs.writeFileSync(`src/cast/${p.name}.js`, `// ${p.title || p.name}, written by aw.mjs cast. at: camera angle from, to in degrees around the person (0 front, -90 their right side)\nimport art from './${p.name}.webp';\nimport form from './${p.name}-form.webp';\nexport default ${json.replace(/^\{/, '{\n art, form,')};\n`);
          console.log(`${p.name}: ${r.size.join('x')}, ${(r.art.length + r.form.length) * .75 >> 10} KB`);
          for (const [i, c] of r.cards.entries()) {
            const f = cuts[i], used = views.filter(v => of.get(key(v)) === i || v.near === i), expect = f.file === p.left ? (fours(p) ? 4 : 3) : f.file === p.right ? (fours(p) ? 4 : 5) : null, q = c.face;
            console.log(`  ${f.file}${f.pick == null ? '' : ' ' + (f.pick + 1)}: ${used.map(v => v.at.join('..') + (v.mirror ? ' mirrored' : '')).join(', ')} | ${Math.round(c.perMetre)} px per metre, feet at row ${Math.round(c.sole)}, axis at column ${Math.round(c.axis)}, top at row ${Math.round(c.crown)}${c.fit ? `, fit ${c.fit.map(x => x.toFixed(2)).join(' -> ')}` : ''}${c.background === 'transparent' ? '' : ', ' + c.background}${p.paint !== WASH ? '' : q ? ` | face at ${q.at.map(Math.round).join()}, left in it ${q.before.toFixed(1)} -> ${q.after.toFixed(1)}${q.bump == null ? '' : `, outline evened by ${q.bump.toFixed(1)} px`}` : ' | no face'}`);
            if (c.edge.length) bad(`${f.file} is cut off at the ${c.edge.join(' and ')}`); if (expect && c.found !== expect && !f.pick) bad(`${f.file} has ${c.found} separate figures instead of ${expect}. One is missing or two touch, so draw it again`); if (c.fit && c.fit[1] < .8) bad(`${f.file} does not lie well on the full drawing (${c.fit[1].toFixed(2)}). Check the match spots or draw it again`);
          }
          // the figures of one sheet must be equally tall, or the person grows and shrinks while turning
          for (const from of new Set(views.filter(v => v.pick != null).map(v => v.from))) { const T = r.cards.filter((_, i) => cuts[i].file === from).map(c => c.sole - c.crown), d = Math.max(...T) / Math.min(...T) - 1; if (d > .03) bad(`${from}: the figures differ ${Math.round(d * 100)}% in height`); }
        }
      } finally { await closeSoon(o); }
      console.log(problems.length ? 'PROBLEMS\n' + problems.join('\n') : 'every direction has a drawing'); process.exit(problems.length ? 1 : 0);
    },

    // outputs/characters/<name>.jpg, and heights.jpg when there are several people with a turnaround
    async sheet() {
      const { list, text } = await config(), t = { ...TEXT, ...text }, { o, page } = await blank('visual'), done = [], problems = []; fs.mkdirSync('outputs/characters', { recursive: true });
      const save = async (name, html, h) => { await page.setViewportSize({ width: 1920, height: h }); await page.setContent(html); await page.evaluate(() => Promise.all([document.fonts.ready, ...[...document.images].map(i => i.decode())])); for (const b of await page.evaluate(layoutProblems)) problems.push(`${name}: ${b}`); const f = `outputs/characters/${name}.jpg`; await page.screenshot({ path: f, type: 'jpeg', quality: 92 }); console.log(f); await page.addScriptTag({ path: path.join(HERE, 'cutout.js') }); };
      try {
        for (const p of list) {
          const s = p.sheet || {}, seen = new Set(), shown = viewsOf(p).filter(v => !v.mirror && !seen.has(v.from + v.pick) && seen.add(v.from + v.pick)).slice(0, 5), figures = []; for (const v of shown) { const mid = middle(v); figures.push({ ...await inPage(page, 'single', { ...figure(p, v) }), side: Math.round(Math.abs(mid) / 45) }); }
          const first = shown[0], q = figures[0], colours = []; for (const [label, c] of Object.entries(s.colours || {})) { const v = typeof c === 'string' ? c : await inPage(page, 'colour', { url: drawing(c[2] || first.from) }, c[0], c[1]); v ? colours.push([label, v]) : problems.push(`${p.name}: no colour at ${c}`); }
          let from = first.from, box; if (s.portrait) { from = s.portrait.from; box = s.portrait.box; } else { const one = await inPage(page, 'place', figure(p, first)), d = Math.round((one.sole - one.crown) * (p.h < 1.3 ? .27 : .235)); box = [Math.round(one.axis - d / 2), Math.round(one.crown - d * .08), Math.round(one.axis + d / 2), Math.round(one.crown + d * .92)]; }
          const portrait = await inPage(page, 'enlarge', s.portrait ? { url: drawing(from), paint: p.paint, height: p.h, pose: true, face: false } : figure(p, first), box, Math.max(1, Math.min(4, 660 / (box[3] - box[1])))), person = { ...p, figures, portrait, colours, picture: s.picture && drawing(s.picture) }; if (p.right) done.push(person); await save(p.name, layout(person, t), 1200); if (!q) problems.push(`${p.name}: no figure`);
        }
        if (done.length > 1 && !argv.length) await save('heights', heights(done, t), 1080);
      } finally { await closeSoon(o); } console.log(problems.length ? 'PROBLEMS\n' + problems.join('\n') : 'nothing overlaps or is cut off'); process.exit(problems.length ? 1 : 0);
    },

    // every drawn person in the world from eight sides: outputs/person-1.jpg, and how well the screen shows the drawing
    async people() {
      const o = await browser('visual', 640, 960, 1.5), log = [], problems = [];
      try {
        const p = await open(o, '?bare&freeze&dpr=1.5&dream=0', log); await p.addScriptTag({ path: path.join(HERE, 'cutout.js') }); const list = await p.evaluate(() => window.world?.kit.actors.map(a => ({ name: a.name, h: a.h, at: a.at.toArray(), yaw: a.yaw, art: a.cast.art, wash: a.cast.paint === 'watercolour', wide: Math.max(...a.views.map(v => Math.max(-v.box[0], v.box[2]))) })) || []); if (!list.length) console.log('no kit.actor in this world');
        for (const n of only(list.length, argv[0])) {
          const a = list[n - 1], pics = [], span = Math.max(a.h * 1.16, a.wide * 3.1), fov = 24, d = span / 2 / Math.tan(fov * Math.PI / 360), mid = a.h * .55; console.log(`${n} ${a.name}, ${a.h} m`);
          for (const [side, deg] of [['front', 0], ['right 45', -45], ['right side', -90], ['right back', -135], ['back', 180], ['left back', 135], ['left side', 90], ['left 45', 45]]) {
            const r = a.yaw + deg * Math.PI / 180, from = [a.at[0] + Math.sin(r) * d, a.at[1] + mid, a.at[2] + Math.cos(r) * d]; from[1] = Math.max(from[1], .6 + await p.evaluate(([x, z]) => world.kit.H(x, z), [from[0], from[2]])); const shot = async show => { await p.evaluate(([i, show]) => { world.kit.actors[i].mesh.visible = show; }, [n - 1, show]); await p.waitForTimeout(350); return p.screenshot(); };
            // the near plane cuts away whatever stands more than 40 cm in front of the person
            await p.evaluate(([from, at, fov, near]) => { world.go(0); world.pose(from, at); world.cam.fov = fov; world.cam.near = near; world.cam.updateProjectionMatrix(); world.U.uPx.value = 2 * Math.tan(fov * Math.PI / 360) / (innerHeight * world.r.getPixelRatio()); }, [from, [a.at[0], a.at[1] + mid, a.at[2]], fov, Math.max(.15, d - .4)]);
            const on = await shot(true), card = await p.evaluate(i => { const q = world.kit.actors[i], u = q.mesh.material.uniforms, V = u.uAt.value.constructor, near = u.uMx.value.y > .5, P = (x, y) => { const v = new V().copy(u.uAt.value).addScaledVector(u.uRt.value, x).addScaledVector(u.uUpv.value, y).project(world.cam); return [v.x * .5 + .5, .5 - v.y * .5]; }, b = (near ? u.uRC : u.uRA).value, t = (near ? u.uTC : u.uTA).value; return { corners: [P(b.x, b.w), P(b.z, b.w), P(b.z, b.y), P(b.x, b.y)], uv: [t.x, t.y, t.z, t.w], view: q.now(world.cam) + 1 }; }, n - 1), off = await shot(false); await shot(true);
            const url = b => 'data:image/png;base64,' + b.toString('base64'), c = await inPage(p, 'compare', { art: a.art, on: url(on), off: url(off), corners: card.corners, uv: card.uv, wash: a.wash }), t = `outputs/.person-${n}-${pics.length}.png`; fs.writeFileSync(t, on); pics.push(t);
            console.log(`  ${side.padEnd(10)} drawing ${card.view} | seen ${Math.round(c.seen * 100)}% | ${a.wash ? 'shapes' : 'lines'} ${c.detail.toFixed(2)}${c.soft == null ? '' : ` | sharpness ${c.soft.toFixed(1)}x the scenery`}${c.skin ? ` | skin ${c.skin.join(' -> ')}` : ''}`); if (c.seen > .3 && c.detail < .6) problems.push(`${a.name} ${side}: the screen does not show the drawing clearly`); if (c.soft > 1.6) problems.push(`${a.name} ${side}: ${c.soft.toFixed(1)} times as sharp as the scenery. Is it painted without lines?`); if (c.seen < .85) problems.push(`${a.name} ${side}: ${Math.round(100 - c.seen * 100)}% is hidden by something close. Fine at a table or a window sill, otherwise move the person`);
          }
          const out = `outputs/person-${n}.jpg`; ff(['-y', ...pics.flatMap(t => ['-i', t]), '-filter_complex', pics.map((_, i) => `[${i}:v]scale=480:-2[v${i}]`).join(';') + ';' + pics.map((_, i) => `[v${i}]`).join('') + `hstack=inputs=${pics.length}`, '-frames:v', '1', '-q:v', '3', out]); pics.forEach(t => fs.unlinkSync(t)); console.log(`  ${out}`);
        }
      } finally { await closeSoon(o); } if (log.length) problems.push(...log.slice(0, 5)); console.log(problems.length ? 'LOOK AT\n' + problems.join('\n') : 'every side shows its drawing'); process.exit(log.length ? 1 : 0);
    },
  };
};
