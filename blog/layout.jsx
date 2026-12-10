import HomeHeader from '../home-header.jsx'
import PublicFooter from '../public-footer.jsx'
import Head from 'next/head'

export default function BlogLayout({ title, description, path, homeUrl, image, children }) {
  const url = homeUrl && new URL(path, homeUrl).href
  const preview = image && homeUrl && new URL(image.src, homeUrl).href

  return <div className="public-home public-blog" lang="es-AR">
    <Head>
      <title>{title} | Gimancio</title>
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
      {preview && <meta property="og:image:alt" content={image.alt} />}
    </Head>
    <HomeHeader page="blog" />
    {children}
    <PublicFooter>
      <a href="/">Gimancio</a>
      <a href="/blog">Todos los artículos</a>
    </PublicFooter>
  </div>
}
