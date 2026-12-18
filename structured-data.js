import { features } from './public-routes.js'

export function jsonLd(data) {
  return { __html: JSON.stringify(data).replace(/</g, '\\u003c') }
}

function identity(home) {
  const publisher = {
    '@type': 'Organization', name: 'Gimancio',
    ...(home && { '@id': home + '#organization', url: home, logo: home + 'logo-gimancio.png' })
  }
  const site = {
    '@type': 'WebSite', name: 'Gimancio', publisher,
    ...(home && { '@id': home + '#website', url: home })
  }
  return { publisher, site }
}

function breadcrumbs(items) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map(([name, item], index) => ({
      '@type': 'ListItem', position: index + 1, name, item
    }))
  }
}

export function softwareSchema({ url, title, description, language, t, image, questions, landing = false }) {
  const home = url && new URL('/', url).href
  const { publisher, site } = identity(home)
  const inLanguage = language === 'en' ? 'en' : 'es-AR'
  return {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: t(title), description: t(description), inLanguage, isPartOf: site,
    ...(url && { url, image }),
    ...(url && landing && { breadcrumb: breadcrumbs([[t('Inicio'), home], [t(title), url]]) }),
    mainEntity: {
      '@type': ['SoftwareApplication', 'WebApplication'],
      name: 'Gimancio', description: t(description), inLanguage, publisher,
      applicationCategory: 'BusinessApplication',
      audience: { '@type': 'Audience', audienceType: t('Centros de entrenamiento y entrenadores personales') },
      featureList: features.map(feature => t(feature.title)),
      ...(home && { '@id': home + '#application', url: home, image })
    },
    ...(questions && { hasPart: {
      '@type': 'FAQPage',
      mainEntity: questions.map(([question, answer]) => ({
        '@type': 'Question', name: t(question),
        acceptedAnswer: { '@type': 'Answer', text: t(answer) }
      }))
    } })
  }
}

export function blogSchema({ homeUrl, url, title, description, image, article, featureUrl }) {
  const { publisher, site } = identity(homeUrl)
  const blog = homeUrl && homeUrl + 'blog'
  const path = [['Inicio', homeUrl], ['Blog de Gimancio', blog]]
  if (article) path.push([title, url])
  return {
    '@context': 'https://schema.org',
    '@type': article ? 'WebPage' : 'CollectionPage',
    name: title, description, inLanguage: 'es-AR', isPartOf: site,
    ...(url && { url, breadcrumb: breadcrumbs(path) }),
    mainEntity: article ? {
      '@type': 'BlogPosting', headline: title, description, inLanguage: 'es-AR',
      ...(featureUrl && { mentions: { '@type': 'WebPage', url: featureUrl } }),
      articleSection: article.category, author: publisher, publisher,
      ...(url && { '@id': url + '#article', url, mainEntityOfPage: url, image }),
      ...(article.datePublished && { datePublished: article.datePublished }),
      ...(article.dateModified && { dateModified: article.dateModified }),
      ...(article.paper && { citation: {
        '@type': 'ScholarlyArticle', description: article.paper.citation,
        url: 'https://pubmed.ncbi.nlm.nih.gov/' + article.paper.pmid + '/'
      } })
    } : { '@type': 'Blog', name: title, description, publisher, ...(blog && { url: blog }) }
  }
}
