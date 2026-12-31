# Dawn Boulevard 晨光大道

**Live:** https://cedar-sleet-v6n5.here.now/ · **Offline:** download [`index.html`](index.html) and open it in a browser.

Made with the finished `yumekai` skill from one photo: a 2010 roadside photo of a boulevard at dawn, taken into the sun. The prompt was just the photo plus `/anime-world` (the skill's name at the time; it is now `/yumekai`).

![Reference photo and the anime world](comparison.jpg)

## What the skill did

- **Rebuilt from the photo:** double-arm street lamps, planters, the median hedges and the tree wall on the right, all placed to match the photo's framing.
- **Changed the tone:** the warm, backlit dawn became the skill's locked blue-white anime daylight.
- **Simplified:** the far truck and buildings.
- **Completed:** the area behind the camera and outside the tree line, with lawn and sparse trees. In dream mode these fade into the sky.
- **Added:** five shots, a walk along the footway, zoom into the distance and a camera tour. Sunset, night, rain and snow are available as extra looks.

Tested with desktop controls, walking by touch on a phone, the dream fade and offline loading. It ran at 56–60 fps on an Apple M1 Pro (ANGLE Metal).

## Film

This 22-second film shows one photo becoming an interactive 3D world. It opens on the source photo, which turns into the 3D sunset from the same angle. In one take, the camera then pans slowly from right to left through a lamplit night, snow, rain and a clear morning. Everything fades to white, and the project name, Yumekai, appears in letters filled with scenes from the film. Places the photo never showed fade into the sky.

Download the 60 fps film in [1080p](dawn-boulevard-film.mp4) or [4K](dawn-boulevard-film-4k.mp4). Both files use Git LFS.

The music is an original solo piano piece, gentle and a little wistful. It uses Salamander Grand Piano V3 samples by Alexander Holm, licensed under [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/).

## Files

- `index.html`: the published world, one self-contained file
- `src/`: the scene written for this world (`scene.js` plus two extra files). The engine comes from the skill.
- `screenshots/`: the five shots. `shot-5-filled.jpg` shows the same view with the dream fade switched off.

| | |
|---|---|
| ![](screenshots/shot-1.jpg) | ![](screenshots/shot-2.jpg) |
| ![](screenshots/shot-3.jpg) | ![](screenshots/shot-4.jpg) |
| ![](screenshots/shot-5.jpg) | ![](screenshots/shot-5-filled.jpg) |
