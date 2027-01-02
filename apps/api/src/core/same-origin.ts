import type { NextFunction, Request, Response } from 'express'

/**
 * A request that changes something must come from our own pages, not from another site driving the visitor's browser.
 * Our pages are at `ours`, and at the address this request was opened at: a proxy we trust says which one that was.
 */
export const sameOrigin = (ours: string) => (req: Request, res: Response, next: NextFunction) => {
  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) return next()
  const origin = req.get('origin')
  // every browser says where a change comes from; a program that says nothing carries nobody's cookies by accident
  const site = req.get('sec-fetch-site')
  if (origin ? origin === ours || origin === `${new URL(ours).protocol}//${req.host}` : !site || site === 'same-origin' || site === 'none') return next()
  res.status(403).json({ error: 'That request did not come from this site.' })
}
