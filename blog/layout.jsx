import { blogSchema, jsonLd } from '../structured-data.js'
import HomeHeader from '../home-header.jsx'
import PublicFooter from '../public-footer.jsx'
import Head from 'next/head'

export default function BlogLayout({ title, description, path, homeUrl, image, article, featurePath, children }) {
  const url = homeUrl && new URL(path, homeUrl).href
  const preview = homeUrl && new URL(image?.src || '/compartir/blog.jpg', homeUrl).href

  return <div className="public-home public-blog" lang="es-AR">
    <Head>
      <title>{path === '/blog' ? title : title + ' | Gimancio'}</title>
      <meta name="description" content={description} />
      <meta name="robots" content="index, follow, max-image-preview:large" />
      <meta property="og:type" content={image ? 'article' : 'website'} />
      <meta property="og:site_name" content="Gimancio" />
      <meta property="og:locale" content="es_AR" />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      {url && <link rel="canonical" href={url} />}
      {url && <meta property="og:url" content={url} />}
      {preview && <meta property="og:image" content={preview} />}
      {preview && <meta property="og:image:alt" content={image?.alt || title} />}
      {!article && <meta property="og:image:width" content="1200" />}
      {!article && <meta property="og:image:height" content="630" />}
      <meta name="twitter:card" content="summary_large_image" />
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(blogSchema({
        homeUrl, url, title, description, image: preview, article,
        featureUrl: featurePath && homeUrl && new URL(featurePath, homeUrl).href
      }))} />
    </Head>
    <HomeHeader page="blog" />
    {children}
    <PublicFooter />
  </div>
}
