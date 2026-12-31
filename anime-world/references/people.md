# People

Everyone in the world is a hand-drawn Japanese anime character with a character sheet (角色設定), not a 3D model. `kit.actor` stands the drawings in the scene and always shows the one for the side you look from. The user rejected 3D people twice, first joined balls and tubes, then a sculpted figure with a face, and approved seven characters made in the way below.

You need an image generator that accepts reference pictures. If there is none, say so and ask whether to leave the people out. Never fall back to 3D people.

## 1. Know the person

Zoom into the reference (`map <still> --crop w:h:x:y --lum` if you cannot view it) and write down, for each person: age and build, hair (length, shape, parting, how it is tied, colour), glasses or beard, expression, every piece of clothing with fit, sleeve length and colour, things worn or carried **and on which side of the body**, posture. Anyone who knows the photo must recognise the person. Do not beautify, slim or change age, and do not try to find out who somebody is. Parts the photo hides are guesses, so list them in the final reply.

If the reference shows nobody and the user wants people, invent characters who belong to the place. Give each a clear outline, one object that is only theirs, and three or four main colours.

## 2. Make the pictures

| | Picture | Format | Attach | Needed for |
|---|---|---|---|---|
| A | Character sheet | 3:2, white | the reference photo | everyone, always first: all later pictures copy it |
| B | Turnaround, five figures | 3:2, transparent | A | people who stand |
| C | The other side, three figures | 3:2, transparent | A, B | anything worn or carried on one side |
| D | The pose in the reference | 2:3 or 3:2, transparent | the photo, A | people who sit, lean or hold something |
| E | The same pose from the other sides, two or three figures | 3:2, transparent | D and A, or C for the far side | goes with D |
| F | Close-up of D, or of one figure of B | 2:3, transparent | that drawing | shots closer than a half-length portrait |

A standing person takes three pictures, a pose four or five. Alpha Bro saves at most 16 generated pictures per turn, so plan them, finish the main people first and leave the rest for the next turn. It puts them in the task folder as `generated-images-*/image-N.png`. Copy them to `cast/drawings/` under short names such as `student-right.png`.

Attaching the photo sends it to the image service. If the user wants a picture kept private, describe the person in words instead.

### Prompts

These were tested on a photo and on invented people of different ages. Fill in the brackets, attach the pictures from the table, and end every prompt with the STYLE text.

**STYLE**

> STYLE: hand-drawn 2D anime cel, like a main character in a present-day Japanese theatrical film about everyday people. Thin clean ink lines of even weight (about 2 pixels on a figure 950 pixels tall), coloured in a dark greyed version of the area they surround, never pure black. Flat colours with one crisp-edged shadow tone, plus a soft blush and one soft band of light on the hair. Light, cool, slightly faded colours; shadows lean blue-violet, the skin shadow is a warm rose. Natural proportions: adults 6.5 to 8 heads tall, teenagers about 6.3, children about 4.6. Expressive but natural eyes with detailed irises and a soft upper lash line, small simple nose, small mouth. Hair in large pointed clumps with a few loose strands. Clothes with few, well-placed folds, real seams and fastenings. Even daylight, no cast shadow on the ground.
> NOT: 3D render, painting or brush texture, airbrushed shading, thick black outlines, chibi, exaggerated fan-art face, photo texture, text, watermark.

**A. Character sheet**

> Make one image, landscape 3:2 (1536x1024): a character design sheet for a modern Japanese animated feature film, drawn by the film's character designer.
> WHO: the person in the attached photo, redesigned as an anime character. Someone who has seen the photo must recognise them at once. Keep: [everything from step 1]. *(Without a photo: "an invented character", then the description.)*
> LAYOUT: plain white background, no text, no numbers, no frames. Left two thirds: the character standing relaxed, full body, four times in a row at the same height with the feet on one line: front, three-quarter, side, back. Right third: one large head-and-shoulders portrait in three-quarter view, below it three small heads with different expressions, and small close-ups of [two details].
> Things on one side of the body stay on that side in every view: [the bag hangs from the LEFT shoulder, the hair clip is on the RIGHT].

**B. Turnaround**

> Make one image, landscape 3:2 (1536x1024), with a real transparent background (alpha channel, not white, not a painted checkerboard).
> The attached character sheet is the exact design: same face, hair, body, clothes, colours and drawing style. Do not redesign anything.
> Draw this character FIVE times in a row, standing relaxed in the same pose, arms hanging a little away from the body. All five are exactly the same height (about 950 pixels), feet on one line near the bottom edge. Leave clear empty space between the figures so that nothing touches or overlaps, and cut nothing off at the picture edges. No text, no lines, no ground.
> From left to right we walk round the character's RIGHT-hand side: 1. front view, facing us. 2. three-quarter front view, body and face turned towards the RIGHT edge of the picture. 3. exact side view, facing the RIGHT edge, we see the right arm. 4. three-quarter back view, facing away from us and towards the RIGHT edge, we see the back and the right arm. 5. exact back view.
> Things on one side of the body stay on that side: [the bag hangs from the LEFT shoulder, the hair clip is on the RIGHT].

**C. The other side**: as B, with the character sheet and B attached, and

