# scene.js

Units are metres. x is right, y up, z towards the viewer: at yaw 0 cameras look along -z and the front of a prop faces +z. Prop `yaw` is in radians, and `Math.PI / 2` turns the front to +x. Compass angles in looks, `range` and `sky` are degrees, with 0 at -z and 90 at +x. Read `assets/examples/seaside-town/scene.js` first: it is short and complete, with two approved characters in it. `assets/examples/countryside/` is the approved benchmark for open country, denser and hand tuned. `assets/examples/banyan-lane/` is the approved benchmark for the dream fade, shade, sunset and night, with its own paving and props in extra files.

## Default export

| Key | Meaning |
|---|---|
| `title`, `lang`, `ui` | Page title, language code, texts: `play`, `stop`, `tip` (mention the click that locks the mouse and Esc), `tipLocked` (shown while the mouse is locked), `load`, `fail`, `walkLabel` and `walk` (phone buttons, copy them from `seaside-town`) |
| `looks` | `{ day: 'Day', evening: 'Evening' }`: key is the look, value the button text. The first one is the start |
| `lookOverrides` | Changed or new looks, see `style.md` |
| `height(x, z)` | Ground height. Pure function, also used for walking and `locate` |
| `hill(x, z)` | Metres of wooded hill at a point, 0 on flat land |
| `shots` | Up to 9: `{ n: name, p: [x, y, z], t: [x, y, z] target, f: vertical field of view }`. Optional `a` (aspect ratio when the reference is not 16:9), `roll` (tilted camera, radians), `move` (camera travel while playing), `look`, `focus: [x, z]` |
| `dream` | `{ from: [0] }` turns on the dream fade, the only mode the viewer shows. `from` lists the shots taken from the reference, 0 is the first, or extra cameras `{ p, t, f, a, roll }`, 12 at most. Optional: `bounds` (wider walking limits, so the viewer can step out of the picture and look back), `clouds` and `turn` (replace the `sky` values), `sky: { night: [4 colours] }` |
| `focus` | `{ near: [x, z], far: [x, z] }`: centres of the sharp 88 m and soft 380 m shadow areas |
| `bounds` | Walking limits `[x0, x1, z0, z1]` |
| `sky` | `{ turn: degrees to the right, clouds: 0..1 }`. At turn 0 the tall tower stands at 13 degrees, a second one at 178 |
| `ramp`, `dirt` | Seven grass colours from dark to light, and the bare ground colour. Leave them out to keep the approved green |
| `signs(reg, tx, bg, g)` | Draw extra signs: `reg('cafe', 384, 90, (w, h) => { bg('#fff', w, h); tx('Cafe', w / 2, h / 2, 48, '#456'); })` |
| `build(kit)` | Builds the world. May return `{ step(st, dt), actions: [{ label, key, run(st) }], onFilm(st) }`. `step` returns true while something that casts a shadow moves |

Horizon height `h` (fraction from the top) gives a pitch of `atan((h - 0.5) * 2 * tan(f / 2))`. Put `t` at that pitch from `p`.

## Ground (`import { sm, mix, fbm, vn, path, level } from './engine/land.js'`)

- `sm(a, b, x)` is smoothstep, `fbm(x, z, octaves)` is noise from 0 to 1.
- `path([[x, z], ...], base)` is a smooth centre line. `level(base, [[path, halfWidth], ...])` beds roads into the terrain. Pass its result as `height`.

## Kit

Order inside `build`: roads, buildings and props, plants, `ground`, `range`, `turf`. `ground` and `turf` keep off roads and footprints placed before them. Props with `(x, y, z, yaw)` need the ground height, so use `H(x, z)`.

