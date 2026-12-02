# Vibe Coding 戰術手勢（Tactical Hand Signals）

[English](README.md) | **繁體中文** | [日本語](README.ja.md)

在 Claude Code 輸入框上方放一排 12 張手勢卡，專門對付每個 vibe coder 都遇過的時刻：「先討論，不要動程式碼」「給我重做！！」「快，上下文壓縮一下！！」。
按一下，它幫你送出那句話；有幾張是真的開關，會改變 Claude 的行為。

一切從這張網路上流傳的迷因圖開始：

<img src="docs/original-meme.jpg" alt="原版迷因圖：Vibe Coding 常用戰術手勢" width="480">

外掛裡的卡片是重畫的：梗一樣，換了一位隊員。

![12 張戰術手勢](docs/signals.jpg)

在 Claude 桌面 App 裡，就在輸入框正上方：

![手勢列出現在 Claude 桌面 App 輸入框上方](docs/screenshot.png)

## 安裝

在 Claude Code 終端機的輸入框打：

```
/plugin install vibe-coding-hand-signals --marketplace MrBruceKing/vibe-coding-hand-signals
```

問要不要加入 marketplace 時回 `y`，範圍選 user（直接按 Enter）。

從 shell 安裝：

```
claude plugin install vibe-coding-hand-signals --marketplace MrBruceKing/vibe-coding-hand-signals
```

桌面 App：按輸入框旁的 **+** → **Plugins** → **Add marketplace** 填 `MrBruceKing/vibe-coding-hand-signals` → **Add plugin**。

## 12 個手勢

| # | 卡片 | 按下去 |
|---|---|---|
| 1 | 先討論，不要動程式碼 | **開關**：開著時改檔（Edit／Write／NotebookEdit）一律擋下 |
| 2 | 按你建議執行 | 解除討論模式並送出 |
| 3 | 換個提示詞試試 | 在輸入框填入開頭，你接著打 |
| 4 | 開八個 subagent | 只填進輸入框，不會自己送出 |
| 5 | 全部用 xHigh！ | **開關**：開著時每一步都用 `xhigh` 推理強度 |
| 6 | 冒煙測試沒過 | 填入輸入框，你貼上錯誤訊息再按 Enter |
| 7 | 我靠你怎麼又忘了？ | 送出：重讀這場對話交代過的規則，然後照做 |
| 8 | 給我重做！！ | 送出：換個做法整個重來 |
| 9 | 你寫的這是啥？？ | 送出：用白話解釋剛剛做了什麼 |
| 10 | 快，上下文壓縮一下！！ | **直接執行 `/compact`** |
| 11 | 你個 $@%#&！！！ | 跳出「已收到您的情緒 🫡」，再送出一句冷靜的「停下來檢討」 |
| 12 | 什麼？我來維護？！ | 送出：寫一份看得懂的維護說明 |

卡片有繁體中文（預設）、English、日本語三種語言。按標題列的 **🌐** 切換，或打 `/signals en`、`/signals ja`、`/signals zh`；卡片送出的句子跟著換，選擇會記住。

開著的開關，卡片會變紅框，狀態列也會顯示。

## 指令

- `/signals off` 收掉整排，`/signals on` 叫回來。
- `/signals zh`、`/signals en`、`/signals ja`（或標題列 **🌐**）切換語言。
- 標題列的「收起／展開」只收合卡片，下次開 Claude Code 會記得。
- 開關開著時，標題列會有紅色小鈕（🤚 討論中 ✕、☝️ xHigh ✕），卡片收起來也能一鍵關掉。
- 終端機：按 ctrl+x tab 移到手勢列，按鍵對應卡片位置 **Q W E R／A S D F／Z X C V**。
- 每張卡按鈕下面標明它會「直接送出」「填入」還是「開關」。你已經打的字不會被蓋掉：送出型會把草稿接在後面一起送，填入型會把台詞放在草稿前面。

## 在哪裡顯示

終端機、桌面 App、VS Code、手機 App 都會顯示這排按鈕。能畫 SVG 的地方（桌面、VS Code、手機）會有圖，終端機只有按鈕。

## 開發

```
claude plugin validate .
claude plugin test .
```

手勢清單在 [`hooks/register.tsx`](hooks/register.tsx) 的 `SIGNALS`；圖在 `hooks/art.ts`，由 `docs/signals.jpg` 產生。

## 致謝

靈感來自網路流傳的「Vibe Coding 常用戰術手勢」迷因圖，原作者不詳。`docs/original-meme.jpg` 只用來說明靈感出處，不在本 repo 的授權範圍內。如果你是原作者，請開 issue：要掛名或撤下都照你的意思。

外掛卡片用的插圖（`docs/signals.jpg`、`hooks/art.ts`）為 AI 生成的原創圖，沒有使用原迷因圖。

## 授權

[MIT](LICENSE)
