import { headers } from 'next/headers'
import { localizedMetadata } from '@/lib/seo'
import { fetchSettings } from '@/lib/settings'
import SectionPage from '../../components/SectionPage'
import ContactSection from '../../components/ContactSection'

export async function generateMetadata() {
  const [h, s] = await Promise.all([headers(), fetchSettings()])
  return localizedMetadata(h.get('x-locale'), ['聯絡', 'Contact'], s.site_description)
}

export default function Page() {
  return <SectionPage><ContactSection /></SectionPage>
}
