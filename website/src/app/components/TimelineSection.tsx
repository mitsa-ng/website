'use client'

import { useApp } from '../AppContext'
import { useAboutContent, type AboutContent } from '@/lib/about'
import Reveal from './Reveal'

export function ExperienceList({ items }: { items: AboutContent['experience'] }) {
  const { locale } = useApp()
  const zh = locale === 'zh-TW'

  return (
    <div className="timeline">
      {items.map((e, i) => (
        <Reveal key={i} delay={Math.min(i, 3)}>
          <div className="timeline-item">
            <div className="period">{e.period}</div>
            <h3>{zh ? e.titleZh : e.titleEn}</h3>
            <div className="org">{zh ? e.orgZh : e.orgEn}</div>
          </div>
        </Reveal>
      ))}
    </div>
  )
}

export default function TimelineSection() {
  const { dict } = useApp()
  const exp = useAboutContent()?.experience
  if (!exp?.length) return null

  return (
    <div className="about-section">
      <div className="section-label">{dict.sections.experience}</div>
      <ExperienceList items={exp} />
    </div>
  )
}
