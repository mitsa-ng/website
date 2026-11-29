import { headers } from 'next/headers'
import { localizedMetadata } from '@/lib/seo'
import SectionPage from '../../components/SectionPage'
import ResumeSection from '../../components/ResumeSection'

export async function generateMetadata() {
  return localizedMetadata(
    (await headers()).get('x-locale'),
    ['簡歷', 'Nati 的簡歷 — 工作經歷、學歷與專業認證。'],
    ['Resume', 'Nati\'s resume — work experience, education, and professional certifications.'],
  )
}

export default function Page() {
  return <SectionPage><ResumeSection /></SectionPage>
}
