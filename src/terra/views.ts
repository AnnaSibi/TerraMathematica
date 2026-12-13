// SPDX-FileCopyrightText: 2026 Politechnika Warszawska
// SPDX-License-Identifier: AGPL-3.0-only

import { TILE_WORLD } from './math/geometry'
import type { GameState } from './game'

export const VIEWS = {
  ogrod: { pos: [6.6, 4.1, 0.2] as [number, number, number], target: [0.15, 1.05, 4.3] as [number, number, number] },
  kafel: {
    pos: [TILE_WORLD.x, 5.4, TILE_WORLD.z + 0.35] as [number, number, number],
    target: [TILE_WORLD.x, 0, TILE_WORLD.z] as [number, number, number],
  },
  schody: { pos: [-4.8, 3.4, 1.6] as [number, number, number], target: [0.15, 0.45, 4.6] as [number, number, number] },
  os: { pos: [2.45, 4.8, 5.2] as [number, number, number], target: [2.45, 0.15, 3.6] as [number, number, number] },
  jan: { pos: [6.4, 2.3, 4.2] as [number, number, number], target: [3.5, 1.15, 4.2] as [number, number, number] },
  brama: { pos: [0.15, 1.85, 4.35] as [number, number, number], target: [0, 1.05, 6.9] as [number, number, number] },
  komnata: { pos: [0.35, 2.8, -1.4] as [number, number, number], target: [0, 0.7, 4.2] as [number, number, number] },
}

export type ViewId = keyof typeof VIEWS

export function autoView(s: GameState): ViewId {
  switch (s.phase) {
    case 'iwo':
      return s.stairStep > 0 ? 'schody' : 'kafel'
    case 'wait':
      return s.role === 'parent' ? 'schody' : 'os'
    case 'maria':
      return 'os'
    case 'jan':
      return 'jan'
    case 'gate':
    case 'opened':
      return 'brama'
    default:
      return 'ogrod'
  }
}
