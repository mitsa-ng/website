'use client'

import { useApp, useSectionNav } from '../AppContext'
import { usePoll } from '@/lib/usePoll'
import Reveal from './Reveal'
import ListStatus from './ListStatus'

interface Service {
  id: number
  titleZh: string
  titleEn: string
  descriptionZh: string
  descriptionEn: string
  price: string
}

export default function ServicesSection() {
  const { dict, locale } = useApp()
  const { go } = useSectionNav()
  const { data: services, error } = usePoll<Service[]>('/api/services')

  const titleKey = locale === 'zh-TW' ? 'titleZh' as const : 'titleEn' as const
  const descKey = locale === 'zh-TW' ? 'descriptionZh' as const : 'descriptionEn' as const

  return (
    <>
      <div className="page-header">
        <h2>{dict.nav.services}</h2>
      </div>
      {!services?.length && <ListStatus items={services} error={error} text={dict.lists.services} />}
      <div className="services-list">
        {(services || []).map((s, i) => (
          <Reveal key={s.id} delay={Math.min(i, 3)}>
            <div className="service-card">
              <div>
                <h3>{s[titleKey]}</h3>
                <p>{s[descKey]}</p>
              </div>
              <div className="service-side">
                <div className="price">{s.price}</div>
                <button className="btn btn-outline" onClick={() => go('contact')}>{dict.services.contact}</button>
              </div>
            </div>
          </Reveal>
        ))}
      </div>
    </>
  )
}
