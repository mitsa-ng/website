import { headers } from 'next/headers'
import { localizedMetadata } from '@/lib/seo'
import { fetchSettings } from '@/lib/settings'
import SectionPage from '../../components/SectionPage'
import ServicesSection from '../../components/ServicesSection'

export async function generateMetadata() {
  const [h, s] = await Promise.all([headers(), fetchSettings()])
  return localizedMetadata(h.get('x-locale'), ['服務', 'Services'], s.site_description)
}

export default function Page() {
  return <SectionPage><ServicesSection /></SectionPage>
}
