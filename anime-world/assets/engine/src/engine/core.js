// Anime background renderer: cel light with hue-shifted shadows, painted surfaces, haze, bloom. Colours are display-referred on purpose.
import * as T from 'three'; import { RAMP, TONE, GLIT } from './tone.js';
T.ColorManagement.enabled = false;
export const hex = h => { const n = parseInt(h.slice(1), 16); return [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]; };
const V = h => new T.Vector3(...(typeof h === 'string' ? hex(h) : h));
export const LOOKS = {
  day: { az: 105, el: 36, lit: [1.16, 1.175, 1.195], shade: [.52, .585, .78], lift: [.02, .035, .085], term: [1.06, .93, .92], skyB: '#9cc8ff', gndB: '#c9c4b4', haze0: '#b4d0f2', haze1: '#e6f3fd', haze: .0021,
    sky: ['#fafdff', '#c6e9fb', '#7ac4f6', '#4a8fe4'], cl: ['#8aa8e2', '#b6cdf2', '#ecf4ff', [1.14, 1.16, 1.20]], sunC: '#f7fbff', glow: .30, eve: 0, grade: [.955, 1.0, 1.065], sat: .86, burn: .80, vig: .08, bloom: .56, ray: .64, rayC: [.93, .975, 1.0], para: .06 },
  evening: { az: 98, el: 13, lit: [1.27, 1.07, .92], shade: [.55, .52, .76], lift: [.08, .055, .135], term: [1.12, .78, .74], skyB: '#8f96d8', gndB: '#e0a070', haze0: '#c79fc0', haze1: '#f6cfae', haze: .0024,
    sky: ['#ffe3ae', '#f7bfa2', '#9d9ed4', '#4a5fae'], cl: ['#7470ac', '#b18bb6', '#f2ad9c', '#ffe6b8'], sunC: '#ffd890', glow: .55, eve: 1, grade: [.985, .985, 1.04], sat: .96, burn: .55, vig: .14, bloom: .85, ray: .62, rayC: [1.0, .86, .68], para: .08 },
  // approved on the banyan lane. shaded: a sunny day mostly under trees or between walls. sunset: very low sun, honey-white light, lilac shade. night: moonlight, deep blue, a few warm lamps
  night: { az: 128, el: 42, lit: [.64, .79, 1.08], shade: [.265, .325, .51], lift: [.02, .035, .085], term: [.92, .98, 1.12], skyB: '#425596', gndB: '#3c4066', haze0: '#3a4c86', haze1: '#6076b2', haze: .0024, env: [.13, .20, .42],
    sky: ['#7489c4', '#4660a6', '#26397e', '#121b4a'], dreamSky: ['#4c64a8', '#34498e', '#1e2f72', '#0f1740'], cl: ['#25336a', '#374a84', '#5a6fae', '#93a8da'], sunC: '#d9e4ff', glow: .10, eve: 1, grade: [.96, 1, 1.05], sat: .78, burn: .45, vig: .16, bloom: .85, ray: .30, rayC: [.74, .86, 1], para: .015, stars: 1, flare: .10, windows: .8, lamps: [3.4, 2.5, 1.5] },
  // rain and snow reuse the recipe and were checked by measurement only
  rain: { az: 105, el: 52, lit: [.90, .935, .985], shade: [.66, .72, .86], lift: [.02, .03, .06], term: [1.0, .99, .99], skyB: '#a9b8cc', gndB: '#a8a8ac', haze0: '#a9b8ca', haze1: '#cfd9e3', haze: .0052,
    sky: ['#dbe3ea', '#c3ced9', '#a9b8c9', '#93a5ba'], cl: ['#8f9fb4', '#a5b4c6', '#c0ccd8', '#dae2ea'], sunC: '#dfe7ee', glow: .10, eve: 0, grade: [.97, 1.0, 1.04], sat: .80, burn: .25, vig: .10, bloom: .42, ray: .05, rayC: [.93, .97, 1.0], para: .04, over: 1, disc: 0, flare: 0, weather: 'rain' },
  snow: { az: 105, el: 34, lit: [1.02, 1.05, 1.11], shade: [.62, .70, .92], lift: [.02, .035, .08], term: [1.02, .97, .97], skyB: '#b4c8ea', gndB: '#c4cbd8', haze0: '#bccbe2', haze1: '#e4ebf4', haze: .0044,
    sky: ['#eef2f8', '#d6e0ee', '#b9cae2', '#9db3d4'], cl: ['#9dafcc', '#b9c8de', '#d6e0ee', '#f1f5fb'], sunC: '#f3f7fc', glow: .18, eve: 0, grade: [.96, 1.0, 1.05], sat: .84, burn: .55, vig: .08, bloom: .52, ray: .18, rayC: [.93, .97, 1.0], para: .05, over: .75, disc: 0, flare: .2, snow: 1, weather: 'snow' } };
LOOKS.shaded = { ...LOOKS.day, el: 52, shade: [.63, .71, .87], lift: [.04, .06, .105], sat: .80, burn: .90, bloom: .62 };
LOOKS.sunset = { ...LOOKS.evening, lit: [1.41, 1.15, .92], shade: [.70, .67, .85], lift: [.06, .045, .10], term: [1.10, .80, .74], skyB: '#a9a6e0', gndB: '#eab894', haze0: '#cdb0cc', haze1: '#ffdcbc', env: [1, .86, 1.1],
  sky: ['#ffdf9e', '#ffbf98', '#b8a0da', '#7a8ed0'], cl: ['#8d86c0', '#c99fc0', '#ffb59c', [1.06, .92, .76]], sunC: '#ffd694', glow: .34, flare: .32, grade: [1, .985, 1.02], sat: .92, burn: .78, bloom: .70, ray: .70, rayC: [1, .85, .64], para: .04, vig: .10, windows: .5 };
export const U = {}; const u = (n, v) => (U[n] = { value: v });
u('uSun', new T.Vector3()); for (const k of ['uLit', 'uShade', 'uLift', 'uTerm', 'uSkyB', 'uGndB', 'uHaze0', 'uHaze1', 'uS0', 'uS1', 'uS2', 'uS3', 'uC0', 'uC1', 'uC2', 'uC3', 'uSunC']) u(k, new T.Vector3());
u('uHazeK', .002); u('uGlow', .2); u('uEve', 0); u('uT', 0); u('uShN', null); u('uShF', null); u('uShNM', new T.Matrix4()); u('uShFM', new T.Matrix4()); u('uBrush', null); u('uAtlas', null); u('uLeaf', null); u('uCL', null); u('uCA', null); u('uPx', .001); u('uTouch', new T.Vector4(0, -99, 0, 0)); u('uBlink', 0); u('uNoise', null); u('uRamp', RAMP.map(V)); u('uGT', .05); u('uStar', 0); u('uOver', 0); u('uSnow', 0); u('uDisc', 1); u('uEnv', new T.Vector3(1, 1, 1)); u('uWin', .01); u('uKnee', 0); u('uCT', 0); u('uCAmt', 1); u('uDirt', new T.Vector3(.78, .66, .55)); u('uLN', 0); u('uLP', Array.from({ length: 8 }, () => new T.Vector4())); u('uLC', Array.from({ length: 8 }, () => new T.Vector3()));
// dream fade: distance to the nearest surface the reference shows (grid, then directions beyond it), the sky alone, (on, sweep in metres, reach, slack), the reference cameras
u('uCovT', null); u('uCovO', new T.Vector3()); u('uCovS', new T.Vector3(1, 1, 1)); u('uSkyT', null); u('uDream', new T.Vector4(0, 0, 1, .55)); u('uFarT', null); u('uFarC', new T.Vector4()); u('uEyeN', 0); u('uEye', Array.from({ length: 12 }, () => new T.Vector3()));

// ---- procedural painted textures
const cnv = (w, h = w) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
let sd = 7; export const rnd = (a = 1, b) => { sd = (sd * 16807) % 2147483647; const r = sd / 2147483647; return b === undefined ? r * a : a + r * (b - a); }; export const seed = s => { sd = s; };
function strokes(S, n, l0, l1, w0, w1, tilt) { const c = cnv(S), g = c.getContext('2d'); g.fillStyle = '#808080'; g.fillRect(0, 0, S, S); g.lineCap = 'round';
  for (let i = 0; i < n; i++) { const x = rnd(S), y = rnd(S), a = tilt + rnd(-.9, .9), l = rnd(l0, l1), v = rnd(256) | 0; g.strokeStyle = `rgba(${v},${v},${v},${rnd(.12, .5)})`; g.lineWidth = rnd(w0, w1); const dx = Math.cos(a) * l, dy = Math.sin(a) * l, bx = rnd(-l, l) * .2, by = rnd(-l, l) * .2;
    for (const ox of [-S, 0, S]) for (const oy of [-S, 0, S]) { if (x + ox < -l - w1 || x + ox > S + l + w1 || y + oy < -l - w1 || y + oy > S + l + w1) continue; g.beginPath(); g.moveTo(x + ox - dx / 2, y + oy - dy / 2); g.quadraticCurveTo(x + ox + bx, y + oy + by, x + ox + dx / 2, y + oy + dy / 2); g.stroke(); } }
  return g.getImageData(0, 0, S, S).data; }
