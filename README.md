# ugc-recut

English · [中文](README.zh.md) · [日本語](README.ja.md)

**Recut a talking-head + product-demo video so it looks like the vertical videos that do well.** A skill for AI.

## Install

```bash
# This is Claude Code's folder. For another AI, use its own skills folder.
git clone https://github.com/yue-tsukiii/ugc-recut.git ~/.claude/skills/ugc-recut
```

Then just ask your AI:

- "Recut this talking-head video to look like popular short videos"
- "Cut this 5-minute recording into several videos, each in a different style"
- "Which solid backgrounds are common? What code-drawn backgrounds are there besides grids?"

The skill's own instructions are written in Chinese. You can talk to your AI in any language.

<details><summary><b>First time? Install these first: Node, ffmpeg, Apple's command line tools, whisper.cpp</b></summary>

The commands are for a Mac and use [Homebrew](https://brew.sh). Skip anything you already have.

**1. To render video:** Node 20 or later, ffmpeg, and two Python 3 libraries.

```bash
brew install node ffmpeg
python3 -m pip install numpy pillow
```

**2. To cut out the person and check the picture:** Apple's command line tools. You don't need all of Xcode. macOS does the cutout and the picture check itself, on version 14 or later, but the scripts have to be compiled the first time.

```bash
xcode-select --install
```

**3. To transcribe speech and time the captions:** [whisper.cpp](https://github.com/ggml-org/whisper.cpp) and a model of about 570 MB. Skip this if you already have the time of every word.

```bash
brew install whisper.cpp
mkdir -p ~/.cache/whisper-cpp
curl -L -o ~/.cache/whisper-cpp/ggml-large-v3-turbo-q5_0.bin https://huggingface.co/ggerganov/whisper.cpp/resolve/main/ggml-large-v3-turbo-q5_0.bin
```

</details>

## What it makes

The first six are cut from one recording, each in its own style. Click a picture to watch the full film with sound. The voice is Chinese. Captions and on-screen text are in English, except in the three newest films.

<table>
<tr>
<td width="33%"><a href="https://github.com/yue-tsukiii/ugc-recut/releases/download/v1.2.1/0-self-driving-crm.en.mp4"><img src="docs/samples/en/0-self-driving-crm.webp" width="100%" alt="Sample: introducing an open-source CRM"></a><br><b>Introduce a product</b><br>The title sits behind the head, and the layout keeps changing</td>
<td width="33%"><a href="https://github.com/yue-tsukiii/ugc-recut/releases/download/v1.2.1/1-build-with-ai.en.mp4"><img src="docs/samples/en/1-build-with-ai.webp" width="100%" alt="Sample: building a CRM with AI"></a><br><b>Build something with AI</b><br>Type a line below, and the result grows above</td>
<td width="33%"><a href="https://github.com/yue-tsukiii/ugc-recut/releases/download/v1.2.1/2-one-person-limit.en.mp4"><img src="docs/samples/en/2-one-person-limit.webp" width="100%" alt="Sample: one person can only follow so many leads"></a><br><b>Too much for one person</b><br>A white week calendar fills up block by block</td>
</tr>
<tr>
<td><a href="https://github.com/yue-tsukiii/ugc-recut/releases/download/v1.2.1/3-agentic-workflow.en.mp4"><img src="docs/samples/en/3-agentic-workflow.webp" width="100%" alt="Sample: agentic workflow"></a><br><b>Explain a workflow</b><br>Connected nodes, with light running along the lines</td>
<td><a href="https://github.com/yue-tsukiii/ugc-recut/releases/download/v1.2.1/4-runaway-horse.en.mp4"><img src="docs/samples/en/4-runaway-horse.webp" width="100%" alt="Sample: runaway horse"></a><br><b>Warn about a risk</b><br>A color stage. The whole wall changes on the key word</td>
<td><a href="https://github.com/yue-tsukiii/ugc-recut/releases/download/v1.0.0/5-hard-limits.en.mp4"><img src="docs/samples/en/5-hard-limits.webp" width="100%" alt="Sample: hard limits"></a><br><b>Set rules, show a list</b><br>The person blurs, the card stays sharp, and each item locks</td>
</tr>
</table>

**Four that are all about motion:**

<table>
<tr>
<td width="25%" valign="top"><a href="https://github.com/yue-tsukiii/ugc-recut/releases/download/v1.1.0/6-words-around-you.en.mp4"><img src="docs/samples/en/6-words-around-you.webp" width="100%" alt="Sample: Words circle around you"></a><br><b>Words circle around you</b><br>Near words blur, and a ribbon wraps from behind the head to the front</td>
<td width="25%" valign="top"><a href="https://github.com/yue-tsukiii/ugc-recut/releases/download/v1.1.0/7-list-of-skills.en.mp4"><img src="docs/samples/en/7-list-of-skills.webp" width="100%" alt="Sample: Go through a list"></a><br><b>Go through a list</b><br>Cards fill the screen, then color cards flip by one at a time</td>
<td width="25%" valign="top"><a href="https://github.com/yue-tsukiii/ugc-recut/releases/download/v1.1.0/8-words-in-the-room.en.mp4"><img src="docs/samples/en/8-words-in-the-room.webp" width="100%" alt="Sample: Words in the room"></a><br><b>Words in the room</b><br>A big 3D word stands behind the head, with a ring of words around the body</td>
<td width="25%" valign="top"><a href="https://github.com/yue-tsukiii/ugc-recut/releases/download/v1.1.0/9-sentence-builds-up.en.mp4"><img src="docs/samples/en/9-sentence-builds-up.webp" width="100%" alt="Sample: A sentence builds up"></a><br><b>A sentence builds up</b><br>Each word shows up as it is said, and the big one bends over the head</td>
</tr>
</table>

**Three new ones, for three ways of talking.** The words on screen are in Chinese.

<table>
<tr>
<td width="33%" valign="top"><a href="https://github.com/yue-tsukiii/ugc-recut/releases/download/v1.2.0/10-quiet-and-cinematic.mp4"><img src="docs/samples/10-quiet-and-cinematic.webp" width="100%" alt="Sample: Quiet and cinematic"></a><br><b>Quiet and cinematic</b><br>Color flashes on the key word, a soft light leak between scenes, one word left on screen</td>
<td width="33%" valign="top"><a href="https://github.com/yue-tsukiii/ugc-recut/releases/download/v1.2.0/11-explain-an-idea.mp4"><img src="docs/samples/11-explain-an-idea.webp" width="100%" alt="Sample: Explain an idea"></a><br><b>Explain an idea</b><br>You shrink into a card, a crowd of arrows changes one by one, a globe turns to each country</td>
<td width="33%" valign="top"><a href="https://github.com/yue-tsukiii/ugc-recut/releases/download/v1.2.0/12-screen-below.mp4"><img src="docs/samples/12-screen-below.webp" width="100%" alt="Sample: You above, screen below"></a><br><b>You above, screen below</b><br>One big word at a time on the seam, and a red ring around the button to press</td>
</tr>
</table>

The people, companies, numbers and app screens in the films are made up.

## What's inside

**30 talking-head + demo layouts.** Positions and sizes were measured from the original videos:

<a href="docs/layouts.en.webp"><img src="docs/layouts.en.webp" width="100%" alt="Diagrams of the 30 layouts"></a>

**50 motion effects.** Each has a ready-made part and a link to the video it came from, listed in [moves.js](assets/kit/moves.js) (in Chinese):

<a href="docs/moves.en.webp"><img src="docs/moves.en.webp" width="100%" alt="The 50 motion effects, five frames each"></a>

**28 backgrounds drawn in code.** They all move, and you can change the colors:

<a href="docs/backgrounds.en.webp"><img src="docs/backgrounds.en.webp" width="100%" alt="The 28 code-drawn backgrounds"></a>

<details><summary><b>17 solid colors</b></summary>

<img src="docs/solids.en.webp" width="100%" alt="The 17 solid colors">

</details>

**Scripts and parts:** cut out the person, remove dark edges, fill in hands the cutout missed, time the captions, and check the finished film: it lists the seconds where words cover the face, run off the frame or touch each other. There are also Remotion parts, the full source of the thirteen samples, and a [table of motion measured frame by frame](references/motion.md) (in Chinese). [SKILL.md](SKILL.md) explains how to use them (in Chinese).

## Try it without any footage

The sample source runs as it is, with a drawn figure in place of the person:

```bash
cd ~/.claude/skills/ugc-recut/assets/sample
npm install
npm run setup
npm run studio
```

You can also use the backgrounds without Remotion. [`bg.js`](assets/kit/bg.js) has no dependencies and works anywhere there is a canvas:

```js
import { drawBg, PALETTES } from "./bg.js";
const c = document.querySelector("canvas"), ctx = c.getContext("2d");
const loop = (ms) => { drawBg(ctx, "stage", c.width, c.height, ms / 1000, PALETTES.stageblue); requestAnimationFrame(loop); };
requestAnimationFrame(loop);
```

## Videos it learned from

48 Instagram videos, plus 7 templates from Shorts Studio. The links, and what was taken from each, are in [references/sources.md](references/sources.md) (in Chinese). This repository has only the links, none of their footage.

## License

- Code and diagrams: [MIT](LICENSE).
- The heavy Chinese font, `heavy.woff`, is made from Source Han Sans and keeps its own license, the [SIL OFL](assets/kit/fonts/heavy-OFL.txt).
- The n8n and Dify icons in `logos/` come from [Simple Icons](https://github.com/simple-icons/simple-icons) (CC0). The trademarks belong to those companies.
- **The real person's likeness, voice and words in the sample films and preview images are not covered by MIT.** They are here only to show the result. Please don't edit them, generate from them, or train models on them.
- [Remotion](https://www.remotion.dev/docs/license) has its own license. It is free for individuals and small teams, and larger companies need to buy one. Check it before you use it.
