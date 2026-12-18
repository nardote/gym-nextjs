import { features, featurePath, gymSoftwarePath } from '../../public-routes.js'
import { articles, blogPath } from '../../blog/articles.js'
import { getHomeUrl } from '../../site-url.js'

export const dynamic = 'force-static'

export function GET() {
  const home = getHomeUrl() || 'https://www.gimancio.com/'
  const link = (name, path) => '- [' + name + '](' + new URL(path, home).href + ')'
  const lines = [
    '# Gimancio', '',
    '> Gimancio es una aplicación web para gimnasios, centros de entrenamiento y entrenadores personales. Permite gestionar socios, registrar pagos, consultar vencimientos, organizar clases y asignar rutinas.', '',
    '## Producto', '',
    link('Gimancio y preguntas frecuentes', '/'),
    link('Software para gimnasios', gymSoftwarePath),
    ...features.map(f => link(f.title, featurePath(f.slug)) + ' — ' + f.description),
    '', '## Blog', '', link('Todos los artículos', '/blog'), '',
    'Las guías de entrenamiento incluyen referencias a PubMed cuando corresponde. Cada artículo distingue la fuente científica de las recomendaciones prácticas del blog.', ''
  ]
  for (const category of new Set(articles.map(a => a.category))) {
    lines.push('### ' + category, '')
    for (const a of articles.filter(a => a.category === category)) lines.push(link(a.title, blogPath(a.slug)))
    lines.push('')
  }
  return new Response(lines.join('\n'), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } })
}