export function brushTexture() { const S = 512, a = strokes(S, 900, 60, 150, 22, 60, .3), b = strokes(S, 5200, 14, 44, 4, 12, .2), d = strokes(S, 200, 90, 200, 80, 150, 0), e = strokes(S, 26000, 1, 3, 1, 3, 0), o = new Uint8Array(S * S * 4);
  const norm = (x) => { let m = 0, v = 0; for (let i = 0; i < x.length; i += 4) m += x[i]; m /= x.length / 4; for (let i = 0; i < x.length; i += 4) v += (x[i] - m) ** 2; v = Math.sqrt(v / (x.length / 4)); return i => Math.max(0, Math.min(255, 128 + (x[i] - m) / v * 46)); };
  const f = [norm(a), norm(b), norm(d), norm(e)]; for (let i = 0; i < S * S; i++) for (let k = 0; k < 4; k++) o[i * 4 + k] = f[k](i * 4);
  const t = new T.DataTexture(o, S, S); t.wrapS = t.wrapT = T.RepeatWrapping; t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true; return t; }
// leaf atlas 4x4: R leaf tone, G edge/vein, A shape. cells: 0,1 broadleaf 2 cedar 3 big leaf 4 fine bush 5 far clump 6 lily 7 cosmos 8 plume 9 weed
export function leafTexture() { const S = 256, c = cnv(1024), g = c.getContext('2d');
  const leaf = (x, y, l, w, a, v) => { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = `rgb(${v},${Math.min(255, v + 25)},0)`; g.beginPath(); g.moveTo(-l / 2, 0); g.quadraticCurveTo(-l * .1, -w, l / 2, 0); g.quadraticCurveTo(-l * .1, w, -l / 2, 0); g.fill(); g.restore(); };
  const cell = (i, f) => { g.save(); g.beginPath(); g.rect((i % 4) * S, (i >> 2) * S, S, S); g.clip(); g.translate((i % 4) * S + S / 2, (i >> 2) * S + S / 2); f(); g.restore(); };
  const clump = (n, R, l0, l1, w, droop = 0) => () => { for (let i = 0; i < n; i++) { const a = rnd(6.283), r = R * Math.pow(rnd(), .62), l = rnd(l0, l1); leaf(Math.cos(a) * r, Math.sin(a) * r * .86, l, l * w, a * .5 + rnd(-1.1, 1.1) + droop, 70 + rnd(170) | 0); } };
  cell(0, clump(74, 98, 34, 58, .36)); cell(1, clump(90, 100, 28, 48, .34)); cell(3, clump(30, 88, 58, 88, .40)); cell(4, clump(170, 104, 16, 30, .42)); cell(5, clump(240, 106, 14, 34, .5));
  cell(2, () => { for (let k = 0; k < 16; k++) { const x0 = rnd(-70, 70), y0 = rnd(-80, 30), L = rnd(60, 100), a = 1.57 + x0 * .006 + rnd(-.25, .25); for (let i = 0; i < 26; i++) { const t = i / 26, x = x0 + Math.cos(a) * L * t, y = y0 + Math.sin(a) * L * t; leaf(x, y, 30 * (1.1 - t), 4, a + (i % 2 ? .7 : -.7), 80 + rnd(150) | 0); } } });
  cell(6, () => { g.lineCap = 'round'; for (let k = 0; k < 7; k++) { const a = -2.9 + k * .44; for (let j = -1; j <= 1; j++) { g.strokeStyle = `rgb(${rnd(120, 255) | 0},200,0)`; g.lineWidth = 9; g.beginPath(); g.moveTo(0, 10); const aa = a + j * .13; g.bezierCurveTo(Math.cos(aa) * 60, 10 + Math.sin(aa) * 70, Math.cos(aa) * 100, Math.sin(aa) * 80 - 6, Math.cos(aa) * 88, Math.sin(aa) * 52 + 22); g.stroke(); }
      g.strokeStyle = 'rgb(250,255,0)'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, 8); g.bezierCurveTo(Math.cos(a) * 60, 20 + Math.sin(a) * 40, Math.cos(a) * 118, Math.sin(a) * 60, Math.cos(a + .1) * 120, Math.sin(a) * 100 - 14); g.stroke(); } });
  cell(7, () => { for (let k = 0; k < 8; k++) { g.save(); g.rotate(k * Math.PI / 4); g.fillStyle = `rgb(${rnd(150, 245) | 0},220,0)`; g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(-46, -40, -40, -104, -14, -104); g.lineTo(0, -96); g.lineTo(14, -104); g.bezierCurveTo(40, -104, 46, -40, 0, 0); g.fill(); g.restore(); } g.fillStyle = 'rgb(255,0,0)'; g.beginPath(); g.arc(0, 0, 20, 0, 7); g.fill(); });
  cell(8, () => { g.lineCap = 'round'; for (let k = 0; k < 90; k++) { const t = rnd(), x = 0, y = 90 - t * 190, a = -1.57 + rnd(-.75, .75), l = rnd(22, 46) * (1.15 - t * .6); g.strokeStyle = `rgb(${rnd(120, 255) | 0},180,0)`; g.lineWidth = rnd(3, 6); g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a) * l * .6, y + Math.sin(a) * l, x + Math.cos(a) * l * 1.3, y + Math.sin(a) * l * .8); g.stroke(); } });
  cell(9, () => { for (let k = 0; k < 13; k++) { const a = -1.57 + rnd(-1.2, 1.2); leaf(Math.cos(a) * 46, 70 + Math.sin(a) * 60, rnd(100, 150), 13, a, 80 + rnd(160) | 0); } });
  const t = new T.CanvasTexture(c); t.generateMipmaps = true; t.minFilter = T.LinearMipmapLinearFilter; t.anisotropy = 4; t.premultiplyAlpha = false; t.flipY = false; return t; }

