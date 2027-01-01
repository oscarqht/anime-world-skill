# People

Everyone in the world is painted by hand in the same watercolour as the scenery, like somebody you met in a dream: no ink lines, and a face too blurred to recognise. You know who it is by hair, clothes, belongings and posture. `kit.actor` stands the paintings in the scene and always shows the one for the side you look from.

The user rejected 3D people twice, and later also flat anime drawings with ink lines and clear faces, because they did not belong to the painted world around them. Approved: the faces at the level "you cannot make them out", the colours as pale as the STYLE text below makes them, and people softer than the scenery around them.

You need an image generator that accepts reference pictures. If there is none, say so and ask whether to leave the people out. Never fall back to 3D people or to line drawings.

## 1. Know the person

Zoom into the reference (`map <still> --crop w:h:x:y --lum` if you cannot view it) and write down, for each person: age and build, hair (length, shape, parting, how it is tied, colour), glasses or beard, every piece of clothing with fit, sleeve length and colour, things worn or carried **and on which side of the body**, posture. The face will be blurred, so these things have to carry the whole person: anyone who knows the photo must still recognise them. Glasses become one pale stroke, a beard one soft wash. Do not beautify, slim or change age, and do not try to find out who somebody is. Parts the photo hides are guesses, so list them in the final reply.

If the reference shows nobody and the user wants people, invent characters who belong to the place. Give each a clear outline, one object that is only theirs, and three or four main colours.

## 2. Make the pictures

| | Picture | Format | Attach | Needed for |
|---|---|---|---|---|
| A | Character sheet | 3:2, white | the reference photo | everyone, always first: all later pictures copy it |
| B | Front and right-hand side, four figures | 3:2, transparent | A | people who stand |
| C | Back and left-hand side, four figures | 3:2, transparent | B | people who stand |
| D | The pose in the reference | 2:3 or 3:2, transparent | the photo, A | people who sit, lean or hold something |
| E | The same pose from the other sides, two or three figures | 3:2, transparent | D and A, or C for the far side | goes with D |
| F | Half-length close-up of D, or of one figure of B | 2:3, transparent | that painting | shots closer than a half-length portrait |

A standing person takes three pictures, a pose four or five. Alpha Bro saves at most 16 generated pictures per turn, so plan them, finish the main people first and leave the rest for the next turn. It puts them in the task folder as `generated-images-*/image-N.png`. Copy them to `cast/drawings/` under short names such as `student-right.png`.

Attaching the photo sends it to the image service. If the user wants a picture kept private, describe the person in words instead.

### Prompts

Fill in the brackets, attach the pictures from the table, and end every prompt with the STYLE text. A, B, C, D and F were tested in this watercolour style on invented people described in words. E, and every prompt that starts from a photo, were tested in the older line style and only got the new STYLE text, so look at those results twice.

**STYLE**

> STYLE: a hand-painted watercolour figure half remembered from a dream, painted with the same brush as a pale, sun-bleached watercolour landscape. NO ink line, NO pencil line, NO outline anywhere: every shape is made only by soft-edged wet washes of transparent colour meeting each other. Each piece of clothing is two or three LARGE smooth washes that flow into each other. Blue-violet and lavender shadows bloom wet-in-wet through the hair and clothes; overexposed sunlight eats into the shoulders, the top of the hair and one side of the clothes until they almost turn white. Pale, airy, slightly faded colours, still clear enough to tell hair, clothes and accessories apart. No dappling, no mottling, no speckles, no fabric texture. Outer silhouette soft but readable, without any white halo or glow around it. Natural human proportions, hands with five softly painted fingers.
> FACE: deliberately blurred beyond recognition, like a face you cannot recall after waking. There are NO eyes, NO eyebrows, NO nose, NO nostrils, NO mouth, NO lips, NO wrinkles, not even dots, dashes or smudges in their places. The face is only one soft wash of skin colour, a faint rose blush low on the cheeks and a pale lavender shadow under the hair. From the side the outline from forehead to chin is one smooth, softly dissolved curve with no nose or lips sticking out. The person is recognised by hair, clothes, belongings and posture alone.
> NOT: anime line art, cel shading, ink, outlines, crisp edges, facial features, 3D render, photo, heavy paper grain, splatter, drips, text, watermark, frame.

