// Run after a production build with NEXT_PUBLIC_SITE_URL configured.
import assert from 'node:assert/strict'
import { readFileSync, existsSync } from 'node:fs'
import { join } from 'node:path'
import { articles, blogPath } from '../blog/articles.js'
import { features, featurePath, gymSoftwarePath } from '../public-routes.js'

const server = join(process.argv[2] || '.next', 'server')
const sitemap = readFileSync(join(server, 'app/sitemap.xml.body'), 'utf8')
const urls = new Map(Array.from(sitemap.matchAll(/<loc>(.*?)<\/loc>/g), ([, url]) => [new URL(url).pathname, url]))
const home = urls.get('/')
assert.ok(home, 'Missing sitemap origin')
function check(path) {
  const url = urls.get(path)
  assert.ok(url, path)
  const html = readFileSync(join(server, 'pages', (path === '/' ? 'index' : path) + '.html'), 'utf8')
  const scripts = [...html.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>(.*?)<\/script>/gs)]
  assert.equal(scripts.length, 1, path)
  const data = JSON.parse(scripts[0][1])
  assert.equal(data.url, url)
  if (path !== '/') {
    const items = data.breadcrumb.itemListElement
    assert.equal(items[0].item, home)
    assert.equal(items.at(-1).item, url)
    items.forEach((item, i) => assert.equal(item.position, i + 1))
  }
  return { data, html }
}

for (const path of ['/', gymSoftwarePath]) {
  const { data } = check(path)
  assert.equal(data.isPartOf['@type'], 'WebSite')
  assert.equal(data.isPartOf.publisher['@type'], 'Organization')
  assert.equal(data.mainEntity['@id'], home + '#application')
  assert.equal(data.mainEntity.offers, undefined)
  assert.doesNotMatch(JSON.stringify(data), /gratis|gratuito|priceCurrency/i)
  assert.equal(data.mainEntity.featureList.length, features.length)
}
for (const { slug } of features) {
  assert.equal(check(featurePath(slug)).data.about['@id'], home + '#application')
}
assert.equal(check('/blog').data.mainEntity['@type'], 'Blog')
for (const article of articles) {
  const { data, html } = check(blogPath(article.slug))
  const post = data.mainEntity
  assert.equal(post['@type'], 'BlogPosting')
  assert.equal(post.headline, article.title)
  assert.equal(post.author.name, 'Gimancio')
  assert.equal(post.image, new URL(article.image.src, home).href)
  assert.ok(existsSync(join('public', article.image.src)), post.image)
  assert.equal(post.datePublished, article.datePublished)
  assert.equal(post.dateModified, article.dateModified)
  if (article.paper) {
    assert.equal(post.citation.url, 'https://pubmed.ncbi.nlm.nih.gov/' + article.paper.pmid + '/')
    assert.ok(html.includes('href="' + post.citation.url + '"'))
  } else assert.equal(post.citation, undefined)
}
console.log('Verified', articles.length, 'articles,', features.length, 'features, home, software and blog index.')
