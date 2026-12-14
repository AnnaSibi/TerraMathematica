// SPDX-FileCopyrightText: 2026 Politechnika Warszawska
// SPDX-License-Identifier: CC-BY-SA-4.0

import { describe, expect, it } from 'vitest'
import { eq, formatRat, rat } from '../math/rational'
import {
  arithSum,
  arithTerm,
  bridgeHeight,
  bridgeLimit,
  candleAt,
  candleHalf,
  compound,
  geomSum,
  geomTerm,
  halvingPainted,
  halvingRemain,
} from './interact'
import { START_PLACES, STATIONS, STEP, applyStep, nearStation, taskById } from './stations'

describe('stanowiska', () => {
  it('każde zadanie ma dokładną odpowiedź inną niż punkt kontrolny narracji', () => {
    const answer = (id: string) => taskById(id)?.task.answer
    expect(answer('polowy-4')).toBe(formatRat(halvingRemain(4)))
    expect(eq(halvingRemain(4), rat(1, 16))).toBe(true)
    expect(answer('polowy-6')).toBe(formatRat(halvingPainted(6)))
    expect(eq(halvingPainted(6), rat(63, 64))).toBe(true)
    expect(answer('drabina-suma')).toBe(formatRat(arithSum(4)))
    expect(eq(arithSum(4), rat(36))).toBe(true)
    expect(answer('drabina-23')).toBe('6')
    expect(eq(arithTerm(6), rat(23))).toBe(true)
    expect(answer('kule-suma')).toBe(formatRat(geomSum(4)))
    expect(eq(geomSum(4), rat(45))).toBe(true)
    expect(answer('kule-6')).toBe(formatRat(geomTerm(6)))
    expect(eq(geomTerm(6), rat(96))).toBe(true)
    expect(answer('wieza-1')).toBe(formatRat(compound(1)))
    expect(eq(compound(1), rat(2))).toBe(true)
    expect(answer('wieza-3')).toBe(formatRat(compound(3)))
    expect(eq(compound(3), rat(64, 27))).toBe(true)
    expect(answer('most-21')).toBe(formatRat(bridgeHeight(5)))
    expect(eq(bridgeHeight(5), rat(41, 10))).toBe(true)
    expect(answer('most-granica')).toBe(formatRat(bridgeLimit()))
    expect(eq(bridgeLimit(), rat(4))).toBe(true)
    expect(answer('swiece-zgasnie')).toBe('2')
    expect(eq(candleAt(2).high, rat(0))).toBe(true)
    const half = candleHalf()
    expect(eq(half.high, rat(9, 2))).toBe(true)
    expect(eq(half.low, rat(3, 2))).toBe(true)
    expect(answer('swiece-pol')).toBe('9/2 i 3/2')

    const banned = ['1/32', '19', '48', '9/4', '39/10']
    const maths = /[\u{1D400}-\u{1D7FF}]/u
    for (const station of STATIONS) {
      expect(station.tasks).toHaveLength(2)
      for (const task of station.tasks) {
        expect(banned).not.toContain(task.answer)
        expect(task.prompt).not.toMatch(maths)
        expect(new Set(task.options).size).toBe(3)
        expect(task.options).toContain(task.answer)
        for (const option of task.options) expect(option).not.toMatch(maths)
      }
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
