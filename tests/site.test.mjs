import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'

const site = new URL(process.env.PAGES_BASE_URL || 'https://denis1stomin.github.io/beyond-the-prompt/')
site.pathname = site.pathname.replace(/\/?$/, '/')
const dist = new URL('../docs/.vitepress/dist/', import.meta.url)
const read = (file) => readFileSync(new URL(file, dist), 'utf8')
const url = (path) => new URL(path, site).href
const localPath = (path) => new URL(path, site).pathname
const htmlFile = (path) => path.endsWith('/') ? path + 'index.html' : path + '.html'

function hasTag(html, name, attributes) {
  const pattern = new RegExp('<' + name + '\\b[^>]*>', 'g')
  return (html.match(pattern) ?? []).some((tag) =>
    Object.entries(attributes).every(([key, value]) => tag.includes(' ' + key + '="' + value + '"'))
  )
}

test('the root sends visitors to the English home and offers direct links to both languages', () => {
  const html = read('index.html')
  assert.ok(hasTag(html, 'meta', { 'http-equiv': 'refresh', content: '0; url=' + localPath('en/') }))
  assert.ok(hasTag(html, 'link', { rel: 'canonical', href: url('en/') }))
  for (const home of ['en/', 'ru/']) {
    assert.ok(hasTag(html, 'a', { href: localPath(home) }), 'Missing root link to ' + home)
  }
})

for (const [russian, english] of [
  ['ru/', 'en/'],
  ['about', 'en/about'],
  ['guides/', 'en/guides/'],
  ['guides/opencode-setup', 'en/guides/opencode-setup'],
  ['guides/claude-code-cli', 'en/guides/claude-code-cli'],
  ['architecture/vendor-lock-in', 'en/architecture/vendor-lock-in']
]) {
  test(russian + ' and ' + english + ' stay available and link to each other', () => {
    for (const [path, lang, translation, translationLang] of [
      [russian, 'ru-RU', english, 'en'],
      [english, 'en-US', russian, 'ru']
    ]) {
      const html = read(htmlFile(path))
      assert.ok(hasTag(html, 'html', { lang }), path + ' has the wrong language')
      assert.ok(!hasTag(html, 'meta', { 'http-equiv': 'refresh' }), path + ' unexpectedly redirects')
      assert.ok(hasTag(html, 'link', { rel: 'canonical', href: url(path) }), path + ' has the wrong canonical URL')
      assert.ok(hasTag(html, 'a', { class: 'language-link', href: localPath(translation), hreflang: translationLang }),
        path + ' is missing its language switch')
      for (const [hreflang, alternate] of [['ru', russian], ['en', english], ['x-default', english]]) {
        assert.ok(hasTag(html, 'link', { rel: 'alternate', hreflang, href: url(alternate) }),
          path + ' is missing its ' + hreflang + ' alternate')
      }
    }
  })
}

test('the sitemap lists both homes and excludes the redirect', () => {
  const sitemap = read('sitemap.xml')
  const entries = sitemap.match(/<url>.*?<\/url>/gs) ?? []
  assert.ok(!entries.some((entry) => entry.includes('<loc>' + site.href + '</loc>')))
  for (const home of ['en/', 'ru/']) {
    const entry = entries.find((item) => item.includes('<loc>' + url(home) + '</loc>'))
    assert.ok(entry, 'Missing sitemap entry for ' + home)
    assert.ok(hasTag(entry, 'xhtml:link', { hreflang: 'en', href: url('en/') }))
    assert.ok(hasTag(entry, 'xhtml:link', { hreflang: 'ru', href: url('ru/') }))
  }
})
