import { blogPath } from './articles.js'

export default function ArticleGrid({ entries, eagerCount = 3 }) {
  return <ul className="blog-grid">
    {entries.map(({ slug, title, category, summary, image }, index) => <li key={slug}>
      <a className="blog-card" href={blogPath(slug)}>
        <img src={image.src} alt="" width="720" height="480" loading={index < eagerCount ? 'eager' : 'lazy'} />
        <div className="blog-card-copy">
          <p className="home-kicker">{category}</p>
          <h3>{title}</h3>
          <p>{summary}</p>
        </div>
      </a>
    </li>)}
  </ul>
}
