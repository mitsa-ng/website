'use client'

import { useApp } from '../AppContext'
import { useAboutContent } from '@/lib/about'
import Reveal from './Reveal'

export default function StatsSection() {
  const { locale } = useApp()
  const stats = useAboutContent()?.stats
  if (!stats?.length) return null

  return (
    <div className="content-light">
      <div className="stats-row">
        {stats.map((s, i) => (
          <Reveal key={i} delay={i + 1}>
            <div className="stat-card">
              <div className="num">{s.num}</div>
              <div className="label">{locale === 'zh-TW' ? s.labelZh : s.labelEn}</div>
            </div>
          </Reveal>
        ))}
      </div>
    </div>
  )
}
