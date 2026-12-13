import { createHighlighterCore } from 'shiki/core'
import { createJavaScriptRegexEngine } from 'shiki/engine/javascript'
import pieGrammar from './pie.tmLanguage.json'

// Colours for Pie code blocks, in the site's palette, on the dark code background.
const theme = {
  name: 'pie-site',
  type: 'dark' as const,
  colors: { 'editor.background': '#141416', 'editor.foreground': '#e8e8e4' },
  tokenColors: [
    { scope: ['comment'], settings: { foreground: '#86868a', fontStyle: 'italic' } },
    { scope: ['string'], settings: { foreground: '#ff8fc7' } },
    { scope: ['constant.character.escape', 'punctuation.section.embedded'], settings: { foreground: '#ffc928' } },
    { scope: ['constant.numeric', 'constant.language.boolean'], settings: { foreground: '#ffc928' } },
    { scope: ['keyword.control', 'keyword.operator.custom'], settings: { foreground: '#ff6a45' } },
    { scope: ['constant.language.types'], settings: { foreground: '#8f9bff' } },
    { scope: ['support.function.builtin'], settings: { foreground: '#ffc928', fontStyle: 'italic' } },
    { scope: ['entity.name.function'], settings: { foreground: '#ffffff', fontStyle: 'bold' } },
    { scope: ['variable.other.member'], settings: { foreground: '#e8e8e4' } },
    { scope: ['keyword.operator', 'punctuation', 'variable.other.symbol'], settings: { foreground: '#a2a29e' } },
    { scope: ['variable.other'], settings: { foreground: '#e8e8e4' } },
  ],
}

let ready: ReturnType<typeof createHighlighterCore> | null = null
export function getHighlighter() {
  if (!ready) {
    ready = createHighlighterCore({
      themes: [theme],
      langs: [{ ...(pieGrammar as any), name: 'pie' }],
      engine: createJavaScriptRegexEngine(),
    })
  }
  return ready
}
