// Meadow grass: one tone field drives the ground and every blade, so tufts read as lit and shaded clumps instead of loose spikes.
import * as T from 'three'; import { U, mat, rnd } from './core.js'; import { TONE, GLIT, toneField } from './tone.js';
const KEEP = `float keepAt(float d){return clamp(pow(6./max(d,6.),1.25),.03,1.);}`, keepAt = d => Math.min(1, Math.max(.03, Math.pow(6 / Math.max(d, 6), 1.25)));
const VS = `in vec4 iPos,iPar,iGr; in vec4 aB; out vec3 vP,vC; out float vH;` + TONE + KEEP + `
float gust(vec2 p){float g=texture(uBrush,p*.0085+vec2(uT*.020,-uT*.006)).b*.65+texture(uBrush,p*.021+vec2(uT*.045,-uT*.012)).r*.35;return smoothstep(.40,.72,g);}
void main(){vec3 R=iPos.xyz;float d=distance(R,cameraPosition),t=position.y,k=keepAt(d),e=min(k,iGr.w),r1=fract(iPar.x*3.71+aB.x*2.3),r2=fract(iPar.x*7.13+aB.x*5.1);
 float tus=step(1.5,iPar.z);float h=iPos.w*aB.z*(1.-smoothstep(k*.8,k,iPar.w))*pow(e,-.12)*(1.-.72*uSnow);
 if(h<.004){gl_Position=vec4(2.,2.,2.,0.);vP=vC=vec3(0);vH=0.;return;}
 float yaw=iPar.x+aB.x;vec2 dir=vec2(cos(yaw),sin(yaw));vec3 rt=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]);vec3 side=normalize(mix(vec3(-dir.y,0.,dir.x),rt,.70)+vec3(1e-4,0.,0.));
 float g=gust(R.xz),fl=sin(uT*3.1+R.x*1.1+R.z*.8+aB.x)*.5+.5;vec2 bend=dir*(.20+.34*r2+iPar.y+aB.w)+vec2(-.92,.38)*(.08+.40*g+.07*fl);
 vec3 P=R+vec3(dir.x,0.,dir.y)*aB.y*pow(e,-.35);vec2 td=P.xz-uTouch.xz;float tl=length(td);bend+=td/max(tl,.05)*(1.-smoothstep(.1,1.1,tl))*uTouch.w*.9;
 float bl=min(length(bend),1.4);bend*=bl/max(length(bend),1e-3);P.xz+=bend*h*t*t;P.y+=h*t*(1.-.32*bl*t);
 float wd=max(.0165*pow(e,-.5)*(.7+.6*r2)*(1.+tus*.25),uPx*d*1.1);P+=side*position.x*wd*position.z;
 float v=curve(iGr.x+uGT+clamp(dot(normalize(vec3(iGr.y,1.,iGr.z)),uSun)-uSun.y,-.4,.4)*1.1),nk=1.-smoothstep(12.,60.,d)*.6;
 v+=nk*(t*t*(.13+.10*(iPar.z-tus*2.-.35)+.12*step(.90,r2))-(1.-t)*(.10+.05*r2)+(r1-.5)*.07)+t*(g-.4)*.09;
 vP=P;vC=ramp(v);if(uSnow>0.)vC=mix(vC,vec3(.92,.95,1.),uSnow*.8);vH=t;gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);}`;
const FS = GLIT + `in vec3 vP,vC; in float vH;
void main(){vec3 V=normalize(cameraPosition-vP);float m=smoothstep(.25,.7,shadowAt(vP,vec3(0,1,0),.06));vec3 c=grassLit(vC,m);float bl=pow(max(dot(-V,uSun),0.),3.);c+=vC*vec3(.5,.5,.1)*bl*vH*m*.6;if(uLN>0)c+=vC*lampAt(vP,vec3(0,1,0));
 c=hazeC(c,vP);oC=vec4(c,0.);oN=vec4(vn(vec3(0,1,0)),0.);}`; // alpha 0 marks grass for the brush-stroke pass

