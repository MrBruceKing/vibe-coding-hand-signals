import { atom, read, update } from 'claude-code'
import type { Register } from 'claude-code'

import { ART } from './art'

type Lang = 'zh' | 'en' | 'ja'
const LANGS: readonly Lang[] = ['zh', 'en', 'ja']
const LANG_NAME: Record<Lang, string> = { zh: '中文', en: 'EN', ja: '日本語' }
const isLang = (v: unknown): v is Lang => v === 'zh' || v === 'en' || v === 'ja'

const isShown = atom({ plugin: 'vibe-coding-hand-signals', key: 'isShown' } as const, true)
const isOpen = atom({ plugin: 'vibe-coding-hand-signals', key: 'isOpen' } as const, true)
const isHolding = atom({ plugin: 'vibe-coding-hand-signals', key: 'isHolding' } as const, false)
const isXHigh = atom({ plugin: 'vibe-coding-hand-signals', key: 'isXHigh' } as const, false)
const langAtom = atom({ plugin: 'vibe-coding-hand-signals', key: 'lang' } as const, 'zh' as Lang)

const EDIT_TOOLS = new Set(['Edit', 'Write', 'NotebookEdit'])

type Kind = 'send' | 'fill' | 'hold' | 'go' | 'xhigh' | 'compact' | 'rage'

// 4 × 3 cards map onto the keyboard's own 4 × 3 block: QWER / ASDF / ZXCV.
const HOTKEYS = ['q', 'w', 'e', 'r', 'a', 's', 'd', 'f', 'z', 'x', 'c', 'v'] as const

// Every word the band shows or sends, per language.
const UI = {
  zh: {
    hint: { send: '⚡ 直接送出', fill: '✎ 填入，可補充', hold: '⏻ 開關', go: '▶ 送出＋解除討論', xhigh: '⏻ 開關', compact: '⚡ 立即壓縮', rage: '⚡ 直接送出' },
    on: '● 開啟中',
    open: '收起',
    closed: '展開',
    keys: 'ctrl+x tab 後按 QWER／ASDF／ZXCV',
    chipHold: '🤚 討論中 ✕',
    statusHold: '🤚 討論模式：不動程式碼',
    statusXHigh: '☝️ 全部 xHigh',
    filled: '✎ 已填入，補充後按 Enter 送出。',
    holdOn: '🤚 收到。只討論，不改檔。',
    holdOff: '🤚 解除討論模式。',
    goText: '按你建議執行。',
    xhighOn: '☝️ 全員 xHigh，火力全開。',
    xhighOff: '☝️ xHigh 收回，回到原本的推理強度。',
    compacting: '👇 壓縮上下文中…',
    compacted: '👇 上下文壓縮完成。',
    rage: '🫡 已收到您的情緒。',
    deny: '🤚 討論模式中（Vibe Coding 手勢：先討論，不要動程式碼）。先討論，等使用者按「按你建議執行」再改檔。',
    shown: 'Vibe Coding 戰術手勢：已顯示。',
    hidden: 'Vibe Coding 戰術手勢：已收起（/signals on 叫回來）。',
    switched: '🌐 手勢列改用中文。',
  },
  en: {
    hint: { send: '⚡ Sends', fill: '✎ Fills, add more', hold: '⏻ Switch', go: '▶ Sends, ends discussion', xhigh: '⏻ Switch', compact: '⚡ Compacts now', rage: '⚡ Sends' },
    on: '● On',
    open: 'Collapse',
    closed: 'Expand',
    keys: 'ctrl+x tab, then QWER / ASDF / ZXCV',
    chipHold: '🤚 Discussing ✕',
    statusHold: '🤚 Discussion mode: no code edits',
    statusXHigh: '☝️ All xHigh',
    filled: '✎ Filled in. Add to it, then press Enter.',
    holdOn: '🤚 Copy. Talk only, no edits.',
    holdOff: '🤚 Discussion mode off.',
    goText: 'Go with your suggestion.',
    xhighOn: '☝️ Everyone on xHigh. Full power.',
    xhighOff: '☝️ xHigh off, back to the usual effort.',
    compacting: '👇 Compacting the context…',
    compacted: '👇 Context compacted.',
    rage: '🫡 Your feelings have been received.',
    deny: '🤚 Discussion mode is on (Vibe Coding hand signal: discuss first, don\'t touch the code). Discuss first; edit files only after the user presses "Go with your suggestion".',
    shown: 'Vibe Coding Tactical Hand Signals: shown.',
    hidden: 'Vibe Coding Tactical Hand Signals: hidden (/signals on brings it back).',
    switched: '🌐 Hand signals now in English.',
  },
  ja: {
    hint: { send: '⚡ すぐ送信', fill: '✎ 入力欄へ、追記可', hold: '⏻ スイッチ', go: '▶ 送信＋相談モード解除', xhigh: '⏻ スイッチ', compact: '⚡ すぐ圧縮', rage: '⚡ すぐ送信' },
    on: '● オン',
    open: 'たたむ',
    closed: 'ひらく',
    keys: 'ctrl+x tab のあと QWER／ASDF／ZXCV',
    chipHold: '🤚 相談中 ✕',
    statusHold: '🤚 相談モード：コードは触らない',
    statusXHigh: '☝️ 全部 xHigh',
    filled: '✎ 入力欄に入れました。追記して Enter で送信。',
    holdOn: '🤚 了解。相談だけ、ファイルは触りません。',
    holdOff: '🤚 相談モード解除。',
    goText: '提案どおりで実行して。',
    xhighOn: '☝️ 全員 xHigh、全力で。',
    xhighOff: '☝️ xHigh 解除、いつもの推論強度に戻します。',
    compacting: '👇 コンテキスト圧縮中…',
    compacted: '👇 コンテキスト圧縮完了。',
    rage: '🫡 お気持ち、受け取りました。',
    deny: '🤚 相談モード中（Vibe Coding ハンドサイン：まず相談、コードは触るな）。まず相談し、ユーザーが「提案どおりで実行」を押してからファイルを編集すること。',
    shown: 'Vibe Coding 戦術ハンドサイン：表示しました。',
    hidden: 'Vibe Coding 戦術ハンドサイン：隠しました（/signals on で戻せます）。',
    switched: '🌐 ハンドサインを日本語にしました。',
  },
} as const

