import type { NextFunction, Request, Response } from 'express'

/** A request that changes something must come from our own pages, not from another site driving the visitor's browser. */
export const sameOrigin = (ours: string) => (req: Request, res: Response, next: NextFunction) => {
  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) return next()
  const origin = req.get('origin')
  // every browser says where a change comes from; a program that says nothing carries nobody's cookies by accident
  const site = req.get('sec-fetch-site')
  if (origin ? origin === ours : !site || site === 'same-origin' || site === 'none') return next()
  res.status(403).json({ error: 'That request did not come from this site.' })
}
