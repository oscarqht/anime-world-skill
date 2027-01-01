---
name: yumekai
description: Turn reference images or videos into an explorable interactive 3D
  web world in the user's approved Japanese anime style (blue-white, overexposed
  sunlight, pale blue shade, glow and light shafts, layered clouds, lush clumped
  grass). People become blurred, hand-painted watercolour figures, as in a dream, with their own character
  sheets, and places the reference never shows fade into the sky like a dream.
  Use when the user sends a picture, video or link and wants a 3D scene, world,
  web app or film in this anime style, wants characters designed for such
  a world ("角色設定", "動漫人物", "水彩人物"), or asks for "Yumekai", "anime world", "3D 動漫場景", "動漫風世界" or a
  dream-like world ("夢境").
---

# Yumekai

Turn reference images or videos into an explorable 3D web world that looks like a modern Japanese anime background. The reference decides what is in the world: place, layout, camera, objects, time of day, weather. It never decides the tone. The style is locked: blue-white and overexposed, the look the user approved in the countryside example. A dark, warm or high-contrast photo is still rendered in that tone. What the reference shows is drawn in detail, and what it never shows fades into the sky, like walking into a dream. People are repainted in the same watercolour, with faces too blurred to read, and stay recognisable by hair, clothes and posture. Deliver one offline HTML file.

Read `references/style.md` before touching light, colour, clouds or grass, `references/scene-format.md` before writing a scene, and `references/people.md` whenever a person is in the picture or the user asks for characters.

## Rules

1. Work in `src/scene.js` (and extra files next to it). Change `src/engine/` only for a real bug or a missing capability. Afterwards prove the approved look did not move: build the countryside, banyan-lane and seaside-town examples with the old and new engine and compare the shots.
2. Never put a painterly or oil filter over the whole picture. That version was rejected outright. Brush strokes belong to grass only, and the engine already does this.
3. Follow the reference's time of day and weather with the matching look. Never fall back to a sunny day because it is easier. A daytime photo that is dark because of shade or a dim camera is still a sunny day: use `day` and the shaded-place recipe in `references/style.md`.
4. Use the dream fade for every world made from a reference (`dream` in the scene, see `references/style.md`). Do not present invented surroundings as if the reference had shown them. Leave it out only when the user asks for a complete world, or when there is no reference.
5. Put the effort where the reference looks: the covered places get the full detail. Complete the rest simply (backs of houses, ground, some trees), because the dream fades it into the sky.
6. Accept any subject. Cities and interiors are reinterpreted with simplified models. People are never modelled in 3D, the user rejected that twice. Design each one first (a character sheet), then place the paintings with `kit.actor`, as `references/people.md` describes. They are dreamlike watercolours without ink lines and without readable faces. Do not go back to line drawings or clear faces unless the user asks for them in this task. List what was simplified or guessed in the final reply.
7. Fill the covered places with specific, believable things: poles and wires, signs, walls, vending machines, laundry, flowers at the roadside. An empty field with nice light was not enough.
8. Keep the standard controls: look (a click locks the mouse, then moving it turns the view without holding a button, Esc releases it; dragging on phones), walk (also on phones), zoom, part the grass, switch shots, play, change the time or weather. The dream is the only mode: there is no button, key or slider to switch it off or change the fade distance. Add scene actions (such as calling a train) only when they suit the place.
9. If you can view images, look at the references and at your own renders. If you cannot, work from the text maps and the `tone` numbers and say so. Never claim to have seen an image you only measured.
10. Deliver locally, then ask whether to publish. Publish only after a clear yes for this world, using a hosting skill such as here-now when available.
11. Work in the task folder, never inside the skill folder. Do not put reference media in the published file. If the reference has a known author, suggest crediting them.
12. Reply in the user's language, and write the interface text (`ui` including `tip`, `tipLocked` and `walk`, shot names, look names) and the character sheets in it too.

