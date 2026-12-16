import { useState } from 'react'

export function MemberAvatar({ client, gymId }) {
  const [unavailable, setUnavailable] = useState(false)
  return <span className="member-avatar" aria-hidden="true">
    {client.hasPhoto && !unavailable
      ? <img src={'/api/gyms/' + gymId + '/members/' + client._id + '/photo'} alt="" loading="lazy"
          onError={() => setUnavailable(true)} />
      : <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <circle cx="12" cy="8" r="4" /><path d="M4 21v-2a5 5 0 0 1 5-5h6a5 5 0 0 1 5 5v2z" />
        </svg>}
  </span>
}

export function MemberHeading({ client, gymId, href, children }) {
  return <div className="member-heading">
    <MemberAvatar client={client} gymId={gymId} />
    <div className="client-identity">
      <a className="client-name" href={href}>{client.name}</a>
      <p className="muted">{client.email}</p>
      {children}
    </div>
  </div>
}
