export { default } from '../app.jsx'

export function getStaticPaths() {
  return {
    paths: ['login', 'panel', 'perfil', 'configuracion', 'mis-gimnasios', 'actividad', 'editar-plan', 'registrar-pago', 'historial-pagos']
      .map(section => ({ params: { section } })),
    fallback: false
  }
}

export function getStaticProps({ params }) {
  return { props: { section: params.section } }
}
