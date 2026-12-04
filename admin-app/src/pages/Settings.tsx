import { Fragment, useState, useEffect } from 'react'
import { apiGetRaw, apiPutRaw, getActiveProfileId, getApiKey, getProfiles, saveProfiles, setApiKey, getServerUrl, setServerUrl } from '../lib/api'
import { useLocale } from '../lib/LocaleContext'
import AdminKeyRotation from '../components/AdminKeyRotation'
import { HERO_BANNER_DEFAULTS, heroPreviewStyles } from '../lib/heroPreview'

interface StatItem { id: string; num: string; labelZh: string; labelEn: string }
interface ExpItem { id: string; period: string; titleZh: string; titleEn: string; orgZh: string; orgEn: string }
interface EduItem { id: string; period: string; degreeZh: string; degreeEn: string; schoolZh: string; schoolEn: string }
interface CertItem { id: string; year: string; nameZh: string; nameEn: string; issuerZh: string; issuerEn: string }

interface AboutContent {
  avatarUrl: string
  nameZh: string
  nameEn: string
  subtitleZh: string
  subtitleEn: string
  bioZh: string
  bioEn: string
  heroBgColor: string
  heroBgImage: string
  heroTextColor: string
  heroBgPosX: number
  heroBgPosY: number
  heroBgZoom: number
  heroVeil: number
  stats: StatItem[]
  skillsZh: string[]
  skillsEn: string[]
  experience: ExpItem[]
  education: EduItem[]
  certifications: CertItem[]
}

interface SiteSettings {
  contact_email: string
  contact_location_zh: string
  contact_location_en: string
  contact_reply_time_zh: string
  contact_reply_time_en: string
  brand_text?: string
  site_icon?: string
  about_content?: AboutContent
  fingerprint_enabled?: boolean
  fingerprint_method?: 'hash'
}

interface RotationTarget {
  serverUrl: string
  profileId: string | null
}

const defaultSettings: SiteSettings = {
  contact_email: '',
  contact_location_zh: '',
  contact_location_en: '',
  contact_reply_time_zh: '',
  contact_reply_time_en: '',
}

function defaultAbout(): AboutContent {
  return {
    avatarUrl: '',
    nameZh: '',
    nameEn: '',
    subtitleZh: '',
    subtitleEn: '',
    bioZh: '',
    bioEn: '',
    heroBgColor: '',
    heroBgImage: '',
    heroTextColor: '',
    ...HERO_BANNER_DEFAULTS,
    stats: [],
    skillsZh: [],
    skillsEn: [],
    experience: [],
    education: [],
    certifications: [],
  }
}

let idCounter = Date.now()
function uid() { return String(++idCounter) }

function TagInput({ tags, onChange, placeholder }: { tags: string[]; onChange: (v: string[]) => void; placeholder: string }) {
  const [input, setInput] = useState('')
  const add = () => {
    const v = input.trim()
    if (v && !tags.includes(v)) { onChange([...tags, v]); setInput('') }
  }
  return (
    <div className="tag-input-wrap" style={{ padding: '6px 8px', border: '1px solid var(--border-input)', borderRadius: 'var(--radius)', minHeight: 36 }}>
      {tags.map(t => (
        <span key={t} className="tag-pill">
          {t}
          <button type="button" className="tag-remove" onClick={() => onChange(tags.filter(x => x !== t))}>&times;</button>
        </span>
      ))}
      <input
        value={input}
        onChange={e => setInput(e.target.value)}
        onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); add() } }}
        onBlur={add}
        placeholder={tags.length === 0 ? placeholder : ''}
        style={{ flex: 1, minWidth: 80, border: 'none', outline: 'none', background: 'transparent', fontSize: 14 }}
      />
    </div>
  )
}

