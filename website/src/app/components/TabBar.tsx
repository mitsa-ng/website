'use client'

import { useApp, useSectionNav, SECTIONS } from '../AppContext'

export default function TabBar() {
  const { dict } = useApp()
  const { current, go } = useSectionNav()

  return (
    <div className="app-tabs">
      {SECTIONS.map(key => (
        <button key={key} className={current === key ? 'active' : ''} onClick={() => go(key)}>
          {dict.nav[key]}
        </button>
      ))}
    </div>
  )
}
