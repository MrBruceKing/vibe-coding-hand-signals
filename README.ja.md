# Vibe Coding 戦術ハンドサイン（Tactical Hand Signals）

[English](README.md) | [繁體中文](README.zh-TW.md) | **日本語**

Claude Code の入力欄の上に、12 枚のハンドサインカードを並べます。vibe coder なら誰もが経験するあの瞬間のために：「まず相談、コードは触るな」「やり直し！！」「早く、コンテキスト圧縮！！」。
カードを押すとそのセリフを送ってくれます。いくつかは本物のスイッチで、Claude の動きを実際に変えます。

始まりは、ネットで出回っていたこのミーム画像「Vibe Coding 常用戰術手勢」（Vibe Coding でよく使う戦術ハンドサイン）でした：

<img src="docs/original-meme.jpg" alt="元のミーム画像：Vibe Coding 戦術ハンドサイン" width="480">

プラグインのカードは描き直したものです。ネタは同じ、隊員は新顔：

![12 のハンドサイン](docs/signals.jpg)

Claude デスクトップアプリでは、入力欄のすぐ上に出ます：

![Claude デスクトップアプリの入力欄の上に並ぶカード](docs/screenshot.png)

## インストール

Claude Code のターミナルセッションの入力欄で：

```
/plugin install vibe-coding-hand-signals --marketplace MrBruceKing/vibe-coding-hand-signals
```

marketplace を追加するか聞かれたら `y`、スコープは user（そのまま Enter）。

シェルから：

```
claude plugin install vibe-coding-hand-signals --marketplace MrBruceKing/vibe-coding-hand-signals
```

デスクトップアプリ：入力欄の横の **+** → **Plugins** → **Add marketplace** に `MrBruceKing/vibe-coding-hand-signals` → **Add plugin**。

## 言語

カードは繁体字中国語（デフォルト、ミームと同じ）、English、日本語の 3 言語。タイトル行の **🌐** を押すか、`/signals ja` と打てば日本語になります。カードが送るセリフも一緒に切り替わり、選んだ言語は次のセッションでも覚えています。

## 12 のハンドサイン

| # | カード（日本語） | 押すと |
|---|---|---|
| 1 | まず相談、コードは触るな | **スイッチ**：オンの間、ファイル編集（Edit／Write／NotebookEdit）はすべて拒否 |
| 2 | 提案どおりで実行 | 相談モードを解除して送信 |
| 3 | プロンプト変えてみて | 入力欄に書き出しを入れるので、続きを書く |
| 4 | subagent を8個起動 | 入力欄に入れるだけ、勝手には送らない |
| 5 | 全部 xHigh で！ | **スイッチ**：オンの間、毎ステップ `xhigh` の推論強度 |
| 6 | スモークテスト落ちた | 入力欄に入れるので、エラーを貼って Enter |
| 7 | おい、また忘れたのか？ | 送信：この会話で伝えたルールを読み直して従う |
| 8 | やり直し！！ | 送信：別のやり方で最初から |
| 9 | これ何書いたの？？ | 送信：何をしたか、わかりやすく説明 |
| 10 | 早く、コンテキスト圧縮！！ | **`/compact` を即実行** |
| 11 | この $@%#&！！！ | 「お気持ち、受け取りました 🫡」と出てから、冷静に「止まって振り返れ」と送信 |
| 12 | え、俺が保守するの？！ | 送信：わかる保守手順書を書いて |

オンのスイッチはカードが赤枠になり、ステータスラインにも出ます。

## コマンド

- `/signals off` で全体を隠し、`/signals on` で戻します。
- `/signals ja`、`/signals en`、`/signals zh`（またはタイトル行の **🌐**）で言語を切り替え。
- タイトル行の「たたむ／ひらく」はカードだけを折りたたみます。次のセッションでも覚えています。
- スイッチがオンの間、タイトル行に赤いボタン（🤚 相談中 ✕、☝️ xHigh ✕）が出て、カードをたたんでいても一押しでオフにできます。
- ターミナル：ctrl+x tab でカード列に移動し、キーはカードの位置どおり **Q W E R／A S D F／Z X C V**。
- 各カードのボタンの下に「すぐ送信」「入力欄へ」「スイッチ」のどれかが書いてあります。入力済みの文字は消えません：送信型は下書きをセリフの後ろにつけて一緒に送り、入力型はセリフを下書きの前に入れます。

## 表示される場所

ターミナル、デスクトップアプリ、VS Code、モバイルアプリのすべてでボタンが出ます。SVG を描ける場所（デスクトップ、VS Code、モバイル）では絵も出て、ターミナルはボタンだけです。

## 開発

```
claude plugin validate .
claude plugin test .
```

ハンドサインの一覧は [`hooks/register.tsx`](hooks/register.tsx) の `SIGNALS`、絵は `hooks/art.ts`（`docs/signals.jpg` から生成）にあります。

## クレジット

ネットで出回っている「Vibe Coding 常用戰術手勢」ミーム画像から着想しました。原作者は不明です。`docs/original-meme.jpg` は着想の出どころを示すためだけに載せており、このリポジトリのライセンスの対象外です。原作者の方は issue でご連絡ください。お名前の掲載でも削除でも、ご希望どおりにします。

プラグインのカードの絵（`docs/signals.jpg`、`hooks/art.ts`）は AI で生成したオリジナルで、元のミーム画像は使っていません。

## ライセンス

[MIT](LICENSE)
