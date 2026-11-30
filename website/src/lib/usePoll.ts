'use client'

import { useEffect, useState } from 'react'
import { transformKeys } from './transform'

export function usePoll<T = unknown>(url: string, intervalMs = 30_000) {
  const [data, setData] = useState<T | null>(null)
  const [error, setError] = useState(false)

  useEffect(() => {
    let cancelled = false

    const fetch_ = () => {
      fetch(url)
        .then(r => r.ok ? r.json() : Promise.reject(new Error(`HTTP ${r.status}`)))
        .then(d => { if (!cancelled) { setData(transformKeys<T>(d)); setError(false) } })
        .catch(() => { if (!cancelled) setError(true) })
    }

    fetch_()
    const id = setInterval(fetch_, intervalMs)
    const onVisible = () => { if (document.visibilityState === 'visible') fetch_() }
    document.addEventListener('visibilitychange', onVisible)

    return () => {
      cancelled = true
      clearInterval(id)
      document.removeEventListener('visibilitychange', onVisible)
    }
  }, [url, intervalMs])

  return { data, error }
}
