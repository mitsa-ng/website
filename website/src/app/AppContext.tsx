'use client'

import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import { loadLocale, type Locale, type I18nDict } from '@/lib/i18n'
import { sectionFromPath } from '@/lib/section'

export type PageSection = 'about' | 'portfolio' | 'blog' | 'services' | 'resume' | 'contact'
export const SECTIONS: PageSection[] = ['about', 'portfolio', 'blog', 'services', 'resume', 'contact']

function getLocaleFromHtml(): Locale {
  if (typeof window === 'undefined') return 'en'
  const attr = document.documentElement.getAttribute('data-locale')
  if (attr === 'zh-TW' || attr === 'en') return attr
  return 'en'
}

interface AppState {
  locale: Locale
  dict: I18nDict
  theme: 'light' | 'dark'
  activePage: PageSection
  drawerOpen: boolean
  toast: string | null
  navigating: boolean
}

interface AppContextType extends AppState {
  setLocale: (l: Locale) => void
  toggleTheme: () => void
  setActivePage: (p: PageSection) => void
  setDrawerOpen: (o: boolean) => void
  showToast: (message: string) => void
  setNavigating: (v: boolean) => void
}

const AppContext = createContext<AppContextType | null>(null)

export function AppProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>('en')
  const [dict, setDict] = useState<I18nDict>(loadLocale('en'))
  const [theme, setTheme] = useState<'light' | 'dark'>('light')
  const [mounted, setMounted] = useState(false)
  const [activePage, setActivePage] = useState<PageSection>('about')
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [toast, setToast] = useState<string | null>(null)
  const [navigating, setNavigating] = useState(false)

  useEffect(() => {
    const l = getLocaleFromHtml()
    setLocaleState(l)
    setDict(loadLocale(l))

    const savedTheme = (() => {
      const stored = localStorage.getItem('theme')
      if (stored === 'dark' || stored === 'light') return stored
      return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
    })()
    setTheme(savedTheme)
    setMounted(true)
  }, [])

  useEffect(() => {
    if (!mounted) return
    document.documentElement.setAttribute('data-theme', theme)
    localStorage.setItem('theme', theme)
  }, [theme, mounted])

  const setLocale = useCallback((l: Locale) => {
    document.cookie = `locale=${l};path=/;max-age=31536000`
    const path = window.location.pathname
    const prefix = path.startsWith('/zh-TW') ? '/zh-TW' : path.startsWith('/en') ? '/en' : ''
    const rest = prefix ? path.slice(prefix.length) : path
    window.location.href = `/${l}${rest || '/'}${window.location.search}${window.location.hash}`
  }, [])

  const toggleTheme = useCallback(() => {
    setTheme(t => t === 'light' ? 'dark' : 'light')
  }, [])

  const showToast = useCallback((message: string) => {
    setToast(message)
    setTimeout(() => setToast(null), 3000)
  }, [])

  return (
    <AppContext.Provider value={{
      locale, dict, theme, activePage, drawerOpen, toast, navigating,
      setLocale, toggleTheme, setActivePage, setDrawerOpen, showToast, setNavigating,
    }}>
      {children}
    </AppContext.Provider>
  )
}

export function useApp() {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used within AppProvider')
  return ctx
}

export function useSectionNav() {
  const { locale, setDrawerOpen, setNavigating } = useApp()
  const router = useRouter()
  const pathname = usePathname()
  const current = sectionFromPath(pathname)
  const go = (key: PageSection) => {
    setDrawerOpen(false)
    setNavigating(true)
    router.push(`/${locale}/${key}`)
  }
  return { current, go }
}
