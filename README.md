# anime-world · 日本動漫風格 3D 世界

An agent skill that turns a reference picture or video into an **explorable 3D web world in a modern Japanese anime look**: blue-white overexposed sunlight, pale blue shade, glow and light shafts, layered summer clouds and lush clumped grass. People become hand-drawn anime characters with their own character sheets. Places the reference never shows **fade into the sky like a dream**.

The result is one offline HTML file you can walk around in, on desktop or phone.

**Live example:** [Dawn Boulevard 晨光大道](https://cedar-sleet-v6n5.here.now/), made from a single roadside photo.

![Reference photo (left) and the anime world built from it (right)](examples/dawn-boulevard/comparison.jpg)

## What's in this repo

| Folder | What it is |
|---|---|
| [`skills/anime-world/`](skills/anime-world/) | The skill itself: [`SKILL.md`](skills/anime-world/SKILL.md), style and scene references, CLI scripts and the engine. This is the folder that gets installed |
| [`process/`](process/PROCESS.md) | How the skill was made: every round of feedback, what was rejected and why, with renders |
| [`examples/dawn-boulevard/`](examples/dawn-boulevard/) | A world made with the finished skill, published on here.now. Includes the built HTML, its scene source and screenshots |
| [`docs/verification/`](docs/verification/) | Test records from development: build and check logs, engine comparison, desktop and phone screenshots, mouse-look demo |

## How it works

1. **Study** the reference: videos are split at cuts, and every shot gets a colour map and light statistics.
2. **Plan** the shots: each reference still becomes a camera with the same framing, plus a few views that show the dream edge.
3. **People** (if any) are designed as Japanese anime characters first: an image model draws a character sheet and a turnaround, which are cut into drawings and placed as 8-direction billboards. People are never modelled in 3D.
4. **Build** `src/scene.js` from a kit of about 45 parts (roads, houses, poles and wires, trees, water…), then grass.
5. **Refine** against the reference until horizon and main shapes sit within about 5% of the frame, and every day shot passes the `blue-white` tone check.
6. **Check** controls, mouse lock, every look (day, sunset, deep night, rain, snow), the dream fade, phone layout and frame rate (40 fps or more).

The style is locked. The reference decides *what* is in the world (place, layout, camera, time of day, weather), never *how* it is painted. A dark, warm photo still becomes a blue-white anime day.

## Install

The skill uses the common `SKILL.md` format, so it works with Claude Code, Codex, Cursor and other agents that read agent skills. Install it with the [`skills`](https://skills.sh/) CLI:

```sh
npx skills add https://github.com/oscarqht/anime-world-skill --skill anime-world
```

The short form does the same, because this repo holds only one skill:

```sh
npx skills add oscarqht/anime-world-skill
```

The CLI asks which agents to install to and whether to install for the current project or for your user. To answer up front, for example for Claude Code across all your projects:

```sh
npx skills add oscarqht/anime-world-skill --skill anime-world -a claude-code -g
```

Other useful commands:

```sh
npx skills add oscarqht/anime-world-skill --list   # show the skills in this repo without installing
npx skills list                                    # show installed skills (add -g for global ones)
npx skills update anime-world                      # update to the latest version
npx skills remove anime-world                      # uninstall
```

### Let your agent install it

Paste this prompt into your agent (Claude Code, Codex, Cursor…):

```text
Please install the `anime-world` agent skill from https://github.com/oscarqht/anime-world-skill by running `npx skills add https://github.com/oscarqht/anime-world-skill --skill anime-world`. Then check that the skill is installed, tell me which requirements are missing on this computer (Node 20+, ffmpeg and ffprobe, Google Chrome), and tell me how to use it.
```

中文版本：

```text
請幫我安裝 `anime-world` agent skill：執行 `npx skills add https://github.com/oscarqht/anime-world-skill --skill anime-world`。安裝後確認 skill 已經裝好，檢查這部電腦缺少哪些需求（Node 20+、ffmpeg 和 ffprobe、Google Chrome），再告訴我怎樣使用它。
```

### Manual install

Without the CLI, copy the skill folder into your agent's skills directory, for example for Claude Code:

```sh
git clone https://github.com/oscarqht/anime-world-skill
cp -R anime-world-skill/skills/anime-world ~/.claude/skills/
```

### Using it

Send the agent a picture, video or link and ask for an anime world (or "3D 動漫場景", "動漫風世界", "夢境").

**Requirements:** Node 20+, ffmpeg with ffprobe, Google Chrome. Creating a world downloads `three`, `esbuild` and `playwright-core` from npm. Drawing people needs an image generator that accepts reference pictures; without one you can still build a world without people.

The scripts were written inside the Alpha Bro agent app and mention it in a few places (an optional shared browser launcher, and its limit of 16 generated images per turn). Everywhere else they fall back to a local Google Chrome.

## Controls in a finished world

The world always shows the dream fade; there is no switch to a filled-in world. Click once to lock the mouse, then move it to look around without holding a button (Esc releases it). Dragging still turns the view on phones and where the browser refuses the lock. Walk (WASD, or buttons on phones), zoom, part the grass, switch shots (1-9), play a camera tour, change time and weather (L), and hide the controls (H).

## Credits

- The grass study started from Galad's stylized procedural grass clip ([x.com/im_galad](https://x.com/im_galad/status/2137999904370802897)).
- The anime look was matched against Narita Haruka's showreel ([x.com/mr_NaritaHaruka](https://x.com/mr_NaritaHaruka/status/2133566555204231536)).
- No frames from either clip are included in this repository.

Built with Claude and GPT agents in Alpha Bro, December 2026.
