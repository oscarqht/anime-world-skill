// People painted by hand, in the same watercolour as the scenery. Each person is one upright card that always shows
// the drawing for the side you are looking at. The card takes sunlight, shade, lamps and haze from the scene, and casts
// the shadow of the drawing the sun sees. The drawings are cut from character sheets by `aw.mjs cast`.
import * as T from 'three';
import * as K from './core.js';

const VS = `in vec2 aQ; uniform vec3 uAt,uRt,uUpv; uniform vec4 uBox; out vec2 vQ; out vec3 vP;
void main(){vQ=mix(uBox.xy,uBox.zw,aQ);vP=uAt+uRt*vQ.x+uUpv*vQ.y;gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);}`;

// wash: painted in watercolour (`paint: 'watercolour'` in the cast). Its soft edges stay soft, and it gets less of the blue shade, because
// the painting has its own. Without the mark a person is an inked drawing of an older world, which looks as it always did.
// R = place on the card in metres (x0,y0,x1,y1), T = place in the picture (u,v,du,dv, du negative when mirrored)
const FS = wash => `
#define CEL 1.
uniform sampler2D uArt,uForm; uniform vec4 uRA,uTA,uRB,uTB,uRC,uTC,uSw[3]; uniform vec2 uMx,uLift2; uniform vec3 uRt,uUpv,uTo,uFoot,uBreath; uniform float uDeep;
in vec2 vQ; in vec3 vP;
// Close up, pixels are read a little away from the nearest line, so inked lines stay crisp instead of blurring
float lum(vec2 p){vec4 t=textureLod(uArt,p,0.);return dot(t.rgb,vec3(.3,.59,.11))+t.a*.6;}
float line(vec2 p,vec2 o){return min(1.,length(vec2(lum(p+vec2(o.x,0.))-lum(p-vec2(o.x,0.)),lum(p+vec2(0.,o.y))-lum(p-vec2(0.,o.y))))*2.2);}
vec4 art(vec4 R,vec4 T,vec2 q,out vec2 uv){vec2 k=(q-R.xy)/(R.zw-R.xy);uv=T.xy+T.zw*clamp(k,0.,1.);vec2 e=step(vec2(0.),k)*step(k,vec2(1.)),px=1./vec2(textureSize(uArt,0)),o=px*.75;
 vec4 c=texture(uArt,uv${wash ? '' : ',-.6'});float g=${wash ? '0.' : 'clamp((1.1-length(dFdx(uv)/px))*2.5,0.,1.)'};
 if(g>0.)c=mix(c,textureLod(uArt,uv-px*.9*vec2(line(uv+vec2(o.x,0.),o)-line(uv-vec2(o.x,0.),o),line(uv+vec2(0.,o.y),o)-line(uv-vec2(0.,o.y),o)),0.),g);return c*e.x*e.y;}
void main(){
 vec2 q=vQ; q.y-=uBreath.x*smoothstep(uBreath.y,uBreath.z,q.y);
 for(int i=0;i<3;i++){vec4 s=uSw[i];if(s.z>0.)q.x+=s.w*(1.-smoothstep(.1,1.,length((q-s.xy)/s.z)))*(sin(uT*1.9+q.y*7.+float(i)*1.7)*.7+sin(uT*3.1+q.y*11.)*.3);}
 vec2 uvA,uvB,uvC; vec4 A=art(uRA,uTA,q,uvA),B=vec4(0.),C=vec4(0.);if(uMx.x>0.)B=art(uRB,uTB,q,uvB);if(uMx.y>0.)C=art(uRC,uTC,q,uvC);
 float w=uMx.y*smoothstep(uRC.y+.015,uRC.y+.075,q.y)*smoothstep(uRC.x,uRC.x+.012,q.x)*(1.-smoothstep(uRC.z-.012,uRC.z,q.x));
 vec4 c=mix(A,B,uMx.x);c=mix(c,C,w);float cov=clamp(c.a*1.12-.06,0.,1.);if(cov<.04)discard;vec3 al=c.rgb/max(c.a,.02);
 vec4 f=textureLod(uForm,w>.5?uvC:uMx.x>.5?uvB:uvA,0.);float skin=smoothstep(.35,.75,f.b);vec2 n=(f.rg*2.-1.)*mix(.62,.40,skin);n.x*=sign((w>.5?uTC:uMx.x>.5?uTB:uTA).z);float nz=sqrt(max(.02,1.-dot(n,n))); // flattened: the drawing has its own shadows, the scene only adds a side
 vec3 N=normalize(uRt*n.x+uUpv*n.y+uTo*nz),sH=normalize(vec3(uSun.x,1e-4,uSun.z));
 // shadows of the surroundings are read a little in front of the card, or its own shadow would cut it in two
 float sh=smoothstep(.25,.75,shadowAt(vP+sH*(uDeep-dot(vP-uFoot,sH)),sH,.02)),nl=dot(N,uSun),m=mix(smoothstep(-.05,.12,nl),smoothstep(-.14,.22,nl),skin)*sh;
 float t=smoothstep(-.05,.35,dot(N,normalize(vec3(uSun.x*.9,.72,uSun.z*.25))));
 vec3 cloth=mix(uShade,vec3(dot(uShade,vec3(.3,.59,.11))),${wash ? '.74' : '.42'})*1.24; // a little less blue than the scenery, or a yellow shirt turns grey
 vec3 dk=al*mix(cloth,uShade*vec3(1.62,1.35,1.02),skin)*mix(.93,1.03,t)+uLift*(.30+.55*dot(al,vec3(.333)));
 vec3 lt=al*uLit*mix(vec3(uLift2.x),uLift2.y*vec3(1.,.985,.93),skin);
 dk=mix(dk,lt,.16); vec3 o=mix(dk,lt,m);o=mix(o,o*uTerm,m*(1.-m)*1.6);if(uLN>0)o+=al*lampAt(vP,N)*.9;
 o=hazeC(o,vP);oC=vec4(o,cov);oN=vec4(vn(uTo),0.);}`;

