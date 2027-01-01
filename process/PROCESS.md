# How the Yumekai skill was made

The skill came out of one long conversation between the author and an AI coding agent, on 30–31 December 2026. The author never wrote code. They looked at each result, said what was wrong, and approved the skill only when the pictures matched what they had in mind. Every rule in [`SKILL.md`](../skills/yumekai/SKILL.md) and [`references/style.md`](../skills/yumekai/references/style.md) traces back to one of the corrections below.

The author's messages are quoted in the original Cantonese or Mandarin, with an English translation.

---

## 1. A grass demo from a video clip

The starting point was a 24-second clip by Galad showing stylized procedural grass on a hillside with power poles.

> pls make an interactive web 3d demo with the exact scene and style of the downloaded video

The agent measured the clip frame by frame and rebuilt its six shots in WebGL: about 390,000 grass blades in three levels of detail, a cumulus sky, poles, a transformer and a dirt path, at 60 fps on an M1 Pro.

## 2. Three rounds on grass and clouds

> 原片里的草比较鲜绿和明暗对比明显，云系好大坨由地平线涌上高空的感觉，整体画面更有日式油画的味道
>
> *The grass in the clip is greener with stronger contrast, the clouds are huge masses surging up from the horizon, and the whole picture feels more like a Japanese oil painting.*

The agent made the grass greener, gave every clump a lit and a shaded side, built towering clouds from brush strokes, and added an oil-paint pass.

> 啲云有啲太过一嚿一嚿咁样啊……天空背景嗰啲白色嘅部分太重啦……个天就柔和啲，唔使咁明显嘅油画风格。
>
> *The clouds are too lumpy, like separate blobs… the white in the sky is too heavy… the sky should be softer, without such an obvious oil-paint look.*

Clouds were rebuilt as one merged mass with soft folds, and the sky became a plain soft gradient with no brush strokes.

> 依家个天空可以，但系啲云就太少细节啦，好似一大嚿咁样。
>
> *The sky is fine now, but the clouds have too little detail, like one big lump.*

Clouds got up to seven stacked layers with lit tops, three scales of edge noise, and the narrow "waist" of the big cloud column in the clip.

**Rules that came from this:** clouds are big masses with layered detail, never separate blobs and never one flat lump. The sky stays soft and is never painted with brush strokes.

## 3. The first skill draft was rejected

> 你依家记住呢个风格，做一个 skill 出嚟。等用户可以 send 图片或者视频俾你作为参考，然后你做成一个同依家呢个风格一模一样嘅世界
>
> *Remember this style and make a skill: users send a picture or video as reference, and you build a world in exactly this style.*

The author chose these options in a short form:

- Follow the reference's time of day and weather.
- Reinterpret any subject in the same style, not only landscapes.
- Keep the same interactions.
- Deliver a local file first, then ask whether to publish.

The agent turned the demo into a reusable engine called `painterly-world` and tested it on Van Gogh's *Café Terrace at Night*:

![The rejected painterly-world draft](images/01-rejected-painterly-night-cafe.jpg)

> Wait, are you kidding me? This is nothing like what I want, okay? … Basically, it's a 3D version of Japanese anime style. Try to generate the scene and show it to me, then update the skill when I'm happy with the result

The author pointed to a second clip, Narita Haruka's anime showreel, as the real target. The oil filter was the wrong idea from the start. The draft was never saved.

**Rule:** never put a painterly or oil filter over the whole picture.

## 4. A Japanese countryside, from scratch

The agent wrote a new engine and built a countryside: a sloped road, a level crossing with a passing train, a bus stop, paddies, an old farmhouse and a torii. It added utility poles, a 止まれ road sign, a vending machine and red spider lilies. Foliage moves at 12 frames a second, like the clip.

![Slope towards the level crossing](images/02-countryside-slope.jpg)
![Train at the crossing](images/03-countryside-crossing.jpg)

> 留意一下第二段影片，佢嘅色调偏蓝/白一啲，场景尤其是有阳光嘅地方会显得好光，好似过度曝光嗰种感觉，之后仲会有啲光晕、光柱嘅效果。
>
> *Look at the second clip: the tone leans blue and white, sunlit places look very bright, almost overexposed, and there's glow and light shafts.*