export const COMMON = `
uniform vec3 uSun,uLit,uShade,uLift,uTerm,uSkyB,uGndB,uHaze0,uHaze1; uniform vec3 uEnv; uniform float uT,uEve,uWin,uHazeK,uPx,uBlink,uSnow; uniform sampler2D uBrush; uniform vec4 uTouch;
`;
export const FRAG = `
layout(location=0) out vec4 oC; layout(location=1) out vec4 oN; layout(location=2) out vec4 oV;
uniform highp sampler3D uCovT; uniform sampler2D uSkyT; uniform highp sampler2D uFarT; uniform vec3 uCovO,uCovS,uEye[12]; uniform vec4 uDream,uFarC; uniform int uEyeN;
uniform highp sampler2DShadow uShN,uShF; uniform mat4 uShNM,uShFM;
uniform vec4 uLP[8]; uniform vec3 uLC[8]; uniform int uLN; uniform float uKnee;
vec3 lampAt(vec3 P,vec3 N){vec3 s=vec3(0);for(int i=0;i<uLN;i++){vec3 d=uLP[i].xyz-P;float l=length(d),k=max(0.,1.-l/uLP[i].w);s+=uLC[i]*k*k*(.35+.65*max(dot(N,d/max(l,1e-3)),0.));}return s/(1.+uKnee*max(s.r,max(s.g,s.b)));}
float shTap(int w,vec3 s){return w==0?texture(uShN,s):texture(uShF,s);}
float shadowAt(vec3 P,vec3 N,float bias){vec3 s=(uShNM*vec4(P+N*bias,1.)).xyz*.5+.5;int w=0;float px=1./4096.;
 if(any(lessThan(s.xy,vec2(.004)))||any(greaterThan(s.xy,vec2(.996)))){s=(uShFM*vec4(P+N*bias*5.,1.)).xyz*.5+.5;w=1;px=1./2048.;if(any(lessThan(s.xy,vec2(.004)))||any(greaterThan(s.xy,vec2(.996))))return 1.;}
 s.z-=w==0?.00035:.0012; float r=shTap(w,s)*.28;r+=.18*(shTap(w,s+vec3(px*1.3,px*.4,0))+shTap(w,s+vec3(-px*.4,px*1.3,0))+shTap(w,s+vec3(-px*1.3,-px*.4,0))+shTap(w,s+vec3(px*.4,-px*1.3,0)));return r;}
vec2 dom(vec3 P,vec3 N){vec3 a=abs(N);return a.y>.62?P.xz:(a.x>a.z?P.zy:P.xy);}
vec3 anime(vec3 alb,vec3 N,float ao,float wob,float sh){float nl=dot(N,uSun)+wob;float m=smoothstep(.0,.10,nl)*smoothstep(.25,.75,sh);
 vec3 lit=alb*uLit*mix(.88,1.05,smoothstep(.06,.72,nl));
 vec3 shd=alb*uShade+uLift*(.35+.65*dot(alb,vec3(.333)));shd+=alb*uSkyB*(max(N.y,0.)*.13)+alb*uGndB*(max(-N.y,0.)*.16+.03);
 vec3 c=mix(shd,lit,m);float e=m*(1.-m)*4.;c=mix(c,c*uTerm,e*.6);return c*mix(vec3(.60,.55,.76),vec3(1.),ao);}
vec3 hazeC(vec3 c,vec3 P){float d=distance(P,cameraPosition);float f=1.-exp(-pow(d*uHazeK,1.3));vec3 h=mix(uHaze0,uHaze1,smoothstep(80.,700.,d));return mix(c,h,min(f,.9));}
`;
// 1 = the reference shows this place, 0 = it never did. Brush noise keeps the edge loose; N (when side is 1) fades faces turned away from every reference camera.
const DREAM = `
#ifndef CEL
#define CEL 0. // 1 = drawn person, keeps the colours of the drawing in the final grade
#endif
float covAt(vec3 P,vec3 N,float side){vec3 q=(P-uCovO)/uCovS,k=clamp(q,.004,.996);float o=length((q-k)*uCovS),d=texture(uCovT,k).r+o;
 if(o>0.&&uFarC.w>.5){vec3 r=P-uFarC.xyz;float R=length(r);d=min(d,texture(uFarT,vec2(atan(r.x,-r.z)/6.2831853,asin(clamp(r.y/R,-1.,1.))/3.1415927)+.5).r*R+max(0.,6.-o));}
 vec2 w=vec2(P.x+.55*P.y,P.z-.65*P.y);float n=texture(uBrush,w*.047).b*.6+texture(uBrush,w*.16+.4).r*.4;
 float l=1e9,f=-1.;for(int i=0;i<uEyeN;i++){vec3 e=uEye[i]-P;float m=length(e);l=min(l,m);f=max(f,dot(N,e/max(m,.01)));}d+=side*1.7*(1.-smoothstep(-.45,-.04,f));
 float band=1.7+.055*l;return 1.-smoothstep(0.,1.,max((d-uDream.w-uDream.y)*clamp(.15+1.7*n,.45,1.7),0.)/(band*uDream.z));}
float keep(vec3 P,float cv){if(cv>.5)return 1.;if(cv<.004)return 0.;vec2 w=vec2(P.x+.55*P.y,P.z-.65*P.y);float n=texture(uBrush,w*.55).g*.65+texture(uBrush,w*1.9+.3).r*.35;
 return clamp((smoothstep(0.,.46,cv)*1.36-clamp((n-.5)*1.5+.5,.04,.96))/.36,0.,1.);}
void fade(float cv,float al,bool cut){if(cv<.999){vec3 s=texelFetch(uSkyT,ivec2(gl_FragCoord.xy),0).rgb;oC.rgb=mix(s,oC.rgb,pow(cv,1.4));if(cut)oC.a*=al;else oC.a=mix(1.,oC.a,cv);oN.a=oN.a>.6?mix(.65,oN.a,smoothstep(.55,1.,cv)):oN.a*cv;}oV=vec4(cv,CEL,0.,1.);}
`;
const VIEWN = `vec3 vn(vec3 N){return normalize((viewMatrix*vec4(N,0.)).xyz)*.5+.5;}`;
export const mat = (vs, fs, { dream = /in vec3 vP/.test(fs) ? 'point' : '', ...o } = {}) => { const m = new T.ShaderMaterial({ glslVersion: T.GLSL3, uniforms: U, vertexShader: COMMON + vs, fragmentShader: COMMON + FRAG + VIEWN + fs, side: T.DoubleSide, ...o });
  const soft = !!o.alphaToCoverage, wrap = dream ? DREAM + `void main(){float cv=1.,al=1.;if(uDream.x>.5){cv=covAt(vP,${dream === 'solid' ? 'normalize(gl_FrontFacing?vN:-vN),1.' : 'vec3(0,1,0),0.'});al=keep(vP,cv);if(al<${soft ? '.02' : '.2+.6*fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))))'})discard;}main0();fade(cv,al,${soft});}` : 'void main(){main0();oV=vec4(0);}';
  m.onBeforeCompile = q => { q.fragmentShader = q.fragmentShader.replace('void main(){', 'void main0(){') + '\n' + wrap; }; m.customProgramCacheKey = () => 'dream-' + dream + soft; return m; };
export const depthMat = (vs, fs = 'void main(){}', o = {}) => new T.ShaderMaterial({ glslVersion: T.GLSL3, uniforms: U, vertexShader: '#define SHADOW\n' + COMMON + vs, fragmentShader: COMMON + 'uniform sampler2D uLeaf; out vec4 oC;\n' + fs, side: T.DoubleSide, colorWrite: false, ...o });

// ---- solid world material: one shader, pattern chosen per vertex by aX.x
export const SOLID_VS = `in vec3 aCol; in vec2 aUV; in vec4 aX; out vec3 vP,vN,vC; out vec2 vU; flat out float vK; out vec3 vX;
void main(){vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;vN=mat3(modelMatrix)*normal;vC=aCol;vU=aUV;vK=aX.x;vX=aX.yzw;
 if(aX.x>12.5&&aX.x<13.5){float s=sin(uT*2.4+position.x*3.+position.z*2.)*.10*aUV.y+sin(uT*1.3+position.x*1.3)*.08*aUV.y;w.z+=s;w.x+=s*.4;vP=w.xyz;}
 gl_Position=projectionMatrix*viewMatrix*w;}`;
