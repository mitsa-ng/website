'use client'

import { useApp } from '../AppContext'
import { useSiteSettings } from '@/lib/useSiteSettings'

export default function StatusBar() {
  const { setDrawerOpen } = useApp()
  const brand = useSiteSettings().brand_text as string | undefined

  return (
    <div className="app-status">
      <span className="brand">{brand || 'Personal Web'}</span>
      <button className="menu-btn" onClick={() => setDrawerOpen(true)} aria-label="Menu">
        <svg viewBox="0 0 24 24"><path d="M4 6h16M4 12h16M4 18h16" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round"/></svg>
      </button>
    </div>
  )
}
