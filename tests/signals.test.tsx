import { expect, test } from 'claude-code/testing'

const BAND = {
  plugin: 'vibe-coding-hand-signals',
  component: 'AbovePrompt',
  props: { hasSurvey: false, isCollapsed: false, isWorking: false, maxRows: 48 },
} as const

test('the band draws twelve signals on every surface', async ($, on) => {
  on('ui.toast', () => ({ value: undefined }))
  on('ui.status', () => ({ value: undefined }))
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
  on('ui.toast', () => ({ value: undefined }))
  on('ui.status', () => ({ value: undefined }))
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