const SOLID_FS = `uniform sampler2D uAtlas; uniform vec3 uS0,uS1,uS2,uS3; in vec3 vP,vN,vC; in vec2 vU; flat in float vK; in vec3 vX;
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
vec2 h2(vec2 p){return vec2(h1(p),h1(p+17.7));}
vec3 vor(vec2 p){vec2 i=floor(p),f=p-i;float a=9.,b=9.;vec2 id=i;for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++){vec2 g=vec2(x,y);vec2 r=g+.12+.76*h2(i+g)-f;float d=dot(r,r);if(d<a){b=a;a=d;id=i+g;}else if(d<b)b=d;}return vec3(sqrt(b)-sqrt(a),h1(id+3.1),h1(id+9.7));}
float ln(float x,float w){float f=fwidth(x);return 1.-smoothstep(w,w+max(f,1e-4)*1.2,abs(x));}
vec3 skyc(float y){y=max(y,0.);return y<.2?mix(uS0,uS1,y/.2):y<.5?mix(uS1,uS2,(y-.2)/.3):mix(uS2,uS3,(y-.5)/.5);}
void main(){vec3 N=normalize(vN);if(!gl_FrontFacing)N=-N;vec3 V=normalize(cameraPosition-vP);int k=int(vK+.5);vec3 c=vC;float ao=vX.x,line=vX.y,em=vX.z,wob=0.;if(uEnv.r<.5&&k!=10&&em<.6)em=0.;vec2 q=dom(vP,N);float D=distance(vP,cameraPosition);
 vec4 b1=texture(uBrush,q*.11),b2=texture(uBrush,q*.63+.37);float tw=(b1.r-.5)*.20+(b2.g-.5)*.13;vec3 dp1=dFdx(vP),dp2=dFdy(vP);vec2 du1=dFdx(vU),du2=dFdy(vU);vec3 Tg=dp1*du2.y-dp2*du1.y;Tg=dot(Tg,Tg)>1e-14?normalize(Tg):vec3(1,0,0);float fw=max(length(du1),length(du2));wob=(b2.g-.5)*.10;
 bool lamp=false;
 if(k==1){float u=vU.x/.265,vv=vU.y/.235;vec2 id=floor(vec2(u,vv));float x=fract(u)-.5,y=fract(vv);float fd=1.-smoothstep(.05,.16,fw);float sl=cos(x*6.283)*.75*fd;N=normalize(N+Tg*sl*.8);c*=1.+(h1(id)-.5)*.16;c*=1.-.34*(1.-smoothstep(.0,.16,y))*fd;c*=1.-.28*smoothstep(.36,.5,abs(x))*fd;c+=vec3(.10,.11,.14)*smoothstep(.80,.96,y)*(1.-smoothstep(.1,.3,abs(x+.12)))*fd;c=mix(c,c*vec3(.92,1.02,.86),smoothstep(.55,.8,b1.b)*.5);}
 else if(k==2){float u=vU.x/.17;float id=floor(u);float x=fract(u);float fd=1.-smoothstep(.04,.15,fw);float g=texture(uBrush,vec2(vU.x*2.6,vU.y*.16+id*.37)).g;c*=1.+(h1(vec2(id,3.))-.5)*.20+(g-.5)*.34;c*=1.-.5*(1.-smoothstep(.03,.09,min(x,1.-x)))*fd;}
 else if(k==3){float st=texture(uBrush,vec2(vU.x*.5,vU.y*.07)).r;c*=1.-.10*smoothstep(.5,.85,st);c=mix(c,c*vec3(.84,.82,.80),(1.-smoothstep(.0,.55,vU.y))*(.35+.5*b2.r));}
 else if(k==4){float st=texture(uBrush,vec2(q.x*1.3,q.y*.10)).g;c*=1.-.20*smoothstep(.52,.85,st);tw*=1.3;c*=1.-.05*step(.78,b2.a);}
 else if(k==5){float u=vU.x/.10;float fd=1.-smoothstep(.2,.7,fwidth(u));N=normalize(N+Tg*cos(u*6.283)*.55*fd);float r=texture(uBrush,vU*.21+.2).r;c=mix(c,vec3(.68,.43,.32),smoothstep(.60,.80,r)*.65);}
 else if(k==6){vec2 p=vU/vec2(.46,.33);p.x+=.5*mod(floor(p.y),2.);vec2 id=floor(p);vec2 f=fract(p);vec2 e=min(f,1.-f)*vec2(.46,.33);float ed=min(e.x,e.y)+(b2.g-.5)*.02;float fd=1.-smoothstep(.06,.25,fw);c*=1.+(h1(id)-.5)*.30;c=mix(c,c*vec3(1.05,.98,.9),h1(id+5.));c*=1.-.52*(1.-smoothstep(.008,.03,ed))*fd;N=normalize(N+(vec3(h1(id+1.),h1(id+2.),h1(id+3.))-.5)*.5);c=mix(c,vec3(.52,.60,.36),smoothstep(.56,.78,b1.r+.18*vU.y)*.55);}
 else if(k==7){float w=vU.x;c*=1.-.07*exp(-pow((abs(w)-.85)/.35,2.));float pt=step(.64,texture(uBrush,vU*vec2(.10,.035)+.13).b);c*=1.-.06*pt;vec3 vo=vor(vU*vec2(.9,.55)+b1.rg*.7);float ck=(1.-smoothstep(.0,.018+D*.0008,vo.x))*step(.45,vo.y)*smoothstep(.45,.62,b1.b+.05);c*=1.-.36*ck*(1.-smoothstep(16.,40.,D));c*=1.+(texture(uBrush,vP.xz*2.3).a-.5)*.13*(1.-smoothstep(6.,24.,D));
  float el=ln(abs(w)-1.80,.055);float wr=smoothstep(.28,.52,texture(uBrush,vP.xz*.8).g+.10);c=mix(c,vec3(.97,.96,.95),el*wr*.85);c=mix(c,vec3(.70,.70,.56),smoothstep(1.86,2.12,abs(w)+(b2.r-.5)*.4)*.7);}
 else if(k==8){vec3 vo=vor(vP.xz*(abs(N.y)>.5?9.:7.)+vP.y*4.);float fd=1.-smoothstep(10.,34.,D);c*=1.+((vo.y-.5)*.55-.35*(1.-smoothstep(.0,.16,vo.x)))*fd;c=mix(c,c*vec3(1.08,.95,.88),vo.z*.6);}
 else if(k==9||k==15){vec4 t=texture(uAtlas,vU);if(t.a<.4)discard;c=k==15?mix(c,t.rgb,.82*smoothstep(.22,.5,texture(uBrush,vP.xz*.8).g+.06)*t.a):t.rgb;if(k==15&&t.r<.5)discard;tw*=.4;}
 else if(k==10){vec3 R=reflect(-V,N);float y=R.y;vec3 sk=skyc(clamp(y,0.,1.));float tr=smoothstep(.02,.30,y+(b1.r-.5)*.35);vec3 rf=mix(vec3(.36,.44,.47)*uEnv,sk,tr);float fr=.38+.55*pow(1.-max(dot(N,V),0.),3.);c=mix(c*vec3(.55,.58,.78)*uEnv,rf,fr);float dg=fract((vU.x+vU.y*.7)*.55);c+=vec3(.16,.18,.20)*uEnv*smoothstep(.60,.63,dg)*(1.-smoothstep(.76,.79,dg));if(uEve>.5&&em>uWin){c=mix(vec3(1.,.80,.45),vec3(1.05,.90,.62),b1.r);c*=.95+.2*smoothstep(0.,1.,vU.y*.4);}lamp=true;}
 else if(k==11){vec2 w=vP.xz;float r=texture(uBrush,w*vec2(.9,.30)+vec2(0,uT*.05)).g-.5;vec3 R=reflect(-V,normalize(vec3(r*.18,1.,r*.12)));vec3 sk=skyc(clamp(R.y,0.,1.));float fr=.45+.5*pow(1.-max(V.y,0.),3.);c=mix(c,sk,fr);c+=vec3(.25)*smoothstep(.20,.26,r);float s=shadowAt(vP,vec3(0,1,0),.02);c*=mix(vec3(.72,.74,.90),vec3(1.),s);lamp=true;}
 else if(k==12){vec2 g=abs(fract(vU/vec2(.30,.36))-.5);float gr=max(smoothstep(.44,.465,g.x),smoothstep(.44,.465,g.y));c=mix(c,vec3(.55,.42,.34),gr*(1.-smoothstep(.02,.09,fw)));if(uEve>.5){c*=vec3(1.18,.98,.68);lamp=true;}}
 else if(k==14){float s=fract((vU.y+vU.x*.6)/.42);float a=smoothstep(.0,fwidth(s)*1.5+.001,s-.5);c=mix(vec3(.97,.80,.24),vec3(.24,.23,.32),a);}
 c*=1.+tw;c=mix(c,c*vec3(1.05,1.,.93),clamp(b1.g*1.4-.3,0.,1.)*.5);
 if(uSnow>0.&&!lamp&&k!=9&&k!=13&&k!=15)c=mix(c,vec3(.95,.97,1.),uSnow*smoothstep(.42,.72,N.y+(b2.r-.5)*.35));
 vec3 o; if(lamp)o=c*mix(vec3(.7,.66,.85),vec3(1.),ao);else{float sh=shadowAt(vP+(b2.rgb-.5)*.05,N,.035);if(k==13){float bk=max(dot(-N,uSun),0.);o=anime(c,N,ao,wob,sh);o=mix(o,c*uLit*.96,bk*.6*sh);}else o=anime(c,N,ao,wob,sh);
  if(uLN>0)o+=c*lampAt(vP,N);
  if(em>.01&&k!=10)o=mix(o,vC*1.02,k==9?0.:min(em,1.));if(k==9&&em>.01)o=mix(o,c*(1.02+.25*uEve),em);
  float rim=pow(1.-max(dot(N,V),0.),4.)*max(dot(N,uSun)+.3,0.);o+=uLit*rim*.10*sh;}
 o=hazeC(o,vP);oC=vec4(o,1.);oN=vec4(vn(N),(k==10?uEve>.5&&em>uWin:em>.01)?1.:line*.5*(1.-smoothstep(25.,90.,D)));}`;
export const solid = () => mat(SOLID_VS, SOLID_FS, { alphaToCoverage: true, dream: 'solid' }); export const solidDepth = () => depthMat(SOLID_VS);

// ---- leaf cards
const LEAF_VS = `in vec4 iPos,iNor,iCol; out vec2 vU; out vec3 vP,vN,vC; flat out vec4 vI; out float vA;
void main(){float cell=floor(iCol.w),rn=fract(iCol.w);vec3 C=iPos.xyz;float s=iPos.w;
#ifdef SHADOW
 vec3 f=uSun;
#else
 vec3 f=normalize(cameraPosition-C);
#endif
 vec3 r=normalize(cross(vec3(0,1,0),f)),up=cross(f,r);float up1=(cell>5.5)?1.:0.;float a=(1.-up1)*(rn*6.283)+up1*(rn-.5)*.5+(cell==2.?(rn-.5)*.6-rn*6.283:0.);
 float ph=dot(C,vec3(.35,.2,.27));float w=sin(uT*1.7+ph)*.6+sin(uT*2.9+ph*2.3)*.4;a+=w*.07;vec2 p=position.xy;vec2 q=vec2(p.x*cos(a)-p.y*sin(a),p.x*sin(a)+p.y*cos(a));
 vec3 W=C+(r*q.x+up*q.y)*s;W+=vec3(-.8,.1,.3)*w*(up1>.5?.05:.035)*min(s*2.,1.);if(up1>.5)W+=vec3(-1.,0.,.25)*w*.03*(C.y);
 vP=W;vN=iNor.xyz;vA=iNor.w;vC=iCol.rgb;vU=(vec2(mod(cell,4.),floor(cell/4.))+vec2(p.x+.5,.5-p.y)*.98+.01)*.25;vI=vec4(C,rn);gl_Position=projectionMatrix*viewMatrix*vec4(W,1.);}`;
