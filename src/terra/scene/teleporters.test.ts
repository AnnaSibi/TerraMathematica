// SPDX-FileCopyrightText: 2026 Politechnika Warszawska
// SPDX-License-Identifier: CC-BY-SA-4.0

import { describe, expect, it } from 'vitest'
import { toNumber } from '../math/rational'
import { arithTerm, bridgeHeight, candleAt, compound, geomTerm, halvingRemain } from '../story/interact'
import { TELEPORTERS } from './teleporters'

describe('teleportery komnat', () => {
  it('każda komnata ma platformę z dokładnym wzorem', () => {
    expect(TELEPORTERS.map((pad) => pad.chamber)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9])
    const byId = new Map(TELEPORTERS.map((pad) => [pad.chamber, pad]))
    expect(byId.get(1)?.concept).toBe('słupki 4n−1')
    expect(byId.get(1)?.bars.map((bar) => bar.h)).toEqual([1, 2, 3, 4].map((n) => toNumber(arithTerm(n)) / 20))
    expect(byId.get(2)?.concept).toBe('kule 3·2^(n−1)')
    expect(byId.get(2)?.bars.map((bar) => bar.h)).toEqual([1, 2, 3, 4].map((n) => toNumber(geomTerm(n)) / 28))
    expect(byId.get(3)?.concept).toBe('schody 1/2^n')
    expect(byId.get(3)?.bars.map((bar) => bar.h)).toEqual([1, 2, 3, 4, 5].map((n) => toNumber(halvingRemain(n)) * 1.4))
    expect(byId.get(6)?.concept).toBe('wieża (1+1/n)^n')
    expect(byId.get(6)?.bars.map((bar) => bar.h)).toEqual([1, 2, 3, 4].map((n) => toNumber(compound(n)) / 4))
    expect(byId.get(7)?.gap).toBe(true)
    expect(byId.get(7)?.bars.map((bar) => bar.h)).toEqual([toNumber(bridgeHeight(0)) / 8, toNumber(bridgeHeight(5)) / 8])
    expect(byId.get(9)?.concept).toBe('świece 6−3t i 2−t')
    expect(byId.get(9)?.bars.map((bar) => bar.h)).toEqual([toNumber(candleAt(0).high) / 10, toNumber(candleAt(0).low) / 10])
    for (const pad of TELEPORTERS) {
      expect(pad.concept.length).toBeGreaterThan(0)
      expect(pad.bars.length).toBeGreaterThan(0)
    }
  })
})
