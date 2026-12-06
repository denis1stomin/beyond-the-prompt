import { defineConfig, type HeadConfig } from 'vitepress'
import { existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const site = new URL(process.env.PAGES_BASE_URL || 'https://denis1stomin.github.io/beyond-the-prompt/')
site.pathname = site.pathname.replace(/\/?$/, '/')
const base = site.pathname
const docs = fileURLToPath(new URL('../', import.meta.url))
const route = (path: string) => path.replace(/(^|\/)index\.md$/, '$1').replace(/\.md$/, '')
const russianHome = 'ru/index.md'
const englishHome = 'en/index.md'
const homeAlternates = [
  { url: route(russianHome), lang: 'ru' },
  { url: route(englishHome), lang: 'en' }
]

function localizedPages(path: string) {
  if (path === russianHome || path === englishHome) {
    return { ru: russianHome, en: englishHome }
  }
  const ru = path.replace(/^en\//, '')
  return { ru, en: 'en/' + ru }
}

export default defineConfig({
  title: 'Beyond the Prompt',
  base,
  cleanUrls: true,
  lastUpdated: true,
  head: [['link', { rel: 'icon', type: 'image/svg+xml', href: `${base}favicon.svg` }]],
  sitemap: {
    hostname: site.href,
    transformItems(items) {
      return items.filter(({ url }) => url !== '').map((item) =>
        homeAlternates.some(({ url }) => url === item.url)
          ? { ...item, links: homeAlternates }
          : item
      )
    }
  },
  transformPageData({ relativePath, frontmatter }) {
    const english = relativePath.startsWith('en/')
    const pages = localizedPages(relativePath)
    const translation = english ? pages.ru : pages.en
    const home = english ? russianHome : englishHome
    return {
      frontmatter: {
        ...frontmatter,
        languageLink: '/' + route(
          translation !== 'index.md' && existsSync(docs + translation) ? translation : home
        )
      }
    }
  },
  transformHead({ pageData }) {
    const path = pageData.relativePath
    if (path === 'index.md') {
      return [
        ['meta', { 'http-equiv': 'refresh', content: '0; url=' + base + route(englishHome) }],
        ['link', { rel: 'canonical', href: new URL(route(englishHome), site).href }]
      ]
    }
    if (path === '404.md') return [['meta', { name: 'robots', content: 'noindex' }]]
    const en = path.startsWith('en/')
    const pages = localizedPages(path)
    const pair = en ? pages.ru : pages.en
    const title = `${pageData.title} | Beyond the Prompt`
    const description = pageData.description
    const url = new URL(route(path), site).href
    const image = new URL('og.png', site).href
    const head: HeadConfig[] = [
      ['link', { rel: 'canonical', href: url }],
      ['meta', { property: 'og:title', content: title }],
      ['meta', { property: 'og:description', content: description }],
      ['meta', { property: 'og:url', content: url }],
      ['meta', { property: 'og:type', content: path.includes('guides/') && !path.endsWith('index.md') || path.includes('architecture/') ? 'article' : 'website' }],
      ['meta', { property: 'og:site_name', content: 'Beyond the Prompt' }],
      ['meta', { property: 'og:locale', content: en ? 'en_US' : 'ru_RU' }],
      ['meta', { property: 'og:image', content: image }],
      ['meta', { property: 'og:image:width', content: '1200' }],
      ['meta', { property: 'og:image:height', content: '630' }],
      ['meta', { property: 'og:image:alt', content: 'Beyond the Prompt — Architectural thinking in the age of AI' }],
      ['meta', { name: 'twitter:card', content: 'summary_large_image' }],
      ['meta', { name: 'twitter:title', content: title }],
      ['meta', { name: 'twitter:description', content: description }],
      ['meta', { name: 'twitter:image', content: image }],
      ['meta', { name: 'twitter:image:alt', content: 'Beyond the Prompt — Architectural thinking in the age of AI' }]
    ]
    if (existsSync(`${docs}${pair}`)) {
      head.push(
        ['link', { rel: 'alternate', hreflang: 'ru', href: new URL(route(pages.ru), site).href }],
        ['link', { rel: 'alternate', hreflang: 'en', href: new URL(route(pages.en), site).href }],
        ['link', { rel: 'alternate', hreflang: 'x-default', href: new URL(route(pages.en), site).href }],
        ['meta', { property: 'og:locale:alternate', content: en ? 'ru_RU' : 'en_US' }]
      )
    }
    return head
  },
  locales: {
    root: {
      link: '/ru/',
      lang: 'ru-RU',
      description: 'Архитектурное мышление в эпоху AI',
      themeConfig: {
        nav: [
          { text: 'Главная', link: '/ru/' },
          { text: 'Гайды', link: '/guides/' },
          { text: 'Архитектура', link: '/architecture/vendor-lock-in' },
          { text: 'Об авторе', link: '/about' },
          { component: 'LanguageLink' }
        ],
        sidebar: {
          '/guides/': [
            { text: 'Все гайды', link: '/guides/' },
            { text: 'OpenCode', link: '/guides/opencode-setup' },
            { text: 'Claude Code CLI', link: '/guides/claude-code-cli' }
          ],
          '/architecture/': [
            { text: 'Зависимость от AI-провайдера', link: '/architecture/vendor-lock-in' }
          ]
        },
        outline: { label: 'На этой странице' },
        lastUpdated: { text: 'Обновлено' }
      }
    },
    en: {
      lang: 'en-US',
      description: 'Architectural thinking in the age of AI',
      themeConfig: {
        nav: [
          { text: 'Home', link: '/en/' },
          { text: 'Guides', link: '/en/guides/' },
          { text: 'Architecture', link: '/en/architecture/vendor-lock-in' },
          { text: 'About', link: '/en/about' },
          { component: 'LanguageLink' }
        ],
        sidebar: {
          '/en/guides/': [
            { text: 'All guides', link: '/en/guides/' },
            { text: 'OpenCode', link: '/en/guides/opencode-setup' },
            { text: 'Claude Code CLI', link: '/en/guides/claude-code-cli' }
          ],
          '/en/architecture/': [
            { text: 'AI vendor lock-in', link: '/en/architecture/vendor-lock-in' }
          ]
        },
        outline: { label: 'On this page' },
        lastUpdated: { text: 'Last updated' }
      }
    }
  },
  themeConfig: {
    logo: { src: '/logo.svg', alt: 'Beyond the Prompt' },
    socialLinks: [{ icon: 'github', link: 'https://github.com/denis1stomin' }],
    search: { provider: 'local' },
    footer: { message: 'Beyond the Prompt · Test first. Explain second.' }
  }
})
