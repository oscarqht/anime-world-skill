// Shared grass tone: the terrain and the blades both sample this, which is why the clumps melt into the ground.
import * as T from 'three';
export const RAMP = ['#3c613a', '#517c3d', '#729843', '#94b046', '#b2c250', '#cdd35f', '#e6e083'];

export function noiseTexture(N = 512) { // tileable value noise: R broad drifts, G tufts
  const hs = (x, y) => { let n = Math.imul(x, 374761393) + Math.imul(y, 668265263); n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
  const tn = (x, y, p, s) => { const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g), i1 = (i + 1) % p, j1 = (j + 1) % p, a = s * 131, b = s * 57; return (hs(i + a, j + b) * (1 - u) + hs(i1 + a, j + b) * u) * (1 - v) + (hs(i + a, j1 + b) * (1 - u) + hs(i1 + a, j1 + b) * u) * v; };
  const d = new Uint8Array(N * N * 4); for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const x = i / N, y = j / N; let a = 0, b = 0, w = .5, p = 4; for (let o = 0; o < 6; o++) { a += w * tn(x * p, y * p, p, o); b += w * tn(x * p * 2, y * p * 2, p * 2, o + 9); w *= .5; p *= 2; } const o = (j * N + i) * 4; d[o] = a * 255; d[o + 1] = b * 255; d[o + 3] = 255; }
  const t = new T.DataTexture(d, N, N); t.wrapS = t.wrapT = T.RepeatWrapping; t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t; }

const OFF = [56, 94]; // noise origin, picked so every view gets a mix of light and shaded patches
// d = distance to the eye, nl = slope light relative to flat ground
export const TONE = `uniform sampler2D uNoise; uniform vec3 uRamp[7]; uniform float uGT;
vec4 nz(vec2 p,float s,float d){return textureLod(uNoise,p/s,max(0.,log2(d*uPx*512./s)));}
vec3 ramp(float v){v=clamp(v,0.,.9999)*6.;int i=int(v);return mix(uRamp[i],uRamp[i+1],smoothstep(.15,.85,fract(v)));}
float curve(float v){float k=clamp(v,0.,1.);v=mix(v,k*k*(3.-2.*k),.40);return v>.66?.66+(v-.66)*.55:v;}
float gtone(vec2 p,float nl,float d){p+=vec2(${OFF.map(v => v.toFixed(1))});float a=nz(p*vec2(.7,1.25),58.,d).r,b=nz(p*vec2(.75,1.2),13.,d).g-.5,c=nz(p,3.1,d).g-.5;vec2 sd=normalize(uSun.xz);float t0=nz(p,4.7,d).g,t1=nz(p+sd*.42,4.7,d).g;
 return curve(.60+uGT+clamp(nl,-.4,.4)*1.1+(a-.5)*1.1+(smoothstep(.40,.58,a)-.5)*.20+b*1.10+c*.34+(t0-t1)*1.25);}
`;
export const GLIT = `vec3 grassLit(vec3 al,float m){return mix(al*uShade*vec3(1.02,1.10,.84)+uLift*vec3(.5,.75,.55),al*uLit*.90,m);}
`;
// the same raw field in JS, sampled from the texture data, so blades do not repeat the noise lookups per vertex. Keep in step with gtone.
export function toneField(tex, az) { const { data: D, width: N } = tex.image, sx = Math.sin(az * Math.PI / 180), sz = -Math.cos(az * Math.PI / 180), st = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  const at = (x, y, s, c) => { x = x / s * N - .5; y = y / s * N - .5; const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, M = N - 1, q = (a, b) => D[((b & M) * N + (a & M)) * 4 + c]; return ((q(i, j) * (1 - f) + q(i + 1, j) * f) * (1 - g) + (q(i, j + 1) * (1 - f) + q(i + 1, j + 1) * f) * g) / 255; };
  return (x, z) => { x += OFF[0]; z += OFF[1]; const a = at(x * .7, z * 1.25, 58, 0), t0 = at(x, z, 4.7, 1); return { v: .60 + (a - .5) * 1.1 + (st(.40, .58, a) - .5) * .20 + (at(x * .75, z * 1.2, 13, 1) - .5) * 1.10 + (at(x, z, 3.1, 1) - .5) * .34 + (t0 - at(x + sx * .42, z + sz * .42, 4.7, 1)) * 1.25, clump: st(.32, .68, t0), fine: at(x, z, 1.1, 0) - .5 }; }; }
