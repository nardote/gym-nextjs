import PublicHeader from '../../public-header.jsx'
import PublicFooter from '../../public-footer.jsx'
import Head from 'next/head'
import BrandMark from '../../brand-mark.jsx'
import { centerSignupUrl } from '../../center-routes.js'
import { useLanguage } from '../../language.jsx'
import { features, featurePath } from '../../public-routes.js'
import { getHomeUrl } from '../../site-url.js'

const details = {
  'control-de-cuotas': {
    questions: [
      ['¿Qué datos necesito para registrar una cuota?',
        'Seleccioná la membresía del socio y revisá el importe y las fechas que cubre el pago.'],
      ['¿Dónde veo cuánto pagó un socio el mes pasado?',
        'Abrí Historial de pagos en su ficha. Cada registro muestra el importe y el período cubierto.'],
      ['¿Cómo compruebo hasta qué día está paga la cuota?',
        'Consultá la fecha de fin de la membresía en la ficha del socio. Para verificar un pago anterior, revisá su período en el historial.'],
    ],
    heading: 'Control de cuotas para gimnasios',
    description: 'Registrá pagos de tus socios, consultá vencimientos y revisá el historial de cada membresía con Gimancio.',
    preview: {
      image: '/funciones/control-de-cuotas/vencimientos.webp',
      height: 478,
      alt: 'Ficha del socio en Gimancio con una membresía mensual por vencer y la fecha de fin del período.'
    },
    caption: 'Vencimiento de una membresía en Gimancio. Capturas con datos ficticios.',
    subtitle: 'Cómo gestionar las cuotas de tus socios',
    steps: [
      {
        heading: 'Registrar un pago',
        body: 'Abrí la ficha del socio y elegí Registrar pago. Seleccioná la membresía, revisá el importe y las fechas que cubre el pago, y guardalo.',
        image: '/funciones/control-de-cuotas/registrar-pago.webp',
        height: 797,
        alt: 'Formulario Registrar pago de Gimancio con una membresía mensual, un período de cobertura y un importe en pesos argentinos.'
      },
      {
        heading: 'Revisar el historial',
        body: 'Entrá al historial de pagos del socio para consultar cuánto pagó y qué período cubrió cada registro.',
        image: '/funciones/control-de-cuotas/historial.webp',
        height: 472,
        alt: 'Historial de Gimancio con dos pagos, sus importes, períodos cubiertos y fechas de registro.'
      }
    ]
  },
  'clientes-y-vencimientos': {
    questions: [
      ['¿Cómo sé qué clientes tienen que renovar pronto?',
        'En la lista de socios, buscá la etiqueta «Por vencer». Abrí la ficha de cada persona para consultar la fecha exacta.'],
      ['¿Qué diferencia hay entre «Por vencer» y «Vencido»?',
        '«Por vencer» indica que la membresía sigue vigente y se acerca a su fecha de fin. «Vencido» indica que el período ya terminó.'],
      ['¿Cómo actualizo la fecha cuando un cliente renueva?',
        'En la ficha del cliente, elegí Registrar pago y revisá las fechas de inicio y fin del nuevo período antes de guardar.'],
    ],
    preview: {
      image: '/software-para-gimnasios/cuotas.webp',
      height: 522,
      alt: 'Lista de socios con cuotas vencidas, vigentes y por vencer.'
    },
    caption: 'Estado de las membresías de tres socios ficticios.',
    subtitle: 'Cómo revisar los vencimientos',
    steps: [
      {
        heading: 'Consultar la ficha del cliente',
        body: 'Abrí la ficha de una persona marcada como «Por vencer». Debajo de la membresía vas a encontrar la fecha de fin del período.',
        image: '/funciones/control-de-cuotas/vencimientos.webp',
        height: 478,
        alt: 'Ficha de Lucía con la fecha de vencimiento de su membresía mensual.'
      },
      {
        heading: 'Actualizar la vigencia',
        body: 'Cuando el cliente renueve, elegí Registrar pago. Revisá desde qué día empieza el nuevo período y cuándo termina antes de guardar.',
        image: '/funciones/control-de-cuotas/registrar-pago.webp',
        height: 797,
        alt: 'Registro de pago con las fechas de cobertura de la membresía.'
      }
    ]
  },
  'rutinas-de-entrenamiento': {
    questions: [
      ['¿El socio puede consultar toda la semana desde el celular?',
        'Sí. Desde la pantalla del centro, puede abrir Ver mi plan para consultar la semana sin iniciar la rutina del día.'],
      ['¿Qué indicaciones ve el socio en cada ejercicio?',
        'Puede consultar las series, las repeticiones, la carga y las indicaciones que incluiste en su plan.'],
      ['¿Cómo controla el tiempo durante una serie?',
        'En la rutina del día, el temporizador muestra la serie en curso y el tiempo restante.'],
    ],
    preview: {
      image: '/software-para-gimnasios/rutina-del-dia.webp',
      height: 1169,
      alt: 'Ejercicio de la rutina del día con instrucciones y temporizador.'
    },
    caption: 'Rutina del día en el celular de un socio. Ejemplo con datos ficticios.',
    subtitle: 'Cómo seguir una rutina desde el celular',
    steps: [
      {
        heading: 'Abrir el plan',
        body: 'Desde la pantalla del centro, el socio puede revisar la semana en Ver mi plan o ir directo a Iniciar rutina del día.',
        image: '/funciones/rutinas-de-entrenamiento/inicio.webp',
        height: 357,
        alt: 'Accesos al plan y a la rutina del día.'
      },
      {
        heading: 'Seguir las indicaciones',
        body: 'Cada ejercicio muestra cómo hacer el movimiento, cuántas series completar y qué carga usar. En este ejemplo son tres series de diez medias sentadillas sin peso adicional.',
        image: '/funciones/rutinas-de-entrenamiento/media-sentadilla.webp',
        height: 523,
        alt: 'Posición inicial y final de una media sentadilla.'
      }
    ]
  },
  'mapa-muscular-interactivo': {
    questions: [
      ['¿Cómo filtro ejercicios por músculo?',
        'Hacé clic o tocá una zona en la vista de frente o de espalda. También podés elegirla en Grupo muscular.'],
      ['¿Puedo buscar por nombre y músculo a la vez?',
        'Sí. Si seleccionás Pectorales y escribís «press banca», la lista muestra las variantes que coinciden con ambos filtros.'],
      ['¿Cómo quito el filtro muscular sin borrar lo que escribí?',
        'Volvé a tocar la zona seleccionada o elegí Todos los músculos en el menú. La búsqueda por nombre se mantiene.'],
    ],
    preview: {
      image: '/funciones/mapa-muscular-interactivo/mapa.webp',
      height: 992,
      alt: 'Vista frontal y posterior con los pectorales resaltados.'
    },
    caption: 'Pectorales seleccionados en el mapa muscular.',
    subtitle: 'Cómo elegir un ejercicio para la rutina',
    steps: [
      {
        heading: 'Combinar los filtros',
        body: 'Hacé clic en una zona muscular del mapa o tocala en el celular para filtrar los ejercicios. Por ejemplo, seleccioná los pectorales y escribí «press banca» en el buscador para acotar la lista.',
        image: '/funciones/mapa-muscular-interactivo/selector-completo.webp',
        height: 672,
        alt: 'Selector de ejercicios con los pectorales resaltados en el mapa y ocho resultados para «press banca».'
      },
      {
        heading: 'Elegir una variante',
        body: 'Revisá las opciones según el equipo disponible. Tocá la variante con barra, mancuernas o máquina para sumarla a la rutina.',
        image: '/funciones/mapa-muscular-interactivo/resultados.webp',
        height: 665,
        alt: 'Resultados de press de banca con distintos agarres y equipos.'
      }
    ]
  },
  'reservas-de-clases': {
    questions: [
      ['¿Dónde pueden ver los socios los próximos horarios?',
        'Desde la pantalla del centro, entran en Reservar lugar y eligen Ver clases en la actividad que les interesa.'],
      ['¿Cómo sé cuántos lugares quedan en una clase?',
        'Cada turno muestra los lugares disponibles debajo de la fecha y el horario. Revisá el cupo del turno que querés reservar.'],
      ['¿Cómo sé si mi reserva quedó confirmada?',
        'Al confirmar la reserva, el turno muestra el mensaje «Ya tenés tu lugar en esta clase».'],
    ],
    preview: {
      image: '/software-para-gimnasios/agenda.webp',
      height: 724,
      alt: 'Clases de funcional con horarios y cupos disponibles.'
    },
    caption: 'Agenda de ejemplo con horarios y lugares disponibles.',
    subtitle: 'Cómo reservar una clase desde el celular',
    steps: [
      {
        heading: 'Buscar una clase',
        body: 'El socio entra en Reservar lugar desde la pantalla de su centro. En la actividad que le interesa, toca Ver clases para consultar los próximos turnos.',
        image: '/funciones/reservas-de-clases/inicio.webp',
        height: 249,
        alt: 'Actividad Funcional con el enlace Ver clases.'
      },
      {
        heading: 'Confirmar el turno',
        body: 'Después de revisar el día, la hora y los cupos disponibles, el socio toca Reservar un lugar y confirma la reserva.',
        image: '/funciones/reservas-de-clases/detalle.webp',
        height: 418,
        alt: 'Turno de 18 a 19 con tres lugares disponibles.'
      }
    ]
  },
  'gimancio-rescate': {
    questions: [
      ['¿Cómo estima Gimancio Rescate el riesgo de abandono?',
        'Usa los ingresos y las rutinas registradas para detectar cambios en la frecuencia de entrenamiento. En la ficha podés comparar los días con actividad de las últimas dos quincenas.'],
      ['¿La falta de registros significa que el socio dejó de entrenar?',
        'No. La falta de registros no confirma una ausencia. Revisá la actividad y consultá al socio antes de sacar conclusiones.'],
      ['¿Cómo sabe mi equipo si ya contacté a un socio?',
        'Después de escribirle, tocá Registrar contacto. La ficha muestra la fecha y la hora del último contacto registrado.'],
    ],
    preview: {
      image: '/funciones/gimancio-rescate/riesgo.webp',
      height: 770,
      alt: 'Gráfico de riesgo con el nivel alto seleccionado.'
    },
    caption: 'Socios por nivel de riesgo de abandono. Datos ficticios.',
    subtitle: 'Cómo retomar el contacto con tus socios',
    steps: [
      {
        heading: 'Revisar la actividad',
        body: 'Seleccioná una barra y compará los días con actividad de cada socio en las últimas dos quincenas. La falta de registros por sí sola no confirma una ausencia.',
        image: '/funciones/gimancio-rescate/actividad.webp',
        height: 638,
        alt: 'Ficha de una socia que pasó de seis días con actividad a dos.'
      },
      {
        heading: 'Registrar el contacto',
        body: 'Abrí WhatsApp desde la ficha y preguntale al socio cómo viene con su rutina. Después, tocá Registrar contacto para que tu equipo sepa cuándo le escribiste.',
        image: '/funciones/gimancio-rescate/contacto.webp',
        height: 684,
        alt: 'Ficha con la fecha y hora del último contacto.'
      }
    ]
  },
}

