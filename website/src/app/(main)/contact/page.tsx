import { headers } from 'next/headers'
import { localizedMetadata } from '@/lib/seo'
import SectionPage from '../../components/SectionPage'
import ContactSection from '../../components/ContactSection'

export async function generateMetadata() {
  return localizedMetadata(
    (await headers()).get('x-locale'),
    ['聯絡', '與 Nati 聯絡 — 發送訊息或查看聯絡資訊。'],
    ['Contact', 'Contact Nati — send a message or check contact information.'],
  )
}

export default function Page() {
  return <SectionPage><ContactSection /></SectionPage>
}