const LEAF_FS = `uniform sampler2D uLeaf; in vec2 vU; in vec3 vP,vN,vC; flat in vec4 vI; in float vA;
void main(){vec4 t=texture(uLeaf,vU);vec2 dx=dFdx(vU)*1024.,dy=dFdy(vU)*1024.;float mip=max(0.,.5*log2(max(dot(dx,dx),dot(dy,dy))));float a=t.a*(1.+mip*.28);float cov=clamp((a-.5)/max(fwidth(a),.002)+.5,0.,1.);if(cov<.03)discard;
 vec3 V=normalize(cameraPosition-vP);float lf=t.r/max(t.a,.3);vec3 N=normalize(vN+(vec3(lf,fract(lf*7.3),fract(lf*3.7))-.5)*.55);
 float sh=shadowAt(mix(vI.xyz,vP,.65),normalize(vN),.42);float nl=dot(N,uSun);
 vec3 al=vC*(.86+.26*lf);if(uSnow>0.)al=mix(al,vec3(.95,.97,1.),uSnow*smoothstep(-.1,.75,vN.y)*.85);float m=smoothstep(-.02,.10,nl)*smoothstep(.2,.7,sh);
 vec3 dk=al*uShade*vec3(.86,.96,1.14)+uLift*vec3(.7,.95,1.35);vec3 md=al*uLit*.86;vec3 hi=al*uLit*vec3(1.16,1.12,.96)+vec3(.05,.045,.0);
 vec3 c=mix(dk,md,m);c=mix(c,hi,smoothstep(.42,.60,nl+(lf-.5)*.35)*m);c=mix(c*vec3(.74,.76,.94),c,clamp(vA+.25*m,0.,1.));
 float bl=pow(max(dot(-V,uSun),0.),3.);c+=al*vec3(.55,.60,.12)*uEnv*bl*(.35+.65*sh)*.8;float e=m*(1.-m)*4.;c=mix(c,c*uTerm,e*.35);
 if(vU.y>.5&&vU.x<.5&&vU.x>.25&&t.r>.98&&t.g<.1&&vU.y<.5)c=vec3(1.,.8,.3);
 if(uLN>0)c+=al*lampAt(vP,N);
 c=hazeC(c,vP);oC=vec4(c,cov);oN=vec4(vn(N),0.);}`;
export const leafMat = () => mat(LEAF_VS, LEAF_FS, { alphaToCoverage: true, dream: 'leaf' }); export const leafDepth = () => depthMat(LEAF_VS, 'in vec2 vU;in vec3 vP,vN,vC;flat in vec4 vI;in float vA;void main(){if(texture(uLeaf,vU).a<.5)discard;oC=vec4(1);}');

// ---- blades (grass and rice): instance = pos,height | yaw,bend,tone,kind
const WIND = `float gust(vec2 p){float g=texture(uBrush,p*.0085+vec2(uT*.020,-uT*.006)).b*.65+texture(uBrush,p*.021+vec2(uT*.045,-uT*.012)).r*.35;return smoothstep(.40,.72,g);}`;
const BLADE_VS = `in vec4 iPos,iPar; in vec3 iCol; in vec4 aB,aT; out vec3 vP,vC; out float vH,vG,vK;` + WIND + `
void main(){float yaw=iPar.x+aB.x,h=iPos.w*aB.z,t=position.y;vec3 R=iPos.xyz;float g=gust(R.xz);vec2 d=vec2(cos(yaw),sin(yaw));float bend=(iPar.y+aB.w)*(.7+.5*fract(iPar.x*3.7));
 vec3 side=vec3(-d.y,0,d.x);float dist=distance(R,cameraPosition);float wd=max(iPar.w*.5,uPx*dist*.75)*position.x*2.;
 vec3 P=R+vec3(d.x,0,d.y)*aB.y;float cv=t*t;P+=vec3(d.x,0,d.y)*bend*h*cv;P.y+=h*(t-bend*bend*.35*cv);
 float fl=sin(uT*3.1+R.x*1.1+R.z*.8+aB.x)*.5+.5;P+=vec3(-.92,-.25,.38)*h*cv*(.10+.42*g+.07*fl);
 vec2 td=P.xz-uTouch.xz;float tl=length(td);P.xz+=td/max(tl,.05)*(1.-smoothstep(.1,1.1,tl))*uTouch.w*h*t*.9;
 P+=side*wd*mix(1.,position.z,1.);vP=P;vC=mix(iCol,aT.rgb,aT.a);vH=t;vG=g;vK=iPar.z;gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);}`;
const BLADE_FS = `in vec3 vP,vC; in float vH,vG,vK;
void main(){vec3 V=normalize(cameraPosition-vP);float sh=shadowAt(vP,vec3(0,1,0),.06);vec3 al=vC*(.84+.27*vK);al=mix(al,al*vec3(.90,.99,.94),fract(vK*7.3)*.7);
 float m=smoothstep(.25,.7,sh);vec3 lit=al*uLit*mix(.60,1.10,smoothstep(.05,.95,vH));lit*=.95+vG*.20*vH;vec3 dk=al*uShade*vec3(.90,.98,1.10)*mix(.82,1.04,vH)+uLift*vec3(.7,.9,1.2);
 vec3 c=mix(dk,lit,m*smoothstep(.0,.42,vH+.12));float bl=pow(max(dot(-V,uSun),0.),3.);c+=al*vec3(.5,.5,.1)*uEnv*bl*vH*m*.7;if(uLN>0)c+=al*lampAt(vP,vec3(0,1,0));
 c=hazeC(c,vP);oC=vec4(c,1.);oN=vec4(vn(vec3(0,1,0)),0.);}`;
export const bladeMat = () => mat(BLADE_VS, BLADE_FS);

// ---- terrain: aM = grass, dirt, rice canopy, hill shade
const TER_VS = `in vec4 aM; in vec3 aCol; out vec3 vP,vN,vC; out vec4 vM;` + `void main(){vP=position;vN=normal;vM=aM;vC=aCol;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`;
const TER_FS = `uniform vec3 uDirt; in vec3 vP,vN,vC; in vec4 vM;` + WIND + TONE + GLIT + `
void main(){vec3 N=normalize(vN);float D=distance(vP,cameraPosition);vec4 b1=texture(uBrush,vP.xz*.045),b2=texture(uBrush,vP.xz*.31+.3),b3=texture(uBrush,vP.xz*1.7);
 vec3 c=vC;c*=1.+(b1.r-.5)*.26+(b2.g-.5)*.22+(b3.g-.5)*.14*(1.-smoothstep(8.,40.,D));c=mix(c,c*vec3(1.10,1.03,.80),smoothstep(.45,.75,b1.b)*.7);
 c=mix(c,uDirt*(1.+(b3.a-.5)*.2+(b2.g-.5)*.2),smoothstep(.35,.65,vM.y+(b2.r-.5)*.5));
 float ao=1.;
 if(vM.z>.02){float r=vP.x/.62;float rw=.5+.5*cos(r*6.283);float fd=1.-smoothstep(.15,.6,fwidth(r));float g=gust(vP.xz);vec3 rc=vC*(1.+(b2.g-.5)*.26+(b1.r-.5)*.18);rc*=1.-.16*(1.-rw)*fd;rc=mix(rc*.95,rc*vec3(1.14,1.11,1.0),g);rc*=1.-.10*smoothstep(.55,.75,b3.g);c=mix(c,rc,vM.z);ao=mix(.62,1.,smoothstep(12.,46.,D));}
 float sh=shadowAt(vP+vec3(b2.r-.5,0.,b2.g-.5)*.12,N,.08);if(uSnow>0.)c=mix(c,vec3(.95,.97,1.),uSnow*smoothstep(.30,.62,N.y+(b2.r-.5)*.3));vec3 lp=uLN>0?lampAt(vP,N):vec3(0);vec3 o=anime(c,N,ao,(b2.g-.5)*.14,sh)+c*lp;
 float gw=(1.-vM.z)*(1.-smoothstep(.35,.65,vM.y+(b2.r-.5)*.5))*(1.-uSnow);
 if(gw>.004){vec2 p=vP.xz;float v=gtone(p,dot(N,uSun)-uSun.y,D)-vM.w-.06*(1.-smoothstep(10.,34.,D))-.13*smoothstep(.12,.42,vM.y);
  v+=(texture(uNoise,p*vec2(1.7,.55)).g-.5)*.20*exp(-D*.02)+(texture(uNoise,vec2(p.x*.9+p.y*.35,p.y*2.4)*.55).r-.5)*.20*exp(-D*.012);vec3 rv=ramp(v);o=mix(o,grassLit(rv,smoothstep(.25,.7,sh))+rv*lp,gw);}
 o=hazeC(o,vP);oC=vec4(o,1.-gw);oN=vec4(vn(N),0.);}`;
export const terrainMat = () => mat(TER_VS, TER_FS, { dream: 'solid' }); export const terrainDepth = () => depthMat(TER_VS);

