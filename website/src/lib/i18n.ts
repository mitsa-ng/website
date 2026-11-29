export type Locale = 'zh-TW' | 'en'

export interface I18nDict {
  nav: {
    about: string
    portfolio: string
    blog: string
    services: string
    resume: string
    contact: string
  }
  sections: {
    skills: string
    experience: string
    education: string
    certifications: string
  }
  blog: {
    readMore: string
  }
  lists: Record<'projects' | 'posts' | 'services', { loading: string; error: string; empty: string }>
  services: {
    contact: string
  }
  contact: {
    form: {
      name: string
      email: string
      message: string
      send: string
      sending: string
    }
    success: string
    error: string
  }
  drawer: {
    menu: string
    language: string
    theme: string
  }
}

const zh: I18nDict = {
  nav: { about: '關於', portfolio: '作品', blog: '文章', services: '服務', resume: '履歷', contact: '聯絡' },
  sections: { skills: '專業技能', experience: '經歷', education: '學歷', certifications: '專業認證' },
  blog: { readMore: '閱讀全文' },
  lists: {
    projects: { loading: '載入作品中…', error: '無法載入作品，稍後會自動重試。', empty: '目前還沒有公開的作品。' },
    posts: { loading: '載入文章中…', error: '無法載入文章，稍後會自動重試。', empty: '目前還沒有公開的文章。' },
    services: { loading: '載入服務中…', error: '無法載入服務，稍後會自動重試。', empty: '目前還沒有列出服務。' },
  },
  services: { contact: '聯絡詳談' },
  contact: {
    form: { name: '姓名', email: 'Email', message: '訊息', send: '送出訊息', sending: '傳送中…' },
    success: '感謝您的訊息！將在 24 小時內回覆',
    error: '訊息未能送出，請稍後再試。',
  },
  drawer: { menu: '選單', language: '語言', theme: '深色模式' },
}

const en: I18nDict = {
  nav: { about: 'About', portfolio: 'Portfolio', blog: 'Blog', services: 'Services', resume: 'Resume', contact: 'Contact' },
  sections: { skills: 'Skills', experience: 'Experience', education: 'Education', certifications: 'Certifications' },
  blog: { readMore: 'Read the post' },
  lists: {
    projects: { loading: 'Loading projects…', error: "Couldn't load projects. Retrying shortly.", empty: 'No projects published yet.' },
    posts: { loading: 'Loading posts…', error: "Couldn't load posts. Retrying shortly.", empty: 'No posts published yet.' },
    services: { loading: 'Loading services…', error: "Couldn't load services. Retrying shortly.", empty: 'No services listed yet.' },
  },
  services: { contact: 'Ask about this service' },
  contact: {
    form: { name: 'Name', email: 'Email', message: 'Message', send: 'Send Message', sending: 'Sending…' },
    success: 'Thank you! I\'ll respond within 24 hours.',
    error: "Couldn't send your message. Please try again in a moment.",
  },
  drawer: { menu: 'Menu', language: 'Language', theme: 'Dark Mode' },
}

const localeMap: Record<string, I18nDict> = {
  'zh-TW': zh,
  'en': en,
}

export function loadLocale(locale: string): I18nDict {
  return localeMap[locale] || en
}
