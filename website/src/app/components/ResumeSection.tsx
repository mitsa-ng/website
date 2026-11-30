'use client'

import { useApp } from '../AppContext'
import { useAboutContent } from '@/lib/about'
import Reveal from './Reveal'
import { ExperienceList } from './TimelineSection'

export default function ResumeSection() {
  const { dict, locale } = useApp()
  const about = useAboutContent()
  const zh = locale === 'zh-TW'

  return (
    <>
      <div className="page-header">
        <h2>{dict.nav.resume}</h2>
      </div>
      <div className="resume-content">
        {!!about?.experience?.length && (
          <div className="resume-section">
            <h2>{dict.sections.experience}</h2>
            <ExperienceList items={about.experience} />
          </div>
        )}

        {!!about?.education?.length && (
          <div className="resume-section">
            <h2>{dict.sections.education}</h2>
            <div className="timeline">
              {about.education.map((e, i) => (
                <Reveal key={i} delay={Math.min(i, 3)}>
                  <div className="timeline-item">
                    <div className="period">{e.period}</div>
                    <h3>{zh ? e.degreeZh : e.degreeEn}</h3>
                    <div className="org">{zh ? e.schoolZh : e.schoolEn}</div>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        )}

        {!!about?.certifications?.length && (
          <div className="resume-section">
            <h2>{dict.sections.certifications}</h2>
            <div className="skill-grid">
              {about.certifications.map((c, i) => (
                <Reveal key={i} delay={Math.min(i, 3)}>
                  <span className="pill">{zh ? c.nameZh : c.nameEn} · {zh ? c.issuerZh : c.issuerEn} ({c.year})</span>
                </Reveal>
              ))}
            </div>
          </div>
        )}
      </div>
    </>
  )
}