> Draw this character THREE times in a row [...]. From left to right we walk round the character's LEFT-hand side: 1. three-quarter front view, body and face turned towards the LEFT edge of the picture, the left arm is nearer to us. 2. exact side view, facing the LEFT edge, we see the left arm. 3. three-quarter back view, facing away from us and towards the LEFT edge, we see the back and the left arm. [What is near, hidden or only partly visible from this side.]

**D. The pose**

> Make one image, portrait 2:3 (1024x1536), with a real transparent background (alpha channel, not white, not a painted checkerboard).
> First attachment: a reference photo. Second attachment: the character sheet of the same person, which is the exact design. Same face, hair, body, clothes, colours and drawing style as the sheet. Do not redesign anything.
> POSE AND CAMERA: exactly as in the photo, same camera direction and height. [The posture in words, both hands, where the head and the eyes point.]
> Draw them ONCE, as large as possible, the whole body from hair to soles, nothing cut off, with an empty margin of about 40 pixels on every side. Leave out [the seat], the ground and everything else: nothing behind them, nothing under them, no shadow on the ground.

**E. The pose from the other sides**: as B with D and A attached, "in exactly this same seated pose, at the same moment, as if we walk round them", all the same size, soles on one line, and one direction per figure as in B. For the far side attach C first, then E, and write: "First attachment: how they look from the LEFT-hand side, the side we need now. Second attachment: the pose. [...] Nose, chest, knees and toes all point towards the LEFT edge of the picture. Nobody in this picture faces right."

**F. Close-up**

> Make one image, portrait 2:3 (1024x1536), with a real transparent background (alpha channel, not white, not a painted checkerboard).
> The attachment is a finished drawing of an anime character. Draw its head and shoulders again as a close-up, as if the camera zoomed in on this very drawing: the same head angle, direction of the eyes, expression, hair clumps, [glasses, collar] in the same places and proportions. Only the drawing is finer, with more detail in the eyes and hair.
> The head fills about 85 percent of the picture width. The picture ends at the chest, where the clothes simply run off the bottom edge. The hair stays inside the picture with a small margin.

### Look at every picture before going on

- The same person as in the photo, and the same design in every picture.
- Every figure faces the way you asked. **The usual mistake: asked for the far side, the generator repeats the side it was shown.** The wording under E fixes it.
- One-sided things are on the correct side of the body: the person's left is on the right of the picture from the front, and on the left from behind. Bags like to change shoulders in the three-quarter and side views.
- Nothing is cut off or touches, hands have five fingers, and nothing is drawn that you build in 3D.

Draw a wrong picture again instead of patching it.

## 3. Cut them

List the drawings in `cast/cast.config.mjs`, then run `node $AW cast`:

```js
export default [
  // stands: pictures B and C. Without `left` the right side is mirrored
  { name: 'student', title: '海邊高中生', h: 1.57, right: 'student-right', left: 'student-left' },
  // sits: pictures D, E and F, one entry per direction
  { name: 'fisherman', title: '補網阿叔', h: 1.28, pose: true, views: [
    { at: [-70, 5], from: 'man-pose', close: { from: 'man-close', match: [[185, 530, 362, 228], [790, 505, 610, 212]] } },
    { at: [5, 67], from: 'man-seated-left', pick: 0 }, { at: [67, 125], from: 'man-seated-left', pick: 1 },
    { at: [125, 235], from: 'man-seated-right', pick: 1 }, { at: [-125, -70], from: 'man-seated-right', pick: 0 }] },
];
```

| Option | Meaning |
|---|---|
| `h` | Height in metres from the soles to the crown, a cap or hat included. A single view can have its own |
| `at: [from, to]` | Camera angle around the person in degrees: 0 in front, -90 at their right side, 90 at their left side, 180 behind. Together the views cover the full circle once |
| `from`, `pick` | The picture, and which figure in it, counted from the left and starting at 0 |
| `mirror: true` | Flips the drawing. Only for people with nothing on one side |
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

`node $AW people` photographs everyone from eight sides (`outputs/person-1.jpg`) and prints for each side which drawing shows, how much of the person is visible, how well the drawn lines arrive on the screen (`lines`, 1 is perfect, tested characters reach .84 to .97) and the skin colour on the drawing and on the screen. Then compare the reference shot: `node $AW compare 1 --zoom x0,y0,x1,y1` around the person. Head, hands and feet should sit within about 3% of the frame.

## 6. Character sheets

The user asked for characters like the settings of a Japanese anime, so deliver the sheets together with the world. Add to each person:

```js
sheet: { facts: '16 歲 · 157 cm', ink: '#3f6f9f', tint: '#dcecfb',
  notes: [['性格', '...'], ['標誌', '...'], ['造型', '...']],
  colours: { 頭髮: [200, 58], 皮膚: [168, 795], 絲帶: '#77a2cd' } }
```

`colours` takes up to eight entries, each a spot on the first drawing or a colour. `picture: 'man-sheet'` shows picture A instead of the single figures, best for people in a pose. `portrait: { from, box: [x0, y0, x1, y1] }` picks another face, for example from picture F. `text` in the config holds the headings in the user's language.

`node $AW sheet` writes `outputs/characters/<name>.jpg`, and `heights.jpg` when several people stand. It reports text that overlaps or runs off the page. Age, character and story are your invention, so tell the user they can change them. Never put a real name on a sheet unless the user gave it.
