import { createAsk } from './ask.ts'
import { createPaths } from './paths.ts'
import { createPlayer } from './player.ts'
import type { Ports } from './ports.ts'
import { createRecommender } from './recommend.ts'
import { createReviews } from './review.ts'

/** All the learning rules, working on the storage they are given. */
export function createLearning(ports: Ports) {
  const player = createPlayer(ports)
  const paths = createPaths(ports)
  return { ...player, ...paths, ...createReviews(ports, player), ...createRecommender(ports, paths), ...createAsk(ports, player) }
}

export type Learning = ReturnType<typeof createLearning>
