# The locked style

A 3D version of a modern Japanese anime background: clean shapes, blue-white sunlight that overexposes, pale blue shade, soft glow and light shafts, deep summer clouds, lush clumped grass. The user approved it after several corrections, and each rule below comes from one of them. Reference clip for the look: Narita Haruka's showreel (x.com/mr_NaritaHaruka/status/2133566555204231536).

## Light and colour
- Two clear tones on every surface, lit and shaded, with a thin warm edge between them. Shade is blue-violet, never grey or black.
- Daylight is cool white, not yellow. Warm yellow sunlight was rejected.
- Sunlit ground, walls and clouds burn towards white while the shade keeps its detail. Bright areas bleed softly into their neighbours, and faint shafts fall from the sun side. Trees and buildings block them.
- Overall saturation is low. The grass and a few small accents (red flowers, signs, a vending machine) carry the colour.
- Milky midtones were a failed attempt. Brighten the lit side first. Lift the shade only in a mostly shaded place, as described below, and keep sunlit ground clearly brighter than shaded ground (about 245 against 185).

Targets from `node aw.mjs tone`. Open day and evening were measured on the approved shots and the reference clip, the other columns on the approved banyan lane:

| | Sunny day, open | Sunny day, mostly shaded | Evening, open | Sunset in a lane | Deep night |
|---|---|---|---|---|---|
| lum p5 / p50 / p95 | 90-130 / 180-220 / 245-252 | 80-95 / 145-180 / 244-252 | 95-110 / 180-190 / 230-235 | 78-124 / 146-205 / 235-253 | 45-60 / 75-110 / 143-182 |
| near-white share | 8-25%, up to 33% facing open sky | 12-26% | 0-2% | 1-11% | 0-1% |
| warmth of highlights | -16 to 0 | -18 to -8 | +36 to +41 | +14 to +42 | -41 to +1 |
| warmth of shadows | -13 to -40 | -34 to -36 | -9 to -17 | -19 to -26 | -42 to -62 |
| saturation | 0.18-0.26 | 0.22-0.26 | 0.24-0.27 | 0.15-0.24 | 0.30-0.52 |

Views where the dream shows a lot of sky are lighter by day: p50 up to 225, near-white up to 31%, saturation down to 0.13.

## Shaded places and dark photos
A lane under a banyan was first matched to its dark photo (lum 32/68/205, 2% near-white, grey-mauve ground). The user rejected it and asked for the blue-white overexposed tone. What fixed it, in order of effect:

1. **Light materials.** Do not copy surface colours from a dark photo. Paving `#bcc4d0` to `#dee4ed`, plaster and concrete around `#d0d8e0` to `#eef0ee`, tiles with only a hint of cream, bark no darker than about `#6d636d`, leaves from `#6f9160` to `#c9e07f`. Keep a few dark or red accents (door, car lamps, trunk) so the picture has an anchor. Puddles reflect bright sky.
2. **Gaps for the sun.** Thin or move the trees that shade the foreground and the main walls, including those behind the camera, and lower the sun (`el` near 50) so light gets in under the crowns. Large burnt-white patches on ground and walls are the point of the style.
3. **Expose for the shade.** Start from the ready-made look: `lookOverrides: { day: { from: 'shaded', az: 156 } }`. Never go below the default `shade`, `burn`, `bloom` or `ray` to imitate a photo.

## Grass
- Blades and ground share one tone field, so tufts read as lit and shaded clumps that melt into the terrain. Never colour blades separately. Loose pale spikes were rejected.
- Rich yellow-green, dark at the root, lit at the tip, with broad drifts of light and shade.
- Brush strokes apply to grass only.
- No bald patches near a camera. List viewpoints in `near` so they get full density.

## Sky and clouds
- A smooth gradient without brush texture or white haze.
- Clouds are one large connected body with layered detail inside. Two failures to avoid: piles of round balls, and one smooth lump without detail.
- Lit crowns are near white and the undersides are blue-grey. Cloud shapes are baked from real volumes. Turn them with `sky.turn` so the tall tower sits where the reference has its main cloud. New cloud shapes need a new bake, so say so if the reference depends on one.

