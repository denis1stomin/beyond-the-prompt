import DefaultTheme from 'vitepress/theme'
import type { Theme } from 'vitepress'
import LanguageLink from './LanguageLink.vue'

export default {
  extends: DefaultTheme,
  enhanceApp({ app }) {
    app.component('LanguageLink', LanguageLink)
  }
} satisfies Theme
