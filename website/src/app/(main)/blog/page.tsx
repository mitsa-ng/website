import { headers } from 'next/headers'
import { localizedMetadata } from '@/lib/seo'
import { fetchSettings } from '@/lib/settings'
import SectionPage from '../../components/SectionPage'
import BlogSection from '../../components/BlogSection'

export async function generateMetadata() {
  const [h, s] = await Promise.all([headers(), fetchSettings()])
  return localizedMetadata(h.get('x-locale'), ['部落格', 'Blog'], s.site_description)
}

export default function Page() {
  return <SectionPage><BlogSection /></SectionPage>
}
