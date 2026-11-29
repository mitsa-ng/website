'use client'

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  return (
    <div className="status-page">
      <h1>Something went wrong</h1>
      <p>This page failed to load.</p>
      <button className="btn btn-primary" onClick={reset}>Try again</button>
    </div>
  )
}
