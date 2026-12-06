export default function BrandMark({ slogan }) {
  return <>
    <span className="brand-mark"><img src="/home/logo-gimancio-52.webp"
      srcSet="/home/logo-gimancio-104.webp 2x, /home/logo-gimancio-156.webp 3x"
      width="52" height="52" alt="" /></span>
    <span className="brand-text">
      Gimancio
      <small>{slogan}</small>
    </span>
  </>
}

export function GymLogo({ gym }) {
  if (!gym?.logoVersion) return null
  return <img className="gym-logo" alt="" src={'/api/gyms/' + gym._id + '/logo?v=' + gym.logoVersion} />
}

export function PageTitle({ children, gym, eyebrow, ...props }) {
  return <div className={eyebrow ? 'page-title page-title-with-eyebrow' : 'page-title'}>
    <GymLogo gym={gym} />
    <div className="page-title-text">
      {eyebrow && <p className="muted">{eyebrow}</p>}
      <h1 {...props}>{children}</h1>
    </div>
  </div>
}
