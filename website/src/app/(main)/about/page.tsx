import { headers } from 'next/headers'
import { localizedMetadata } from '@/lib/seo'
import SectionPage from '../../components/SectionPage'
import HeroSection from '../../components/HeroSection'
import StatsSection from '../../components/StatsSection'
import SkillsSection from '../../components/SkillsSection'
import TimelineSection from '../../components/TimelineSection'
import JsonLd from '../../components/JsonLd'

export async function generateMetadata() {
  return localizedMetadata(
    (await headers()).get('x-locale'),
    ['關於', '認識 Nati — 全端開發者、UI 設計師與創意問題解決者。'],
    ['About', 'About Nati — full-stack developer, UI designer, and creative problem solver.'],
  )
}

export default function Page() {
  return (
    <>
      <JsonLd type="person" />
      <SectionPage>
        <HeroSection />
        <StatsSection />
        <SkillsSection />
        <TimelineSection />
      </SectionPage>
    </>
  )
}
