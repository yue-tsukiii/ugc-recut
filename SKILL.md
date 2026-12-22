---
name: ugc-recut
description: 把「真人口播 + 产品 demo」的竖屏视频重新剪成热门短视频的样子。里面有 17 种纯色底、28 种会动的代码背景（彩色舞台、虚线网格、流程连线、图标暗纹、粒子球等）、30 种真人 + demo 的版式，大部分照 Instagram 上的热门视频量出来，还有抠像、对字幕的脚本、能直接用的 Remotion 零件和十三条样片的源码。Use this whenever the user wants to recut, restyle or repackage a talking-head + demo / UGC vertical video for Reels, TikTok, Shorts or 小红书 (真人+demo、recut、重剪、换个样式、UGC、口播加录屏、参考热门视频), cut one long recording into several clips, or asks which backgrounds or layouts viral reels use (纯色背景、代码背景、网格以外的背景、layout、版式) — even if they don't name this skill.
---

# 真人 + demo 重剪

用户给一条真人口播加产品演示的视频，按热门视频的样子重新排：选底色、选背景、选版式、对上说话的时间，用 Remotion 出片。成片 1080×1920、30 fps。

下面的 `<skill>` 指这个目录。

## 里面有什么

| 文件 | 内容 |
|---|---|
| `assets/kit/bg.js` | 17 种纯色底（色值、谁在用）、28 种代码背景、配色。`drawBg(ctx, id, W, H, t, 配色)`，网页、图片、Remotion 都能用 |
| `assets/kit/layouts.js` | 30 种版式，位置都是占画面的比例；`layoutSvg` 能画成示意图 |
| `assets/kit/kit.tsx` | Remotion 零件：`Bg` 背景、`Person` 抠好的人、`Captions` 字幕、`HookTitle` 压在头后面的大字 |
| `assets/kit/moves.js` | **50 种动效的总表**：什么时候用、零件在哪、照哪条片子做的。选动效先看它，再打开原片链接 |
| `assets/kit/moves.tsx` | `Orbit` 绕着人转进来的字、`NumberBehind` 半透明编号、`KeyWord` 流光大字、`PersonWindow` 头伸出框、`Swap` 换内容、`Sweep` 刷颜色、`Deck3D` 立体卡片、`PushUp` 往上推、`FlashCut` 闪一下 |
| `assets/kit/space.tsx` | 有远近的空间：`Space` 镜头、`Word3` 会虚会实的字、`Ribbon` 从头后面绕到身前的飘带、`PathText` 贴着飘带走的字 |
| `assets/kit/lists.tsx` | 讲一堆东西：`CardPile` 卡片甩满、`FanDeck` 色卡一张张翻、`StrokeBar` 一道光变成色条、`FlowFocus` 说到哪里哪里亮 |
| `assets/kit/scene.tsx` | 字长在画面里：`FaceFrame` 脸上打框、`BlobWipe` 色块涌过来、`Silhouette` 剪影、`FlashCuts` 开头快切、`NumberFold` 编号页翻开、`HubOrbit` 标签绕圈、`ScanDoc` 一道光扫稿子、`WideClip` 横素材放竖屏 |
| `assets/kit/type3d.tsx` | **立体大字，大标题用它**：`Stage3` 镜头，`Line3` 一行、`Ring` 绕身体一圈、`Arch` 立在头后、`Halo` 绕着头、`Floor3` 倒在地上，`Table` 桌子、`Ground` 地面、`Slab` 有厚度的手机。先把 `fonts/heavy.woff` 放进 `public/fonts/`，在 `index.tsx` 里调一次 `loadFat()` |
| `assets/kit/warp.tsx` | **一句话边说边搭起来**：`Warp` 真的弯了的大字（`pixel` 从色块长出来）、`Say` 小字、`Whip` 甩进来、`Flow` 字里颜色在流、`BlockWipe` 方块换场、`Thread` 光线串图标、`ArcArrow` 弧线箭头、`Den` 晚上的房间 |
| `assets/kit/shorts.tsx` | 三类口播：**讲道理** `SelfCard` 人缩成卡片、`Crowd` 一群小东西变样、`Conveyor` 白带子、`TallShot` 高卡片、`Globe` 点阵地球；**电影感** `Soft`、`OneWord` 黑白一个词、`ColorFlash` 闪色、`LightLeak` 自然漏光、`Tall` 窄高字、`Held` 胸前的东西；**上人下屏** `SeamWord` 接缝大字、`UiStage` 界面推近、`Circle` 画圈、`Hand` 鼠标 |
| `docs/moves/` | 每个动效做出来的五格 |
| `assets/sample/` | 样片的源码。动效多的看 `src/more/Moves.tsx`，讲合集的看 `Lists.tsx`，字绕着人、编号页、换场的看 `Scenes.tsx`，字在人身边搭起来的看 `Build.tsx`；讲道理看 `Explain.tsx`，电影感看 `Mood.tsx`，教人点界面看 `Tutorial.tsx`。前六条，照着改最快。`src/Film.tsx` 是第一条；`src/more/` 是从同一段录音剪出来的五条，各一种样子，共用 `parts.tsx` 里的零件（人、字幕、白卡片、打字、勾、锁、鼠标） |
| `assets/sample/tools/` | `build.py` 从录像做出每条要的素材；`holes.py` 数抠像漏了多少帧；`check.py` 查成片；`placeholder.py` 画占位素材 |
| `scripts/matte.swift` | 抠人（macOS 自带的 Vision，要 macOS 14 以上） |
| `scripts/edge.py` | 去黑边、去掉没抠干净的背景，压成透明视频 |
| `scripts/look.py` | 查成片的画面：字有没有压到脸、出画、碰在一起，报第几秒哪句话，再拼一张图（要 macOS）。只看成片，用别的软件剪的也能查 |
| `scripts/cues.mjs` | 把一个词一个词的时间并成一小块一小块的字幕 |
| `scripts/boards.mjs` | 把底色、背景、版式、动效画成四张总览图 |
| `scripts/frame-sheet.js` | 在浏览器里拆一条视频：抽帧、看动效、取色 |
| `references/motion.md` | 动效逐帧的数。写动画之前读 |
| `references/sources.md` | 每种样式来自哪条片子，带链接 |

