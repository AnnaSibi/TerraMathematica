// SPDX-FileCopyrightText: 2026 Politechnika Warszawska
// SPDX-License-Identifier: CC-BY-SA-4.0

import { describe, expect, it } from 'vitest'
import { TERRA_CHAPTERS } from '../chapters'
import { cmp, eq, invPow2, pow2, rat } from './rational'
import {
  chapter1RelayCode,
  foldsForEqualParts,
  gateAccepts,
  isSmallestHarmonicN,
  janEpsilon,
  mariaEpsilon,
  relayCodeForChapter,
  smallestHalvingBelow,
  smallestHarmonicN,
} from './relay'

describe('kod sztafety, runda I', () => {
  it('liczy [4, 10, 101] z kart, bez wpisanej tabeli wyników', () => {
    expect(foldsForEqualParts(16)).toBe(4)
    expect(eq(pow2(4), rat(16))).toBe(true)
    expect(eq(mariaEpsilon(4), rat(1, 1000))).toBe(true)
    expect(cmp(invPow2(9), rat(1, 1000))).toBe(1)
    expect(cmp(invPow2(10), rat(1, 1000))).toBe(-1)
    expect(eq(pow2(10), rat(1024))).toBe(true)
    expect(smallestHalvingBelow(rat(1, 1000))).toBe(10)
    expect(eq(janEpsilon(10), rat(1, 100))).toBe(true)
    expect(smallestHarmonicN(rat(1, 100))).toBe(101)
    expect(isSmallestHarmonicN(100, rat(1, 100))).toBe(false)
    expect(isSmallestHarmonicN(101, rat(1, 100))).toBe(true)
    expect(cmp(rat(1, 100), rat(1, 100))).toBe(0)
    expect(cmp(rat(1, 101), rat(1, 100))).toBe(-1)
    expect(chapter1RelayCode()).toEqual([4, 10, 101])
    expect(gateAccepts([4, 10, 101], chapter1RelayCode())).toBe(true)
    expect(gateAccepts([4, 10, 100], chapter1RelayCode())).toBe(false)
  })

  it('zgadza się z opowieścią: tysięczna po 10 krokach, milionowa po 20', () => {
    expect(smallestHalvingBelow(rat(1, 1000))).toBe(10)
    expect(smallestHalvingBelow(rat(1, 1_000_000))).toBe(20)
    expect(smallestHarmonicN(rat(1, 1000))).toBe(1001)
    expect(smallestHarmonicN(rat(2, 5))).toBe(3)
    expect(isSmallestHarmonicN(3, rat(2, 5))).toBe(true)
    expect(isSmallestHarmonicN(2, rat(2, 5))).toBe(false)
  })

  it('rozdziały 2–5 nie mają jeszcze kodu', () => {
    expect(TERRA_CHAPTERS.map((c) => c.available)).toEqual([true, false, false, false, false])
    expect(relayCodeForChapter(1)).toEqual([4, 10, 101])
    expect(relayCodeForChapter(2)).toBeNull()
    expect(relayCodeForChapter(5)).toBeNull()
  })
})