**A. Character sheet**

> Make one image, landscape 3:2 (1536x1024): a design sheet of one person for a dreamlike film painted in watercolour.
> WHO: the person in the attached photo. Someone who has seen the photo must recognise them at once by hair, build, clothes and posture, not by the face. Keep: [everything from step 1]. *(Without a photo: "an invented character", then the description.)*
> LAYOUT: plain white background, no text, no numbers, no frames. Left two thirds: the character standing relaxed, full body, four times in a row at the same height with the feet on one line: front, three-quarter, side, back. Right third: one large painting of head and shoulders in three-quarter view, with the face just as blurred as in the full figures, and below it small close-ups of [two details]. No heads with expressions.
> Things on one side of the body stay on that side in every view: [the bag hangs from the LEFT shoulder, the hair clip is on the RIGHT].

**B. Front and right-hand side**

> Make one image, landscape 3:2 (1536x1024), with a real transparent background (alpha channel, not white, not a painted checkerboard).
> The attached design sheet is the exact design: same hair, build, clothes, belongings, colours and way of painting. Do not redesign anything.
> WHO: [hair, clothes, belongings in one or two lines].
> Draw this same person FOUR times in a row, standing relaxed in the same pose, arms hanging a little away from the body. All four exactly the same height (about 920 pixels), feet on one line near the bottom edge. Clear empty space between the figures so nothing touches or overlaps, nothing cut off. No text, no lines, no ground, no cast shadow.
> From left to right we walk round the person's RIGHT-hand side: 1. front view, facing us. 2. three-quarter front view, body and head turned towards the RIGHT edge of the picture. 3. exact side view, facing the RIGHT edge, we see the right arm. 4. three-quarter back view, facing away from us and towards the RIGHT edge, we see the back and the right arm.
> One-sided things stay on that side of the body: [the bag hangs from the LEFT shoulder (in the front view that is on the right of the picture, in the side view it is mostly hidden behind the body), the hair clip is on the person's RIGHT side (in the front view that is on the left of the picture)].

**C. Back and left-hand side**

> [First line as in B.]
> The attached painting shows one person from the front and from their RIGHT-hand side. It is the exact design: same hair, build, clothes, belongings, colours, light and way of painting. Do not redesign anything. We now need the OTHER side of the same person.
> [The paragraph "Draw this same person FOUR times" from B.]
> From left to right: 1. exact back view, facing straight away from us, no face visible. 2. three-quarter back view, facing away from us and towards the LEFT edge of the picture, we see the back and the LEFT arm. 3. exact side view, facing the LEFT edge, we see the LEFT arm. 4. three-quarter front view, body and head turned towards the LEFT edge, the left arm is nearer to us.
> In figures 2, 3 and 4 face, chest, knees and toes all point towards the LEFT edge of the picture. Nobody in this picture faces right.
> [One-sided things, figure by figure: on which side of the picture they are, or that they are NOT visible.] [Hair and clothes again in one line.]
> WASHES: exactly as calm as in the attachment. [The hair is STRAIGHT and smooth, in a few wide soft strokes, never crinkled, curly or frizzy.]

**D. The pose**

> Make one image, portrait 2:3 (1024x1536), with a real transparent background (alpha channel, not white, not a painted checkerboard).
> First attachment: a reference photo. Second attachment: the character sheet of the same person, which is the exact design. Same hair, body, clothes, belongings, colours and way of painting as the sheet. Do not redesign anything.
> POSE AND CAMERA: exactly as in the photo, same camera direction and height. [The posture in words, both hands, where the head points.]
> Draw them ONCE, as large as possible, the whole body from hair to soles, nothing cut off, with an empty margin of about 40 pixels on every side. Leave out [the seat], the ground and everything else: nothing behind them, nothing under them, no shadow on the ground.

**E. The pose from the other sides**: as B with D and A attached, "in exactly this same seated pose, at the same moment, as if we walk round them", all the same size, soles on one line, and one direction per figure as in B and C. For the far side attach C first, then E, and write: "First attachment: how they look from the LEFT-hand side, the side we need now. Second attachment: the pose. [...] Face, chest, knees and toes all point towards the LEFT edge of the picture. Nobody in this picture faces right."

**F. Close-up**

> Make one image, portrait 2:3 (1024x1536), with a real transparent background (alpha channel, not white, not a painted checkerboard).
> The attachment is a finished watercolour of one person. Paint [the second figure from the left] again as a half-length close-up, as if the camera moved nearer to this very painting: same person, same head angle, same hair shape, same clothes, colours and light. From the hair down to the waist, where the clothes simply run off the bottom edge. The hair stays inside the picture with a small margin, the shoulders and arms stay inside on both sides.
> Coming closer does NOT reveal more. The washes only become larger, wetter and softer; do not add detail, sharpness, strands of hair or facial features.

### Look at every picture before going on

- No ink line or outline anywhere, and nothing in the face: no eyes, brows, nose or mouth, not even a dot. A slight bump of nose and lips in a side view is fine, `cast` evens it out.
- The same person as in the photo, recognisable without the face, and the same design in every picture.
- The same calm washes in B and C. **Copying a picture likes to add small dapples and crinkled hair.** The WASHES line under C fixes it.
- Every figure faces the way you asked. **The usual mistake: asked for the far side, the generator repeats the side it was shown.** The wording under E fixes it.
- One-sided things are on the correct side of the body: the person's left is on the right of the picture from the front, and on the left from behind. Bags like to change shoulders in the three-quarter and side views, and small things such as a watch disappear in one of them.
- Nothing is cut off or touches, hands have five fingers, and nothing is drawn that you build in 3D.

Draw a wrong picture again instead of patching it.

## 3. Cut them

List the drawings in `cast/cast.config.mjs`, then run `node $AW cast`:

```js
export default [
  // stands: pictures B and C
  { name: 'student', title: '海邊高中生', h: 1.57, paint: 'watercolour', right: 'student-right', left: 'student-left' },
  // sits: pictures D, E and F, one entry per direction
  { name: 'fisherman', title: '補網阿叔', h: 1.28, paint: 'watercolour', pose: true, views: [
    { at: [-70, 5], from: 'man-pose', close: { from: 'man-close', match: [[185, 530, 362, 228], [790, 505, 610, 212]] } },
    { at: [5, 67], from: 'man-seated-left', pick: 0 }, { at: [67, 125], from: 'man-seated-left', pick: 1 },
    { at: [125, 235], from: 'man-seated-right', pick: 1 }, { at: [-125, -70], from: 'man-seated-right', pick: 0 }] },
];
```

| Option | Meaning |
|---|---|
| `paint: 'watercolour'` | **Needed for every new person.** `cast` then removes the white rim, calms small dapples and lets what is left of a face run together, and the engine keeps the soft edges soft. Without it a picture is treated as an inked drawing, as in worlds made before this style |
| `h` | Height in metres from the soles to the crown, a cap or hat included. A single view can have its own |
| `at: [from, to]` | Camera angle around the person in degrees: 0 in front, -90 at their right side, 90 at their left side, 180 behind. Together the views cover the full circle once |
| `face: [x, y, rx, ry]` | For one view: centre and half width and height of the face in pixels, when `cast` did not find it. `false` leaves the view alone |
| `head` | Height of the head in metres, hair included, when it is far from .235, for example .26 for a small child |
| `edge: [from, to]` | For one view: which opacity (0 to 255) becomes the edge. `[72, 232]` by default, try `[112, 236]` when a pale glow is left around the figure |
| `from`, `pick` | The picture, and which figure in it, counted from the left and starting at 0 |
| `mirror: true` | Flips the drawing. Only for people with nothing on one side. To save picture C for such a person, leave out `left` and ask for FIVE figures in B, the fifth an exact back view |
| `pose: true` | Does not stand upright: `h` then reaches to the highest point of the drawing |
| `axis` | Pixel column that stands on `x, z`. By default the middle between the feet |
| `level: [[row, metres], [row, metres]]` | Two pixel rows with a known height above the floor, when the feet are not in the picture. Needs `axis` |
| `cut` | Pixel row where the drawing ends, for people behind a table |
| `close: { from, match }` | Picture F for this direction. `match` names two spots, far apart, that are in both pictures: `[x, y in the close-up, x, y in the full drawing]`. About 15 pixels of error is fine, the tool finds the exact fit |
| `squeeze: [row, row, factor]` | Shortens a band of rows, for hidden legs that are too long for the place |
| `shift: [x, y, z]` | Moves one drawing by metres |
| `sway: [[x, y, radius, amount]]` | A loose part that moves in the wind, such as a ponytail, in metres on the card. An `amount` of .005 is enough |
| `skin: '#hex'` | The person's skin colour, needed for dark skin. Light and tanned skin is found by itself |

If your generator cannot make transparent pictures, ask for a flat green #00c000 background and `cast` removes it. A white one works too, but closed gaps such as the one between arm and body stay white. `cast` reports missing directions, cut-off or touching figures and unequal heights. Fix all of them.

For every watercolour view it also prints where it found the face, for example `face at 651,125,40,46, left in it 2.5 -> 0.6`. The first two numbers must lie on the face: the tool looks just below the top of the figure, so a bowed head, a raised arm or a hat can mislead it, and then the view needs `face`. What is left should be below about 2. `no face` is right only for views from behind.

## 4. Place them

```js
import student from './cast/student.js';
kit.actor({ cast: student, x: -.95, y: H(-.95, 15.5), z: 15.5, yaw: .75 });
```

- `x, z` is the spot between the feet. Chairs, walls and railings stay normal 3D pieces around it, with a seat behind the feet.
- From a photo: `locate <shot> <feet>` gives `x`, `z` and the distance. `locate <shot> <crown>,<distance>` gives the height as `y`.
- `yaw` is where the person faces, 0 towards +z. If the photo sees them from angle `a` (as in `at`, but in radians), `yaw = Math.atan2(cameraX - x, cameraZ - z) - a`.
- Optional: `h`, `tilt` (0 to 1, how far the card leans back towards a camera above, .5 by default, 0 for people who touch furniture), `breathe: [from, to]` (heights in metres between which the chest starts to rise), `contact: false` (no soft shadow at the feet).
- `actor.turn(yaw)` turns a person. When the characters are the subject, add a scene action that turns everyone once around, so the user can see every drawing.
- A card is flat. Keep views from high above far away from people.
- A world made with an older version of this skill has no `kit.actor`. Copy `assets/engine/src/engine/` and `assets/engine/src/main.js` over its own first. The scenery stays the same, unless somebody changed that engine by hand.

## 5. Check them

`node $AW people` photographs everyone from eight sides (`outputs/person-1.jpg`) and prints for each side which drawing shows, how much of the person is visible, how well the painting arrives on the screen (`shapes`, 1 is perfect, tested people reach .75 to .97), how sharp the person is compared with the scenery close by (`sharpness`, the approved people are at 0.2 to 0.6, old line drawings at 0.9 and more) and the skin colour on the drawing and on the screen. Softness is wanted, so a low number is not a fault. Above 1.6 the tool asks you to look for lines. People without the watercolour mark get `lines` instead, as before. Then compare the reference shot: `node $AW compare 1 --zoom x0,y0,x1,y1` around the person. Head, hands and feet should sit within about 3% of the frame. If you can, look at `outputs/person-1.jpg`: no face may be readable from any side, and you should still know who it is.

## 6. Character sheets

The user likes character sheets (角色設定) as in a Japanese anime, so deliver them, in the same blurred watercolour, together with the world. Add to each person:

```js
sheet: { facts: '16 歲 · 157 cm', ink: '#3f6f9f', tint: '#dcecfb',
  notes: [['性格', '...'], ['標誌', '...'], ['造型', '...']],
  colours: { 頭髮: [200, 58], 皮膚: [168, 795], 絲帶: '#77a2cd' } }
```

`colours` takes up to eight entries, each a spot on the first drawing or a colour. `picture: 'man-sheet'` shows picture A instead of the single figures, best for people in a pose. `portrait: { from, box: [x0, y0, x1, y1] }` picks another head-and-shoulders picture, for example from picture F. `text` in the config holds the headings in the user's language.

`node $AW sheet` writes `outputs/characters/<name>.jpg`, and `heights.jpg` when several people stand. It reports text that overlaps or runs off the page. Age, character and story are your invention, so tell the user they can change them. Never put a real name on a sheet unless the user gave it.
