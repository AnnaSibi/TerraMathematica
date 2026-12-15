// SPDX-FileCopyrightText: 2026 Politechnika Warszawska
// SPDX-License-Identifier: AGPL-3.0-only

import { chamberCode, STRAZ_LOWER, STRAZ_UPPER, ucieczkaAbs, type ChamberId } from '../math/chambers'
import { add, rat, toNumber, type Rat } from '../math/rational'
import { arithTerm, bridgeHeight, candleAt, compound, geomTerm, halvingRemain } from '../story/interact'
import type { RoundId } from '../story/relayBook'

export type TeleporterBar = { h: number; x: number; color: string; shape: 'box' | 'sphere' | 'candle' }

export type TeleporterSpec = {
  chamber: ChamberId
  chapter: RoundId
  name: string
  /** Wzór widoczny na platformie. */
  concept: string
  x: number
  z: number
  bars: readonly TeleporterBar[]
  /** Most z pustym miejscem w środku, przy x = 2. */
  gap: boolean
}

function bars(
  values: readonly number[],
  color: string,
  x0 = 0,
  step = 0.11,
  shape: TeleporterBar['shape'] = 'box',
): TeleporterBar[] {
  return values.map((h, index) => ({ h, x: x0 + index * step, color, shape }))
}

function harmonic(n: number): number {
  let sum: Rat = rat(0)
  for (let k = 1; k <= n; k++) sum = add(sum, rat(1, k))
  return toNumber(sum)
}

function specs(): TeleporterSpec[] {
  const k2 = chamberCode(4)[1]
  const ring = (index: number) => {
    const angle = (index / 9) * Math.PI * 2 - Math.PI / 2
    return { x: Math.round(Math.cos(angle) * 6 * 100) / 100, z: Math.round((2.2 + Math.sin(angle) * 5.2) * 100) / 100 }
  }
  const rows: Omit<TeleporterSpec, 'x' | 'z'>[] = [
    {
      chamber: 1,
      chapter: 2,
      name: 'Komnata Wzorów',
      concept: 'słupki 4n−1',
      gap: false,
      bars: bars([1, 2, 3, 4].map((n) => toNumber(arithTerm(n)) / 20), '#d7c4a3'),
    },
    {
      chamber: 2,
      chapter: 2,
      name: 'Komnata Wież',
      concept: 'kule 3·2^(n−1)',
      gap: false,
      bars: bars([1, 2, 3, 4].map((n) => toNumber(geomTerm(n)) / 28), '#7eb6d9', -0.2, 0.14, 'sphere'),
    },
    {
      chamber: 3,
      chapter: 1,
      name: 'Komnata Bramy',
      concept: 'schody 1/2^n',
      gap: false,
      bars: bars([1, 2, 3, 4, 5].map((n) => toNumber(halvingRemain(n)) * 1.4), '#f4efe4'),
    },
    {
      chamber: 4,
      chapter: 2,
      name: 'Komnata Ucieczek',
      concept: `skoki (−1)^n·n/(n+${k2})`,
      gap: false,
      bars: bars(
        [1, 2, 3, 4, 5].map((n) => {
          const sign = n % 2 === 0 ? 1 : -1
          return 0.35 + sign * toNumber(ucieczkaAbs(n, k2)) * 0.28
        }),
        '#e07a5f',
      ),
    },
    {
      chamber: 5,
      chapter: 3,
      name: 'Komnata Strażników',
      concept: 'strażnicy dolny i górny',
      gap: false,
      bars: [
        ...bars(STRAZ_LOWER.map((value) => value / 18), '#8a9a7b', -0.28),
        ...bars(STRAZ_UPPER.map((value) => value / 18), '#c47b4a', 0.22),
      ],
    },
    {
      chamber: 6,
      chapter: 3,
      name: 'Komnata Liczby e',
      concept: 'wieża (1+1/n)^n',
      gap: false,
      bars: bars([1, 2, 3, 4].map((n) => toNumber(compound(n)) / 4), '#e2b657'),
    },
    {
      chamber: 7,
      chapter: 4,
      name: 'Komnata Echa',
      concept: 'most z przerwą przy x=2',
      gap: true,
      bars: [
        { h: toNumber(bridgeHeight(0)) / 8, x: -0.22, color: '#d7c4a3', shape: 'box' },
        { h: toNumber(bridgeHeight(5)) / 8, x: 0.22, color: '#d7c4a3', shape: 'box' },
      ],
    },
    {
      chamber: 8,
      chapter: 2,
      name: 'Komnata Wiader',
      concept: 'kubki Hₙ = 1+1/2+…+1/n',
      gap: false,
      bars: bars([1, 2, 3, 4].map((n) => harmonic(n) / 4), '#7eb6d9'),
    },
    {
      chamber: 9,
      chapter: 5,
      name: 'Komnata Spirali',
      concept: 'świece 6−3t i 2−t',
      gap: false,
      bars: [
        { h: toNumber(candleAt(0).high) / 10, x: -0.08, color: '#f6edd8', shape: 'candle' },
        { h: toNumber(candleAt(0).low) / 10, x: 0.1, color: '#e7d7b8', shape: 'candle' },
      ],
    },
  ]
  return rows.map((row, index) => ({ ...row, ...ring(index) }))
}

export const TELEPORTERS: readonly TeleporterSpec[] = specs()

export function teleporterByChamber(id: ChamberId): TeleporterSpec {
  const found = TELEPORTERS.find((pad) => pad.chamber === id)
  if (!found) throw new Error('teleporter')
  return found
}
