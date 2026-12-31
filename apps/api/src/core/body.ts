import { BadRequestException, type PipeTransform } from '@nestjs/common'
import { z } from 'zod'

/** Checks a request body, and answers with one plain sentence when it is wrong. */
export class Body implements PipeTransform {
  private readonly schema: z.ZodType
  constructor(schema: z.ZodType) {
    this.schema = schema
  }
  transform(value: unknown) {
    const r = this.schema.safeParse(value ?? {})
    if (r.success) return r.data
    throw new BadRequestException(r.error.issues[0].message)
  }
}

export const email = z
  .string('Enter your email address.')
  .trim()
  .toLowerCase()
  .min(1, 'Enter your email address.')
  .max(254, 'That email address is too long.')
  .regex(/^[^\s\p{Cc}@<>"]+@[^\s\p{Cc}@<>"]+\.[^\s\p{Cc}@<>".]+$/u, 'Enter an email like name@company.com.')

export const code = z
  .string('Enter the six digits from the email.')
  // people paste codes with a space in the middle
  .transform((s) => s.replace(/\s/g, ''))
  .pipe(z.string().regex(/^[0-9]{6}$/, 'Enter the six digits from the email.'))

/** Letters of any language, digits, and what names are written with. */
export const cleanName = (s: string) => s.replace(/[^\p{L}\p{M}\p{N} .'’-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 40).trim()
export const name = z
  .string('Enter your name.')
  .transform(cleanName)
  .pipe(z.string().min(2, 'Enter your name.'))

/** The page to return to. Checked again where it is used. */
export const from = z.string().max(2_000).optional().catch(undefined)
