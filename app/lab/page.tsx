import type { Metadata } from 'next'
import DiscoveryLab from '@/components/lab/DiscoveryLab'
import './lab.css'

export const metadata: Metadata = {
  title: 'Discovery Lab · Nebula KnowLab',
  description: 'Explore six zones, collect clues and solve puzzles to unlock Nebula KnowLab courses.',
}

export default function LabPage() {
  return <DiscoveryLab />
}
