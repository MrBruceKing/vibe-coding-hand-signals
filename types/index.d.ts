declare module 'claude-code' {
  interface PluginState {
    'vibe-coding-hand-signals': {
      /** The band is drawn. */
      isShown: boolean
      /** Cards open; false shows the title row alone. */
      isOpen: boolean
      /** 先討論，不要動程式碼: file edits are refused. */
      isHolding: boolean
      /** 全部用 xHigh: every model step asks for xhigh effort. */
      isXHigh: boolean
      /** Language of the cards, hints and lines sent: zh (Traditional Chinese), en, ja. */
      lang: 'zh' | 'en' | 'ja'
    }
  }
}
