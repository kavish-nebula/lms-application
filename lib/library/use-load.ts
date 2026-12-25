'use client'

import { useCallback, useEffect, useState } from 'react'
import { HttpError, api } from './http'

/**
 * Load JSON from one of our APIs for a page: `data` until it arrives is null,
 * `error` holds the server's message (`missing` when the thing does not exist),
 * `reload()` asks again, and `setData`
 * lets a page apply a change it already knows about.
 */
export function useLoad<T>(url: string | null, via: <R>(url: string) => Promise<R> = api) {
  const [state, setState] = useState<{ data: T | null; error: string | null; missing?: boolean }>({ data: null, error: null })
  const [tick, setTick] = useState(0)

  useEffect(() => {
    if (!url) return
    let current = true
    via<T>(url).then(
      (data) => current && setState({ data, error: null }),
      (e: Error) => current && setState((s) => ({ data: s.data, error: e.message, missing: e instanceof HttpError && e.status === 404 })),
    )
    return () => {
      current = false
    }
  }, [url, via, tick])

  const reload = useCallback(() => {
    setState((s) => ({ ...s, error: null }))
    setTick((t) => t + 1)
  }, [])
  const setData = useCallback((data: T) => setState({ data, error: null }), [])

  return { data: state.data, error: state.error, missing: !!state.missing, reload, setData }
}
