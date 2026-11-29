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
      <h1>Oops!</h1>
      <p>Something went wrong. Please try again.</p>
      <button className="btn btn-primary" onClick={reset}>Try Again</button>
    </div>
  )
}
