import { headers } from 'next/headers'
import { localizedMetadata } from '@/lib/seo'
import SectionPage from '../../components/SectionPage'
import ServicesSection from '../../components/ServicesSection'

export async function generateMetadata() {
  return localizedMetadata(
    (await headers()).get('x-locale'),
    ['服務', 'Nati 提供的服務 — 網站開發、UI/UX 設計與技術顧問。'],
    ['Services', 'Services by Nati — web development, UI/UX design, and technical consulting.'],
  )
}

export default function Page() {
  return <SectionPage><ServicesSection /></SectionPage>
}
