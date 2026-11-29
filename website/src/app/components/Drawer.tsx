'use client'

import { useApp, useSectionNav, SECTIONS } from '../AppContext'

export default function Drawer() {
  const { drawerOpen, setDrawerOpen, locale, setLocale, theme, toggleTheme, dict } = useApp()
  const { go } = useSectionNav()

  return (
    <>
      <div className={`drawer-overlay${drawerOpen ? ' open' : ''}`} onClick={() => setDrawerOpen(false)} />
      <div className={`drawer${drawerOpen ? ' open' : ''}`}>
        <div className="drawer-handle">
          <h3>{dict.drawer.menu}</h3>
          <button onClick={() => setDrawerOpen(false)} aria-label="Close">
            <svg viewBox="0 0 24 24"><path d="M18 6L6 18M6 6l12 12" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round"/></svg>
          </button>
        </div>
        <div className="drawer-items">
          {SECTIONS.map(key => (
            <button key={key} className="drawer-item" onClick={() => go(key)}>
              <span className="label">{dict.nav[key]}</span>
            </button>
          ))}
          <div className="drawer-divider" />
          <button className="drawer-item" onClick={() => setLocale(locale === 'zh-TW' ? 'en' : 'zh-TW')}>
            <span className="label">{dict.drawer.language}</span>
            <span className="lang-badge">{locale === 'zh-TW' ? 'EN' : '中文'}</span>
          </button>
          <button className="drawer-item" onClick={toggleTheme}>
            <span className="label">{dict.drawer.theme}</span>
            <span className={`toggle${theme === 'dark' ? ' on' : ''}`} />
          </button>
        </div>
      </div>
    </>
  )
}
