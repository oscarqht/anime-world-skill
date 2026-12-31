// Page layout of the character sheets and the height chart, used by `aw.mjs sheet`. Everything is given as data URLs.
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
export const TEXT = { sheet: 'Character sheet', heights: 'Heights (cm)', sides: ['Front', 'Three-quarter', 'Side', 'Three-quarter back', 'Back'], font: '"Hiragino Sans","PingFang HK","Noto Sans CJK TC",sans-serif' };
const css = font => `*{box-sizing:border-box;margin:0}body{width:1920px;font-family:${font};color:#2b3150;background:#fff}
.s{position:relative;width:1920px;height:1200px;overflow:hidden;background:linear-gradient(180deg,#fff 0%,#fbfdff 60%,#f1f6fe 100%)}.s:before{content:"";position:absolute;inset:0 0 auto 0;height:14px;background:var(--ink)}
.k{position:absolute;left:80px;top:58px;font-size:22px;letter-spacing:.22em;color:var(--ink);font-weight:600}h1{position:absolute;left:78px;top:92px;font-size:66px;line-height:1.2;font-weight:700;letter-spacing:.03em}.f{position:absolute;left:82px;top:184px;font-size:26px;color:#5b6488}
.r{position:absolute;left:80px;width:1250px;height:1px;background:#d3deef}.r b{position:absolute;right:100%;top:-12px;width:70px;text-align:right;padding-right:12px;font-weight:500;font-size:17px;color:#93a0c0}.g{height:3px;background:#b9c8e2}
.v{position:absolute}.l{position:absolute;top:1126px;width:200px;text-align:center;font-size:22px;color:#5b6488}
.p{position:absolute;left:1400px;top:70px;width:440px;height:400px;border-radius:30px;background:linear-gradient(180deg,#fff,var(--tint) 70%);overflow:hidden;border:2px solid var(--tint)}.p img{position:absolute;left:50%;bottom:0;height:392px;transform:translateX(-50%)}
.n{position:absolute;left:1400px;top:506px;width:440px}.n div{display:grid;grid-template-columns:auto 1fr;gap:16px;align-items:start;margin-bottom:18px}.n i{font-style:normal;font-size:20px;font-weight:600;color:#fff;background:var(--ink);border-radius:10px;text-align:center;line-height:36px;min-width:74px;padding:0 12px}.n span{font-size:23px;line-height:36px}
.c{position:absolute;left:1400px;top:830px;width:440px;display:grid;grid-template-columns:repeat(4,1fr);gap:24px 10px}.c div{text-align:center}.c i{display:block;width:62px;height:62px;border-radius:50%;margin:0 auto 8px;border:2px solid #fff;box-shadow:0 0 0 1.5px #c9d4ea}.c b{display:block;font-size:18px;font-weight:600;white-space:nowrap}.c span{font:15px Menlo,monospace;color:#8390b3}
.h{height:1080px}.n1{position:absolute;top:966px;text-align:center;font-size:23px;font-weight:600}.n2{position:absolute;top:1002px;text-align:center;font-size:19px;color:#6d779c}`;
const wrap = (t, html) => `<!doctype html><meta charset="utf-8"><style>${css(t.font)}</style>${html}`;
const ruler = (ground, cm, top, step, style = '') => Array.from({ length: Math.floor(top / step) + 1 }, (_, i) => `<div class="r ${i ? '' : 'g'}" style="top:${ground - i * step * cm}px;${style}"><b>${i * step}</b></div>`).join('');

// person: { title, h, sheet, figures: [{ url, w, h, axis, sole, crown, side }], portrait, picture, colours }
export function sheet(p, t) {
  const s = p.sheet || {}, ground = 1100, tall = p.h * 100, cell = 1250 / Math.max(1, p.figures.length), cm = Math.min(5.05, 800 / tall);
  const drawn = p.picture ? `<img class="v" style="left:44px;top:236px;width:1310px;mix-blend-mode:multiply" src="${p.picture}">`
    : ruler(ground, cm, tall + 12, tall < 130 ? 20 : 50) + p.figures.map((q, i) => { const k = tall * cm / (q.sole - q.crown), x = 80 + (i + .5) * cell; return `<img class="v" style="left:${x - q.axis * k}px;top:${ground - q.sole * k}px;width:${q.w * k}px" src="${q.url}"><div class="l" style="left:${x - 100}px">${esc(t.sides[q.side])}</div>`; }).join('');
  return wrap(t, `<div class="s" style="--ink:${s.ink || '#3d4a7a'};--tint:${s.tint || '#dfe6f7'}"><div class="k">${esc(t.sheet)}</div><h1>${esc(p.title || p.name)}</h1><div class="f">${esc(s.facts || Math.round(tall) + ' cm')}</div>${drawn}
<div class="p"><img src="${p.portrait}"></div><div class="n">${(s.notes || []).map(([a, b]) => `<div><i>${esc(a)}</i><span>${esc(b)}</span></div>`).join('')}</div><div class="c">${p.colours.map(([a, b]) => `<div><i style="background:${b}"></i><b>${esc(a)}</b><span>${b}</span></div>`).join('')}</div></div>`);
}

export function heights(people, t) {
  const L = [...people].sort((a, b) => b.h - a.h), ground = 940, top = L[0].h * 100, cm = Math.min(4.55, 830 / top), step = Math.min(252, 1740 / L.length), x0 = 990 - step * (L.length - 1) / 2;
  return wrap(t, `<div class="s h" style="--ink:#3d4a7a;--tint:#dfe6f7"><div class="k" style="top:44px">${esc(t.heights)}</div>${ruler(ground, cm, top + 5, 20, 'left:120px;width:1740px')}${L.map((p, i) => { const q = p.figures[0], x = x0 + i * step, k = p.h * 100 * cm / (q.sole - q.crown); return `<img class="v" style="left:${x - q.axis * k}px;top:${ground - q.sole * k}px;width:${q.w * k}px" src="${q.url}"><div class="n1" style="left:${x - step / 2}px;width:${step}px">${esc(p.title || p.name)}</div><div class="n2" style="left:${x - step / 2}px;width:${step}px">${Math.round(p.h * 100)} cm</div>`; }).join('')}</div>`);
}

// Runs in the page: text that is cut off or lies on other text or on a picture
export function layoutProblems() {
  const S = document.querySelector('.s').getBoundingClientRect(), box = e => { const r = document.createRange(); r.selectNodeContents(e); return r.getBoundingClientRect(); }, name = e => `"${e.textContent.slice(0, 16)}"`, out = [];
  const T = [...document.querySelectorAll('.k,h1,.f,.l,.n span,.n i,.c b,.c span,.n1,.n2')].map(e => [e, box(e)]).filter(([, b]) => b.width), hit = (a, b) => a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1;
  T.forEach(([e, a], i) => { if (a.left < 0 || a.right > S.right || a.bottom > S.bottom) out.push(`${name(e)} runs off the page`); for (const [f, b] of T.slice(i + 1)) if (hit(a, b)) out.push(`${name(e)} overlaps ${name(f)}`); });
  const P = document.querySelector('.p')?.getBoundingClientRect(); for (const i of document.querySelectorAll('img.v')) { const a = i.getBoundingClientRect(); if (P && a.right > P.left) out.push('a figure reaches the right column'); for (const [e, b] of T) if (e.matches('h1,.f') && hit(a, b)) out.push(`a figure lies on ${name(e)}`); }
  return out;
}