// ---- far mountains, sky, wires
export const mountMat = () => mat(`in vec4 aM; out vec3 vP,vN; out vec4 vM; void main(){vP=position;vN=normal;vM=aM;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,
  `in vec3 vP,vN; in vec4 vM; void main(){vec3 N=normalize(vN);float az=atan(vP.x,-vP.z);vec4 b=texture(uBrush,vec2(az*5.+vM.x*.3,vP.y*.006)),b2=texture(uBrush,vec2(az*19.,vP.y*.024));N=normalize(N+vec3(b.r-.5,b2.g-.5,b.g-.5)*.9);float nl=dot(N,uSun);float m=smoothstep(.12,.34,nl);
  vec3 al=mix(vec3(.50,.66,.42),vec3(.42,.60,.52),vM.x*.5);al=mix(al,vec3(.93,.96,1.),uSnow*.8);vec3 li=al*uLit*1.05,dk=al*uShade+uLift;vec3 c=mix(dk,li,m);float f=vM.y;vec3 h=mix(uHaze0*vec3(.80,.88,.98),uHaze1,vM.z*.55);c=mix(c,h,f);c=mix(c,uHaze1,(1.-smoothstep(.0,.55,vM.w))*.55);oC=vec4(c,1.);oN=vec4(vn(N),0.);}`);
export const skyMat = () => mat(`out vec3 vD; void main(){vD=position;vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position=p.xyww;}`,
  `uniform vec3 uS0,uS1,uS2,uS3,uC0,uC1,uC2,uC3,uSunC; uniform float uGlow,uStar,uOver,uDisc,uCT,uCAmt; uniform sampler2D uCL,uCA; in vec3 vD;
 void main(){vec3 d=normalize(vD);float el=asin(clamp(d.y,-1.,1.))*57.2958,lo=uDream.x>.5&&el<0.?1.:0.;if(lo>.5){el=-el;d.y=-d.y;}float az=atan(d.x,-d.z)/6.2831853;float e=max(el,0.);
 vec3 c=mix(uS0,uS1,smoothstep(0.,11.,e));c=mix(c,uS2,smoothstep(7.,30.,e));c=mix(c,uS3,smoothstep(24.,72.,e));
 float sd=max(dot(d,uSun),0.);c=mix(c,uSunC,uGlow*pow(sd,5.)+.55*pow(sd,60.));c+=uSunC*smoothstep(.99955,.99985,sd)*.8*uDisc;
 if(uStar>0.){vec2 g=vec2(az*420.*cos(el/57.2958),el*1.17);vec2 id=floor(g);vec3 h=fract(vec3(id.xyx)*vec3(.1031,.1030,.0973));h+=dot(h,h.yzx+33.33);h=fract((h.xxy+h.yzz)*h.zyx);float r=length(fract(g)-.2-.6*h.xy);c+=vec3(.85,.90,1.)*step(.80,h.z)*(1.-smoothstep(.03,.05+.09*h.x,r))*smoothstep(6.,24.,e)*uStar*(.5+.5*h.y);}
 vec2 w=vec2(az*3.2+d.y*.55,d.y*1.25-az*1.2);float ci=texture(uBrush,w*vec2(.55,2.1)+vec2(uT*.0003,0.)).r*.6+texture(uBrush,w*vec2(1.9,6.2)).g*.4;float cw=smoothstep(.54,.78,ci)*smoothstep(12.,30.,e)*(1.-smoothstep(62.,84.,e));c=mix(c,mix(uC2,uC3,.6),cw*.42*uCAmt);
 if(uOver>0.){float n=texture(uBrush,w*vec2(.45,1.1)).b*.6+texture(uBrush,w*vec2(1.2,2.8)).r*.4;c=mix(c,mix(uC1,uC2,smoothstep(.36,.64,n)),uOver*.55*smoothstep(2.,16.,e));}
 vec2 uv=vec2(fract(az+.5+uT*.0000045+uCT),(el+1.)/67.);if(uv.y>0.&&uv.y<1.){float a=textureLod(uCA,uv,0.).r;float l=textureLod(uCL,uv,0.).r;a=smoothstep(.22,.62,a);vec3 k=mix(uC0,uC1,smoothstep(.04,.24,l));k=mix(k,uC2,smoothstep(.30,.46,l));k=mix(k,uC3,smoothstep(.52,.72,l));k=mix(k,mix(uS0,uS1,.35),.62*exp(-e/5.5));k=mix(k,uSunC,pow(sd,6.)*.25);c=mix(c,k,a*.97*uCAmt*(1.-uOver*.8));}
 if(lo>.5)c=mix(c,mix(uS0,uS1,smoothstep(0.,26.,el)),.55*smoothstep(0.,9.,el));
 if(el<0.)c=mix(uHaze1,uHaze0,clamp(-el/12.,0.,1.));oC=vec4(c,1.);oN=vec4(.5,.5,1.,0.);}`, { depthWrite: false, side: T.BackSide });
export const wireMat = () => mat(`in vec3 aDir; in vec2 aS; out vec3 vP; void main(){vP=position;vec4 a=viewMatrix*vec4(position,1.);vec4 b=viewMatrix*vec4(position+aDir*.1,1.);vec2 t=normalize(b.xy/-b.z-a.xy/-a.z+1e-6);float w=max(aS.y,uPx*-a.z*.62);a.xy+=vec2(-t.y,t.x)*aS.x*w;gl_Position=projectionMatrix*a;}`,
  `in vec3 vP; void main(){float D=distance(vP,cameraPosition);vec3 c=mix(vec3(.25,.25,.36),vec3(.45,.48,.62),smoothstep(12.,60.,D));c=hazeC(c,vP);oC=vec4(c,1.);oN=vec4(.5,.5,1.,0.);}`);

// ---- pipeline
export class Pipeline {
  constructor(r) { this.r = r; this.cam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1); this.q = new T.Mesh(new T.BufferGeometry().setAttribute('position', new T.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3))); this.q.frustumCulled = false; this.qs = new T.Scene(); this.qs.add(this.q);
    const fs = (f, un) => new T.ShaderMaterial({ glslVersion: T.GLSL3, uniforms: un, vertexShader: 'out vec2 v;void main(){v=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: 'in vec2 v;layout(location=0) out vec4 o;\n' + f, depthTest: false, depthWrite: false }); const t = () => ({ value: null });
    // brush strokes for grass only: anisotropic Kuwahara along the smoothed structure tensor; pixels with alpha 1 pass through and never bleed in
    this.mT = fs('uniform sampler2D a;uniform vec2 px;vec3 s(float x,float y){return min(texture(a,v+vec2(x,y)*px).rgb,vec3(1.5));}void main(){vec3 A=s(-1.,-1.),B=s(0.,-1.),C=s(1.,-1.),D=s(-1.,0.),F=s(1.,0.),G=s(-1.,1.),H=s(0.,1.),I=s(1.,1.),x=(C+2.*F+I-A-2.*D-G)*.25,y=(G+2.*H+I-A-2.*B-C)*.25;o=vec4(dot(x,x),dot(y,y),dot(x,y),1.);}', { a: t(), px: { value: new T.Vector2() } });
    this.mG = fs('uniform sampler2D a;uniform vec2 px;void main(){vec4 s=vec4(0);float w=0.;for(int i=-4;i<=4;i++){float k=exp(-float(i*i)/8.);s+=texture(a,v+px*float(i))*k;w+=k;}o=s/w;}', { a: t(), px: { value: new T.Vector2() } });
    this.mO = fs(`uniform sampler2D a,tn;uniform vec2 px;uniform float rad;
void main(){vec4 s0=texture(a,v);o=vec4(s0.rgb,1.);float mk=1.-smoothstep(.0,.9,s0.a);if(mk<.02)return;
 vec3 t=texture(tn,v).rgb;float q=sqrt(max(0.,(t.x-t.y)*(t.x-t.y)+4.*t.z*t.z)),l1=.5*(t.x+t.y+q),l2=.5*(t.x+t.y-q);vec2 e=vec2(l1-t.x,-t.z);e=dot(e,e)>1e-9?normalize(e):vec2(.28,.96);float A=l1+l2>1e-5?(l1-l2)/(l1+l2):0.;
 float ra=rad*clamp(1.+A*.9,1.,1.9),rb=rad*clamp(1./(1.+A*.9),.5,1.);vec2 ex=e*ra*px,ey=vec2(-e.y,e.x)*rb*px;vec3 c0=min(s0.rgb,vec3(1.5));vec4 c[24];
 for(int i=0;i<24;i++){int k=i/3,j=i-k*3;float g=(float(k)+(j==1?.0:j==0?-.22:.22))*.785398,r=j==1?.92:j==0?.42:.68;vec4 q=texture(a,v+ex*cos(g)*r+ey*sin(g)*r);c[i]=vec4(min(q.rgb,vec3(1.5)),(1.-smoothstep(.2,.9,q.a))*(j==1?.55:j==0?1.:.8));}
 vec4 u=vec4(0);for(int k=0;k<8;k++){vec4 m=vec4(c0,1.)*.5;vec3 s=c0*c0*.5;for(int j=0;j<5;j++){vec4 q=c[j<3?k*3+j:j==3?((k+1)%8)*3:((k+7)%8)*3+2];q.a*=j<3?1.:.45;m+=vec4(q.rgb*q.a,q.a);s+=q.rgb*q.rgb*q.a;}
  vec3 n=m.rgb/m.a,vr=abs(s/m.a-n*n);float w=min(1.,m.a-.45)/(1.+pow(700.*(vr.r+vr.g+vr.b),3.));u+=vec4(n*w,w);}
 if(u.w>1e-6)o.rgb=mix(s0.rgb,u.rgb/u.w,mk*.88);}`, { a: t(), tn: t(), px: { value: new T.Vector2() }, rad: { value: 2.4 } });
    this.mB = fs('uniform sampler2D a,n;uniform vec2 px;uniform float ek;void main(){vec4 s=vec4(0);float em=0.;for(int i=-1;i<=1;i+=2)for(int j=-1;j<=1;j+=2){vec2 u=v+vec2(i,j)*px;s+=texture(a,u);em+=smoothstep(.7,.95,texture(n,u).a);}s*=.25;em*=.25;float l=max(s.r,max(s.g,s.b));float k=smoothstep(.90,1.22,l)+em*ek;o=vec4(min(s.rgb,vec3(1.6))*min(k,1.),1.);}', { a: t(), n: t(), ek: { value: .2 }, px: { value: new T.Vector2() } });
    this.mD = fs('uniform sampler2D a;uniform vec2 px;void main(){vec3 s=texture(a,v).rgb*.25;for(int i=0;i<4;i++){float q=float(i)*1.5708+.6;s+=texture(a,v+vec2(cos(q),sin(q))*px*1.8).rgb*.125;s+=texture(a,v+vec2(cos(q+.785),sin(q+.785))*px*3.2).rgb*.0625;}o=vec4(s,1.);}', { a: t(), px: { value: new T.Vector2() } });
    this.mA = fs(`uniform sampler2D d,n;uniform vec2 px;uniform mat4 ip;uniform float pr;vec3 vp(vec2 u){float z=texture(d,u).r;vec4 p=ip*vec4(vec3(u,z)*2.-1.,1.);return p.xyz/p.w;}
void main(){vec3 P=vp(v);if(-P.z>70.){o=vec4(1);return;}vec3 N=texture(n,v).xyz*2.-1.;float an=6.283*fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))));float s=0.;for(int i=0;i<12;i++){float f=(float(i)+.5)/12.;float a=an+float(i)*2.4;float r=.55*f;vec2 u=v+vec2(cos(a),sin(a))*r*pr/-P.z*vec2(px.x/px.y,1.);vec3 Q=vp(u)-P;float l=length(Q);s+=max(dot(Q/max(l,1e-3),N)-.12,0.)*(1.-smoothstep(.35,.95,l));}o=vec4(vec3(clamp(1.-s/12.*2.3,0.,1.)),1.);}`, { d: t(), n: t(), px: { value: new T.Vector2() }, ip: { value: new T.Matrix4() }, pr: { value: 1 } });
    this.mV = fs(`uniform highp sampler2DShadow sh;uniform sampler2D d,br,cv;uniform mat4 ip,iv,sm;uniform vec3 cp,sd;uniform float tm,dr;
