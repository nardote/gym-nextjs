import Head from 'next/head'
import App from '../app.jsx'
import { centerSignupSection, myCentersSection } from '../center-routes.js'

export default function AccountPage(props) {
  return <>
    <Head><meta name="robots" content="noindex, follow" /></Head>
    <App {...props} />
  </>
}

export function getStaticPaths() {
  return {
    paths: ['login', centerSignupSection, 'crear-cuenta-socio', 'panel', 'perfil', 'configuracion', myCentersSection, 'actividad', 'editar-plan', 'registrar-pago', 'historial-pagos']
      .map(section => ({ params: { section } })),
    fallback: false
  }
}

export function getStaticProps({ params }) {
  return { props: { section: params.section } }
}