type Signal = { kind: Kind; label: Record<Lang, string>; text?: Record<Lang, string> }

const SIGNALS: readonly Signal[] = [
  { kind: 'hold', label: { zh: '先討論，不要動程式碼', en: "Discuss first, don't touch the code", ja: 'まず相談、コードは触るな' } },
  { kind: 'go', label: { zh: '按你建議執行', en: 'Go with your suggestion', ja: '提案どおりで実行' } },
  {
    kind: 'fill',
    label: { zh: '換個提示詞試試', en: 'Try another prompt', ja: 'プロンプト変えてみて' },
    text: { zh: '換個做法試試：', en: 'Try it another way: ', ja: '別のやり方で試して：' },
  },
  {
    kind: 'fill',
    label: { zh: '開八個 subagent', en: 'Spin up eight subagents', ja: 'subagent を8個起動' },
    text: { zh: '開八個 subagent 平行處理：', en: 'Spin up eight subagents in parallel for: ', ja: 'subagent を8個並列で起動して：' },
  },
  { kind: 'xhigh', label: { zh: '全部用 xHigh！', en: 'Everything on xHigh!', ja: '全部 xHigh で！' } },
  {
    kind: 'fill',
    label: { zh: '冒煙測試沒過', en: 'Smoke test failed', ja: 'スモークテスト落ちた' },
    text: {
      zh: '冒煙測試沒過。先找出原因再修，修完重跑測試，把結果給我看。錯誤訊息：',
      en: 'Smoke test failed. Find the cause before fixing, rerun the tests after, and show me the result. Error: ',
      ja: 'スモークテストが落ちた。まず原因を突き止めてから直して、直したらテストを再実行して結果を見せて。エラー：',
    },
  },
  {
    kind: 'send',
    label: { zh: '我靠你怎麼又忘了？', en: 'You forgot AGAIN?', ja: 'おい、また忘れたのか？' },
    text: {
      zh: '你怎麼又忘了？回頭重讀這個對話裡我交代過的規則與決定，列出你漏掉的，然後照做。',
      en: 'You forgot AGAIN? Go back and reread the rules and decisions I gave you in this chat, list the ones you missed, then follow them.',
      ja: 'また忘れたの？この会話で伝えたルールと決定を読み直して、抜けていたものを挙げてから、その通りにやって。',
    },
  },
  {
    kind: 'send',
    label: { zh: '給我重做！！', en: 'Redo it!!', ja: 'やり直し！！' },
    text: { zh: '給我重做！！整個重來，換個做法。', en: 'Redo it!! Start over, with a different approach.', ja: 'やり直し！！最初から、別のやり方で。' },
  },
  {
    kind: 'send',
    label: { zh: '你寫的這是啥？？', en: 'What did you even write??', ja: 'これ何書いたの？？' },
    text: {
      zh: '你寫的這是啥？？用白話解釋你剛剛做了什麼、為什麼這樣做。',
      en: 'What did you even write?? Explain in plain words what you just did and why.',
      ja: 'これ何書いたの？？今やったことと、なぜそうしたのかを、わかりやすく説明して。',
    },
  },
  { kind: 'compact', label: { zh: '快，上下文壓縮一下！！', en: 'Compact the context, now!!', ja: '早く、コンテキスト圧縮！！' } },
  {
    kind: 'rage',
    label: { zh: '你個 $@%#&！！！', en: 'You $@%#&!!!', ja: 'この $@%#&！！！' },
    text: {
      zh: '（指揮官現在非常不爽）停下來，冷靜檢討剛剛哪裡做錯，給我修正方案，先不要動手。',
      en: '(The commander is very unhappy right now.) Stop. Calmly review what went wrong, give me a plan to fix it, and do not touch anything yet.',
      ja: '（指揮官は今とても不機嫌です）止まって。何を間違えたか冷静に振り返って、修正案を出して。まだ手は動かさないで。',
    },
  },
  {
    kind: 'send',
    label: { zh: '什麼？我來維護？！', en: 'Wait, I maintain this?!', ja: 'え、俺が保守するの？！' },
    text: {
      zh: '什麼？我來維護？！寫一份我看得懂的維護說明：怎麼跑、怎麼改、壞了去哪裡看。',
      en: 'Wait, I maintain this?! Write a maintenance guide I can follow: how to run it, how to change it, where to look when it breaks.',
      ja: 'え、俺が保守するの？！わかる保守手順書を書いて：動かし方、直し方、壊れたらどこを見るか。',
    },
  },
]

