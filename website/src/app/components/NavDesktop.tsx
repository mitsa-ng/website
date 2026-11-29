'use client'

import { useState, useEffect } from 'react'
import { useApp, useSectionNav, SECTIONS } from '../AppContext'
import { transformKeys } from '@/lib/transform'

export default function NavDesktop() {
  const { dict, locale, setDrawerOpen, toggleTheme, theme, setLocale } = useApp()
  const { current, go } = useSectionNav()
  const [brand, setBrand] = useState('')

  useEffect(() => {
    const settings = (window as any).__SETTINGS__
    if (settings) {
      const normalized = transformKeys(settings) as Record<string, any>
      if (normalized.brandText) setBrand(normalized.brandText)
    }
  }, [])

  return (
    <div className="nav-desktop">
      <div className="brand">
        {brand || 'Personal Web'}
      </div>
      <div className="nav-links">
        {SECTIONS.map(key => (
          <button key={key} className={current === key ? 'active' : ''} onClick={() => go(key)}>
            {dict.nav[key]}
          </button>
        ))}
      </div>
      <button className="menu-btn" onClick={toggleTheme} aria-label="Toggle theme" title={locale === 'zh-TW' ? '切換主題' : 'Toggle theme'}>
        {theme === 'light' ? (
          <svg viewBox="0 0 24 24"><path d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" /></svg>
        ) : (
          <svg viewBox="0 0 24 24"><path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" /></svg>
        )}
      </button>
      <button className="menu-btn" onClick={() => setLocale(locale === 'zh-TW' ? 'en' : 'zh-TW')} aria-label="Switch language" title={locale === 'zh-TW' ? 'Switch to English' : '切換至中文'}>
        <span style={{ fontSize: 13, fontWeight: 600 }}>{locale === 'zh-TW' ? 'EN' : '中'}</span>
      </button>
      <button className="menu-btn" onClick={() => setDrawerOpen(true)} aria-label="Menu">
        <svg viewBox="0 0 24 24"><circle cx="5" cy="12" r="1.5" fill="currentColor" /><circle cx="12" cy="12" r="1.5" fill="currentColor" /><circle cx="19" cy="12" r="1.5" fill="currentColor" /></svg>
      </button>
    </div>
  )
}
