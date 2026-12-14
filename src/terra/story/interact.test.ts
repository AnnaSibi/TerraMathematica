// SPDX-FileCopyrightText: 2026 Politechnika Warszawska
// SPDX-License-Identifier: CC-BY-SA-4.0

import { describe, expect, it } from 'vitest'
import { eq, rat } from '../math/rational'
import {
  arithSum,
  arithTerm,
  bridgeHeight,
  candleAt,
  compound,
  decimal,
  expSlope,
  geomTerm,
  halvingPainted,
  halvingRemain,
  interactHitsTarget,
} from './interact'

describe('interakcje wzorów', () => {
  it('połowienie, drabina i podwajanie są ułamkami z książeczki', () => {
    expect(eq(halvingRemain(5), rat(1, 32))).toBe(true)
    expect(eq(halvingPainted(5), rat(31, 32))).toBe(true)
    expect(eq(halvingPainted(1), rat(1, 2))).toBe(true)
    expect(eq(arithTerm(5), rat(19))).toBe(true)
    expect(eq(arithSum(5), rat(55))).toBe(true)
    expect(eq(geomTerm(5), rat(48))).toBe(true)
    expect(eq(geomTerm(1), rat(3))).toBe(true)
  })

  it('procent składany dla n = 2 jest 9/4 i zostaje poniżej 3', () => {
    expect(eq(compound(1), rat(2))).toBe(true)
    expect(eq(compound(2), rat(9, 4))).toBe(true)
    expect(eq(compound(3), rat(64, 27))).toBe(true)
    expect(compound(8).n * 3n > compound(8).d * 2n).toBe(true)
    expect(compound(8).n < compound(8).d * 3n).toBe(true)
  })

  it('most bez deski ma wysokość x + 2, świece stosunek 3', () => {
    expect(eq(bridgeHeight(0), rat(39, 10))).toBe(true)
    expect(eq(bridgeHeight(5), rat(41, 10))).toBe(true)
    const minute = candleAt(1)
    expect(eq(minute.high, rat(3))).toBe(true)
    expect(eq(minute.low, rat(1))).toBe(true)
    expect(minute.ratio && eq(minute.ratio, rat(3))).toBe(true)
    expect(candleAt(2).ratio).toBeNull()
  })

  it('szereg (e^x − 1)/x dla x = 1 zaczyna się od 1,71828', () => {
    expect(decimal(expSlope(rat(1)), 5)).toBe('1.71828')
    expect(interactHitsTarget('ch1-n', 5)).toBe(true)
    expect(interactHitsTarget('ch1-n', 4)).toBe(false)
    expect(interactHitsTarget('ch5-limit', 1)).toBe(true)
    expect(interactHitsTarget('ch5-limit', 0)).toBe(false)
  })
})
