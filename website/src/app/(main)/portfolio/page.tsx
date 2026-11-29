import { headers } from 'next/headers'
import { localizedMetadata } from '@/lib/seo'
import SectionPage from '../../components/SectionPage'
import PortfolioSection from '../../components/PortfolioSection'

export async function generateMetadata() {
  return localizedMetadata(
    (await headers()).get('x-locale'),
    ['作品集', '瀏覽 Nati 的作品集 — 網站開發、UI 設計與創意專案。'],
    ['Portfolio', 'Browse Nati\'s portfolio — web development, UI design, and creative projects.'],
  )
}

export default function Page() {
  return <SectionPage><PortfolioSection /></SectionPage>
}
