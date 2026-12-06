import BlogLayout from '../../blog/layout.jsx'
import { articles, blogPath } from '../../blog/articles.js'
import { getHomeUrl } from '../../site-url.js'

export function getStaticProps() {
  return {
    props: {
      entries: articles.map(({ slug, title, category, summary, image }) => ({
        slug, title, category, summary, image
      })),
      homeUrl: getHomeUrl()
    }
  }
}

export default function BlogIndex({ entries, homeUrl }) {
  const title = 'Ciencia aplicada al entrenamiento'
  const description = 'Guías para entrenadores y centros deportivos, con estudios identificados en PubMed y ejemplos para aplicar en cada sesión.'

  return <BlogLayout title={title} description={description} path="/blog" homeUrl={homeUrl}>
    <main className="home-shell">
      <div className="blog-intro">
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
      <ul className="blog-grid">
        {entries.map(({ slug, title, category, summary, image }, index) => <li key={slug}>
          <a className="blog-card" href={blogPath(slug)}>
            <img src={image.src} alt="" width="720" height="480" loading={index < 3 ? 'eager' : 'lazy'} />
            <div className="blog-card-copy">
              <p className="home-kicker">{category}</p>
              <h2>{title}</h2>
              <p>{summary}</p>
            </div>
          </a>
        </li>)}
      </ul>
    </main>
  </BlogLayout>
}
