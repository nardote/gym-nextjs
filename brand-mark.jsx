export default function BrandMark() {
  return <span className="brand-mark" aria-hidden="true"><i /><i /><i /></span>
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
