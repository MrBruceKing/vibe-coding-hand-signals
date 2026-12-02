import { atom, read, update } from 'claude-code'
import type { Register } from 'claude-code'

import { ART } from './art'

const isShown = atom({ plugin: 'vibe-coding-hand-signals', key: 'isShown' } as const, true)
const isOpen = atom({ plugin: 'vibe-coding-hand-signals', key: 'isOpen' } as const, true)
const isHolding = atom({ plugin: 'vibe-coding-hand-signals', key: 'isHolding' } as const, false)
const isXHigh = atom({ plugin: 'vibe-coding-hand-signals', key: 'isXHigh' } as const, false)

const EDIT_TOOLS = new Set(['Edit', 'Write', 'NotebookEdit'])

type Act =
  | { kind: 'send'; text: string }
  | { kind: 'fill'; text: string }
  | { kind: 'hold' }
  | { kind: 'go' }
  | { kind: 'xhigh' }
  | { kind: 'compact' }
  | { kind: 'rage'; text: string }

const SIGNALS: readonly { label: string; act: Act }[] = [
  { label: '先討論，不要動程式碼', act: { kind: 'hold' } },
  { label: '按你建議執行', act: { kind: 'go' } },
  { label: '換個提示詞試試', act: { kind: 'fill', text: '換個做法試試：' } },
  { label: '開八個 subagent', act: { kind: 'fill', text: '開八個 subagent 平行處理：' } },
  { label: '全部用 xHigh！', act: { kind: 'xhigh' } },
  { label: '冒煙測試沒過', act: { kind: 'send', text: '冒煙測試沒過。先找出原因再修，修完重跑測試，把結果給我看。' } },
  { label: '我靠你怎麼又忘了？', act: { kind: 'send', text: '你怎麼又忘了？回頭重讀這個對話裡我交代過的規則與決定，列出你漏掉的，然後照做。' } },
  { label: '給我重做！！', act: { kind: 'send', text: '給我重做！！整個重來，換個做法。' } },
  { label: '你寫的這是啥？？', act: { kind: 'send', text: '你寫的這是啥？？用白話解釋你剛剛做了什麼、為什麼這樣做。' } },
  { label: '快，上下文壓縮一下！！', act: { kind: 'compact' } },
  { label: '你個 $@%#&！！！', act: { kind: 'rage', text: '（指揮官現在非常不爽）停下來，冷靜檢討剛剛哪裡做錯，給我修正方案，先不要動手。' } },
  { label: '什麼？我來維護？！', act: { kind: 'send', text: '什麼？我來維護？！寫一份我看得懂的維護說明：怎麼跑、怎麼改、壞了去哪裡看。' } },
]

const statusText = (holding: boolean, xhigh: boolean) => {
  const parts = [holding ? '🤚 討論模式：不動程式碼' : '', xhigh ? '☝️ 全部 xHigh' : ''].filter(s => s !== '')
  return parts.length > 0 ? parts.join('｜') : undefined
}

const card = (i: number) => {
  const a = ART[i]!
  const uri = `data:image/jpeg;base64,${a.b64}`
  return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${a.w}" height="${a.h}" viewBox="0 0 ${a.w} ${a.h}"><rect width="${a.w}" height="${a.h}" fill="#ffffff"/><image width="${a.w}" height="${a.h}" href="${uri}" xlink:href="${uri}"/></svg>`
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    await $.command.register({ name: 'signals', description: 'Vibe Coding 戰術手勢列：on / off' })
    $.ui.status(statusText(await read($, isHolding), await read($, isXHigh)))
    return next(e)
  })

  on('command.run', { command: 'signals' }, async ($, e) => {
    const arg = String((e as { args?: string }).args ?? '').trim().toLowerCase()
    const now = arg === 'on' ? true : arg === 'off' ? false : !(await read($, isShown))
    await update($, isShown, () => now)
    return { text: now ? 'Vibe Coding Tactical Hand Signals：已顯示。' : 'Vibe Coding Tactical Hand Signals：已收起（/signals on 叫回來）。' }
  })

  // 先討論，不要動程式碼：擋改檔
  on('tool.call', async ($, e, next) => {
    if (EDIT_TOOLS.has(e.tool) && (await read($, isHolding))) {
      return { deny: '🤚 討論模式中（Vibe Coding 手勢：先討論，不要動程式碼）。先討論，等使用者按「按你建議執行」再改檔。' }
    }
    return next(e)
  }).catch(($, e, next) => (next.called ? next(e) : next(e)))

  // 全部用 xHigh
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

    const press = async (act: Act) => {
      if (act.kind === 'send') return $.prompt.submit({ text: act.text })
      if (act.kind === 'fill') return $.prompt.fill({ text: act.text, mode: 'replace' })
      if (act.kind === 'hold') {
        const now = !(await read($, isHolding))
        await update($, isHolding, () => now)
        $.ui.status(statusText(now, await read($, isXHigh)))
        $.ui.toast(now ? '🤚 收到。只討論，不改檔。' : '🤚 解除討論模式。')
        return
      }
      if (act.kind === 'go') {
        await update($, isHolding, () => false)
        $.ui.status(statusText(false, await read($, isXHigh)))
        return $.prompt.submit({ text: '按你建議執行。' })
      }
      if (act.kind === 'xhigh') {
        const now = !(await read($, isXHigh))
        await update($, isXHigh, () => now)
        $.ui.status(statusText(await read($, isHolding), now))
        $.ui.toast(now ? '☝️ 全員 xHigh，火力全開。' : '☝️ xHigh 收回，回到原本的推理強度。')
        return
      }
      if (act.kind === 'compact') {
        $.ui.toast('👇 壓縮上下文中…')
        await $.session.compact()
        $.ui.toast('👇 上下文壓縮完成。')
        return
      }
      $.ui.toast('🫡 已收到您的情緒。')
      return $.prompt.submit({ text: act.text })
    }

    const header = (
      <Box flexDirection="row" gap={1} alignItems="center">
        <Text bold color="#1f7a8c">Vibe Coding Tactical Hand Signals</Text>
        {holding ? <Text color="#c0392b">🤚 討論中</Text> : null}
        {xhigh ? <Text color="#c0392b">☝️ xHigh</Text> : null}
        <Button key="toggle" label={open ? '收起' : '展開'} variant="secondary" onPress={() => update($, isOpen, v => !v)} />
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
              return (
                <Box key={`c${i}`} width="25%" flexGrow={1} flexShrink={1} flexDirection="column" alignItems="center" justifyContent="space-between" borderStyle="round" borderColor={lit ? '#c0392b' : '#bbbbbb'} paddingY={0}>
                  {Svg !== undefined ? <Svg source={card(i)} alt={s.label} width={75} height={100} /> : null}
                  <Button key={`s${i}`} label={s.label} variant={lit ? 'primary' : 'secondary'} onPress={() => press(s.act)} />
                </Box>
              )
            })}
          </Box>
        ))}
      </Box>
    )
  })
}
