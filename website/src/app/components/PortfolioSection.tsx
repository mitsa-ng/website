'use client'

import { useApp } from '../AppContext'
import { usePoll } from '@/lib/usePoll'
import { useImageLoaded } from '@/lib/useImageLoaded'
import Reveal from './Reveal'
import ListStatus from './ListStatus'

interface Project {
  id: number
  titleZh: string
  titleEn: string
  descriptionZh: string
  descriptionEn: string
  tags: string[]
  link?: string | null
  imageUrl?: string | null
}

function ProjectThumb({ url }: { url: string | null | undefined }) {
  const loaded = useImageLoaded(url)

  return (
    <div
      className={`thumb${loaded ? ' img-fade-in' : ' img-shimmer'}`}
      style={url && loaded ? { backgroundImage: `url(${url})`, backgroundSize: 'cover', backgroundPosition: 'center' } : undefined}
    />
  )
}

export default function PortfolioSection() {
  const { dict, locale } = useApp()
  const { data: projects, error } = usePoll<Project[]>('/api/projects')

  const titleKey = locale === 'zh-TW' ? 'titleZh' as const : 'titleEn' as const
  const descKey = locale === 'zh-TW' ? 'descriptionZh' as const : 'descriptionEn' as const

  return (
    <>
      <div className="page-header">
        <h2>{dict.nav.portfolio}</h2>
        {projects && <span className="count">{projects.length}</span>}
      </div>
      {!projects?.length && <ListStatus items={projects} error={error} text={dict.lists.projects} />}
      <div className="project-grid">
        {(projects || []).map((p, i) => {
          const card = (
            <>
              <ProjectThumb url={p.imageUrl} />
              <div className="body">
                <h3>{p[titleKey]}</h3>
                <p>{p[descKey]}</p>
                <div className="project-tags">
                  {(p.tags || []).map((t: string, i: number) => (
                    <span key={i} className="pill">{t}</span>
                  ))}
                </div>
              </div>
            </>
          )
          return (
            <Reveal key={p.id} delay={i % 3}>
              {p.link
                ? <a className="project-card clickable" href={p.link} target="_blank" rel="noopener">{card}</a>
                : <div className="project-card">{card}</div>}
            </Reveal>
          )
        })}
      </div>
    </>
  )
}
