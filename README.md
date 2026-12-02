# Vibe Coding Tactical Hand Signals

**English** | [繁體中文](README.zh-TW.md)

Twelve hand-signal cards above your Claude Code prompt, for the moments every vibe coder knows: *"discuss first, don't touch the code"*, *"redo it!!"*, *"compact the context, now!!"*.
Press a card and it sends the line for you, or flips a switch that actually changes what Claude does.

![The twelve hand signals](docs/signals.jpg)

In the Claude desktop app, right above the prompt box:

![The band above the prompt in the Claude desktop app](docs/screenshot.png)

## Install

At the prompt of a Claude Code terminal session:

```
/plugin install vibe-coding-hand-signals --marketplace MrBruceKing/vibe-coding-hand-signals
```

Answer `y` to add the marketplace, then press Enter for the user scope.

From a shell:

```
claude plugin install vibe-coding-hand-signals --marketplace MrBruceKing/vibe-coding-hand-signals
```

In the desktop app: click **+** next to the prompt box, then **Plugins**, **Add marketplace** with `MrBruceKing/vibe-coding-hand-signals`, then **Add plugin**.

## The signals

The card labels are in Traditional Chinese, like the meme they come from.

| # | Card | Meaning | What it does |
|---|---|---|---|
| 1 | 先討論，不要動程式碼 | Discuss first, don't touch the code | **Switch.** While on, Edit / Write / NotebookEdit are refused |
| 2 | 按你建議執行 | Go with your suggestion | Turns discussion mode off and sends the line |
| 3 | 換個提示詞試試 | Try another prompt | Puts a starter in the prompt box for you to finish |
| 4 | 開八個 subagent | Spin up eight subagents | Puts the line in the prompt box (never sent on its own) |
| 5 | 全部用 xHigh！ | Everything on xHigh! | **Switch.** While on, every model step asks for `xhigh` effort |
| 6 | 冒煙測試沒過 | Smoke test failed | Puts the line in the prompt box so you can paste the error, then Enter |
| 7 | 我靠你怎麼又忘了？ | You forgot AGAIN? | Sends: reread the rules from this chat and apply them |
| 8 | 給我重做！！ | Redo it!! | Sends: start over with another approach |
| 9 | 你寫的這是啥？？ | What did you even write?? | Sends: explain what you did, in plain words |
| 10 | 快，上下文壓縮一下！！ | Compact the context, now!! | **Runs `/compact`** |
| 11 | 你個 $@%#&！！！ | You $@%#&!!! | Toast "emotion received 🫡", then sends a calm "stop and review" |
| 12 | 什麼？我來維護？！ | Wait, *I* maintain this?! | Sends: write a maintenance guide I can follow |

Switches that are on show a red border and appear in the status line. Each card says under its button whether it sends, fills the box, or is a switch.

Anything you already typed is kept: a card that sends takes your draft along under its line, and a card that fills puts its line in front of your draft. So you can type "the login page" and press 給我重做！！.

## Commands

- `/signals off` hides the band, `/signals on` brings it back.
- The **收起 / 展開** button in the title row collapses or expands the cards. Your choice is remembered in the next session.
- While a switch is on, a red chip in the title row (🤚 討論中 ✕, ☝️ xHigh ✕) turns it off, even with the cards collapsed.
- In the terminal: press ctrl+x tab to focus the band, then the keys match the grid: **Q W E R / A S D F / Z X C V**.

## Where it shows

The band draws above the prompt in the terminal, the desktop app, VS Code and the mobile app. The pictures show where the surface draws SVG (desktop, VS Code, mobile); the terminal shows the buttons alone.

## Develop

```
claude plugin validate .
claude plugin test .
```

The signals live in `SIGNALS` in [`hooks/register.tsx`](hooks/register.tsx). The pictures are in `hooks/art.ts`, generated from `docs/signals.jpg`.

## Credits

Inspired by the "Vibe Coding 常用戰術手勢" meme circulating online. The artwork in this repository is original and AI-generated; it does not reuse the meme's images.

## License

[MIT](LICENSE)
