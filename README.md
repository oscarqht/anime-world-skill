# anime-world · 日本動漫風格 3D 世界

An agent skill that turns a reference picture or video into an **explorable 3D web world in a modern Japanese anime look**: blue-white overexposed sunlight, pale blue shade, glow and light shafts, layered summer clouds and lush clumped grass. People become hand-drawn anime characters with their own character sheets. Places the reference never shows **fade into the sky like a dream**.

The result is one offline HTML file you can walk around in, on desktop or phone.

**Live example:** [Dawn Boulevard 晨光大道](https://cedar-sleet-v6n5.here.now/), made from a single roadside photo.

![Reference photo (left) and the anime world built from it (right)](examples/dawn-boulevard/comparison.jpg)

## What's in this repo

| Folder | What it is |
|---|---|
| [`anime-world/`](anime-world/) | The skill itself: `SKILL.md`, style and scene references, CLI scripts and the engine |
| [`process/`](process/PROCESS.md) | How the skill was made: every round of feedback, what was rejected and why, with renders |
| [`examples/dawn-boulevard/`](examples/dawn-boulevard/) | A world made with the finished skill, published on here.now. Includes the built HTML, its scene source and screenshots |

## How it works

1. **Study** the reference: videos are split at cuts, and every shot gets a colour map and light statistics.
2. **Plan** the shots: each reference still becomes a camera with the same framing, plus a few views that show the dream edge.
3. **People** (if any) are designed as Japanese anime characters first: an image model draws a character sheet and a turnaround, which are cut into drawings and placed as 8-direction billboards. People are never modelled in 3D.
4. **Build** `src/scene.js` from a kit of about 45 parts (roads, houses, poles and wires, trees, water…), then grass.
5. **Refine** against the reference until horizon and main shapes sit within about 5% of the frame, and every day shot passes the `blue-white` tone check.
6. **Check** controls, mouse lock, every look (day, sunset, deep night, rain, snow), the dream fade, phone layout and frame rate (40 fps or more).

The style is locked. The reference decides *what* is in the world (place, layout, camera, time of day, weather), never *how* it is painted. A dark, warm photo still becomes a blue-white anime day.

## Using the skill

The skill follows the common `SKILL.md` format used by Claude Code and similar agents. Copy the folder into your skills directory, for example:

```sh
cp -R anime-world ~/.claude/skills/
```

Then send the agent a picture, video or link and ask for an anime world (or "3D 動漫場景", "動漫風世界", "夢境").

**Requirements:** Node 20+, ffmpeg with ffprobe, Google Chrome. Creating a world downloads `three`, `esbuild` and `playwright-core` from npm. Drawing people needs an image generator that accepts reference pictures; without one you can still build a world without people.

The scripts were written inside the Alpha Bro agent app and mention it in a few places (an optional shared browser launcher, and its limit of 16 generated images per turn). Everywhere else they fall back to a local Google Chrome.

## Controls in a finished world

The world always shows the dream fade; there is no switch to a filled-in world. Click once to lock the mouse, then move it to look around without holding a button (Esc releases it). Dragging still turns the view on phones and where the browser refuses the lock. Walk (WASD, or buttons on phones), zoom, part the grass, switch shots (1-9), play a camera tour, change time and weather (L), and hide the controls (H).

## Credits

- The grass study started from Galad's stylized procedural grass clip ([x.com/im_galad](https://x.com/im_galad/status/2137999904370802897)).
- The anime look was matched against Narita Haruka's showreel ([x.com/mr_NaritaHaruka](https://x.com/mr_NaritaHaruka/status/2133566555204231536)).
- No frames from either clip are included in this repository.

Built with Claude and GPT agents in Alpha Bro, December 2026.
