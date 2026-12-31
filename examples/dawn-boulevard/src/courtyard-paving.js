import { fbm, sm } from './engine/land.js';

const pavementFragment = `
float waterPatch(vec2 p, vec2 at, vec2 r, float grain) {
  vec2 q = (p - at) / r;
  float shape = (dot(q,q) - .83) + grain;
  return 1. - smoothstep(-.10, .15, shape);
}
`;

const cementDetail = `
 float paved = smoothstep(.52,.86,vM.y);
 vec2 p = vP.xz;
 float large = texture(uBrush, p * vec2(.080,.117) + .42).g;
 float mids = texture(uBrush, p * vec2(.73,.57) + .1).r;
 float grit = texture(uBrush, p * 6.1).a;
 float moss = smoothstep(.60,.77,large*.78 + mids*.30);
 vec3 pavement = mix(vec3(.735,.770,.815), vec3(.870,.895,.930), smoothstep(.31,.73,large));
 pavement *= 1. + (mids-.5)*.10 + (grit-.5)*.11;
 pavement = mix(pavement, vec3(.62,.72,.56)*( .82 + mids*.30 ), moss*.30);

 float curbSeam = p.x + 1.00 + p.y*.17 + (large-.5)*.18 + (mids-.5)*.078;
 float splitSeam = p.y - 2.15 + p.x * .065 + (mids-.5)*.094;
 float edgeSeam = p.x - 5.1 - .42*p.y + (mids-.5)*.14;
 float cut = min(abs(curbSeam), min(abs(splitSeam), abs(edgeSeam)));
 float seam = 1.-smoothstep(.007,.032+fwidth(cut),cut);
 pavement *= 1. - seam*.41*smoothstep(.20,.52,large);

 float breakup = (mids-.53)*3.35 + (grit-.45)*.48;
 float wet = max(waterPatch(p, vec2(-.70,2.95), vec2(.35,1.55), breakup),
                 waterPatch(p, vec2(-.06,-.1), vec2(.55,2.25), breakup));
 wet = max(wet,waterPatch(p, vec2(-1.63,-6.15), vec2(.79,2.07), breakup));
 wet = max(wet,waterPatch(p, vec2(-2.73,-12.1), vec2(.66,2.14), breakup));
 wet = max(wet,waterPatch(p, vec2(3.5,-3.58), vec2(1.40,.54), breakup));
 pavement = mix(pavement,pavement*vec3(.66,.76,.90), wet*.48);
 c = mix(c,pavement,paved);
`;

const puddleReflection = `
 vec3 sight = normalize(cameraPosition-vP);
 vec3 rippledN = normalize(N + vec3(mids-.5,0.,grit-.5)*.028);
 vec3 reflected = reflect(-sight,rippledN);
 float fresnel = .16 + pow(1.-max(dot(rippledN,sight),0.),3.)*.72;
 float canopy = texture(uBrush,reflected.xz*.85+vP.xz*.017+reflected.y*.4).b;
 float glints = smoothstep(.46,.66,canopy+sh*.13) * smoothstep(.35,.8,mids);
 vec3 reflectedSky = mix(uHaze0*.72,uHaze1*1.02,glints) * (.84+sh*.16);
 o = mix(o,reflectedSky,fresnel*wet*paved*(1.-uSnow));
`;

export function paveCourtyard(ground) {
  const material = ground.material;
  material.fragmentShader = material.fragmentShader
    .replace('void main(){vec3 N=normalize(vN);float D=', pavementFragment + '\nvoid main(){vec3 N=normalize(vN);float D=')
    .replace(' float ao=1.;', cementDetail + '\n float ao=1.;')
    .replace(' float gw=', puddleReflection + '\n float gw=');
}

export function leafLitter(kit, ground, inside, slab) {
  const { b, rnd } = kit;
  const colors = ['#a07d4d', '#8d7047', '#ad9255', '#79614a', '#a59a5f', '#756a4c', '#ba994e', '#9d774f'];
  for (let i = 0; i < 870; i++) {
    const x = rnd(-6.8, 12.5), z = rnd(-24, 8.0);
    if (rnd() > sm(.09, .68, fbm(x * .6 + 8, z * .53, 3))) continue;
    const y = inside(x, z) ? slab(x, z) : ground(x, z);
    const length = rnd(.025, .085), h = rnd(.002, .014), w = length * rnd(.24, .53);
    b.push(x, y + .018, z, rnd(.0, 6.283));
    b.quad([-length, h, 0], [0, 0, w], [length, h * .6, 0], [0, h * 1.28, -w], colors[i % colors.length], { line: .32, ao: .83 });
    b.pop();
  }
  const crack = (points, depth, color) => {
    for (let i = 1; i < points.length; i++) {
      const [x, z] = points[i - 1], [xx, zz] = points[i];
      const dx = xx - x, dz = zz - z, l = Math.hypot(dx, dz);
      const w = rnd(.36, 1) * depth, ox = -dz * w / l, oz = dx * w / l;
      const point = (u, v) => [u, ground(u, v) + .010, v];
      b.quad(point(x - ox, z - oz), point(x + ox, z + oz), point(xx + ox, zz + oz), point(xx - ox, zz - oz), color, { line: .05, ao: .78 });
    }
  };
  crack([[.34, 7.9], [.19, 6.84], [.39, 6.19], [.25, 5.61], [.41, 4.93], [.31, 4.21], [.4, 3.91], [.11, 3.09], [.22, 2.5], [-.24, 1.77], [-.23, 1.16], [-.42, .08]], .009, '#5d5a54');
  crack([[.39, 6.19], [-.05, 5.93], [-.31, 5.38], [-.56, 5.17], [-.94, 5.18]], .008, '#62625d');
  crack([[.4, 3.91], [.75, 3.46], [1.12, 3.5], [1.32, 2.95], [1.85, 2.89]], .009, '#5b5b54');
  crack([[-4.2, -.35], [-3.5, -.49], [-3.1, -.08], [-2.77, -.2], [-2.22, -.53], [-1.75, -.43]], .009, '#646359');
  crack([[8.6, -4.4], [8.4, -3.4], [8.25, -2.95], [8.45, -2.6], [8.1, -1.5], [8.04, -.88]], .014, '#4e504e');

  b.push(-3.05, ground(-3.05, -10.1) + .025, -10.1, -.20);
  b.box(0, 0, 0, .29, .065, .68, '#4a4846', { k: 4 });
  for (let i = -4; i <= 4; i++) b.box(0, .039, i * .067, .27, .017, .033, '#87827c', { k: 4 });
  b.pop();
}