## The dream fade
The user asked for this and approved it on the banyan lane: places the picture or video covers keep all their detail, places it never showed dissolve step by step into the background sky, pale blue and white by day, deep blue at night. It should feel like walking into a dream.

- The engine works out the coverage. It looks through every camera in `dream.from`, marks each surface it can see, and fades everything else by its distance from those surfaces. Backs of walls and cars that the camera never saw fade too.
- The edge is loose and brushy, never a straight cut, a dark fog or a grey haze. Below the horizon the sky continues as its own reflection, so the covered place floats like an island and no horizon line shows.
- With several stills or a video, list every reference shot, so the covered places join up. A moving camera sees more than the sampled still: add extra cameras such as `{ p, t, f, a }` along its path.
- The coverage is only as true as the rebuilt camera. Match the reference framing, field of view and aspect ratio (`a`) before judging the fade.
- Much more sky shows than in a filled-in world. Give it good clouds: `dream.clouds` near 1 and `dream.turn` to bring the tall tower into the main views.
- At night the `night` look switches to a deeper sky by itself (`dreamSky`). The first night sky was too light for the deep blue the user described.
- The viewer starts in the dream and sees the world grow out of the sky. The dream is the only mode: there is no button, key or slider for the filled-in world or the fade distance, which stays at 1. Only the tools look at the filled-in world (`shoot --fill`, `people`).

## People
- Blurred figures in the same watercolour as the scenery, as if remembered from a dream. No ink lines, no readable face: only skin colour, a blush and a pale shadow. Hair, clothes, belongings and posture say who it is. `people.md` has the prompts and the steps.
- Rejected: 3D people (twice), and flat anime drawings with ink lines and clear faces, which looked pasted onto the painted world.
- They are softer than the scenery around them. The user chose this over darker, clearer figures, so do not sharpen or darken them.
- A painting brings its own shadow tone. The scene only tints it as a whole with sun, shade, lamps and haze. A hard light edge across the card looked like a body cut in two.
- The background burns to white, people do not: skin and clothes keep the pale colours of the character sheet.

## Movement
Plants, rain and snow move on twelves (12 steps a second) like drawn animation, while the camera stays smooth. The engine does this.

## Looks
Approved by the user: `day` and `evening` for open places, `shaded` (day under trees or between walls), `sunset` (a very low sun: honey-white light, pale lilac shade, half of the windows lit) and `night` (deep blue moonlight, one or a few warm lamps, dark parts still readable). `rain` and `snow` extend the same recipe and were checked only by measurement, so ask the user to judge them.

Use `shaded` and `sunset` through `from`, and turn the sun to suit the place: `lookOverrides: { day: { from: 'shaded', az: 156 }, evening: { from: 'sunset', az: 169 } }`. In a lane, point the sunset down its length, or walls and trees block all of it. Override single values the same way, for example `{ evening: { lit: [1.2, 1.05, .95] } }`, or derive a new look with `{ dawn: { from: 'evening', az: 80 } }`.

| Value | Effect |
|---|---|
| `az`, `el` | Sun direction. 0 is -z, 90 is +x. Clouds are lit from about 114, so keep `az` minus `sky.turn` within 40 of that |
| `lit`, `shade`, `lift` | Multiplier for lit and shaded surfaces, and colour added to shade |
| `sky` (horizon to top), `cl` (cloud shade to light) | Four stops each |
| `haze`, `haze0`, `haze1` | Haze strength, near and far colour |
| `burn`, `bloom`, `ray`, `para` | Overexposure, glow, light shafts, veil from the sun side |
| `sat`, `grade`, `vig` | Saturation, tint of the darker tones, vignette |
| `eve` | 1 turns on windows and lamps |
| `windows` | At night only windows with a glow (`em`) above this are lit: .01 all, .5 some, .8 few. Kit windows use .9, or .6 on sheds |
| `lamps` | Multiplies the colour of `light()` lamps, softened so they do not burn out |
| `env` | Tint of reflections and leaf glow. Keep it dark blue at night, or glass and leaves shine |
| `dreamSky` | Sky colours used instead of `sky` while the dream is on |
| `stars`, `over`, `snow`, `weather` | Stars, cloud cover, snow on surfaces, falling `'rain'` or `'snow'` |
