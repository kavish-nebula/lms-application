'use client'

import type { CSSProperties, SVGProps } from 'react'

/**
 * CSS custom properties (--i, --p, --pct, ...) aren't part of React's
 * CSSProperties type; this helper casts a vars record into a style object.
 */
export const css = (vars: Record<string, string | number | undefined>): CSSProperties => vars as CSSProperties

type IcProps = SVGProps<SVGSVGElement> & { paths: string }

/** Renders an icon from its inner-SVG markup (see lib/data.ts). */
export function Ic({ paths, ...svgProps }: IcProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      dangerouslySetInnerHTML={{ __html: paths }}
      {...svgProps}
    />
  )
}
