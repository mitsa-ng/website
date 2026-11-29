'use client'

import { useApp } from '../AppContext'
import { useAboutContent } from '@/lib/about'
import Reveal from './Reveal'

export default function SkillsSection() {
  const { dict, locale } = useApp()
  const about = useAboutContent()
  const skills = about ? (locale === 'zh-TW' ? about.skillsZh : about.skillsEn) : null

  return (
    <div className="content-white">
      <div className="section-label">{dict.sections.skills}</div>
      <Reveal>
        <div className="skill-grid">
          {(skills || (dict.skills as string[])).map((s: string) => (
            <span key={s} className="pill">{s}</span>
          ))}
        </div>
      </Reveal>
    </div>
  )
}