void main(){float z=texture(d,v).r;vec4 p=ip*vec4(vec3(v,z)*2.-1.,1.);vec3 r=(iv*vec4(p.xyz/p.w,1.)).xyz-cp;float D=length(r);r/=D;float K=texture(cv,v).r,M=mix(64.,min(D,64.),K);
 float j=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584)))),s=0.;for(int i=0;i<20;i++){vec3 q=(sm*vec4(cp+r*M*(float(i)+j)/20.,1.)).xyz*.5+.5;s+=any(lessThan(q.xy,vec2(.004)))||any(greaterThan(q.xy,vec2(.996)))?1.:texture(sh,vec3(q.xy,q.z-.0006));}s=mix(s/20.,.55,(1.-K)*dr)*(1.-.72*exp(-M/20.))*smoothstep(1.,6.,M);
 vec3 e1=normalize(cross(sd,vec3(0,1,0))),e2=cross(sd,e1);vec2 q=vec2(dot(r,e1),dot(r,e2));float a=atan(q.x,q.y)*.1591549,mu=dot(r,sd);
 float w=textureLod(br,vec2(a*9.,.31+tm*.0040),2.).b*.6+textureLod(br,vec2(a*11.,.77-tm*.0055),2.).r*.4;float k=smoothstep(.43,.68,w);
 float f=smoothstep(.12,.50,length(q))*mix(.50,1.,smoothstep(-.80,.35,mu));o=vec4(s*f*(.08+.92*k),0.,0.,1.);}`, { sh: t(), d: t(), br: t(), cv: t(), dr: { value: 0 }, ip: { value: new T.Matrix4() }, iv: { value: new T.Matrix4() }, sm: { value: new T.Matrix4() }, cp: { value: new T.Vector3() }, sd: { value: new T.Vector3() }, tm: { value: 0 } });
    this.mC = fs(`uniform sampler2D a,n,d,ao,b0,b1,b2,b3,ry,cv;uniform vec3 rc,sd,cp;uniform vec4 fx;uniform mat4 ip,iv;uniform vec2 px;uniform float near,far,bl,ink,vig,tm;uniform vec3 gr;uniform vec4 sun;
