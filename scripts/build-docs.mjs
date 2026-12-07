/**
 * Renders the QA documentation in docs/qa to static HTML for GitHub Pages.
 *
 * Usage: node scripts/build-docs.mjs [output folder]   (default: site/docs)
 *
 * - Markdown pages become .html pages; README.md becomes index.html.
 * - The Gherkin .feature file becomes a page with the file as a code block.
 * - Links between the documents point to the .html pages; links to code outside
 *   docs/qa point to the file on GitHub.
 * - Mermaid diagrams are drawn in the browser.
 * - The attachments folder is copied as it is.
 */
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { dirname, join, posix, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { Marked } from 'marked'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const source = join(root, 'docs/qa')
const output = resolve(root, process.argv[2] ?? 'site/docs')
const repository = 'https://github.com/undefined-username-error/QA-Demo'
const mermaidUrl = 'https://cdn.jsdelivr.net/npm/mermaid@12.4.1/dist/mermaid.esm.min.mjs'

const escapeHtml = (text) =>
  text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;')

/** The same anchors GitHub makes from headings. */
const slug = (text) =>
  text
    .trim()
    .toLowerCase()
    .replace(/<[^>]+>/g, '')
    .replace(/[^\p{L}\p{N}_\- ]/gu, '')
    .replaceAll(' ', '-')

/** The page a document is published as. */
const pageName = (file) => (file === 'README.md' ? 'index.html' : file.replace(/\.(md|feature)$/, '.html'))

/** Rewrites a link found in docs/qa so that it works on the published site. */
const rewriteHref = (href) => {
  if (/^([a-z]+:|#)/i.test(href)) return href
  const [path, anchor] = href.split('#')
  const target = resolve(source, path)
  const hash = anchor ? `#${anchor}` : ''
  if (target.startsWith(source)) {
    const inside = relative(source, target).split('\\').join('/')
    if (/\.(md|feature)$/.test(inside)) return pageName(inside) + hash
    return inside + hash
  }
  // Code and files outside the docs are shown on GitHub
  const inRepo = relative(root, target).split('\\').join('/')
  const kind = existsSync(target) && statSync(target).isDirectory() ? 'tree' : 'blob'
  return `${repository}/${kind}/main/${inRepo}${hash}`
}

const marked = new Marked({ gfm: true })
marked.use({
  renderer: {
    heading({ tokens, depth, text }) {
      return `<h${depth} id="${slug(text)}">${this.parser.parseInline(tokens)}</h${depth}>\n`
    },
    link({ href, title, tokens }) {
      const text = this.parser.parseInline(tokens)
      const url = rewriteHref(href)
      const external = /^https?:/.test(url) ? ' rel="noopener"' : ''
      return `<a href="${escapeHtml(url)}"${title ? ` title="${escapeHtml(title)}"` : ''}${external}>${text}</a>`
    },
    image({ href, title, text }) {
      return `<img src="${escapeHtml(rewriteHref(href))}" alt="${escapeHtml(text)}"${title ? ` title="${escapeHtml(title)}"` : ''} loading="lazy">`
    },
    code({ text, lang }) {
      if (lang === 'mermaid') return `<pre class="mermaid">${escapeHtml(text)}</pre>\n`
      return `<pre><code${lang ? ` class="language-${escapeHtml(lang)}"` : ''}>${escapeHtml(text)}</code></pre>\n`
    },
  },
})

const style = `
:root { color-scheme: light dark; --border: #d0d7de; --muted: #59636e; --bg-soft: #f6f8fa; --link: #0969da; }
@media (prefers-color-scheme: dark) { :root { --border: #3d444d; --muted: #9198a1; --bg-soft: #151b23; --link: #4493f8; } }
* { box-sizing: border-box; }
body { margin: 0; font: 16px/1.6 -apple-system, BlinkMacSystemFont, "Segoe UI", "Noto Sans", Helvetica, Arial, sans-serif; background: Canvas; color: CanvasText; }
header { border-bottom: 1px solid var(--border); background: var(--bg-soft); }
header nav { max-width: 1100px; margin: 0 auto; padding: 12px 24px; display: flex; gap: 20px; font-size: 14px; }
main { max-width: 1100px; margin: 0 auto; padding: 24px; }
a { color: var(--link); text-decoration: none; }
a:hover { text-decoration: underline; }
h1, h2, h3 { line-height: 1.25; margin: 24px 0 16px; font-weight: 600; }
h1 { font-size: 2em; padding-bottom: .3em; border-bottom: 1px solid var(--border); }
h2 { font-size: 1.5em; padding-bottom: .3em; border-bottom: 1px solid var(--border); }
h3 { font-size: 1.25em; }
table { border-collapse: collapse; display: block; overflow: auto; max-width: 100%; margin: 0 0 16px; }
th, td { border: 1px solid var(--border); padding: 6px 13px; vertical-align: top; }
th { background: var(--bg-soft); font-weight: 600; text-align: left; }
tr:nth-child(2n) td { background: color-mix(in srgb, var(--bg-soft) 60%, transparent); }
code { font: 85% ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; background: var(--bg-soft); padding: .2em .4em; border-radius: 6px; }
pre { background: var(--bg-soft); padding: 16px; border-radius: 6px; overflow: auto; line-height: 1.45; }
pre code { background: none; padding: 0; font-size: 85%; }
pre.mermaid { background: none; text-align: center; }
blockquote { margin: 0 0 16px; padding: 0 1em; color: var(--muted); border-left: .25em solid var(--border); }
img { max-width: 100%; border: 1px solid var(--border); border-radius: 6px; }
hr { border: 0; border-top: 1px solid var(--border); margin: 24px 0; }
`

const page = (title, body) => `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(title)} | TechStore QA documentation</title>
<style>${style}</style>
</head>
<body>
<header><nav><a href="../">← All reports</a><a href="index.html">QA documentation</a><a href="${repository}/tree/main/docs/qa">Source on GitHub</a></nav></header>
<main>
${body}
</main>
<script type="module">
  if (document.querySelector('pre.mermaid')) {
    const { default: mermaid } = await import('${mermaidUrl}');
    const dark = matchMedia('(prefers-color-scheme: dark)').matches;
    mermaid.initialize({ startOnLoad: false, theme: dark ? 'dark' : 'default' });
    await mermaid.run({ querySelector: 'pre.mermaid' });
  }
</script>
</body>
</html>
`

const titleOf = (markdown, fallback) => markdown.match(/^#\s+(.+)$/m)?.[1] ?? fallback

rmSync(output, { recursive: true, force: true })
mkdirSync(output, { recursive: true })

const files = readdirSync(source).filter((file) => /\.(md|feature)$/.test(file))
for (const file of files) {
  const text = readFileSync(join(source, file), 'utf8')
  let html
  let title
  if (file.endsWith('.feature')) {
    title = text.match(/^#\s*(.+)$/m)?.[1] ?? file
    html = `<h1>${escapeHtml(title)}</h1>\n<p>Gherkin source: <a href="${repository}/blob/main/docs/qa/${file}"><code>${file}</code></a></p>\n<pre><code class="language-gherkin">${escapeHtml(text)}</code></pre>`
  } else {
    title = titleOf(text, file)
    html = marked.parse(text)
  }
  writeFileSync(join(output, pageName(file)), page(title.replace(/[`*]/g, ''), html))
}

if (existsSync(join(source, 'attachments'))) {
  cpSync(join(source, 'attachments'), join(output, 'attachments'), { recursive: true })
}

console.log(`QA documentation: ${files.length} pages in ${posix.normalize(relative(root, output) || '.')}`)