export function getStaticPaths() {
  return { paths: features.map(({ slug }) => featurePath(slug)), fallback: false }
}

export function getStaticProps({ params: { slug } }) {
  const homeUrl = getHomeUrl()
  const index = features.findIndex(item => item.slug === slug)
  const feature = features[index]
  const next = features[(index + 1) % features.length]
  const nextFeature = { href: featurePath(next.slug), title: next.title }
  const canonical = homeUrl ? new URL(featurePath(slug), homeUrl).href : null
  return { props: { canonical, nextFeature, heading: feature.title, description: feature.description, ...details[slug] } }
}

export default function FeaturePage({ canonical, nextFeature, heading, description, preview, caption, subtitle, steps, questions }) {
  const { t, language } = useLanguage()
  const title = t(heading) + ' | Gimancio'

  const image = canonical && canonical + '/compartir.jpg'
  const faq = questions.map(([question, answer]) => ({
    '@type': 'Question',
    name: t(question),
    acceptedAnswer: { '@type': 'Answer', text: t(answer) }
  }))
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: title,
    description: t(description),
    inLanguage: language === 'en' ? 'en' : 'es-AR',
    about: {
      '@type': ['SoftwareApplication', 'WebApplication'],
      name: 'Gimancio',
      applicationCategory: 'BusinessApplication',
      featureList: t(heading),
      ...(canonical && { '@id': new URL('/#application', canonical).href, url: new URL('/', canonical).href })
    },
    hasPart: {
      '@type': 'FAQPage',
      name: t('Preguntas frecuentes'),
      ...(canonical && { url: canonical + '#preguntas-frecuentes' }),
      mainEntity: faq
    },
    ...(canonical && {
      url: canonical,
      image,
      breadcrumb: {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: t('Inicio'), item: new URL('/', canonical).href },
          { '@type': 'ListItem', position: 2, name: t(heading), item: canonical }
        ]
      }
    })
  }

  return <div className="public-home">
    <Head>
      <title>{title}</title>
      <meta name="description" content={t(description)} />
      {canonical && <link rel="canonical" href={canonical} />}
      <meta property="og:type" content="website" />
      <meta property="og:site_name" content="Gimancio" />
      <meta property="og:locale" content={language === 'en' ? 'en_US' : 'es_AR'} />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={t(description)} />
      {canonical && <meta property="og:url" content={canonical} />}
      {image && <meta property="og:image" content={image} />}
      {image && <meta property="og:image:type" content="image/jpeg" />}
      {image && <meta property="og:image:width" content="1200" />}
      {image && <meta property="og:image:height" content="630" />}
      {image && <meta property="og:image:alt" content={title} />}
      <meta name="twitter:card" content="summary_large_image" />
      <script type="application/ld+json" dangerouslySetInnerHTML={{
        __html: JSON.stringify(schema).replace(/</g, '\\u003c')
      }} />
    </Head>
    <PublicHeader>
      <div className="home-shell home-nav">
        <a className="home-brand" href="/"><BrandMark slogan={t('Gestión sin fricción')} /></a>
        <nav aria-label={t('Navegación principal')}>
          <a href="/#funciones">{t('Características')}</a>
          <a href="/#plan">{t('Plan gratuito')}</a>
          <a href="/blog">Blog</a>
        </nav>
        <a className="home-login" href="/login">{t('Iniciar sesión')}</a>
      </div>
    </PublicHeader>
    <main className="home-shell membership-fees">
      <section className="home-hero" aria-labelledby="membership-fees-title">
        <div className="home-intro">
          <h1 id="membership-fees-title">{t(heading)}</h1>
          <p className="home-lead">{t(description)}</p>
          <div className="home-actions">
            <a className="home-button" href={centerSignupUrl}>{t('Registrá tu gimnasio')}</a>
          </div>
          <p className="home-note">{t('Gratis para hasta 20 socios o clientes.')}</p>
        </div>
        <figure className="membership-fees-preview">
          <a href={preview.image}>
            <img className="home-illustration" src={preview.image} width="840" height={preview.height} fetchPriority="high"
              alt={t(preview.alt)} />
          </a>
          <figcaption>{t(caption)}</figcaption>
        </figure>
      </section>
      <section className="home-features" aria-labelledby="membership-fees-steps">
        <h2 id="membership-fees-steps">{t(subtitle)}</h2>
        <ul>{steps.map(({ heading, body, image, height, alt }) => <li key={heading}>
          <div>
            <h3>{t(heading)}</h3>
            <p>{t(body)}</p>
          </div>
          <a href={image}>
            <img className="home-illustration" src={image}
              width="840" height={height} loading="lazy" alt={t(alt)} />
          </a>
        </li>)}</ul>
      </section>
      <section id="preguntas-frecuentes" className="home-faq" aria-labelledby="feature-faq-title">
        <h2 id="feature-faq-title">{t('Preguntas frecuentes')}</h2>
        <dl>{faq.map(({ name, acceptedAnswer }) => <div key={name}>
          <dt>{name}</dt>
          <dd>{acceptedAnswer.text}</dd>
        </div>)}</dl>
      </section>
      <div className="home-actions next-feature">
        <a className="home-button" href={nextFeature.href}>
          <span>{t('Continuá viendo la característica')} {t(nextFeature.title)}</span>
          <span aria-hidden="true">→</span>
        </a>
      </div>
    </main>
    <PublicFooter />
  </div>
}
