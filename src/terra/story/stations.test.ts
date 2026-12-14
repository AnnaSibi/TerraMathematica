// SPDX-FileCopyrightText: 2026 Politechnika Warszawska
// SPDX-License-Identifier: CC-BY-SA-4.0

import { describe, expect, it } from 'vitest'
import { eq } from '../math/rational'
import { arithTerm, bridgeHeight, candleAt, compound, geomTerm, halvingRemain } from './interact'
import { formatRat } from '../math/rational'
import { START_PLACES, STATIONS, STEP, applyStep, nearStation, stationById } from './stations'

describe('stanowiska', () => {
  it('każde zadanie ma dokładną odpowiedź ze wzoru', () => {
    const expectAnswer = (id: string, text: string) => {
      const station = stationById(id)
      expect(station?.answer).toBe(text)
      expect(station?.options).toContain(text)
      expect(new Set(station?.options).size).toBe(3)
    }
    expectAnswer('polowy', formatRat(halvingRemain(5)))
    expect(eq(halvingRemain(5), { n: 1n, d: 32n })).toBe(true)
    expectAnswer('drabina', formatRat(arithTerm(5)))
    expectAnswer('kule', formatRat(geomTerm(5)))
    expectAnswer('wieza', formatRat(compound(2)))
    expectAnswer('most', formatRat(bridgeHeight(0)))
    const ratio = candleAt(1).ratio
    expect(ratio).not.toBeNull()
    if (ratio) expectAnswer('swiece', formatRat(ratio))
    expect(STATIONS.length).toBeGreaterThanOrEqual(5)
    const maths = /[\u{1D400}-\u{1D7FF}]/u
    for (const station of STATIONS) {
      expect(station.prompt).not.toMatch(maths)
      for (const option of station.options) expect(option).not.toMatch(maths)
    }
  })

  it('krok ma stałą długość i nie wchodzi w stanowisko ani poza scenę', () => {
    const start = START_PLACES.iwo
    const moved = applyStep(start, 0, 1)
    expect(moved.z - start.z).toBeCloseTo(STEP, 5)
    expect(moved.x).toBeCloseTo(start.x, 5)
    const turned = applyStep(start, 0.5, 0)
    expect(turned.x).toBe(start.x)
    expect(turned.yaw).toBe(0.5)
    const station = STATIONS[0]
    if (!station) throw new Error('brak')
    const blocked = applyStep({ x: station.x, z: station.z + 1.1, yaw: Math.PI }, Math.PI, 1)
    expect(blocked.x).toBeCloseTo(station.x, 5)
    const outside = applyStep({ x: 0, z: 9, yaw: 0 }, 0, 1)
    expect(outside.z).toBe(9)
    expect(nearStation({ x: station.x, z: station.z + 1.2, yaw: 0 }, station)).toBe(true)
    expect(nearStation({ x: 0, z: 0, yaw: 0 }, station)).toBe(false)
  })
})