用户想看有哪些样式时，跑这个，把四张图给用户看：

```bash
node <skill>/scripts/boards.mjs <输出目录>
```

## 怎么选

**先看要讲什么，再选版式。** 一条 20–40 秒的片子用 3–5 种版式来回换，不要一种用到底，也不要每句都换新的。

| 要讲的 | 版式 | 背景 |
|---|---|---|
| 开头，报产品名 | 标题压头后 | 卡片底光、彩色舞台 |
| 一步步操作 | 上屏下人、上人下屏 | 上半虚线网格，下半细网格 |
| 手机或竖屏界面 | 界面铺满，人站右下 | 界面自己就是背景，没有界面时用暖白 |
| 自动化、流程 | 人站在流程图前 | 流程连线（`empty: true` 只要画布，节点自己画） |
| 新闻、数据、证据 | 卡片夹在人和墙之间 | 彩色舞台、砖红 |
| 开源、写代码 | 上结果下代码，或大字在身后 | 代码滚动、编辑器黑 |
| 一条片讲很多个 | 左清单右预览、标题 + 卡片 + 小人窗、卡片甩满、色卡一张张翻 | 两段渐变、纯黑 |
| 开头一句狠话、报一个数字 | 字放在空间里、字绕着身体，字用立体的 | 光幕、影棚渐变 |
| 两分钟以上，分段 | 章节页、编号页接示意图 | 百叶窗影子、白台子 |
| 只有横着拍的画面 | 横素材放竖屏 | 自己虚掉当底 |

**一段长录音剪成好几条**时，每条只讲一件事，样子也各用一种，别一个模板套到底。样片里的五种：