Sunlight changed from warm yellow to cool white. Lit surfaces now burn towards white while the shade keeps its detail, with bloom and drifting light shafts. The measurements matched the clip: 29% near-white pixels, the same as the reference, up from 5%.

![Evening at the bus stop](images/04-countryside-evening.jpg)

> ok 画面感觉对了，还有一个问题：草丛不够好，我比较喜欢这个版本的草丛
>
> *OK, the picture feels right now. One more thing: the grass isn't good enough, I prefer the grass from the earlier version.*

The clumped grass from the first demo was moved into the anime scene, with its brushwork limited to the grass only:

![Grass: before, the preferred version, after](images/05-grass-comparison.jpg)

**Rules:** cool white daylight that overexposes, with blue-violet shade. Brush strokes belong to grass only.

## 5. Yumekai v1

> ok pls update the skill

The engine became a kit of about 45 reusable parts (buildings, streets, plants and terrain), plus a CLI. The CLI splits references at cuts, prints colour maps, shoots and compares, checks the build and renders a film. It also added night, rain and snow, because the author had chosen to follow the reference's time and weather. A new seaside town example was built from scratch to prove the kit worked:

![Seaside town in five looks](images/06-seaside-town-looks.jpg)

The new engine rebuilt the approved countryside with almost no pixel difference, and the skill was saved as `anime-world` (since renamed Yumekai, `yumekai`).

## 6. Lock the blue-white tone

The author tried the skill on a photo of a shaded banyan lane. The result came out grey and dark, because the skill still let the photo decide the tone.

> 我想保留佢偏蓝白过曝的色调……请按我的色调偏好重新做一个出来我睇睇，然后更新 skill
>
> *I want to keep the blue-white overexposed tone… redo it with my tone preference so I can see it, then update the skill.*

Materials became light and cool, a few trees were thinned so the sun could reach the ground, and shade turned pale blue. The median brightness of the lane shot went from 68 to 178. `shoot` now prints a `blue-white` verdict for every day shot.

![Banyan lane in the locked blue-white tone](images/07-banyan-lane-blue-white.jpg)

> 更新skill之前再做两个效果，一个日落一个深夜
>
> *Before updating the skill, make two more looks: a sunset and a deep night.*

![Day, sunset and deep night](images/08-day-sunset-night.jpg)

Both were approved: "呢几个效果都系我想要嘅" (*these looks are exactly what I want*).

## 7. The dream fade

> 嗰啲冇数据cover嘅地方，我哋就逐渐淡出到背景天空嘅颜色……俾人一种好似行咗去梦境入边咁嘅感觉。
>
> *Places the data doesn't cover should gradually fade into the sky colour… so it feels like walking into a dream.*

The engine works out which surfaces the reference camera actually saw, and fades everything else into the sky by distance from those surfaces. That includes the backs of walls and cars. The ground dissolves into a reflection of the sky, so there is no horizon seam. A button switches between the dream and the filled-in world, and a slider sets the fade distance.

![Filled in vs dream](images/09-dream-vs-filled.jpg)
![Dream, day, from above](images/10-dream-day-from-above.jpg)
![Dream, night, one step back](images/11-dream-night-step-back.jpg)

> OK, very good, very good！我就系要呢个效果啊，你依家更新埋个 skill
>
> *Very good! This is exactly the effect I want. Update the skill now.*

The fade range had been hard-coded for the lane, so it was generalised to compute coverage from any number of reference shots. The dream became the default:

![Seaside town as a dream](images/12-seaside-dream.jpg)

## 8. People: from 3D figures to anime character sheets

The first people were simple faceless figures. The author sent a photo of a person by a window:

> 呢个人物造型设计得好差，我地要加强一下人物（以及佢 d 衣着配饰等）建模细节既能力，要睇得出同原图系同一个人，但保留我们的艺术风格
>
> *This character design is very poor. We need better modelling of people (and their clothes and accessories). It should be recognisably the same person, but keep our art style.*

