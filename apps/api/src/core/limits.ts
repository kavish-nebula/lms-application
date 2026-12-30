import { createHmac } from 'node:crypto'
import { isIPv6 } from 'node:net'
import { HttpException } from '@nestjs/common'
import { sql } from 'drizzle-orm'
import { requestLimits } from '@knowlab/db/schema'
import type { Databases } from './databases.ts'

/** What counts as one address. An ordinary IPv6 line owns every address that starts with the same four groups, so those are one. */
export function network(ip = 'unknown'): string {
  const v4 = ip.match(/^::ffff:(\d+\.\d+\.\d+\.\d+)$/i)?.[1]
  if (v4 || !isIPv6(ip)) return v4 ?? ip
  const [head, tail] = ip.split('%')[0].split('::').map((part) => part.split(':').filter(Boolean))
  const groups = tail ? [...head, ...Array(8 - head.length - tail.length).fill('0'), ...tail] : head
  return groups.slice(0, 4).map((g) => parseInt(g, 16).toString(16)).join(':')
}

export const tooMany = (message: string) => new HttpException(message, 429)

/** Counts tries in PostgreSQL, so the limit is the same however many copies of the backend run. */
export class Limits {
  private readonly databases: Databases
  private readonly secret: string
  constructor(databases: Databases, secret: string) {
    this.databases = databases
    this.secret = secret
  }

  /** Counts one try from this network address and refuses when there were too many. The address itself is not stored. */
  async count(what: string, address: string | undefined, max: number, minutes: number) {
    const key = `${what}:address:${createHmac('sha256', this.secret).update(`address|${network(address)}`).digest('base64url').slice(0, 32)}`
    const [row] = await this.databases.auth
      .insert(requestLimits)
      .values({ key, windowStart: sql`date_bin(make_interval(mins => ${minutes}), now(), 'epoch')`, count: 1 })
      .onConflictDoUpdate({ target: [requestLimits.key, requestLimits.windowStart], set: { count: sql`${requestLimits.count} + 1` } })
      .returning({ count: requestLimits.count })
    if (row.count > max) throw tooMany(`Too many tries. Wait ${minutes === 60 ? 'an hour' : `${minutes} minutes`} and try again.`)
  }
}
