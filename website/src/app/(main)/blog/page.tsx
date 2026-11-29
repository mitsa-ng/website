import { headers } from 'next/headers'
import { localizedMetadata } from '@/lib/seo'
import SectionPage from '../../components/SectionPage'
import BlogSection from '../../components/BlogSection'

export async function generateMetadata() {
  return localizedMetadata(
    (await headers()).get('x-locale'),
    ['部落格', 'Nati 的部落格 — 技術文章、設計思考與專案心得。'],
    ['Blog', 'Nati\'s blog — technical articles, design thoughts, and project insights.'],
  )
}

export default function Page() {
  return <SectionPage><BlogSection /></SectionPage>
}
