# ugc-recut

[English](README.md) · [中文](README.zh.md) · 日本語

**カメラに向かって話す動画と製品デモを、よく見られている縦型ショート動画のように編集し直します。** AI に使わせるスキルです。

## インストール

```bash
# Claude Code の場合の保存先です。ほかの AI では、その AI のスキル用フォルダに変えてください
git clone https://github.com/yue-tsukiii/ugc-recut.git ~/.claude/skills/ugc-recut
```

あとは、お使いの AI にそのまま頼みます。

- 「このトーク動画を、人気のショート動画のように編集し直して」
- 「この5分の録音を何本かに分けて、1本ずつ違う見た目にして」
- 「無地の背景はどんなものがよく使われる？ グリッド以外に、コードで描ける背景は？」

skill の説明は中国語で書いていますが、AI には日本語で頼めます。

<details><summary><b>初めて使うときに入れておくもの：Node、ffmpeg、Apple のコマンドラインツール、whisper.cpp</b></summary>

コマンドは Mac 用で、[Homebrew](https://brew.sh) を使います。すでに入っているものは飛ばしてください。

**1. 動画の書き出し：** Node 20 以上、ffmpeg、Python 3 のライブラリ2つ。

```bash
brew install node ffmpeg
python3 -m pip install numpy pillow
```

**2. 人物の切り抜きと画面のチェック：** Apple のコマンドラインツール。Xcode 全体は要りません。切り抜きと画面のチェックには macOS 14 以上の標準機能を使いますが、初回だけスクリプトのコンパイルが必要です。

```bash
xcode-select --install
```

**3. 文字起こしと字幕のタイミング合わせ：** [whisper.cpp](https://github.com/ggml-org/whisper.cpp) と、約570 MB のモデル。単語ごとの時刻がすでにあれば、飛ばせます。

```bash
brew install whisper.cpp
mkdir -p ~/.cache/whisper-cpp
curl -L -o ~/.cache/whisper-cpp/ggml-large-v3-turbo-q5_0.bin https://huggingface.co/ggerganov/whisper.cpp/resolve/main/ggml-large-v3-turbo-q5_0.bin
```

</details>

## できあがりの例

最初の6本は同じ録音から作り、見た目を1本ずつ変えています。画像を押すと、音声つきの動画が見られます。音声は中国語です。字幕と画面の文字は日本語ですが、いちばん新しい3本だけは中国語です。

<table>
<tr>
<td width="33%"><a href="https://github.com/yue-tsukiii/ugc-recut/releases/download/v1.2.1/0-self-driving-crm.ja.mp4"><img src="docs/samples/ja/0-self-driving-crm.webp" width="100%" alt="サンプル：オープンソースのCRMを紹介"></a><br><b>製品を紹介する</b><br>頭の後ろにタイトル。レイアウトを次々に切り替えます</td>
<td width="33%"><a href="https://github.com/yue-tsukiii/ugc-recut/releases/download/v1.2.1/1-build-with-ai.ja.mp4"><img src="docs/samples/ja/1-build-with-ai.webp" width="100%" alt="サンプル：AIでCRMを作る"></a><br><b>AIで何かを作る</b><br>下に1行打つと、上に結果が出てきます</td>
<td width="33%"><a href="https://github.com/yue-tsukiii/ugc-recut/releases/download/v1.2.1/2-one-person-limit.ja.mp4"><img src="docs/samples/ja/2-one-person-limit.webp" width="100%" alt="サンプル：一人で追えるお客さんの限界"></a><br><b>一人では手が回らない</b><br>白い週間カレンダーが、一マスずつ埋まります</td>
</tr>
<tr>
<td><a href="https://github.com/yue-tsukiii/ugc-recut/releases/download/v1.2.1/3-agentic-workflow.ja.mp4"><img src="docs/samples/ja/3-agentic-workflow.webp" width="100%" alt="サンプル：エージェント型のワークフロー"></a><br><b>流れを説明する</b><br>つないだ箱の間を、光が走ります</td>
<td><a href="https://github.com/yue-tsukiii/ugc-recut/releases/download/v1.2.1/4-runaway-horse.ja.mp4"><img src="docs/samples/ja/4-runaway-horse.webp" width="100%" alt="サンプル：暴れ馬"></a><br><b>危険を伝える</b><br>カラーのステージ。大事な言葉で、壁の色が変わります</td>
<td><a href="https://github.com/yue-tsukiii/ugc-recut/releases/download/v1.0.0/5-hard-limits.ja.mp4"><img src="docs/samples/ja/5-hard-limits.webp" width="100%" alt="サンプル：越えない線"></a><br><b>ルールやリストを見せる</b><br>人をぼかしてカードを見せ、項目に一つずつ鍵をかけます</td>
</tr>
</table>

**動きが中心の4本です。**

<table>
<tr>
<td width="25%" valign="top"><a href="https://github.com/yue-tsukiii/ugc-recut/releases/download/v1.1.0/6-words-around-you.ja.mp4"><img src="docs/samples/ja/6-words-around-you.webp" width="100%" alt="サンプル：文字が人のまわりを回る"></a><br><b>文字が人のまわりを回る</b><br>手前の文字はぼけ、リボンが頭の後ろから前へ回り込みます</td>
<td width="25%" valign="top"><a href="https://github.com/yue-tsukiii/ugc-recut/releases/download/v1.1.0/7-list-of-skills.ja.mp4"><img src="docs/samples/ja/7-list-of-skills.webp" width="100%" alt="サンプル：たくさんのものを紹介する"></a><br><b>たくさんのものを紹介する</b><br>カードが画面を埋め、色のカードを1枚ずつめくります</td>
<td width="25%" valign="top"><a href="https://github.com/yue-tsukiii/ugc-recut/releases/download/v1.1.0/8-words-in-the-room.ja.mp4"><img src="docs/samples/ja/8-words-in-the-room.webp" width="100%" alt="サンプル：空間に文字を置く"></a><br><b>空間に文字を置く</b><br>頭の後ろに立体の大きな文字。体のまわりにも文字が並びます</td>
<td width="25%" valign="top"><a href="https://github.com/yue-tsukiii/ugc-recut/releases/download/v1.1.0/9-sentence-builds-up.ja.mp4"><img src="docs/samples/ja/9-sentence-builds-up.webp" width="100%" alt="サンプル：一文が組み上がる"></a><br><b>一文が組み上がる</b><br>話した言葉が順に出て、大きな文字は頭に沿って曲がります</td>
</tr>
</table>

**新しく3本を追加しました。** 話し方で分けています。画面の文字は中国語です。

<table>
<tr>
<td width="33%" valign="top"><a href="https://github.com/yue-tsukiii/ugc-recut/releases/download/v1.2.0/10-quiet-and-cinematic.mp4"><img src="docs/samples/10-quiet-and-cinematic.webp" width="100%" alt="サンプル：静かで映画のような話し方"></a><br><b>静かで映画のような話し方</b><br>大事な言葉で色が光り、光もれで場面が変わります。静かな場面では言葉を一つだけ残します</td>
<td width="33%" valign="top"><a href="https://github.com/yue-tsukiii/ugc-recut/releases/download/v1.2.0/11-explain-an-idea.mp4"><img src="docs/samples/11-explain-an-idea.webp" width="100%" alt="サンプル：しくみを説明する"></a><br><b>しくみを説明する</b><br>人がカードに縮み、並んだ矢印が一つずつ変わり、地球が国ごとに回ります</td>
<td width="33%" valign="top"><a href="https://github.com/yue-tsukiii/ugc-recut/releases/download/v1.2.0/12-screen-below.mp4"><img src="docs/samples/12-screen-below.webp" width="100%" alt="サンプル：上に人、下に画面"></a><br><b>上に人、下に画面</b><br>境目に大きな言葉を一つずつ出し、押すボタンを赤い丸で囲みます</td>
</tr>
</table>

動画に出てくる人名、会社名、数字、アプリの画面は架空のものです。

## 入っているもの

**人物 + デモのレイアウト30種類。** 位置と大きさは、元の動画から測りました。

<a href="docs/layouts.ja.webp"><img src="docs/layouts.ja.webp" width="100%" alt="30種類のレイアウト図"></a>

**動き50種類。** どれも、すぐ使える部品と元の動画のリンクがあります。一覧は [moves.js](assets/kit/moves.js)（中国語）です。

<a href="docs/moves.ja.webp"><img src="docs/moves.ja.webp" width="100%" alt="50種類の動き。5コマずつ"></a>

**コードで描く背景28種類。** すべて動きます。色は自由に変えられます。

<a href="docs/backgrounds.ja.webp"><img src="docs/backgrounds.ja.webp" width="100%" alt="コードで描く28種類の背景"></a>

<details><summary><b>無地の背景17色</b></summary>

<img src="docs/solids.ja.webp" width="100%" alt="無地の背景17色">

</details>

**スクリプトと部品：** 人物の切り抜き、黒いふちの除去、切り抜きで欠けた手の補修、字幕のタイミング合わせ、完成した動画のチェック用スクリプト。文字が顔にかかる、画面からはみ出す、文字どうしが重なる場所を、秒数で知らせます。ほかに Remotion の部品、サンプル13本の全ソース、[動きを1コマずつ測った表](references/motion.md)（中国語）があります。使い方は [SKILL.md](SKILL.md)（中国語）に書いています。

## 録画がなくても試せます

サンプルのソースはそのまま動きます。人物の代わりに、イラストが出ます。

```bash
cd ~/.claude/skills/ugc-recut/assets/sample
npm install
npm run setup
npm run studio
```

背景だけなら、Remotion なしでも使えます。[`bg.js`](assets/kit/bg.js) はほかのライブラリに依存せず、canvas があればどこでも描けます。

```js
import { drawBg, PALETTES } from "./bg.js";
const c = document.querySelector("canvas"), ctx = c.getContext("2d");
const loop = (ms) => { drawBg(ctx, "stage", c.width, c.height, ms / 1000, PALETTES.stageblue); requestAnimationFrame(loop); };
requestAnimationFrame(loop);
```

## 参考にした動画

Instagram の動画48本と、Shorts Studio のテンプレート7本です。リンクと、それぞれから何を学んだかを [references/sources.md](references/sources.md)（中国語）にまとめています。このリポジトリにあるのはリンクだけで、元の動画の画面は入っていません。

## ライセンス

- コードと図：[MIT](LICENSE)
- 太い中国語フォント `heavy.woff` は源ノ角ゴシックから作ったもので、元のライセンス [SIL OFL](assets/kit/fonts/heavy-OFL.txt) に従います。
- `logos/` にある n8n と Dify のアイコンは [Simple Icons](https://github.com/simple-icons/simple-icons)（CC0）のものです。商標はそれぞれの会社に帰属します。
- **サンプル動画とプレビュー画像に写っている本人の姿、声、話の内容は、MIT の対象外です。** 仕上がりを見せるためだけに載せています。編集、合成、モデルの学習には使わないでください。
- [Remotion](https://www.remotion.dev/docs/license) には独自のライセンスがあります。個人と小さなチームは無料で、規模の大きい会社は購入が必要です。使う前に確認してください。