- **Ground**: `road(path, { half, color, lines })`, `ground(at, options)` where `at(x, z)` may return `{ y, color, dirt: 0..1, crop: 0..1 }`, `range({ open: [azimuth, halfWidth], gap, height })` for mountains with an opening for sea or plain, `water(x0, x1, z0, z1, y, color)`, `rock(x, z, r)`
- **Grass**: `turf({ h: (x, z) => 0.3, near: [[x, z], ...], reach, thin, x0, x1, z0, z1 })`. Keep the box tight, at most about 150 by 150 m. Total under 1.1 million blades
- **Plants**: `tree(x, z, h, radius, palette, leaf 0..5, cards, cardSize)`, `cedar(x, z, h, cards, size)`, `bush(x, z, r, palette)`, `hedge(points, { h, w })`, `woods((x, z) => 0..1, { n, area, palette, cedars })`, `rice({ area, at, dist, tone })`. Palettes in `kit.pal`: `green olive autumn cedar far hedge sakura maple`, or `pal.of(['#hex', ...])`
- **Flowers**: `lily(x, z)`, `cosmos(x, z)`, `pampas(x, z, n)`, spread with `patch(x, z, n, radiusX, radiusZ, lily)`, and `drift([x0, x1, y0, y1, z0, z1])` for seeds and dragonflies
- **Houses**: `house(x, z, { yaw, w, d, roof, wall })`, `farmhouse(x, y, z, yaw)`, `storehouse(x, y, z, yaw)`, `building(x, z, { yaw, w, d, floors, color, trim, lit, shop, sign })`. `shop` is an awning colour or true, `sign` a registered sign, `lit` the share of glowing windows at night
- **Edges**: `wall(points, { h, t, k: 6 stone | 4 concrete | 2 boards, color, cap })`, `guardRail(points)`
- **Street**: `pole(x, z, { yaw, trafo: 0..2, lamp })` returns a top, `powerLine([tops])`, `woodPole`, `span(a, b, sag, width)` for a wire, `streetLamp(x, y, z, yaw, h)`, `vending(x, y, z, yaw, 'v1' | 'v2', color)`, `bin`, `busShelter`, `busSign`, `postBox`, `shopFlag`, `mirror`, `stopSign`, `bicycle`, `bench`, `car(x, y, z, yaw, color)`, `laundry`, `scarecrow`, `torii`
- **People**: `actor({ cast, x, y, z, yaw })` places a painted person, see `people.md`. `person(x, y, z, yaw, { h, top, bottom, hair, skirt })` is a plain doll without a face, only for people far from every place the viewer can reach
- **Signs and light**: `sign(x, y, z, yaw, w, h, name, glow)`, `light(x, y, z, radius, [r, g, b])`. Lights work in evening and night looks, and the nearest 8 are used
- **Railway** along x: `track(y, z, crossingX or null)`, `crossing(x, y, z, 1 | -1)`, `train(y, z)`, then `return kit.railway('Call train')`
- **Helpers**: `clear(x, z, w, d, yaw)` keeps grass away from custom pieces, `rnd(a, b)`, `seed(n)`, `hex('#aabbcc')`

## Custom pieces

`kit.b` is the mesh builder: `push(x, y, z, yaw)` and `pop()` set the frame, then `box(x, y, z, w, h, d, color, options)`, `cyl(a, b, r0, r1, sides, color, options)`, `tube(points, r, sides, color)`, `sph(x, y, z, rx, ry, rz, nu, nv, color)`, `quad(a, b, c, d, color, options)`, `disc`, `torus`, `strip`.

Options: `k` surface, `em` glow 0 to 1, `gnd: 1` darkens the foot, `line` ink edge strength, `ao`, and `rx ry rz` for boxes. Surfaces: 0 plain, 1 roof tiles, 2 boards, 3 plaster, 4 concrete, 5 corrugated metal, 6 stone wall, 7 asphalt, 8 gravel, 9 sign (needs `uv: kit.A.uv(name)`), 10 glass, 11 water, 12 paper screen, 13 cloth in the wind, 14 yellow and black stripes. Use light, slightly cool colours for paving, walls and concrete (roughly `#bcc4d0` to `#eef0ee`), because the light adds the contrast. Dark or brown-grey surfaces can never burn to white.

Interiors: build a room from boxes that opens towards the camera, set `height` to the floor, skip `turf` and `range`, and aim the sun (`az`, `el`) through the window.

Custom materials made with `mat()` fade by themselves when their fragment shader has `in vec3 vP`, the world position.

## Budget

The dream fade measures the reference views once while loading (0.4 to 1.1 s on an M1 Pro). It is exact to between half a metre and a metre within 64 m of the reference cameras and works by direction beyond that. Up to about 60,000 triangles, 50,000 leaf cards and 1.1 million blades hold 60 fps on an M1 Pro. A painted person costs almost no speed and adds 0.3 to 0.9 MB to the file. The viewer lowers its own resolution when a machine is slower.
