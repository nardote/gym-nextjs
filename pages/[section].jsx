import App from '../app.jsx'
import { publicAccountPages } from '../public-routes.js'
import { getHomeUrl } from '../site-url.js'
import { myCentersSection } from '../center-routes.js'

export default function AccountPage(props) {
  return <App {...props} />
}

export function getStaticPaths() {
  return {
    paths: [...Object.keys(publicAccountPages), 'panel', 'perfil', 'configuracion', myCentersSection, 'actividad', 'editar-plan', 'registrar-pago', 'historial-pagos']
      .map(section => ({ params: { section } })),
    fallback: false
  }
}

export function getStaticProps({ params }) {
  return { props: { section: params.section, homeUrl: getHomeUrl() } }
}