| 内容 | 样子 | 源码 |
|---|---|---|
| 用 AI 搭一个东西 | 上面是结果，下面是正在打的那句话；每说一个需求，打一句，上面就长出来 | `A1.tsx` |
| 人忙不过来 | 白底周历，一格一格填满，最后数出「这周跟了几个」 | `A2.tsx` |
| 讲流程、对比两种流程 | 深色画布，节点连线，光沿着线跑；固定的上锁，会变的长出新分支 | `A3.tsx` |
| 讲一个危险、一个教训 | 彩色舞台，说到要紧的词整面墙变色，卡片从两边甩进来 | `A4.tsx` |
| 立规矩、列清单 | 石色底，人虚掉、卡片清楚；清单一条条填上再上锁 | `A5.tsx` |

**颜色只用一家。** 要干净、现代：一个底色系，一个点缀色，界面用白。背景换种类，不换色系。彩色舞台可以换墙的颜色，但只在整条片都用它时才换。

**动效挑两三种，别全用上。** 一条片子里：绕着人的字最多两句，换场的色块最多两次，剪影、色条各一次。半透明的字后面要有东西可透，纯色底上看不出来。

不要：
- 用直线渐变画光（一根发亮的柱子扫过去），很假。光要散、边不齐、上下不一样强，照到的地方画面跟着过曝。用 `LightLeak`。
- 字压到别的字或者卡片的边。大字的上边离卡片下边至少 50 像素；界面推近时，接缝大字底下不能有字。
- 贴纸白边、漫画字、综艺花字。抠像边上不要留白边或黑边。
- 做成「上标题、中间框、下字幕」一张张停着的样子，看着像 PPT。
- 把人缩成角落里一个小圆圈。
- 左上角放小标签。
- 字幕直接压在浅色衣服上，会看不清：后面垫一块实底（`Captions` 的 `look="plate"`，黑底白字，关键词换成点缀色的底）。
- 背景和手里的东西撞色。黄底配黄色小玩具，玩具那块看着像破了个洞，换一个底色。

## 定好的数

- **安全区：** 上 150、下 240、左右 65 像素。字幕和关键信息放在里面；背景、大字、人铺满整个画面。
- **声音：** 人声约 −15 LUFS，音效压得很低，背景音乐约 −30 LUFS。
- **字幕：** 说的话一个字不改，一次只出一小块，说到就硬切。

## 步骤

第一次用，先查要的东西在不在：`node -v`（20 以上）、`ffmpeg -version`、`python3 -c "import numpy, PIL"`；要抠人再查 `xcode-select -p`，要转写再查 `whisper-cli` 和模型文件。缺的照 `README.zh.md` 的「要先装的东西」告诉用户怎么装，模型约 570 MB，下载前先问。

1. **拿干净的源片。** 要没有字幕、没有剪过画面的真人原片，加上 demo 的录屏或截图。成片里已经烧了字幕的，只能整段用，不能换版式；缺什么直接告诉用户。
2. **搭项目。** 把 `assets/sample/` 复制出来当项目，`assets/kit/` 复制成项目的 `src/kit/`，然后 `npm install`。之后跑 `tools/` 里的脚本要设 `UGC_RECUT=<skill>`，它们要找 `scripts/`。
3. **词的时间。** 有现成的就用；没有就用 whisper.cpp 转写，长录音切成 20 秒左右一段一段转，整条一起转时间会漂：
   ```bash
   ffmpeg -i 原片.mov -ar 16000 -ac 1 voice16.wav
   whisper-cli -l zh -m ~/.cache/whisper-cpp/ggml-large-v3-turbo-q5_0.bin --prompt "<专有名词>" -f voice16.wav -ojf -of words
   ```
   模型放在别处就换成那个路径。`-l zh` 是中文，别的语言换成 `en`、`ja` 等。
   中文的 token 常常是单字，不要直接当词用：对着原话按词分好，听错的字改对，写成 `words.json`（格式见 `cues.mjs` 开头）。停顿后的第一个词容易标早，对着音量改。再并成字幕：
   ```bash
   node <skill>/scripts/cues.mjs words.json tools/clips.json src/more/cues.ts
   ```
   `clips.json` 写每条用录像的哪几段（帧号，含头不含尾）。剪口放在安静的地方：量 10 毫秒一格的音量，找人声停下来的那几格。一句话说了一半的，往前找一个说完整的地方停。
