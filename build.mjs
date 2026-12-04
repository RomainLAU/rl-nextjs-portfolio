// Builds the static site into dist/. No dependencies: `node build.mjs`.
// - one HTML page per language, with CSS and JS inlined (no extra request before first paint)
// - SEO: canonical, hreflang, Open Graph / Twitter cards, JSON-LD (Person, ProfilePage, WebSite)
// - CSP with hashes of the inline style and script
// - sitemap.xml, 404.html, and everything in public/ copied as is
import { createHash } from 'node:crypto'
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { EMAIL, PROFILES, SITE, pages } from './src/content.mjs'

const read = (f) => readFileSync(new URL(f, import.meta.url), 'utf8')
const out = (f) => new URL(`dist/${f}`, import.meta.url)
const today = new Date().toISOString().slice(0, 10)

const minifyCss = (css) =>
  css
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/\s+/g, ' ')
    .replace(/\s*([{}:;,>])\s*/g, '$1')
    .replace(/;}/g, '}')
    .trim()

const css = minifyCss(read('src/style.css'))
const js = read('src/script.js').trim()
const template = read('src/page.html')
const sha = (s) => `'sha256-${createHash('sha256').update(s).digest('base64')}'`

const csp = [
  "default-src 'self'",
  `script-src 'self' ${sha(js)}`,
  `style-src 'self' ${sha(css)}`,
  "img-src 'self' data:",
  "font-src 'self'",
  "connect-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
].join('; ')

const logo = {
  react:
    '<span class="chip"><svg class="logo" viewBox="-11.5 -10.2 23 20.5" aria-hidden="true"><circle r="2.05" fill="#149eca"/><g fill="none" stroke="#149eca" stroke-width="1.2"><ellipse rx="11" ry="4.2"/><ellipse rx="11" ry="4.2" transform="rotate(60)"/><ellipse rx="11" ry="4.2" transform="rotate(120)"/></g></svg>React</span>',
  figma:
    '<span class="chip"><svg class="logo" viewBox="0 0 38 57" aria-hidden="true"><path fill="#1abcfe" d="M19 28.5a9.5 9.5 0 1 1 19 0 9.5 9.5 0 0 1-19 0z"/><path fill="#0acf83" d="M0 47.5A9.5 9.5 0 0 1 9.5 38H19v9.5a9.5 9.5 0 1 1-19 0z"/><path fill="#ff7262" d="M19 0v19h9.5a9.5 9.5 0 1 0 0-19H19z"/><path fill="#f24e1e" d="M0 9.5A9.5 9.5 0 0 0 9.5 19H19V0H9.5A9.5 9.5 0 0 0 0 9.5z"/><path fill="#a259ff" d="M0 28.5A9.5 9.5 0 0 0 9.5 38H19V19H9.5A9.5 9.5 0 0 0 0 28.5z"/></svg>Figma</span>',
}

const url = (path) => SITE + path

function jsonLd(p) {
  const person = {
    '@type': 'Person',
    '@id': `${SITE}/#person`,
    name: 'Romain Laurent',
    givenName: 'Romain',
    familyName: 'Laurent',
    url: `${SITE}/`,
    image: url(p.ogImage),
    jobTitle: p.jobTitle,
    description: p.description,
    email: `mailto:${EMAIL}`,
    address: { '@type': 'PostalAddress', addressLocality: 'Orléans', addressRegion: 'Centre-Val de Loire', addressCountry: 'FR' },
    knowsAbout: ['Front-end development', 'Web development', 'React', 'Next.js', 'TypeScript', 'JavaScript', 'Figma', 'UI design'],
    knowsLanguage: ['fr', 'en'],
    sameAs: PROFILES,
  }
  const graph = [
    { '@type': 'WebSite', '@id': `${SITE}/#website`, url: `${SITE}/`, name: 'Romain Laurent', inLanguage: ['fr', 'en'], publisher: { '@id': `${SITE}/#person` } },
    {
      '@type': 'ProfilePage',
      '@id': `${url(p.path)}#page`,
      url: url(p.path),
      name: p.title,
      description: p.description,
      inLanguage: p.lang,
      dateModified: today,
      isPartOf: { '@id': `${SITE}/#website` },
      mainEntity: { '@id': `${SITE}/#person` },
    },
    person,
  ]
  // "<" escaped so the JSON can never close the script element
  return JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c')
}

function render(p) {
  const other = pages[p.switchLang]
  const note = p.note
    .replace('%REACT%', logo.react)
    // the period goes inside the chip, so it never wraps onto a line of its own
    .replace('%FIGMA%.', logo.figma.replace('Figma</span>', 'Figma.</span>'))
    .replace('%MAIL%', `<a class="mail" href="mailto:${EMAIL}" data-hint="${p.mailHint}"><span>${EMAIL}</span></a>`)
  const vars = {
    ...p,
    note,
    url: url(p.path),
    urlFr: url(pages.fr.path),
    urlEn: url(pages.en.path),
    ogImageUrl: url(p.ogImage),
    localeAlt: other.locale,
    switchPath: other.path,
    css,
    js,
    csp,
    jsonld: jsonLd(p),
  }
  return template.replace(/\{\{(\w+)\}\}/g, (_, k) => {
    if (!(k in vars)) throw new Error(`Missing value for {{${k}}}`)
    return vars[k]
  })
}

rmSync(out(''), { recursive: true, force: true })
mkdirSync(out('en'), { recursive: true })
cpSync(new URL('public', import.meta.url), out(''), { recursive: true })

writeFileSync(out('index.html'), render(pages.fr))
writeFileSync(out('en/index.html'), render(pages.en))

writeFileSync(
  out('404.html'),
  `<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Page introuvable · Romain Laurent</title><meta name="robots" content="noindex"><link rel="icon" href="/favicon.svg" type="image/svg+xml"><style>${css}</style></head><body><header class="bar"><span>Romain Laurent</span></header><main class="note"><p>Oups, cette page n’existe pas. <a href="/">Retour à l’accueil</a>.</p><p class="sign" lang="en">Page not found. <a href="/en">Back home</a>.</p></main><footer class="bar"></footer></body></html>`,
)

const alternates = Object.values(pages)
  .map((q) => `<xhtml:link rel="alternate" hreflang="${q.lang}" href="${url(q.path)}"/>`)
  .join('')
writeFileSync(
  out('sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${Object.values(pages)
  .map((p) => `<url><loc>${url(p.path)}</loc>${alternates}<xhtml:link rel="alternate" hreflang="x-default" href="${url(pages.fr.path)}"/><lastmod>${today}</lastmod></url>`)
  .join('\n')}
</urlset>
`,
)

console.log(`Built dist/ (${today}): /, /en, /404, sitemap.xml`)
