'use client'

import { labelAnchor } from './data'

/**
 * Screen labels for the 3D scene. The label elements are ordinary DOM nodes
 * rendered by <LabLabels/> over the canvas; they register here, and one
 * projector inside the scene moves them every frame. This keeps labels in the
 * page's own stacking order (under the side panels) and costs a single
 * useFrame instead of one React root per label.
 */
export const labelEls = new Map<string, HTMLElement>()

export const registerLabel = (key: string) => (el: HTMLElement | null) => {
  if (el) labelEls.set(key, el)
  else labelEls.delete(key)
}

const cache = new Map<string, [number, number, number] | null>()

/** labelAnchor(), memoised: anchors never move. */
export function anchorOf(id: string) {
  if (!cache.has(id)) cache.set(id, labelAnchor(id))
  return cache.get(id) ?? null
}
