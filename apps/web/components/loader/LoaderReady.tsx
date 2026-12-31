'use client'

import { useEffect } from 'react'

/** The app is hydrated and usable: let the loader know (a no-op if the games never appeared). */
export default function LoaderReady() {
  useEffect(() => {
    window.NklLoader?.ready()
  }, [])
  return null
}
