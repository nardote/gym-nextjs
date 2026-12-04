export default function LoadingStatus({ children, inline = false }) {
  const Container = inline ? 'span' : 'p'
  return <Container className={inline ? 'loading-status loading-status-inline' : 'loading-status'}
    role={inline ? undefined : 'status'}>
    <img className="loading-spinner" src="/loading.gif" alt="" width="32" height="32" />
    <span className="loading-label">{children}</span>
  </Container>
}
