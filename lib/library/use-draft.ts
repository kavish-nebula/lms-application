'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { HttpError } from './http'
import { sapi } from './studio'
import { toast } from '@/components/shell/ui'

/* ───────── Autosave for the Studio editors ─────────
   The editor keeps a working copy of a document. Every change is saved a
   moment after typing stops, with the timestamp the editor last saw, so a
   save is refused (not merged, not overwritten) if someone else changed the
   record in between. Typing is never blocked by a save in flight. */

export type SaveState = 'saved' | 'dirty' | 'saving' | 'error' | 'conflict'

export const SAVE_TEXT: Record<SaveState, string> = { saved: 'All changes saved', dirty: 'Unsaved changes', saving: 'Saving…', error: 'Couldn’t save. Trying again…', conflict: 'Out of date' }

export function useDraft<Doc, Rec extends { updatedAt: string; draft: Doc }, Payload>(url: string, recOf: (p: Payload) => Rec, onSaved?: (p: Payload) => void) {
  const [rec, setRec] = useState<Rec | null>(null)
  const [doc, setDoc] = useState<Doc | null>(null)
  const [save, setSave] = useState<SaveState>('saved')
  const [saveError, setSaveError] = useState('')

  // the working copy lives in a ref too, so a save always sends the newest text
  const live = useRef({ doc: null as Doc | null, base: '', seq: 0, saved: 0, dirtySince: 0, timer: 0 as unknown as ReturnType<typeof setTimeout>, inflight: null as Promise<boolean> | null, stopped: false })
  const later = useRef<() => void>(() => {})
  const saved = useRef(onSaved)
  const pick = useRef(recOf)
  useEffect(() => {
    saved.current = onSaved
    pick.current = recOf
  })

  /** Take a record from the server as the new starting point (after loading, or after an action). */
  const adopt = useCallback((r: Rec) => {
    const L = live.current
    clearTimeout(L.timer)
    L.doc = r.draft
    L.base = r.updatedAt
    L.saved = L.seq
    L.stopped = false
    setRec(r)
    setDoc(r.draft)
    setSave('saved')
  }, [])

  /** Save now. Resolves true once everything typed so far is on the server. */
  const flush = useCallback(async (): Promise<boolean> => {
    const L = live.current
    clearTimeout(L.timer)
    while (L.inflight) await L.inflight
    if (L.stopped) return false
    if (!L.doc || L.saved === L.seq) return true
    const seq = L.seq
    setSave('saving')
    const run = (async () => {
      try {
        const p = await sapi<Payload>(url, { method: 'PUT', body: { draft: L.doc, base: L.base } })
        const r = pick.current(p)
        L.base = r.updatedAt
        L.saved = seq
        if (L.seq !== seq) L.dirtySince = Date.now()
        setRec(r)
        saved.current?.(p)
        if (L.seq === seq) {
          L.dirtySince = 0
          // nothing typed since: take the server's cleaned copy, unless the caret is in a field
          // (swapping text under someone who only paused would eat a trailing space or a half-typed link)
          const typing = document.activeElement instanceof HTMLInputElement || document.activeElement instanceof HTMLTextAreaElement
          if (!typing) {
            L.doc = r.draft
            setDoc(r.draft)
          }
          setSave('saved')
        } else {
          setSave('dirty')
          L.timer = setTimeout(() => later.current(), 600)
        }
        return true
      } catch (e) {
        const conflict = e instanceof HttpError && e.status === 409
        L.stopped = conflict
        setSave(conflict ? 'conflict' : 'error')
        setSaveError((e as Error).message)
        if (!conflict && !(e instanceof HttpError && e.status === 401)) L.timer = setTimeout(() => later.current(), 8000)
        return false
      } finally {
        L.inflight = null
      }
    })()
    L.inflight = run
    return run
  }, [url])

  useEffect(() => {
    later.current = () => void flush()
  }, [flush])

  /** Change the working copy. `fn` edits a fresh clone in place. */
  const edit = useCallback((fn: (d: Doc) => void) => {
    const L = live.current
    if (!L.doc || L.stopped) return
    const next = structuredClone(L.doc)
    fn(next)
    L.doc = next
    L.seq++
    setDoc(next)
    setSave('dirty')
    clearTimeout(L.timer)
    // save a moment after typing stops, and at least every few seconds while it does not stop
    const nowMs = Date.now()
    L.dirtySince ||= nowMs
    L.timer = setTimeout(() => later.current(), nowMs - L.dirtySince > 5000 ? 0 : 1200)
  }, [])

  /** Stop saving for good (the record is being deleted). */
  const stop = useCallback((on = true) => {
    live.current.stopped = on
    clearTimeout(live.current.timer)
  }, [])

  // never lose typing: warn on closing the tab with unsaved work
  useEffect(() => {
    const L = live.current
    const warn = (e: BeforeUnloadEvent) => {
      if (L.saved !== L.seq && !L.stopped) e.preventDefault()
    }
    addEventListener('beforeunload', warn)
    return () => {
      removeEventListener('beforeunload', warn)
      clearTimeout(L.timer)
      // leaving the editor inside the app (a link, the back button): send what is still unsaved
      if (!L.doc || L.saved === L.seq || L.stopped) return
      const { doc, seq, inflight } = L
      const send = async () => {
        // a save still running gives the next one its `base`, and may already hold everything
        if (inflight) await inflight
        clearTimeout(L.timer)
        if (L.saved === seq) return
        const body = JSON.stringify({ draft: doc, base: L.base })
        // `keepalive` outlives the tab, but browsers refuse it above 64 KB
        const res = L.stopped ? null : await fetch(url, { method: 'PUT', keepalive: new Blob([body]).size < 60_000, headers: { 'content-type': 'application/json' }, body }).catch(() => null)
        if (!res?.ok) toast('Your last changes could not be saved. Open the editor again and check them.', 'error')
      }
      void send()
    }
  }, [url])

  return { rec, doc, save, saveError, adopt, edit, flush, stop }
}
