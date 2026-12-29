import 'server-only'
import type { LogEvent } from '@knowlab/shared/types'
import { appendLine, readLines } from './files'

/* ───────── Learning event log ─────────
   Every meaningful thing a learner does is appended as one line, in the shape
   of an xAPI statement (actor, verb, object, result, context, timestamp), so
   it can be exported to a learning record store later without a rewrite.
   Logging never breaks a request: a failed write is reported and dropped. */

export function logEvent(e: Omit<LogEvent, 'timestamp'>): void {
  void appendLine('events', { timestamp: new Date().toISOString(), ...e }).catch((err) => {
    console.error('[library] could not write the event log:', (err as Error).message)
  })
}

export const recentEvents = (days: number) => readLines<LogEvent>('events', days)
