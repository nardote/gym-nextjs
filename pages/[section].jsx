import Head from 'next/head'
import App from '../app.jsx'

export default function AccountPage(props) {
  return <>
    <Head><meta name="robots" content="noindex, follow" /></Head>
    <App {...props} />
  </>
}

export function getStaticPaths() {
  return {
    paths: ['login', 'crear-cuenta-gimnasio', 'crear-cuenta-cliente', 'panel', 'perfil', 'configuracion', 'mis-gimnasios', 'actividad', 'editar-plan', 'registrar-pago', 'historial-pagos']
      .map(section => ({ params: { section } })),
    fallback: false
  }
}

export function getStaticProps({ params }) {
  return { props: { section: params.section } }
}