const statusText = (lang: Lang, holding: boolean, xhigh: boolean) => {
  const t = UI[lang]
  const parts = [holding ? t.statusHold : '', xhigh ? t.statusXHigh : ''].filter(s => s !== '')
  return parts.length > 0 ? parts.join('｜') : undefined
}

const card = (i: number) => {
  const a = ART[i]!
  const uri = `data:image/jpeg;base64,${a.b64}`
  return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${a.w}" height="${a.h}" viewBox="0 0 ${a.w} ${a.h}"><rect width="${a.w}" height="${a.h}" fill="#ffffff"/><image width="${a.w}" height="${a.h}" href="${uri}" xlink:href="${uri}"/></svg>`
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    await $.command.register({ name: 'signals', description: 'Vibe Coding hand signals: on / off / zh / en / ja' })
    // Shown, open and language are remembered across sessions; the switches are not (each session starts clean).
    const shown = await $.store.get('isShown')
    const open = await $.store.get('isOpen')
    const lang = await $.store.get('lang')
    if (typeof shown === 'boolean') await update($, isShown, () => shown)
    if (typeof open === 'boolean') await update($, isOpen, () => open)
    if (isLang(lang)) await update($, langAtom, () => lang)
    $.ui.status(statusText(await read($, langAtom), await read($, isHolding), await read($, isXHigh)))
    return next(e)
  })

  on('command.run', { command: 'signals' }, async ($, e) => {
    const arg = String((e as { args?: string }).args ?? '').trim().toLowerCase()
    if (isLang(arg)) {
      await update($, langAtom, () => arg)
      await $.store.set('lang', arg)
      $.ui.status(statusText(arg, await read($, isHolding), await read($, isXHigh)))
      return { text: UI[arg].switched }
    }
    const now = arg === 'on' ? true : arg === 'off' ? false : !(await read($, isShown))
    await update($, isShown, () => now)
    await $.store.set('isShown', now)
    const t = UI[await read($, langAtom)]
    return { text: now ? t.shown : t.hidden }
  })

  // Discuss first, don't touch the code: refuse edits.
  on('tool.call', async ($, e, next) => {
    if (EDIT_TOOLS.has(e.tool) && (await read($, isHolding))) {
      return { deny: UI[await read($, langAtom)].deny }
    }
    return next(e)
  }).catch(($, e, next) => (next.called ? next(e) : next(e)))

  // Everything on xHigh.
  on('turn.step', async function* ($, e, next) {
    const boost = e.effort !== undefined && (await read($, isXHigh))
    return yield* next(boost ? { ...e, effort: 'xhigh' } : e)
  })

  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    if (e.props.hasSurvey || !(await read($, isShown))) return next(e)
    const els = $.ui.resolve(e) as Record<string, any>
    const { Box, Button, Text } = els
    const Svg = els.Svg
    const open = await read($, isOpen)
    const holding = await read($, isHolding)
    const xhigh = await read($, isXHigh)
    const lang = await read($, langAtom)
    const t = UI[lang]

    // Text the person already typed is kept: a sent line carries it along, a filled line goes in front of it.
    const sendWithDraft = async (text: string) => {
      const draft = (await $.prompt.read()).text.trim()
      if (draft !== '') await $.prompt.fill({ text: '', mode: 'replace' })
      return $.prompt.submit({ text: draft === '' ? text : `${text}\n\n${draft}` })
    }

    const press = async (kind: Kind, line: string) => {
      if (kind === 'send') return sendWithDraft(line)
      if (kind === 'fill') {
        const draft = (await $.prompt.read()).text
        const text = draft.trim() === '' ? line : `${line}\n${draft}`
        const done = await $.prompt.fill({ text, mode: 'replace', cursor: text.length })
        if (!done.isFilled && done.refusal === 'no_composer') return $.prompt.submit({ text: line })
        if (done.isFilled) $.ui.toast(t.filled)
        return
      }
      if (kind === 'hold') {
        const now = !(await read($, isHolding))
        await update($, isHolding, () => now)
        $.ui.status(statusText(lang, now, await read($, isXHigh)))
        $.ui.toast(now ? t.holdOn : t.holdOff)
        return
      }
      if (kind === 'go') {
        await update($, isHolding, () => false)
        $.ui.status(statusText(lang, false, await read($, isXHigh)))
        return sendWithDraft(t.goText)
      }
      if (kind === 'xhigh') {
        const now = !(await read($, isXHigh))
        await update($, isXHigh, () => now)
        $.ui.status(statusText(lang, await read($, isHolding), now))
        $.ui.toast(now ? t.xhighOn : t.xhighOff)
        return
      }
      if (kind === 'compact') {
        $.ui.toast(t.compacting)
        await $.session.compact()
        $.ui.toast(t.compacted)
        return
      }
      $.ui.toast(t.rage)
      return sendWithDraft(line)
    }

    const toggleOpen = async () => {
      const now = !(await read($, isOpen))
      await update($, isOpen, () => now)
      await $.store.set('isOpen', now)
    }

    const nextLang = async () => {
      const now = LANGS[(LANGS.indexOf(lang) + 1) % LANGS.length]!
      await update($, langAtom, () => now)
      await $.store.set('lang', now)
      $.ui.status(statusText(now, await read($, isHolding), await read($, isXHigh)))
    }

    const header = (
      <Box flexDirection="row" gap={1} alignItems="center">
        <Text bold color="#1f7a8c">Vibe Coding Tactical Hand Signals</Text>
        {holding ? <Button key="off-hold" label={t.chipHold} variant="primary" onPress={() => press('hold', '')} /> : null}
        {xhigh ? <Button key="off-xhigh" label="☝️ xHigh ✕" variant="primary" onPress={() => press('xhigh', '')} /> : null}
        <Button key="toggle" label={open ? t.open : t.closed} variant="secondary" onPress={toggleOpen} />
        <Button key="lang" label={`🌐 ${LANG_NAME[lang]}`} variant="secondary" onPress={nextLang} />
        {open && e.surface === 'terminal' ? <Text dimColor>{t.keys}</Text> : null}
      </Box>
    )
    if (!open) return header

    return (
      <Box flexDirection="column" gap={1}>
        {header}
        {[0, 1, 2].map(r => (
          <Box key={`r${r}`} flexDirection="row" gap={1}>
            {SIGNALS.slice(r * 4, r * 4 + 4).map((s, j) => {
              const i = r * 4 + j
              const lit = (i === 0 && holding) || (i === 4 && xhigh)
              const label = s.label[lang]
              return (
                <Box key={`c${i}`} width="25%" flexGrow={1} flexShrink={1} flexDirection="column" alignItems="center" justifyContent="space-between" borderStyle="round" borderColor={lit ? '#c0392b' : '#bbbbbb'} paddingY={0}>
                  {Svg !== undefined ? <Svg source={card(i)} alt={label} width={75} height={100} /> : null}
                  <Button key={`s${i}`} label={label} hotkey={HOTKEYS[i]} variant={lit ? 'primary' : 'secondary'} onPress={() => press(s.kind, s.text?.[lang] ?? '')} />
                  <Text dimColor>{lit ? t.on : t.hint[s.kind]}</Text>
                </Box>
              )
            })}
          </Box>
        ))}
      </Box>
    )
  })
}
