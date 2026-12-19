'use client'

import { useSyncExternalStore } from 'react'
import { getTheme, onThemeChange, type Theme } from '@/lib/theme'

export interface ScenePalette {
  bg: string
  floor: string
  grid: string
  gridSection: string
  body: string
  hub: string
  dim: string
  ambient: number
  sun: number
  stars: boolean
}

/** Scene colours follow the app's light/dark theme (the brand tokens in globals.css). */
const PALETTES: Record<Theme, ScenePalette> = {
  dark: {
    bg: '#100f0e',
    floor: '#171514',
    grid: '#2b2826',
    gridSection: '#335a64',
    body: '#bdb6b2',
    hub: '#232020',
    dim: '#3a3634',
    ambient: 0.5,
    sun: 1.4,
    stars: true,
  },
  light: {
    bg: '#ece7e3',
    floor: '#f3efec',
    grid: '#d9d1cc',
    gridSection: '#7fa3a8',
    body: '#8f8a93',
    hub: '#ddd6d1',
    dim: '#c9c1be',
    ambient: 0.9,
    sun: 1.8,
    stars: false,
  },
}

export function usePalette(): ScenePalette {
  const theme = useSyncExternalStore(onThemeChange, getTheme, (): Theme => 'dark')
  return PALETTES[theme]
}