const DEPTH_FS = `uniform sampler2D uArt; uniform vec4 uRA,uTA; in vec2 vQ; in vec3 vP;
void main(){vec2 k=(vQ-uRA.xy)/(uRA.zw-uRA.xy);if(any(lessThan(k,vec2(0.)))||any(greaterThan(k,vec2(1.)))||texture(uArt,uTA.xy+uTA.zw*k).a<.5)discard;oC=vec4(1.);}`;

// soft contact shadow under the feet
const FOOT_VS = `in vec2 aQ; uniform vec3 uFoot; uniform vec2 uSize; out vec2 vQ; out vec3 vP; void main(){vQ=aQ*2.-1.;vP=uFoot+vec3(vQ.x*uSize.x,.012,vQ.y*uSize.y);gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);}`;
const FOOT_FS = `in vec2 vQ; in vec3 vP; void main(){float a=1.-smoothstep(.0,1.,length(vQ));oC=vec4(uShade*vec3(.42,.42,.52),a*a*.62);oN=vec4(0.);}`;

const image = (url, premultiply, mips) => new Promise((ok, no) => {
  const i = new Image(); i.onerror = () => no(new Error('character drawing could not be read')); i.onload = () => {
    const t = new T.Texture(i); t.premultiplyAlpha = premultiply; t.generateMipmaps = mips; t.minFilter = mips ? T.LinearMipmapLinearFilter : T.LinearFilter; t.magFilter = T.LinearFilter; t.anisotropy = 8; t.needsUpdate = true; ok(t);
  }; i.src = url;
});
const turn = (a, lo) => lo + (((a - lo) % 360) + 360) % 360, DEG = 180 / Math.PI;

