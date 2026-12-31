import { Inject, Injectable, Logger } from '@nestjs/common'
import { eq, sql } from 'drizzle-orm'
import { emailLog } from '@knowlab/db/schema'
import { Databases } from '../core/databases.ts'
import { SETTINGS, type Settings } from '../core/settings.ts'
import type { Message } from './messages.ts'

/** How long a person may be kept waiting for the email service. */
const PATIENCE_MS = 5_000

/** Sends email through Resend, or shows it in the terminal on a developer's computer. */
@Injectable()
export class Mailer {
  private readonly log = new Logger('mail')
  private readonly settings: Settings
  private readonly databases: Databases
  constructor(@Inject(SETTINGS) settings: Settings, databases: Databases) {
    this.settings = settings
    this.databases = databases
  }

  /**
   * Sends one email and records the result, never the text. Gives false when it could not be sent. `id` names this email:
   * Resend sends one email for each id, however often it is asked.
   */
  async send(id: string, to: string, kind: string, message: Message, userId: string | null = null): Promise<boolean> {
    const db = this.databases.auth
    await db.insert(emailLog).values({ id, toEmail: to, kind, userId })
    const result = this.settings.MAIL_MODE === 'terminal' ? this.show(to, message) : await this.viaResend(id, to, message)
    if (result.error) this.log.warn(`Email ${id} (${kind}) was not sent: ${result.error}`)
    await db
      .update(emailLog)
      .set({ status: result.error ? 'failed' : 'sent', providerId: result.providerId, attempts: result.attempts, error: result.error, sentAt: result.error ? null : sql`now()` })
      .where(eq(emailLog.id, id))
    return !result.error
  }

  private show(to: string, message: Message): Result {
    // settings.ts refuses to start production in this mode
    this.log.log(`\n─── Email to ${to} ───\n${message.subject}\n\n${message.text}\n───`)
    return { attempts: 1 }
  }

  private async viaResend(id: string, to: string, message: Message): Promise<Result> {
    const end = AbortSignal.timeout(PATIENCE_MS)
    let error = ''
    for (let attempts = 1; attempts <= 2; attempts++) {
      try {
        const res = await fetch(`${this.settings.RESEND_TEST_URL || 'https://api.resend.com'}/emails`, {
          method: 'POST',
          headers: { authorization: `Bearer ${this.settings.RESEND_API_KEY}`, 'content-type': 'application/json', 'idempotency-key': id },
          body: JSON.stringify({ from: this.settings.MAIL_FROM, to: [to], ...message }),
          signal: end,
        })
        const body = (await res.json().catch(() => ({}))) as { id?: string; name?: string }
        if (res.ok) return { attempts, providerId: body.id }
        // the kind of error only: Resend's sentence may repeat the address
        error = `Resend answered ${res.status} ${String(body.name ?? '').slice(0, 60)}`.trim()
        if (res.status < 500) return { attempts, error }
      } catch (e) {
        error = end.aborted ? 'Resend did not answer in time' : `Resend could not be reached (${(e as { cause?: { code?: string } }).cause?.code ?? 'network'})`
        if (end.aborted) return { attempts, error }
      }
    }
    return { attempts: 2, error }
  }
}

interface Result {
  attempts: number
  providerId?: string
  error?: string
}
