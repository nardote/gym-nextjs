import { useEffect, useState } from 'react'

export default function PublicHeader({ children }) {
  const [compact, setCompact] = useState(false)

  useEffect(() => {
    function updateHeader() {
      setCompact(window.scrollY > 24)
    }

    updateHeader()
    window.addEventListener('scroll', updateHeader, { passive: true })
    return () => window.removeEventListener('scroll', updateHeader)
  }, [])

  return <div className="public-header">
    <header className={compact ? 'public-header-compact' : undefined}>
      {children}
    </header>
  </div>
}
