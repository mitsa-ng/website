'use client'

import { useEffect, useState } from 'react'

export function useImageLoaded(src: string | null | undefined): boolean {
  const [loaded, setLoaded] = useState<string | null>(null)

  useEffect(() => {
    if (!src) return
    const img = new Image()
    img.onload = () => setLoaded(src)
    img.src = src
    return () => { img.onload = null }
  }, [src])

  return !src || loaded === src
}
