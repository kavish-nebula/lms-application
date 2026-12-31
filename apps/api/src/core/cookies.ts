import type { CookieOptions, Request, Response } from 'express'

export const SESSION_COOKIE = 'nkl_session'
/** ties an emailed code to the browser that asked for it */
export const CODE_COOKIE = 'nkl_code'
/** the one-time values of a trip to Google */
export const GOOGLE_COOKIE = 'nkl_google'
/** a Google account that waits for a code to the same address */
export const JOIN_COOKIE = 'nkl_join'
/** shows that this browser has signed in with an email before. It opens nothing: it only keeps other people's tries apart */
export const DEVICE_COOKIE = 'nkl_device'
/** left by the sign-in of before this backend */
export const OLD_COOKIES = ['nkl_lid', 'nkl_demo']

export function readCookie(req: Request, name: string): string | undefined {
  for (const part of (req.headers.cookie ?? '').split(';')) {
    const i = part.indexOf('=')
    if (i > 0 && part.slice(0, i).trim() === name) return part.slice(i + 1).trim()
  }
}

/** Page scripts can never read our cookies, and other sites cannot send them along with a change. */
const options = (path: string): CookieOptions => ({ httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', path })

export const setCookie = (res: Response, name: string, value: string, expires: Date, path = '/') => void res.cookie(name, value, { ...options(path), expires, encode: String })
export const clearCookie = (res: Response, name: string, path = '/') => void res.clearCookie(name, options(path))
