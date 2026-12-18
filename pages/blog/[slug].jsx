import { features, featurePath } from '../../public-routes.js'
import ArticleGrid from '../../blog/article-grid.jsx'
import { relatedArticles } from '../../blog/related.js'
import BlogLayout from '../../blog/layout.jsx'
import { articles, blogPath } from '../../blog/articles.js'
import { getHomeUrl } from '../../site-url.js'

export function getStaticPaths() {
  return { paths: articles.map(({ slug }) => ({ params: { slug } })), fallback: false }
}

export function getStaticProps({ params }) {
  const article = articles.find(({ slug }) => slug === params.slug)
  if (!article) return { notFound: true }
  const specific = {
    'clase-de-prueba': 'reservas-de-clases',
    'recuperar-socios': 'gimancio-rescate',
    'abonos-del-gimnasio': 'control-de-cuotas',
    'series-semanales-hipertrofia': 'mapa-muscular-interactivo'
  }
  const slug = specific[article.slug] || (['Crecimiento del gimnasio', 'Gestión del centro'].includes(article.category)
    ? 'clientes-y-vencimientos' : 'rutinas-de-entrenamiento')
  const feature = features.find(item => item.slug === slug)
  const resource = { title: feature.title, path: featurePath(slug) }
  return { props: { article, resource, related: relatedArticles(article, articles), homeUrl: getHomeUrl() } }
}

export default function BlogArticle({ article, resource, related, homeUrl }) {
  const { slug, title, category, summary, image, evidence, application, followUp, paper, paragraphs, firstStep } = article

  return <BlogLayout title={title} description={summary} path={blogPath(slug)}
    article={article} featurePath={resource.path} image={image} homeUrl={homeUrl}>
    <main className="home-shell">
      <article className="blog-article">
        <a className="blog-back" href="/blog">← Todos los artículos</a>
        <p className="home-kicker">{category}</p>
        <h1>{title}</h1>
        <p>Por <a href="/" rel="author">Gimancio</a>
          {article.datePublished && <> · <time dateTime={article.datePublished}>{article.datePublished}</time></>}
          {article.dateModified && <> · Actualizado el <time dateTime={article.dateModified}>{article.dateModified}</time></>}
        </p>
        <p className="blog-deck">{summary}</p>
        <img className="blog-cover" src={image.src} alt={image.alt} width="720" height="480"
          fetchPriority="high" />
        {paper ? <div className="blog-prose">
          <h2>Qué encontró el estudio</h2>
          {evidence.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
          <h2>Cómo aplicarlo en el centro</h2>
          {application.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
          <h2>Qué registrar</h2>
          <p>{followUp}</p>
          <aside className="blog-source" aria-labelledby="blog-source-title">
            <h2 id="blog-source-title">Referencia científica</h2>
            <p>{paper.citation}</p>
            <a href={`https://pubmed.ncbi.nlm.nih.gov/${paper.pmid}/`}>PubMed · PMID {paper.pmid}</a>
          </aside>
        </div> : <div className="blog-prose">
          {paragraphs.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
          <h2>Para empezar</h2>
          <p>{firstStep}</p>
        </div>}
        <p>Función de Gimancio relacionada con esta guía · <a href={resource.path}>{resource.title}</a></p>
      </article>
      <section className="blog-section" aria-labelledby="blog-related">
        <h2 id="blog-related">Para seguir leyendo</h2>
        <ArticleGrid entries={related} eagerCount={0} />
      </section>
    </main>
  </BlogLayout>
}
