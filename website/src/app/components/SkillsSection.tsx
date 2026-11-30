'use client'

import { useApp } from '../AppContext'
import { useAboutContent } from '@/lib/about'
import Reveal from './Reveal'

export default function SkillsSection() {
  const { dict, locale } = useApp()
  const about = useAboutContent()
  const skills = locale === 'zh-TW' ? about?.skillsZh : about?.skillsEn
  if (!skills?.length) return null

  return (
    <div className="about-section">
      <div className="section-label">{dict.sections.skills}</div>
      <Reveal>
        <div className="skill-grid">
          {skills.map(s => (
            <span key={s} className="pill">{s}</span>
          ))}
        </div>
      </Reveal>
    </div>
  )
}
