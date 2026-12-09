import Link from 'next/link'
import { useRouter } from 'next/router'
import BlogLayout from '../../blog/layout.jsx'
import { articles, blogPath } from '../../blog/articles.js'
import { growthCategory } from '../../blog/growth-articles.js'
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

function ArticleGrid({ entries }) {
  return <ul className="blog-grid">
    {entries.map(({ slug, title, category, summary, image }, index) => <li key={slug}>
      <a className="blog-card" href={blogPath(slug)}>
        <img src={image.src} alt="" width="720" height="480" loading={index < 3 ? 'eager' : 'lazy'} />
        <div className="blog-card-copy">
          <p className="home-kicker">{category}</p>
          <h3>{title}</h3>
          <p>{summary}</p>
        </div>
      </a>
    </li>)}
  </ul>
}

export default function BlogIndex({ entries, homeUrl }) {
  const { query } = useRouter()
  const categories = [...new Set(entries.map(({ category }) => category))]
    .sort((left, right) => left.localeCompare(right, 'es'))
  const activeCategory = categories.find(category => category === query.categoria)
  const growthEntries = entries.filter(({ category }) => category === growthCategory)
  const trainingEntries = entries.filter(({ category }) =>
    category !== growthCategory && (!activeCategory || category === activeCategory)
  )
  const title = 'Blog de Gimancio'
  const description = 'Guías para hacer crecer tu gimnasio y aplicar la ciencia del entrenamiento en cada sesión.'

  return <BlogLayout title={title} description={description} path="/blog" homeUrl={homeUrl}>
    <main className="home-shell">
      <div className="blog-intro">
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
      <nav className="blog-categories" aria-label="Categorías del blog">
        <Link href="/blog" aria-current={activeCategory ? undefined : 'page'} shallow scroll={false}>
          Todos
        </Link>
        {categories.map(category => <Link key={category}
          href={{ pathname: '/blog', query: { categoria: category } }}
          aria-current={category === activeCategory ? 'page' : undefined}
          shallow scroll={false}>
          {category}
        </Link>)}
      </nav>
      {(!activeCategory || activeCategory === growthCategory) &&
        <section className="blog-section" aria-labelledby="blog-growth">
          <h2 id="blog-growth">{growthCategory}</h2>
          <ArticleGrid entries={growthEntries} />
        </section>}
      {trainingEntries.length > 0 &&
        <section className="blog-section" aria-labelledby="blog-training">
          <h2 id="blog-training">{activeCategory || 'Ciencia aplicada al entrenamiento'}</h2>
          <ArticleGrid entries={trainingEntries} />
        </section>}
    </main>
  </BlogLayout>
}
