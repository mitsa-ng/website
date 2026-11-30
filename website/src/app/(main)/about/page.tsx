import { headers } from 'next/headers'
import { localizedMetadata } from '@/lib/seo'
import { fetchSettings } from '@/lib/settings'
import SectionPage from '../../components/SectionPage'
import HeroSection from '../../components/HeroSection'
import SkillsSection from '../../components/SkillsSection'
import TimelineSection from '../../components/TimelineSection'
import JsonLd from '../../components/JsonLd'

export async function generateMetadata() {
  const [h, s] = await Promise.all([headers(), fetchSettings()])
  return localizedMetadata(h.get('x-locale'), ['關於', 'About'], s.site_description)
}

export default function Page() {
  return (
    <>
      <JsonLd type="person" />
      <SectionPage>
        <HeroSection />
        <SkillsSection />
        <TimelineSection />
      </SectionPage>
    </>
  )
}