export function createActor(add, o) {
  const cast = o.cast, k = (o.h ?? cast.h) / cast.h, at = new T.Vector3(o.x || 0, o.y || 0, o.z || 0), still = new URLSearchParams(location.search).has('freeze'), lean = o.tilt ?? .5; let yaw = (o.yaw || 0) * DEG;
  const views = cast.views.map(v => { const [u, w, du, dv] = v.uv, m = v.mirror; return { lo: v.at[0], hi: v.at[1], fine: cast.size[1] * dv / (v.box[3] - v.box[1]) / k, close: v.close, box: v.box.map(b => b * k), tex: m ? [u + du, w, -du, dv] : [u, w, du, dv], shift: new T.Vector3(...(v.shift || [0, 0, 0])).multiplyScalar(k), sway: (v.sway || []).map(([x, y, r, a]) => [x * k * (m ? -1 : 1), y * k, r * k, a * k]) }; });
  const sides = views.filter(v => !v.close), holds = (v, a, slack) => turn(a, v.lo - slack) <= v.hi + slack, pick = a => sides.find(v => holds(v, a, 0)) || sides[0];
  const V3 = () => ({ value: new T.Vector3() }), V4 = () => ({ value: new T.Vector4() }), tex = { uArt: { value: null }, uForm: { value: null } }, foot = { value: at.clone() };
  const own = () => ({ ...tex, uAt: V3(), uRt: V3(), uUpv: { value: new T.Vector3(0, 1, 0) }, uTo: V3(), uBox: V4(), uRA: V4(), uTA: V4(), uFoot: foot });
  const front = K.mat(VS, FS((o.paint ?? cast.paint) === 'watercolour'), { alphaToCoverage: true, dream: 'point' }); front.uniforms = { ...K.U, ...own(), uRB: V4(), uTB: V4(), uRC: V4(), uTC: V4(), uSw: { value: [0, 1, 2].map(() => new T.Vector4()) }, uMx: { value: new T.Vector2() }, uLift2: { value: new T.Vector2(...(o.light || [.93, .90])) }, uBreath: { value: new T.Vector3(0, (o.breathe?.[0] ?? .55 * cast.h) * k, (o.breathe?.[1] ?? .92 * cast.h) * k) }, uDeep: { value: .3 * (o.h ?? cast.h) / 1.7 } };
  const cut = K.depthMat(VS, DEPTH_FS); cut.uniforms = { ...K.U, ...own() };
  const quad = new T.BufferGeometry(); quad.setAttribute('aQ', new T.BufferAttribute(new Float32Array([0, 0, 1, 0, 1, 1, 0, 1]), 2)); quad.setIndex([0, 1, 2, 0, 2, 3]);
  const mesh = add(quad, front, cut), seen = new WeakMap(), to = new T.Vector3();
  if (o.contact !== false) { const m = K.mat(FOOT_VS, FOOT_FS, { dream: '', transparent: true, depthWrite: false, blending: T.CustomBlending, blendSrc: T.SrcAlphaFactor, blendDst: T.OneMinusSrcAlphaFactor, blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.OneFactor, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }); m.uniforms = { ...K.U, uFoot: foot, uSize: { value: new T.Vector2(.34, .24).multiplyScalar((o.h ?? cast.h) / 1.6) } }; add(quad, m, null, { renderOrder: 4 }); }

  mesh.onBeforeRender = (_r, _s, cam) => {
    const sun = cam.isOrthographicCamera, q = (sun ? cut : front).uniforms, now = performance.now();
    if (sun) to.copy(K.U.uSun.value); else to.copy(cam.position).sub(at);
    const up = to.y - .55 * (o.h ?? cast.h), flat = Math.hypot(to.x, to.z) || 1e-3, side = Math.atan2(to.x, to.z) * DEG - yaw;
    const s = sun ? { cur: pick(side), t: -1e9 } : seen.get(cam) || {}; if (!sun && !s.cur) { s.cur = s.old = pick(side); s.t = s.ct = -1e9; s.near = 0; seen.set(cam, s); }
    if (!sun && !holds(s.cur, side, 4)) { s.old = s.cur; s.cur = pick(side); s.t = still ? -1e9 : now; }
    to.y = 0; to.normalize(); const a = sun ? 0 : Math.max(-.3, Math.min(.55, Math.atan2(up, flat) * lean)), c = Math.cos(a), d = Math.sin(a);
    q.uRt.value.set(to.z, 0, -to.x); q.uUpv.value.set(-to.x * d, c, -to.z * d); q.uTo.value.set(to.x * c, d, to.z * c); q.uAt.value.copy(at).add(s.cur.shift);
    const b = [...s.cur.box], grow = v => { b[0] = Math.min(b[0], v.box[0]); b[1] = Math.min(b[1], v.box[1]); b[2] = Math.max(b[2], v.box[2]); b[3] = Math.max(b[3], v.box[3]); };
    q.uRA.value.fromArray(s.cur.box); q.uTA.value.fromArray(s.cur.tex);
    if (!sun) {
      const f = Math.min(1, (now - s.t) / 170); q.uMx.value.x = 1 - f; if (f < 1) grow(s.old); q.uRB.value.fromArray(s.old.box); q.uTB.value.fromArray(s.old.tex);
      // a larger drawing takes over when the camera comes close
      const near = views.find(v => v.close && v.lo === s.cur.lo && v.hi === s.cur.hi), tall = o.h ?? cast.h, off = Math.max(0, cam.position.y - at.y - tall, at.y - cam.position.y), dense = 1 / (K.U.uPx.value * Math.hypot(flat, off)), want = near && dense > s.cur.fine * (s.near ? 1.475 : 1.826) ? 1 : 0;
      if (want !== s.near) { s.near = want; s.ct = still ? -1e9 : now; } const g = Math.min(1, (now - s.ct) / 170); q.uMx.value.y = near ? (s.near ? g : 1 - g) : 0; if (near) { q.uRC.value.fromArray(near.box); q.uTC.value.fromArray(near.tex); grow(near); }
      q.uBreath.value.x = still ? 0 : .0042 * k * cast.h / 1.6 * Math.sin(K.U.uT.value * 1.55); q.uSw.value.forEach((v, i) => { const w = !still && s.cur.sway[i]; w ? v.set(...w) : v.set(0, 0, 0, 0); });
    }
    q.uBox.value.fromArray(b); (sun ? cut : front).uniformsNeedUpdate = true;
  };
  const ready = Promise.all([image(cast.art, true, true), image(cast.form, false, false)]).then(([a, f]) => { tex.uArt.value = a; tex.uForm.value = f; });
  return { name: o.name || cast.name, h: o.h ?? cast.h, cast, mesh, ready, views: sides, at, get yaw() { return yaw / DEG; }, turn(a) { yaw = a * DEG; }, side: cam => Math.atan2(cam.position.x - at.x, cam.position.z - at.z) * DEG - yaw, now: cam => sides.indexOf(seen.get(cam)?.cur) };
}
