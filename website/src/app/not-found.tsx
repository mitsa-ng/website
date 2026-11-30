import Link from 'next/link'

export default function NotFound() {
  return (
    <div className="status-page">
      <h1 style={{ fontSize: 64 }}>404</h1>
      <p style={{ fontSize: 20, fontWeight: 500, marginBottom: 4 }}>Page not found</p>
      <p style={{ fontSize: 15, color: 'var(--muted)' }}>The page you&apos;re looking for doesn&apos;t exist.</p>
      <Link className="btn btn-primary" href="/">Back to the homepage</Link>
    </div>
  )
}