// iPos = root, height | iPar = yaw, bend, variation (+2 for tall clumps), rank | iGr = raw tone, ground slope x z, density
// hm(x,z) = blade height or 0, dq(x,z) = density 0..1, tus = [x,z,h] tall clumps. Tiles keep instances sorted by rank, so distance only trims the tail.
// H = ground height, hill = metres of wooded hill (slopes there tilt the light), az = sun azimuth the tufts are lit from
export function grass(scene, { H, hill, az, hm, dq, tus = [], density = 1, x0 = -72, x1 = 98, z0 = -122, z1 = 48 }) {
  const S = 10, PER = 95 * density * S * S, m = mat(VS, FS), field = toneField(U.uNoise.value, az), tiles = [], group = new T.Group(); let total = 0; scene.add(group);
  const base = (() => { const p = [], a = [], I = [], pf = [[0, .8], [.36, 1], [.72, .66], [1, 0]]; for (const [yaw, off, hs, bd] of [[0, 0, 1, 0], [2.1, .035, .80, .10], [4.2, .045, .92, .16], [5.4, .06, .66, .04]]) { const k = p.length / 3; pf.forEach(([h, w], i) => { for (const s of i === 3 ? [0] : [-.5, .5]) { p.push(s, h, w); a.push(yaw, off, hs, bd); } }); I.push(k, k + 1, k + 3, k, k + 3, k + 2, k + 2, k + 3, k + 5, k + 2, k + 5, k + 4, k + 4, k + 5, k + 6); } return { p: new T.BufferAttribute(new Float32Array(p), 3), a: new T.BufferAttribute(new Float32Array(a), 4), I: new T.BufferAttribute(new Uint16Array(I), 1) }; })();
  const tall = new Map(); for (const q of tus) { const k = Math.floor((q[0] - x0) / S) + ',' + Math.floor((q[1] - z0) / S); (tall.get(k) || tall.set(k, []).get(k)).push(q); }
  for (let tz = 0; z0 + tz * S < z1; tz++) for (let tx = 0; x0 + tx * S < x1; tx++) { const X = x0 + tx * S, Z = z0 + tz * S, L = []; let mq = 0; for (let j = 0; j <= 5; j++) for (let i = 0; i <= 5; i++) mq = Math.max(mq, dq(X + i * S / 5, Z + j * S / 5)); if (!mq) continue; mq = Math.min(1, mq * 1.15);
    const put = (x, z, h, bend, tone, u, q) => { const hl = hill(x, z), y = H(x, z); let nx = 0, nz = 0; if (hl > .15) { nx = (H(x - .5, z) - H(x + .5, z)); nz = (H(x, z - .5) - H(x, z + .5)); } const f = field(x, z); L.push([x, y - .02, z, tone > 1.5 ? h : h * (.42 + 1.15 * f.clump), rnd(6.283), bend, tone, u, f.v + f.fine * .08 - Math.min(.12, hl * .03), nx, nz, q]); };
    for (let i = 0; i < PER * mq; i++) { const u = i / PER, x = X + rnd(S), z = Z + rnd(S), q = dq(x, z); if (u >= q) continue; const h = hm(x, z); if (h) put(x, z, h * (.45 + rnd(.75)), 0, rnd(), u, q); }
    for (const [x, z, h] of tall.get(tx + ',' + tz) || []) for (let i = 0; i < 7; i++) { const a = rnd(6.283), r = rnd(.13); put(x + Math.cos(a) * r, z + Math.sin(a) * r, h * rnd(.62, 1.05), rnd(.05, .35), 2 + rnd(), rnd(.25), 1); }
    if (!L.length) continue; L.sort((a, b) => a[7] - b[7]); const n = L.length, A = [0, 1, 2].map(() => new Float32Array(n * 4)); let y0 = 1e9, y1 = -1e9; L.forEach((r, i) => { for (let k = 0; k < 12; k++) A[k >> 2][i * 4 + (k & 3)] = r[k]; y0 = Math.min(y0, r[1]); y1 = Math.max(y1, r[1]); });
    const g = new T.InstancedBufferGeometry(); g.setAttribute('position', base.p); g.setAttribute('aB', base.a); g.setIndex(base.I); ['iPos', 'iPar', 'iGr'].forEach((k, i) => g.setAttribute(k, new T.InstancedBufferAttribute(A[i], 4))); g.instanceCount = n;
    const c = new T.Vector3(X + S / 2, (y0 + y1) / 2, Z + S / 2); g.boundingSphere = new T.Sphere(c, Math.hypot(S * .72, (y1 - y0) / 2) + .8); const o = new T.Mesh(g, m); group.add(o); tiles.push({ o, g, c, n, u: L.map(r => r[7]) }); total += n; }
  const cut = (a, v) => { let l = 0, h = a.length; while (l < h) { const k = (l + h) >> 1; if (a[k] < v) l = k + 1; else h = k; } return l; };
  return { total, tiles, group, update(p) { for (const t of tiles) { const d = Math.max(0, Math.hypot(p.x - t.c.x, p.z - t.c.z) - S * .71); t.g.instanceCount = cut(t.u, keepAt(d)); t.o.visible = d < 150; } } };
}
