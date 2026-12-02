import { expect, test } from 'claude-code/testing'

const BAND = {
  plugin: 'vibe-coding-hand-signals',
  component: 'AbovePrompt',
  props: { hasSurvey: false, isCollapsed: false, isWorking: false, maxRows: 48 },
} as const

// Stand-ins for what the engine answers outside a test: a toast, the status line, the store, an empty prompt box.
const stubs = (on: any, draft = '') => {
  const kept = new Map<string, unknown>()
  on('ui.toast', () => ({ value: undefined }))
  on('ui.status', () => ({ value: undefined }))
  on('store.get', (_: any, e: any) => ({ value: kept.get(e.key) }))
  on('store.set', (_: any, e: any) => { kept.set(e.key, e.value); return { value: undefined } })
  on('prompt.read', () => ({ value: { text: draft, cursor: draft.length } }))
  return kept
}

test('the band draws twelve signals on every surface', async ($, on) => {
  stubs(on)
  for (const surface of ['terminal', 'desktop', 'vscode', 'mobile'] as const) {
    const ui = await $.ui.mount({ ...(BAND as any), surface })
    expect((await ui.find({ type: 'Text', text: /Tactical Hand Signals/ })) !== undefined).toBe(true)
    expect((await ui.find({ type: 'Button', key: 's11' })) !== undefined).toBe(true)
    if (surface !== 'terminal') expect((await ui.find({ type: 'Svg' })) !== undefined).toBe(true)
    await ui.unmount()
  }
})

test('先討論 blocks edits until 按你建議執行', async ($, on) => {
  const sent: string[] = []
  stubs(on)
  on('prompt.submit', (_, e) => { sent.push(e.text); return { text: e.text } as any })
  on('tool.call', () => ({ result: {} }))
  const ui = await $.ui.mount({ ...(BAND as any), surface: 'vscode' })
  await ui.press({ key: 's0' })
  const denied = await $.tool.call({ tool: 'Edit', file_path: '/x', old_string: 'a', new_string: 'b' } as any)
  expect(typeof (denied as any).deny).toBe('string')
  await ui.press({ key: 's1' })
  const allowed = await $.tool.call({ tool: 'Edit', file_path: '/x', old_string: 'a', new_string: 'b' } as any)
  expect((allowed as any).deny).toBe(undefined)
  expect(sent).toEqual(['按你建議執行。'])
  await ui.unmount()
})

test('a fill keeps what the person already typed', async ($, on) => {
  const fills: string[] = []
  stubs(on, 'Error: boom')
  on('prompt.fill', (_, e) => { fills.push(e.text); return { isFilled: true, text: e.text, cursor: e.text.length } as any })
  const ui = await $.ui.mount({ ...(BAND as any), surface: 'desktop' })
  await ui.press({ key: 's5' })
  expect(fills.length).toBe(1)
  expect(fills[0]!.startsWith('冒煙測試沒過')).toBe(true)
  expect(fills[0]!.endsWith('Error: boom')).toBe(true)
  await ui.unmount()
})

test('a sent line carries the draft along and clears the box', async ($, on) => {
  const sent: string[] = []
  const fills: string[] = []
  stubs(on, 'the login page')
  on('prompt.fill', (_, e) => { fills.push(e.text); return { isFilled: true, text: e.text, cursor: 0 } as any })
  on('prompt.submit', (_, e) => { sent.push(e.text); return { text: e.text } as any })
  const ui = await $.ui.mount({ ...(BAND as any), surface: 'vscode' })
  await ui.press({ key: 's7' })
  expect(fills).toEqual([''])
  expect(sent.length).toBe(1)
  expect(sent[0]!.startsWith('給我重做！！')).toBe(true)
  expect(sent[0]!.endsWith('the login page')).toBe(true)
  await ui.unmount()
})

test('switch chips in the title row turn the switch off', async ($, on) => {
  stubs(on)
  const ui = await $.ui.mount({ ...(BAND as any), surface: 'terminal' })
  await ui.press({ key: 's4' })
  expect((await ui.find({ type: 'Button', key: 'off-xhigh' })) !== undefined).toBe(true)
  await ui.press({ key: 'off-xhigh' })
  expect((await ui.find({ type: 'Button', key: 'off-xhigh' })) === undefined).toBe(true)
  await ui.unmount()
})

test('collapsing is remembered for the next session', async ($, on) => {
  const kept = stubs(on)
  const ui = await $.ui.mount({ ...(BAND as any), surface: 'desktop' })
  await ui.press({ key: 'toggle' })
  expect(kept.get('isOpen')).toBe(false)
  expect((await ui.find({ type: 'Button', key: 's0' })) === undefined).toBe(true)
  await ui.unmount()
})

test('the language button switches cards and sent lines, and is remembered', async ($, on) => {
  const sent: string[] = []
  const kept = stubs(on)
  on('prompt.submit', (_, e) => { sent.push(e.text); return { text: e.text } as any })
  const ui = await $.ui.mount({ ...(BAND as any), surface: 'desktop' })
  await ui.press({ key: 'lang' })
  expect(kept.get('lang')).toBe('en')
  expect((await ui.find({ type: 'Button', label: 'Redo it!!' })) !== undefined).toBe(true)
  await ui.press({ key: 's7' })
  await ui.press({ key: 'lang' })
  expect(kept.get('lang')).toBe('ja')
  await ui.press({ key: 's7' })
  await ui.press({ key: 'lang' })
  expect(kept.get('lang')).toBe('zh')
  expect(sent[0]!.startsWith('Redo it!!')).toBe(true)
  expect(sent[1]!.startsWith('やり直し！！')).toBe(true)
  await ui.unmount()
})