## Requirements

Node 20+, ffmpeg with ffprobe, Google Chrome. Creating a world downloads three, esbuild and playwright-core from npm. People also need an image generator that accepts reference pictures. If something is missing, say which and stop. Without an image generator you can still offer the world without people.

## Workflow

Set `AW=<skill folder>/scripts/aw.mjs`. Run everything after step 1 inside the world folder.

1. **Create**: `node $AW new <folder>`. It starts from `seaside-town`, a short scene to copy and replace, including its two example characters. Use `--example countryside` for paddies, farmhouses or a railway, and `--example banyan-lane` for a narrow lane, a shaded place or old housing.
2. **Study**: `node $AW refs <files>`. This splits videos at cuts, saves one still per shot, and prints a colour map and light statistics for each. For a link, download it first (yt-dlp skill if available). Zoom with `node $AW map <still> --crop w:h:x:y`, and use `--lum` to read light and shade. Note for every shot: horizon height, big shapes, sun side, sky from top to horizon, ground materials, objects and their screen positions. The light statistics of a photo are information only, not a goal.
3. **Plan**: choose the shots. Each reference still becomes one shot with the same framing. Put these first, in order, and list them in `dream.from`. Then add views that show the dream: one or two inside the covered place, one across its edge, one step back outside the picture, one from the air. More than 9 shots: keep the strongest and tell the user.
4. **People**, if there are any: follow `references/people.md`. Generate the character sheet and the drawings, look at each one, list them in `cast/cast.config.mjs`, then run `node $AW cast` and `node $AW sheet`.
5. **Build** `src/scene.js`: ground shape, roads, buildings, props, people, plants, then grass. Run `npm run build` and `node $AW shoot`. Place things with `node $AW locate <shot> <sx,sy[,depth]>`, which converts a screen position into world metres.
6. **Refine in this order** with `node $AW compare --maps`: camera and horizon, large masses, sky and clouds, light and exposure, people, small objects. Usually 3 to 6 rounds. `shoot` prints a `blue-white` verdict for every day shot. Fix the materials and the gaps in the shade first, then the look values. It also prints how much detail the dream keeps in each shot. Judge the build itself with `shoot --fill`, and the people with `node $AW people`.
7. **Check**: `node $AW check`. Fix every failure.
8. **Deliver** `outputs/index.html`, `outputs/comparison.jpg` and the character sheets in `outputs/characters/`. Make a video with `node $AW film` when asked, or when the reference is a video.

`shoot`, `people`, `check` and `film` open Chrome and can take 20 seconds to several minutes. If your terminal has a short limit, run them in the background and write to a log. After a lost connection, look at the outputs before starting them again.

## Ready to deliver when

- Horizon and main objects sit within about 5% of the frame from the reference.
- Every day shot prints `blue-white ok`, whatever the reference looks like. Follow the reference's own tone only when the user asks for it in this task.
- Reference shots print `dream keeps` 90% or more, and the extra views roughly 20% to 90%. A view that keeps almost nothing is only sky, so replace it.
- Clouds, sky and grass follow the rules in `references/style.md`.
- Everyone in the reference is recognisable without a readable face from any side, has no lines or white rim, stands in the right place, and `people` reports no unexplained problem.
- `check` prints ALL PASSED. It includes the mouse lock, the people from all sides, the dream (on from the start, no controls for it), every look, the phone layout and at least 40 fps.

Mean colour error is only a rough guide, and it goes up when a dark photo becomes a blue-white scene. That is expected. Structure and light matter more than a low number.

## Final reply

Link the world, show the comparison image and the character sheets. Say what was matched, what was simplified or guessed (also about people: parts the photo hides, age and character), which places fade because the reference never showed them, what was tested and the measured frame rate. Mention that the blurred faces are intended, and that people are flat paintings: the picture changes as you walk round them, and they look flat from high above. Finish by asking whether to publish it.