export default function Settings() {
  const { t } = useLocale()
  const [key, setKeyState] = useState('')
  const [url, setUrlState] = useState('')
  const [saved, setSaved] = useState(false)
  const [rotationTarget, setRotationTarget] = useState<RotationTarget | null>(null)

  useEffect(() => {
    getApiKey().then(k => setKeyState(k || ''))
    getServerUrl().then(setUrlState)
  }, [])

  const handleSave = async () => {
    await setApiKey(key)
    await setServerUrl(url)
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  const saveRotatedProfile = (rawKey: string, target: RotationTarget) => {
    if (!target.profileId) return
    const profiles = getProfiles()
    saveProfiles(profiles.map(profile => profile.id === target.profileId ? { ...profile, apiKey: rawKey, serverUrl: target.serverUrl } : profile))
  }

  const handleVerifiedRotation = async (rawKey: string) => {
    if (!rotationTarget) throw new Error('rotation-target-missing')
    await setServerUrl(rotationTarget.serverUrl)
    await setApiKey(rawKey)
    saveRotatedProfile(rawKey, rotationTarget)
    setKeyState(rawKey)
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  return (
    <div className="page">
      <h2 className="page-title">{t.settings.title}</h2>

      <div className="card-form" style={{ maxWidth: 500, marginBottom: 24 }}>
        <h3 style={{ marginBottom: 16, fontSize: 16 }}>{t.settings.apiSection}</h3>
        <div className="form-group">
          <label htmlFor="settings-server-url">{t.settings.serverUrl}</label>
          <input id="settings-server-url" value={url} onChange={e => setUrlState(e.target.value)} placeholder={t.settings.serverPlaceholder} disabled={rotationTarget !== null} />
        </div>
        <div className="form-group">
          <label htmlFor="settings-api-key">{t.settings.apiKey}</label>
          <input id="settings-api-key" value={key} onChange={e => setKeyState(e.target.value)} type="text" />
        </div>
        <div className="form-actions">
          <button className="btn btn-primary" onClick={handleSave}>{saved ? t.settings.saved : t.settings.save}</button>
          <button className="btn btn-outline" onClick={() => setRotationTarget({ serverUrl: url, profileId: getActiveProfileId() })} style={{ minHeight: 44 }}>{t.settings.regen}</button>
        </div>
      </div>

      {rotationTarget ? (
        <AdminKeyRotation
          serverUrl={rotationTarget.serverUrl}
          onVerified={handleVerifiedRotation}
          onClose={() => setRotationTarget(null)}
        />
      ) : null}

      <SiteSettingsForm />
    </div>
  )
}

function SiteSettingsForm() {
  const { t } = useLocale()
  const [site, setSite] = useState<SiteSettings>(defaultSettings)
  const [about, setAbout] = useState<AboutContent>(defaultAbout)
  const [siteSaved, setSiteSaved] = useState(false)
  const [fingerprintSaved, setFingerprintSaved] = useState(false)
  const [loadState, setLoadState] = useState<'loading' | 'ready' | 'failed'>('loading')
  const loading = loadState === 'loading'

  const load = () => {
    setLoadState('loading')
    apiGetRaw<any>('/api/settings').then(s => {
      setSite({ ...defaultSettings, ...s, fingerprint_method: 'hash' })
      const raw = s.about_content
      setAbout(raw ? { ...defaultAbout(), ...(typeof raw === 'string' ? JSON.parse(raw) : raw) } : defaultAbout())
      setLoadState('ready')
    }).catch(() => setLoadState('failed'))
  }

  useEffect(load, [])

  const handleSiteSave = async () => {
    try {
      const payload = { ...site, about_content: about }
      await apiPutRaw('/api/settings', payload)
      setSiteSaved(true)
      setTimeout(() => setSiteSaved(false), 2000)
    } catch (e: any) {
      alert(t.settings.error + ': ' + (e.message || e))
    }
  }

  const handleFingerprintSave = async () => {
    try {
      await apiPutRaw('/api/settings', site)
      setFingerprintSaved(true)
      setTimeout(() => setFingerprintSaved(false), 2000)
    } catch (e: any) {
      alert(t.settings.error + ': ' + (e.message || e))
    }
  }

  const updateAbout = (patch: Partial<AboutContent>) => setAbout(p => ({ ...p, ...patch }))

  if (loadState === 'failed') {
    return (
      <div className="card-form" style={{ maxWidth: 500, marginBottom: 24 }}>
        <p className="form-error" role="alert">{t.loadFailed}</p>
        <button className="btn btn-outline" onClick={load}>{t.retry}</button>
      </div>
    )
  }

  return (
    <>
      <div className="card-form" style={{ maxWidth: 500, marginBottom: 24 }}>
        <h3 style={{ marginBottom: 16, fontSize: 16 }}>{t.settings.siteSection}</h3>
        {loading ? (
          <p>{t.settings.loading}</p>
        ) : (
          <>
            <div className="form-group">
              <label>{t.settings.contactEmail}</label>
              <input value={site.contact_email} onChange={e => setSite(s => ({ ...s, contact_email: e.target.value }))} />
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>{t.settings.locationZh}</label>
                <input value={site.contact_location_zh} onChange={e => setSite(s => ({ ...s, contact_location_zh: e.target.value }))} />
              </div>
              <div className="form-group">
                <label>{t.settings.locationEn}</label>
                <input value={site.contact_location_en} onChange={e => setSite(s => ({ ...s, contact_location_en: e.target.value }))} />
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>{t.settings.replyTimeZh}</label>
                <input value={site.contact_reply_time_zh} onChange={e => setSite(s => ({ ...s, contact_reply_time_zh: e.target.value }))} />
              </div>
              <div className="form-group">
                <label>{t.settings.replyTimeEn}</label>
                <input value={site.contact_reply_time_en} onChange={e => setSite(s => ({ ...s, contact_reply_time_en: e.target.value }))} />
              </div>
            </div>
          </>
        )}
      </div>

      <div className="card-form" style={{ maxWidth: 500, marginBottom: 24 }}>
        <h3 style={{ marginBottom: 16, fontSize: 16 }}>Brand</h3>
        {loading ? (
          <p>{t.settings.loading}</p>
        ) : (
          <>
            <div className="form-group">
              <label>{t.settings.brandText}</label>
              <input value={site.brand_text || ''} onChange={e => setSite(s => ({ ...s, brand_text: e.target.value }))} />
            </div>
            <div className="form-group">
              <label>Site Icon URL</label>
              <input value={site.site_icon || ''} onChange={e => setSite(s => ({ ...s, site_icon: e.target.value }))} placeholder="https://..." />
              {site.site_icon && (
                <div style={{ marginTop: 8, display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span style={{ fontSize: 13, color: 'var(--muted)' }}>Preview:</span>
                  <img src={site.site_icon} alt="icon" style={{ width: 32, height: 32, borderRadius: 8, objectFit: 'cover' }} />
                </div>
              )}
            </div>
          </>
        )}
      </div>

      <div className="card-form" style={{ maxWidth: 500, marginBottom: 24 }}>
        <h3 style={{ marginBottom: 16, fontSize: 16 }}>Content Fingerprint</h3>
        {loading ? (
          <p>{t.settings.loading}</p>
        ) : (
          <>
            <div className="form-group">
              <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={!!site.fingerprint_enabled}
                  onChange={e => setSite(s => ({ ...s, fingerprint_enabled: e.target.checked }))}
                />
                Enable Content Fingerprint
              </label>
            </div>
            <div className="form-actions" style={{ marginTop: 12 }}>
              <button className="btn btn-primary" onClick={handleFingerprintSave}>{fingerprintSaved ? t.settings.saved : t.settings.save}</button>
            </div>
          </>
        )}
      </div>

      {!loading && (
        <div className="card-form" style={{ maxWidth: 600 }}>
          <h3 style={{ marginBottom: 16, fontSize: 16 }}>{t.settings.aboutSection}</h3>

          {/* Hero */}
          <div className="about-section">
            <h4>Hero</h4>
            <div className="form-group">
              <label>{t.settings.avatarUrl}</label>
              <input value={about.avatarUrl} onChange={e => updateAbout({ avatarUrl: e.target.value })} placeholder="https://..." />
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>{t.settings.nameZh}</label>
                <input value={about.nameZh} onChange={e => updateAbout({ nameZh: e.target.value })} />
              </div>
              <div className="form-group">
                <label>{t.settings.nameEn}</label>
                <input value={about.nameEn} onChange={e => updateAbout({ nameEn: e.target.value })} />
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>{t.settings.subtitleZh}</label>
                <input value={about.subtitleZh} onChange={e => updateAbout({ subtitleZh: e.target.value })} />
              </div>
              <div className="form-group">
                <label>{t.settings.subtitleEn}</label>
                <input value={about.subtitleEn} onChange={e => updateAbout({ subtitleEn: e.target.value })} />
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>{t.settings.bioZh}</label>
                <textarea value={about.bioZh} onChange={e => updateAbout({ bioZh: e.target.value })} rows={3} />
              </div>
              <div className="form-group">
                <label>{t.settings.bioEn}</label>
                <textarea value={about.bioEn} onChange={e => updateAbout({ bioEn: e.target.value })} rows={3} />
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>{t.settings.heroBgColor}</label>
                <div className="color-picker-row">
                  <input type="color" value={about.heroBgColor || '#000000'} onChange={e => updateAbout({ heroBgColor: e.target.value })} />
                  <input value={about.heroBgColor} onChange={e => updateAbout({ heroBgColor: e.target.value })} placeholder={'#000 / linear-gradient(...)'} />
                </div>
              </div>
              <div className="form-group">
                <label>{t.settings.heroBgImage}</label>
                <input value={about.heroBgImage} onChange={e => updateAbout({ heroBgImage: e.target.value })} placeholder="https://..." />
              </div>
            </div>
            <div className="form-group">
              <label>{t.settings.heroTextColor}</label>
              <div className="color-picker-row">
                <input type="color" value={about.heroTextColor || '#ffffff'} onChange={e => updateAbout({ heroTextColor: e.target.value })} />
                <input value={about.heroTextColor} onChange={e => updateAbout({ heroTextColor: e.target.value })} placeholder={'#fff'} />
              </div>
            </div>
            {about.heroBgImage && (() => {
              const preview = heroPreviewStyles(about)
              return (
                <div className="banner-controls">
                  <div className="banner-preview" style={preview.frame} aria-label={t.settings.bannerPreview}>
                    {preview.photo && <div className="banner-preview-photo" style={preview.photo} />}
                    <span className="banner-preview-name">{about.nameZh || about.nameEn}</span>
                  </div>
                  <div className="form-row">
                <div className="form-group">
                  <label htmlFor="heroBgPosX">{t.settings.bannerPosX} <span className="range-value">{about.heroBgPosX}%</span></label>
                  <input id="heroBgPosX" type="range" min={0} max={100} step={1} value={about.heroBgPosX} onChange={e => updateAbout({ heroBgPosX: Number(e.target.value) })} />
                </div>
                <div className="form-group">
                  <label htmlFor="heroBgPosY">{t.settings.bannerPosY} <span className="range-value">{about.heroBgPosY}%</span></label>
                  <input id="heroBgPosY" type="range" min={0} max={100} step={1} value={about.heroBgPosY} onChange={e => updateAbout({ heroBgPosY: Number(e.target.value) })} />
                </div>
                <div className="form-group">
                  <label htmlFor="heroBgZoom">{t.settings.bannerZoom} <span className="range-value">{about.heroBgZoom}%</span></label>
                  <input id="heroBgZoom" type="range" min={100} max={300} step={5} value={about.heroBgZoom} onChange={e => updateAbout({ heroBgZoom: Number(e.target.value) })} />
                </div>
                <div className="form-group">
                  <label htmlFor="heroVeil">{t.settings.bannerVeil} <span className="range-value">{about.heroVeil}%</span></label>
                  <input id="heroVeil" type="range" min={0} max={100} step={5} value={about.heroVeil} onChange={e => updateAbout({ heroVeil: Number(e.target.value) })} />
                </div>
                  </div>
                  <p className="field-hint">{t.settings.bannerHint}</p>
                  <button type="button" className="btn btn-sm btn-outline" onClick={() => updateAbout(HERO_BANNER_DEFAULTS)}>{t.settings.bannerReset}</button>
                </div>
              )
            })()}
          </div>

          {/* Stats */}
          <div className="about-section">
            <h4>{t.settings.stats}</h4>
            {about.stats.length > 0 && (
              <div className="form-group about-stats-grid">
                <label>{t.settings.statNum}</label>
                <label>{t.settings.statLabelZh}</label>
                <label>{t.settings.statLabelEn}</label>
                <span />
                {about.stats.map((s, i) => (
                  <Fragment key={s.id}>
                    <input aria-label={t.settings.statNum} value={s.num} onChange={e => {
                      const next = [...about.stats]; next[i] = { ...next[i], num: e.target.value }; updateAbout({ stats: next })
                    }} />
                    <input aria-label={t.settings.statLabelZh} value={s.labelZh} onChange={e => {
                      const next = [...about.stats]; next[i] = { ...next[i], labelZh: e.target.value }; updateAbout({ stats: next })
                    }} />
                    <input aria-label={t.settings.statLabelEn} value={s.labelEn} onChange={e => {
                      const next = [...about.stats]; next[i] = { ...next[i], labelEn: e.target.value }; updateAbout({ stats: next })
                    }} />
                    <button className="btn btn-outline" onClick={() => updateAbout({ stats: about.stats.filter(x => x.id !== s.id) })}>{t.settings.remove}</button>
                  </Fragment>
                ))}
              </div>
            )}
            <button className="btn btn-outline" onClick={() => updateAbout({ stats: [...about.stats, { id: uid(), num: '', labelZh: '', labelEn: '' }] })}>{t.settings.addStat}</button>
          </div>

          {/* Skills */}
          <div className="about-section">
            <h4>{t.settings.skillsZh} / {t.settings.skillsEn}</h4>
            <div className="form-group">
              <label>{t.settings.skillsZh}</label>
              <TagInput tags={about.skillsZh} onChange={v => updateAbout({ skillsZh: v })} placeholder={t.settings.skillPlaceholder} />
            </div>
            <div className="form-group">
              <label>{t.settings.skillsEn}</label>
              <TagInput tags={about.skillsEn} onChange={v => updateAbout({ skillsEn: v })} placeholder={t.settings.skillPlaceholder} />
            </div>
          </div>

          {/* Experience */}
          <div className="about-section">
            <h4>{t.settings.experience}</h4>
            {about.experience.map((e, i) => (
              <div key={e.id} className="about-dynamic-card">
                <div className="form-group">
                  <label>{t.settings.expPeriod}</label>
                  <input value={e.period} onChange={ev => {
                    const next = [...about.experience]; next[i] = { ...next[i], period: ev.target.value }; updateAbout({ experience: next })
                  }} />
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>{t.settings.expTitleZh}</label>
                    <input value={e.titleZh} onChange={ev => {
                      const next = [...about.experience]; next[i] = { ...next[i], titleZh: ev.target.value }; updateAbout({ experience: next })
                    }} />
                  </div>
                  <div className="form-group">
                    <label>{t.settings.expTitleEn}</label>
                    <input value={e.titleEn} onChange={ev => {
                      const next = [...about.experience]; next[i] = { ...next[i], titleEn: ev.target.value }; updateAbout({ experience: next })
                    }} />
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>{t.settings.expOrgZh}</label>
                    <input value={e.orgZh} onChange={ev => {
                      const next = [...about.experience]; next[i] = { ...next[i], orgZh: ev.target.value }; updateAbout({ experience: next })
                    }} />
                  </div>
                  <div className="form-group">
                    <label>{t.settings.expOrgEn}</label>
                    <input value={e.orgEn} onChange={ev => {
                      const next = [...about.experience]; next[i] = { ...next[i], orgEn: ev.target.value }; updateAbout({ experience: next })
                    }} />
                  </div>
                </div>
                <button className="btn btn-outline" onClick={() => updateAbout({ experience: about.experience.filter(x => x.id !== e.id) })}>{t.settings.remove}</button>
              </div>
            ))}
            <button className="btn btn-outline" onClick={() => updateAbout({ experience: [...about.experience, { id: uid(), period: '', titleZh: '', titleEn: '', orgZh: '', orgEn: '' }] })}>{t.settings.addExperience}</button>
          </div>

          {/* Education */}
          <div className="about-section">
            <h4>{t.settings.education}</h4>
            {about.education.map((e, i) => (
              <div key={e.id} className="about-dynamic-card">
                <div className="form-group">
                  <label>{t.settings.eduPeriod}</label>
                  <input value={e.period} onChange={ev => {
                    const next = [...about.education]; next[i] = { ...next[i], period: ev.target.value }; updateAbout({ education: next })
                  }} />
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>{t.settings.eduDegreeZh}</label>
                    <input value={e.degreeZh} onChange={ev => {
                      const next = [...about.education]; next[i] = { ...next[i], degreeZh: ev.target.value }; updateAbout({ education: next })
                    }} />
                  </div>
                  <div className="form-group">
                    <label>{t.settings.eduDegreeEn}</label>
                    <input value={e.degreeEn} onChange={ev => {
                      const next = [...about.education]; next[i] = { ...next[i], degreeEn: ev.target.value }; updateAbout({ education: next })
                    }} />
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>{t.settings.eduSchoolZh}</label>
                    <input value={e.schoolZh} onChange={ev => {
                      const next = [...about.education]; next[i] = { ...next[i], schoolZh: ev.target.value }; updateAbout({ education: next })
                    }} />
                  </div>
                  <div className="form-group">
                    <label>{t.settings.eduSchoolEn}</label>
                    <input value={e.schoolEn} onChange={ev => {
                      const next = [...about.education]; next[i] = { ...next[i], schoolEn: ev.target.value }; updateAbout({ education: next })
                    }} />
                  </div>
                </div>
                <button className="btn btn-outline" onClick={() => updateAbout({ education: about.education.filter(x => x.id !== e.id) })}>{t.settings.remove}</button>
              </div>
            ))}
            <button className="btn btn-outline" onClick={() => updateAbout({ education: [...about.education, { id: uid(), period: '', degreeZh: '', degreeEn: '', schoolZh: '', schoolEn: '' }] })}>{t.settings.addEducation}</button>
          </div>

          {/* Certifications */}
          <div className="about-section">
            <h4>{t.settings.certifications}</h4>
            {about.certifications.map((c, i) => (
              <div key={c.id} className="about-dynamic-card">
                <div className="form-group">
                  <label>{t.settings.certYear}</label>
                  <input value={c.year} onChange={ev => {
                    const next = [...about.certifications]; next[i] = { ...next[i], year: ev.target.value }; updateAbout({ certifications: next })
                  }} />
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>{t.settings.certNameZh}</label>
                    <input value={c.nameZh} onChange={ev => {
                      const next = [...about.certifications]; next[i] = { ...next[i], nameZh: ev.target.value }; updateAbout({ certifications: next })
                    }} />
                  </div>
                  <div className="form-group">
                    <label>{t.settings.certNameEn}</label>
                    <input value={c.nameEn} onChange={ev => {
                      const next = [...about.certifications]; next[i] = { ...next[i], nameEn: ev.target.value }; updateAbout({ certifications: next })
                    }} />
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>{t.settings.certIssuerZh}</label>
                    <input value={c.issuerZh} onChange={ev => {
                      const next = [...about.certifications]; next[i] = { ...next[i], issuerZh: ev.target.value }; updateAbout({ certifications: next })
                    }} />
                  </div>
                  <div className="form-group">
                    <label>{t.settings.certIssuerEn}</label>
                    <input value={c.issuerEn} onChange={ev => {
                      const next = [...about.certifications]; next[i] = { ...next[i], issuerEn: ev.target.value }; updateAbout({ certifications: next })
                    }} />
                  </div>
                </div>
                <button className="btn btn-outline" onClick={() => updateAbout({ certifications: about.certifications.filter(x => x.id !== c.id) })}>{t.settings.remove}</button>
              </div>
            ))}
            <button className="btn btn-outline" onClick={() => updateAbout({ certifications: [...about.certifications, { id: uid(), year: '', nameZh: '', nameEn: '', issuerZh: '', issuerEn: '' }] })}>{t.settings.addCert}</button>
          </div>

          <div className="form-actions" style={{ marginTop: 16 }}>
            <button className="btn btn-primary" onClick={handleSiteSave}>{siteSaved ? t.settings.saved : t.settings.save}</button>
          </div>
        </div>
      )}
    </>
  )
}