The agent built detailed procedural 3D figures with faces, hair, clothes and accessories:

![The rejected procedural 3D figures](images/13-rejected-3d-figures.jpg)

> 哇 d 人物造型设计好差。。。我想做到日本动漫 d 角色设定咁样
>
> *Wow, these character designs are bad… I want them like Japanese anime character settings (角色設定).*

The approach changed completely. An image model now draws each person as a Japanese anime character sheet, with a turnaround, colour swatches, personality and signature items. The drawings are cut out and placed in the world as billboards that show the right side as you walk around. A character mask keeps skin and clothing colours true under the overexposed light.

![Character sheets](images/14-character-sheets.jpg)
![The cast on the sea wall](images/15-cast-in-town.jpg)

> 很好，更新 skill 吧
>
> *Very good, update the skill.*

The prompts were tested end to end on a fictional test photo (photo → character sheet → world) and on characters made from text alone:

![Photo to character sheet to world](images/16-photo-to-sheet-to-world.jpg)
![Characters from a text description](images/17-invented-characters.jpg)

`references/people.md` records the prompts and the fixes for two common mistakes: a view drawn facing the wrong side, and a bag that swaps shoulders. The new `cutout.js`, `people.mjs` and `sheet.mjs` scripts handle cutting, character sheets and the eight-direction check. The faceless figures in the default example were replaced with the approved student and commuter.

**Rule:** people are never modelled in 3D. Design each one as an anime character first, then place the drawings. (The anime drawing style was later replaced, see section 10.)

## 9. First real use

With the finished skill, a different agent turned a single 2010 roadside photo into [Dawn Boulevard](../examples/dawn-boulevard/). The author then published it to [here.now](https://cedar-sleet-v6n5.here.now/).

## 10. People again: from ink lines to dream watercolours

The anime characters were approved on their own, but inside the world they looked pasted on:

> 人物既艺术风格宜家同周边环境显得唔多一样，请修改成：同环境一样的手绘水彩风格，面容刻意做得很模糊，整体感觉像是梦境里模糊的人像。
>
> *The people's art style does not match the surroundings. Change it to the same hand-painted watercolour as the scenery, with faces deliberately very blurred, so that they feel like blurred figures in a dream.*

Measured in the sea wall scene, the inked people were about three times as sharp as the scenery around them. The author chose the middle one of three blur levels ("cannot make them out") and kept the pale colours of the first samples. New samples made with the final prompts were then approved before any code changed. The people are now softer than the scenery close to them. The author was offered a darker, clearer version and kept the soft one.

![Before with ink lines, now in watercolour](images/18-ink-vs-watercolour.jpg)
![Both example people from all eight sides](images/19-watercolour-all-angles.jpg)

What changed in the skill:

- **Prompts** in `references/people.md`: no lines, large calm washes, no feature in the face. The character sheet has no heads with expressions any more. A turnaround is now two pictures of four figures.
- **Engine**: people marked `paint: 'watercolour'` are not sharpened and get less of the blue shade, because the painting brings its own. People without the mark look exactly as before, so older worlds do not change.
- **Cutting**: `cast` removes the white rim, calms small dapples, finds the face by itself and lets what is left of it run together. In side views it turns forehead, nose, lips and chin into one soft curve. An earlier trial needed the faces marked by hand and a face could still be detected in 6 of 56 views. In the 16 views of the two example people none was detected.
- **Check**: `people` compares the sharpness of each person with the scenery and no longer asks for crisp ink lines.

Two prompt problems came up. Copying a picture to get the other side added small dapples and crinkled hair, and a wristwatch vanished from the side view. Saying that the washes must stay as calm as in the attachment, and naming small items figure by figure, fixed both.

![A character sheet made with the new prompt](images/20-watercolour-character-sheet.jpg)

**Rule:** people are painted like the world they stand in, and nobody has a readable face.

---

### What the agent could and could not see

For most of the work the agent could not look at its own renders. It judged them from colour maps, light statistics and pixel comparisons, and said so each time. It could view the author's attachments and the generated character art. The author's eyes were the final test at every step.
