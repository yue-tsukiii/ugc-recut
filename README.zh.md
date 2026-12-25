# ugc-recut

[English](README.md) · 中文 · [日本語](README.ja.md)

**把「真人口播 + 产品 demo」的竖屏视频，重新剪成热门短视频的样子。** 给 AI 用的 skill。

## 装上

```bash
# 这是 Claude Code 的目录，别的 AI 换成它自己放 skill 的目录
git clone https://github.com/yue-tsukiii/ugc-recut.git ~/.claude/skills/ugc-recut
```

然后直接对你的 AI 说：

- 「这条口播帮我重剪一下，参考热门视频的样子」
- 「这段 5 分钟的录音剪成几条，每条换一种样式」
- 「纯色背景一般有哪些？除了网格还有什么代码背景？」

<details><summary><b>第一次用，先装这几样：Node、ffmpeg、苹果命令行工具、whisper.cpp</b></summary>

命令按 Mac 写，用 [Homebrew](https://brew.sh) 装。已经有的跳过。

**1. 出片用的：** Node 20 以上、ffmpeg、Python 3 的两个库。

```bash
brew install node ffmpeg
python3 -m pip install numpy pillow
```

**2. 抠人和查画面用的：** 苹果的命令行开发工具，不用装整个 Xcode。抠人和查画面的功能是 macOS 自带的，要 macOS 14 以上，但脚本第一次跑要先编译。

```bash
xcode-select --install
```

**3. 听口播、对字幕用的：** [whisper.cpp](https://github.com/ggml-org/whisper.cpp) 和一个约 570 MB 的模型。已经有每个词的时间，这一步可以跳过。

```bash
brew install whisper.cpp
mkdir -p ~/.cache/whisper-cpp
curl -L -o ~/.cache/whisper-cpp/ggml-large-v3-turbo-q5_0.bin https://huggingface.co/ggerganov/whisper.cpp/resolve/main/ggml-large-v3-turbo-q5_0.bin
```

</details>

## 剪出来是这样

六条都是从同一段录音剪的，每条一种样子。点图看完整的片子，有声音。

<table>
<tr>
<td width="33%"><a href="https://github.com/yue-tsukiii/ugc-recut/releases/download/v1.2.1/0-self-driving-crm.mp4"><img src="docs/samples/0-self-driving-crm.webp" width="100%" alt="样片：介绍一个开源 CRM"></a><br><b>介绍一个产品</b><br>标题压在头后面，几种版式来回换</td>
<td width="33%"><a href="https://github.com/yue-tsukiii/ugc-recut/releases/download/v1.2.1/1-build-with-ai.mp4"><img src="docs/samples/1-build-with-ai.webp" width="100%" alt="样片：用 AI 搭一个 CRM"></a><br><b>用 AI 搭一个东西</b><br>下面打一句，上面长出结果</td>
<td width="33%"><a href="https://github.com/yue-tsukiii/ugc-recut/releases/download/v1.2.1/2-one-person-limit.mp4"><img src="docs/samples/2-one-person-limit.webp" width="100%" alt="样片：一个人能跟的客户有限"></a><br><b>人忙不过来</b><br>白底周历，一格一格填满</td>
</tr>
<tr>
<td><a href="https://github.com/yue-tsukiii/ugc-recut/releases/download/v1.2.1/3-agentic-workflow.mp4"><img src="docs/samples/3-agentic-workflow.webp" width="100%" alt="样片：agentic workflow"></a><br><b>讲流程</b><br>节点连线，光沿着线跑</td>
<td><a href="https://github.com/yue-tsukiii/ugc-recut/releases/download/v1.2.1/4-runaway-horse.mp4"><img src="docs/samples/4-runaway-horse.webp" width="100%" alt="样片：脱缰的野马"></a><br><b>讲一个危险</b><br>彩色舞台，说到要紧的词整面墙变色</td>
<td><a href="https://github.com/yue-tsukiii/ugc-recut/releases/download/v1.0.0/5-hard-limits.mp4"><img src="docs/samples/5-hard-limits.webp" width="100%" alt="样片：硬的边界"></a><br><b>立规矩、列清单</b><br>人虚掉、卡片清楚，一条条上锁</td>
</tr>
</table>

**四条专门看动效：**

<table>
<tr>
<td width="25%" valign="top"><a href="https://github.com/yue-tsukiii/ugc-recut/releases/download/v1.1.0/6-words-around-you.mp4"><img src="docs/samples/6-words-around-you.webp" width="100%" alt="样片：字绕着人转"></a><br><b>字绕着人转</b><br>近处的字是虚的，飘带从头后面绕到身前</td>
<td width="25%" valign="top"><a href="https://github.com/yue-tsukiii/ugc-recut/releases/download/v1.1.0/7-list-of-skills.mp4"><img src="docs/samples/7-list-of-skills.webp" width="100%" alt="样片：讲一堆东西"></a><br><b>讲一堆东西</b><br>卡片甩满屏，色卡一张张翻</td>
<td width="25%" valign="top"><a href="https://github.com/yue-tsukiii/ugc-recut/releases/download/v1.1.0/8-words-in-the-room.mp4"><img src="docs/samples/8-words-in-the-room.webp" width="100%" alt="样片：字长在画面里"></a><br><b>字长在画面里</b><br>立体大字压在头后面，一圈字绕着人</td>
<td width="25%" valign="top"><a href="https://github.com/yue-tsukiii/ugc-recut/releases/download/v1.1.0/9-sentence-builds-up.mp4"><img src="docs/samples/9-sentence-builds-up.webp" width="100%" alt="样片：一句话搭起来"></a><br><b>一句话搭起来</b><br>说一个词出一个词，大字弯着绕在头上</td>
</tr>
</table>

**新加的三条**，按讲法分：

<table>
<tr>
<td width="33%" valign="top"><a href="https://github.com/yue-tsukiii/ugc-recut/releases/download/v1.2.0/10-quiet-and-cinematic.mp4"><img src="docs/samples/10-quiet-and-cinematic.webp" width="100%" alt="样片：电影感"></a><br><b>电影感</b><br>关键词闪一下颜色，漏光换场，安静的地方只留一个词</td>
<td width="33%" valign="top"><a href="https://github.com/yue-tsukiii/ugc-recut/releases/download/v1.2.0/11-explain-an-idea.mp4"><img src="docs/samples/11-explain-an-idea.webp" width="100%" alt="样片：讲道理"></a><br><b>讲道理</b><br>人缩成卡片，一群箭头一个个变样，地球转到哪儿圈哪儿</td>
<td width="33%" valign="top"><a href="https://github.com/yue-tsukiii/ugc-recut/releases/download/v1.2.0/12-screen-below.mp4"><img src="docs/samples/12-screen-below.webp" width="100%" alt="样片：上人下屏"></a><br><b>上人下屏</b><br>接缝上一次一个大词，红圈圈住要点的按钮</td>
</tr>
</table>

片子里的人名、公司、数字和软件界面都是编的。

## 里面有什么

**30 种真人 + demo 的版式**，位置和大小照原片量的：

<a href="docs/layouts.webp"><img src="docs/layouts.webp" width="100%" alt="30 种版式的示意图"></a>

**50 种动效**，每种都有现成的零件和原片链接，列在 [moves.js](assets/kit/moves.js)：

<a href="docs/moves.webp"><img src="docs/moves.webp" width="100%" alt="50 种动效，每种五格"></a>

**28 种代码画的背景**，都会动，颜色随便换：

<a href="docs/backgrounds.webp"><img src="docs/backgrounds.webp" width="100%" alt="28 种代码背景"></a>

<details><summary><b>17 种纯色底</b></summary>

<img src="docs/solids.webp" width="100%" alt="17 种纯色底">

</details>

**脚本和零件**：抠人、去黑边、补抠像漏掉的手、对字幕的脚本；自动查成片画面的脚本，字压到脸、出画、两行字碰在一起时报第几秒；Remotion 零件，十三条样片的完整源码，以及一份[逐帧量出来的动效表](references/motion.md)。用法都写在 [SKILL.md](SKILL.md)。

## 不用录像，先跑起来看看

样片的源码可以直接跑，会用一个画出来的小人占位：

```bash
cd ~/.claude/skills/ugc-recut/assets/sample
npm install
npm run setup
npm run studio
```

只想用背景，不用 Remotion 也行。[`bg.js`](assets/kit/bg.js) 没有任何依赖，有 canvas 的地方都能画：

```js
import { drawBg, PALETTES } from "./bg.js";
const c = document.querySelector("canvas"), ctx = c.getContext("2d");
const loop = (ms) => { drawBg(ctx, "stage", c.width, c.height, ms / 1000, PALETTES.stageblue); requestAnimationFrame(loop); };
requestAnimationFrame(loop);
```

## 参考了哪些视频

48 条 Instagram 视频，加上 Shorts Studio 的 7 条模板，链接和各自学了什么都列在 [references/sources.md](references/sources.md)。仓库里只有链接，没有他们的画面。

## 许可

- 代码和示意图：[MIT](LICENSE)。
- 粗体中文字 `heavy.woff` 是思源黑体，用它自己的 [SIL OFL](assets/kit/fonts/heavy-OFL.txt)。
- `logos/` 里的 n8n 和 Dify 图标来自 [Simple Icons](https://github.com/simple-icons/simple-icons)（CC0），商标归它们自己的公司。
- **样片和预览图里的真人形象、声音和说的话不在 MIT 范围内**，只用来展示效果，请不要拿去剪辑、合成或训练模型。
- [Remotion](https://www.remotion.dev/docs/license) 有自己的许可，个人和小团队免费，规模大一些的公司要买授权，用之前看一下。