4. **抠人。** 一条命令做完取帧、抠像、补光、去边、压透明视频、切人声、量头顶和下巴的位置（抠像分三段同时跑）：
   ```bash
   UGC_RECUT=<skill> python3 tools/build.py 原片.mov a1
   ```
   `clips.json` 里的 `black`、`drop`、`body`、`relight` 是样片那次录像的数，换素材要重新定或者删掉：
   - `black`：录像本身就是黑底才写 `true`，边上 12 像素会按颜色反算透明度，放在浅色底上没有一圈黑。普通房间里拍的写 `false`，不然边会被抠坏。先用 `edge.py … --still <帧号> out.png "#E5E7EB"` 出一帧看边（不是黑底的加 `--plain`）。
   - `drop`：抠像把背景里的东西（纸袋、椅背）也留下来时，框住那一小块，把颜色接近的去掉，衣服和皮肤不动。框要避开衣领。拿不同姿势的十来帧看过再跑整段。
   - `body`：**黑底素材一定要写**，框住胸前和举手的那一侧。`matte` 常把挥到胸前的手、手里的东西漏掉，透明视频上就闪出一个洞。逐秒看看不出来，用 `holes.py` 数。
   - `relight`：录的时候屏幕的光灭掉，脸会忽然暗一下，按前后画面补回去。脸和衣服分开算，背后灯照亮的头发不动；整个人乘同一个倍数，头发和衣服会发白。
   - 「人的大小突然变」的帧挑出来看：可能是抠错，也可能是源片里剪辑留下的闪帧。
5. **排镜头。** 列一张表：第几帧到第几帧、说的是什么、版式、背景、哪个词出现哪样东西。切点放在句子之间，取「下一句第一个词的秒数 × 30 − 2」再进一位，字幕和画面才会在同一帧换。
6. **写片子。** 改 `cues.ts`（词）、界面和镜头表。卡片里的东西跟着词出现：`useT()` 把「说到那个词的秒数」换成帧。字幕 `Cap` 写在人 `Me` 后面，碰到下巴会自己往下让，靠的是 `meta.json` 里的 `chin`。让下来以后离画面底边不到 240 像素，或者压到了卡片，就把人缩小、往上挪，别把字幕塞回脸上。画面里的人名、公司、数字是编的，要告诉用户。
7. **先出半尺寸的看一遍**（`npm run render -- a1 out/a1.mp4 --scale=0.5`），检查过再出正式的（加 `--color-space=bt709 --crf=17`）。改了一个镜头，先只出那几秒看：加 `--frames=300-420`。

## 检查

`python3 tools/check.py a1` 会出每秒一帧的拼图、每个切点前后的帧、时长和声音大小，再跑一遍 `scripts/look.py`，把压到脸、出画、两行字碰在一起的地方报出来，拼成 `work/a1_问题.jpg`。报出来的打开图看一眼再改，它也会看错；没报的不等于没问题，还是要自己对着看：
- 有没有空画面，人脸有没有被字幕或卡片挡住，字有没有出安全区。
- 切点前后有没有闪帧、有没有上一镜的东西留着。
- 每样东西出现的帧，和说到那个词的帧差在 2 帧以内。
- 浅色背景上放大看抠像的边：有没有黑线、白雾、咬掉的衣领，手挥过胸前时有没有洞。
- 大字离两边至少 65 像素，中文四五个字、英文六个字母时最容易超。
- 字和字、字和卡片有没有碰到：大字出现的那几帧截全尺寸看，不要只看小图。
- 人的下边不能露出来（`Me` 会自动往下挪）。
- 每条的人声再转写一遍，和字幕对，看剪口有没有切掉字。

## 补新样式

用户看到喜欢的片子时：
1. 用浏览器工具打开那条视频，按 `scripts/frame-sheet.js` 开头写的用法抽帧、取色。只在页面里看，不下载，也不要把别人的画面存进仓库或放进片子。
2. 新背景写进 `bg.js`：一个 `D.名字` 函数，加 `BACKGROUNDS` 一行，`seen` 写清楚是谁的片子。没亲眼见到的就留空，不要写成见过。
3. 新版式写进 `layouts.js`，新动效写进 `motion.md`，来源和链接写进 `sources.md`。
4. 重跑 `boards.mjs`，看一眼图对不对。