float lz(vec2 u){float z=texture(d,u).r;return near*far/(far-z*(far-near));}
void main(){vec3 c=texture(a,v).rgb;vec4 n0=texture(n,v);float z=lz(v);float e=0.;
 for(int i=0;i<4;i++){vec2 u=v+vec2(i==0?1.:i==1?-1.:0.,i==2?1.:i==3?-1.:0.)*px*1.0;vec4 m=texture(n,u);float zz=lz(u);float fl=max(n0.a>.6?.6:n0.a*2.,m.a>.6?.6:m.a*2.);e=max(e,fl*max(smoothstep(.22,.55,length(m.xyz-n0.xyz)),smoothstep(.03,.09,(zz-z)/z)));}
 float A=0.;for(int i=0;i<4;i++)A+=texture(ao,v+(vec2(i&1,i>>1)-.5)*px*4.).r;float K=texture(cv,v).r;A=mix(1.,A*.25,K);c*=mix(vec3(.58,.52,.74),vec3(1.),A);
 c=mix(c,c*vec3(.46,.41,.56),e*ink*K);
 float mx=max(c.r,max(c.g,c.b));float ch=texture(cv,v).g;c=mix(c,mx*mix(vec3(1.),rc,.35),smoothstep(.84,1.34,mx)*fx.y*(1.-.75*ch));
 vec3 g3=vec3(0);vec2 b3p=.5/vec2(textureSize(b3,0));for(int i=0;i<4;i++)g3+=texture(b3,v+(vec2(i&1,i>>1)*2.-1.)*b3p).rgb*.25;
 vec3 g=texture(b0,v).rgb*.40+texture(b1,v).rgb*.34+texture(b2,v).rgb*.36+g3*.34;g=mix(g,dot(g,vec3(.3,.59,.11))*rc,.45);c=1.-(1.-min(c,1.))*(1.-min(g*bl*.62,1.));
 vec4 vq=ip*vec4(v*2.-1.,1.,1.);vec3 rd=normalize((iv*vec4(vq.xyz/vq.w,1.)).xyz-cp);float pf=smoothstep(-.70,.55,dot(rd,sd));float sk=1.-K;
 c=1.-(1.-c)*(1.-min(rc*(texture(ry,v).r*fx.z*mix(1.,.85,sk)+pf*pf*fx.w),1.));
 if(sun.z>0.){vec2 q=(v-sun.xy)*vec2(px.y/px.x,1.);float l=length(q);c+=gr*vec3(1.,.90,.70)*sun.z*(.20*exp(-l*2.2)+.10*exp(-l*7.));}
 float L=dot(c,vec3(.3,.59,.11));c=mix(vec3(L),c,mix(fx.x,max(fx.x,1.),ch));c=mix(c,smoothstep(0.,1.,c),.14);c=mix(c,vec3(.23,.22,.38),.16*(1.-smoothstep(.0,.30,L)));c*=mix(gr,vec3(1.),smoothstep(.70,1.,L));vec2 w=v-.5;c*=1.-vig*dot(w,w);
 float r=fract(sin(dot(gl_FragCoord.xy+floor(tm*12.)*7.,vec2(12.9898,78.233)))*43758.5453);c+=(r-.5)*.006;o=vec4(c,1.);}`, { a: t(), n: t(), d: t(), ao: t(), cv: t(), b0: t(), b1: t(), b2: t(), b3: t(), ry: t(), rc: { value: new T.Vector3() }, sd: { value: new T.Vector3() }, cp: { value: new T.Vector3() }, fx: { value: new T.Vector4() }, ip: { value: new T.Matrix4() }, iv: { value: new T.Matrix4() }, px: { value: new T.Vector2() }, near: { value: .1 }, far: { value: 100 }, bl: { value: .5 }, ink: { value: .5 }, vig: { value: .22 }, tm: { value: 0 }, gr: { value: new T.Vector3(1, 1, 1) }, sun: { value: new T.Vector4() } });
    const sh = s => { const d = new T.DepthTexture(s, s, T.UnsignedIntType); d.compareFunction = T.LessEqualCompare; d.minFilter = d.magFilter = T.LinearFilter; return new T.WebGLRenderTarget(s, s, { depthTexture: d }); };
    this.sN = sh(4096); this.sF = sh(2048); U.uShN.value = this.sN.depthTexture; U.uShF.value = this.sF.depthTexture; this.cN = new T.OrthographicCamera(-44, 44, 44, -44, 1, 260); this.cF = new T.OrthographicCamera(-190, 190, 190, -190, 1, 900); }
  focus = { near: [-2, -14], far: [0, -60] }; // centres (x, z) of the sharp 88 m and the soft 380 m shadow areas
  size(w, h) { this.w = w; this.h = h; for (const k of ['rt', 'rS', 'rO', 'g0', 'g1', 'h0', 'h1', 'h2', 'ha', 't0', 't1', 't2', 'v0', 'v1']) this[k]?.dispose(); const d = new T.DepthTexture(w, h); this.rt = new T.WebGLRenderTarget(w, h, { count: 3, type: T.HalfFloatType, samples: 4, depthTexture: d }); this.rt.textures[1].type = this.rt.textures[2].type = T.UnsignedByteType;
    const m = s => new T.WebGLRenderTarget(Math.max(2, w >> s), Math.max(2, h >> s), { type: T.HalfFloatType, depthBuffer: false }); this.rO = m(0); this.rS = m(0); this.g0 = m(1); this.g1 = m(1); this.h0 = m(1); this.t0 = m(2); this.h1 = m(3); this.t1 = m(4); this.h2 = m(5); this.t2 = m(6); this.v0 = m(2); this.v1 = m(2); this.ha = new T.WebGLRenderTarget(w >> 1, h >> 1, { depthBuffer: false }); }
  shadows(scene, dyn) { const F = this.focus, c = new T.Vector3(F.near[0], F.near[2] || 0, F.near[1]), list = []; for (const [cam, D, ctr] of [[this.cN, 110, c], [this.cF, 420, new T.Vector3(F.far[0], 0, F.far[1])]]) { cam.position.copy(ctr).addScaledVector(U.uSun.value, D); cam.up.set(0, 1, 0); cam.lookAt(ctr); cam.updateMatrixWorld(); cam.updateProjectionMatrix(); }
    scene.traverse(o => { if (o.isMesh) { list.push([o, o.material, o.visible]); if (o.userData.sm) o.material = o.userData.sm; else o.visible = false; } }); const r = this.r; for (const [cam, rt, m] of [[this.cN, this.sN, U.uShNM], [this.cF, this.sF, U.uShFM]]) { if (dyn && rt === this.sF) continue; U.uShN.value = U.uShF.value = null; r.setRenderTarget(rt); r.clear(); r.render(scene, cam); m.value.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); }
    U.uShN.value = this.sN.depthTexture; U.uShF.value = this.sF.depthTexture; for (const [o, m, v] of list) { o.material = m; o.visible = v; } r.setRenderTarget(null); }
  pass(m, rt) { this.q.material = m; this.r.setRenderTarget(rt); this.r.render(this.qs, this.cam); }
  render(scene, cam, look, t) { const r = this.r, px = (m, a) => { m.uniforms.a.value = a.texture; m.uniforms.px.value.set(1 / a.width, 1 / a.height); }; if (U.uDream.value.x) { r.setRenderTarget(this.rS); r.render(this.sky, cam); } U.uSkyT.value = this.rS.texture; r.setRenderTarget(this.rt); r.clear(); r.render(scene, cam); px(this.mT, this.rt); this.pass(this.mT, this.g0); const G = this.mG.uniforms, O = this.mO.uniforms; G.a.value = this.g0.texture; G.px.value.set(1 / this.g0.width, 0); this.pass(this.mG, this.g1); G.a.value = this.g1.texture; G.px.value.set(0, 1 / this.g0.height); this.pass(this.mG, this.g0);
    px(this.mO, this.rt); O.tn.value = this.g0.texture; O.rad.value = 1.55 * r.getPixelRatio(); this.pass(this.mO, this.rO); px(this.mB, this.rO); this.mB.uniforms.n.value = this.rt.textures[1]; this.mB.uniforms.ek.value = look.eve ? .8 : .16; this.pass(this.mB, this.h0); px(this.mD, this.h0); this.pass(this.mD, this.t0); px(this.mD, this.t0); this.pass(this.mD, this.h1); px(this.mD, this.h1); this.pass(this.mD, this.t1); px(this.mD, this.t1); this.pass(this.mD, this.h2); px(this.mD, this.h2); this.pass(this.mD, this.t2);
    const V = this.mV.uniforms; V.sh.value = this.sN.depthTexture; V.d.value = this.rt.depthTexture; V.cv.value = this.rt.textures[2]; V.dr.value = U.uDream.value.x; V.br.value = U.uBrush.value; V.ip.value.copy(cam.projectionMatrixInverse); V.iv.value.copy(cam.matrixWorld); V.sm.value.copy(U.uShNM.value); V.cp.value.copy(cam.position); V.sd.value.copy(U.uSun.value); V.tm.value = t; this.pass(this.mV, this.v0); px(this.mD, this.v0); this.pass(this.mD, this.v1);
    const A = this.mA.uniforms; A.d.value = this.rt.depthTexture; A.n.value = this.rt.textures[1]; A.px.value.set(1 / this.w, 1 / this.h); A.ip.value.copy(cam.projectionMatrixInverse); A.pr.value = cam.projectionMatrix.elements[5] * .5; this.pass(this.mA, this.ha);
    const C = this.mC.uniforms; C.a.value = this.rO.texture; C.n.value = this.rt.textures[1]; C.d.value = this.rt.depthTexture; C.ao.value = this.ha.texture; C.cv.value = this.rt.textures[2]; C.b0.value = this.t0.texture; C.b1.value = this.t1.texture; C.b2.value = this.h2.texture; C.b3.value = this.t2.texture; C.ry.value = this.v1.texture; C.rc.value.set(...look.rayC); C.sd.value.copy(U.uSun.value); C.cp.value.copy(cam.position); C.fx.value.set(look.sat, look.burn, look.ray, look.para); C.ip.value.copy(cam.projectionMatrixInverse); C.iv.value.copy(cam.matrixWorld); C.vig.value = look.vig; C.px.value.set(1 / this.w, 1 / this.h); C.near.value = cam.near; C.far.value = cam.far; C.bl.value = look.bloom; C.gr.value.set(...look.grade); C.tm.value = t;
    const s = U.uSun.value.clone().multiplyScalar(1000).add(cam.position).project(cam), f = new T.Vector3(); cam.getWorldDirection(f); const fd = f.dot(U.uSun.value); C.sun.value.set(s.x * .5 + .5, s.y * .5 + .5, fd > .2 ? Math.min(1, (fd - .2) * 1.4) * (look.eve ? 1.3 : .9) * (look.flare ?? 1) : 0, 0); this.pass(this.mC, null); }
}
export function applyLook(L) { const az = L.az * Math.PI / 180, el = L.el * Math.PI / 180; U.uSun.value.set(Math.sin(az) * Math.cos(el), Math.sin(el), -Math.cos(az) * Math.cos(el)); const s = (k, v) => U[k].value.copy(V(v)); s('uLit', L.lit); s('uShade', L.shade); s('uLift', L.lift); s('uTerm', L.term); s('uSkyB', L.skyB); s('uGndB', L.gndB); s('uHaze0', L.haze0); s('uHaze1', L.haze1); s('uSunC', L.sunC); L.sky.forEach((c, i) => s('uS' + i, c)); L.cl.forEach((c, i) => s('uC' + i, c)); U.uHazeK.value = L.haze; U.uGlow.value = L.glow; U.uEve.value = L.eve; U.uStar.value = L.stars || 0; U.uOver.value = L.over || 0; U.uSnow.value = L.snow || 0; U.uDisc.value = L.disc ?? 1; U.uEnv.value.set(...(L.env || [1, 1, 1])); U.uWin.value = L.windows ?? .01; U.uKnee.value = L.lamps ? .6 : 0; }
