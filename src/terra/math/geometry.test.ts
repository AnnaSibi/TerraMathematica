// SPDX-FileCopyrightText: 2026 Politechnika Warszawska
// SPDX-License-Identifier: CC-BY-SA-4.0

import { describe, expect, it } from 'vitest'
import {
  AXIS_METERS,
  PATH_METERS,
  TILE_METERS,
  TILE_WORLD,
  aN,
  avatarOnStep,
  axisOffset,
  bN,
  chalkBox,
  paintedSum,
  paintRect,
  remainderRect,
  remainderBox,
  remainderSpan,
  remainingAfter,
  remainingBefore,
  seriesPainted,
  stepLength,
  traveledAfter,
  treadBox,
} from './geometry'
import { rectArea } from './rects'
import { cmp, eq, formatRat, invPow2, ONE, rat, ZERO } from './rational'

function overlaps(a: ReturnType<typeof paintRect>, b: ReturnType<typeof paintRect>): boolean {
  const x = cmp(a.x0, b.x1) < 0 && cmp(b.x0, a.x1) < 0
  const y = cmp(a.y0, b.y1) < 0 && cmp(b.y0, a.y1) < 0
  return x && y
}

describe('ułamki i połowy kafla', () => {
  it('po pięciu krokach zamalowane jest 31/32, zostaje 1/32', () => {
    expect(eq(paintedSum(5), rat(31, 32))).toBe(true)
    expect(eq(seriesPainted(5), rat(31, 32))).toBe(true)
    expect(eq(remainingAfter(5), rat(1, 32))).toBe(true)
    expect(eq(rectArea(remainderRect(5)), rat(1, 32))).toBe(true)
    expect(formatRat(paintedSum(5))).toBe('31/32')
  })

  it('suma pól równa się 1 − 1/2^n i nigdy nie domyka kafla', () => {
    for (let n = 0; n <= 12; n++) {
      expect(eq(paintedSum(n), seriesPainted(n))).toBe(true)
      expect(eq(rectArea(remainderRect(n)), remainingAfter(n))).toBe(true)
      if (n > 0) expect(cmp(paintedSum(n), ONE)).toBe(-1)
    }
  })

  it('kolejne prostokąty są połową reszty i nie nachodzą na siebie', () => {
    const rects = [1, 2, 3, 4, 5].map((k) => paintRect(k))
    expect(eq(rectArea(rects[0]!), rat(1, 2))).toBe(true)
    expect(eq(rectArea(rects[1]!), rat(1, 4))).toBe(true)
    expect(eq(rectArea(rects[2]!), rat(1, 8))).toBe(true)
    expect(eq(rectArea(rects[3]!), rat(1, 16))).toBe(true)
    expect(eq(rectArea(rects[4]!), rat(1, 32))).toBe(true)
    expect(eq(rects[1]!.x0, rat(1, 2))).toBe(true)
    expect(eq(rects[1]!.y1, rat(1, 2))).toBe(true)
    for (let i = 0; i < rects.length; i++) {
      for (let j = i + 1; j < rects.length; j++) {
        expect(overlaps(rects[i]!, rects[j]!)).toBe(false)
      }
      expect(overlaps(rects[i]!, remainderRect(5))).toBe(false)
    }
  })

  it('ślad kredy na kaflu ma szerokość z wzoru, nie z przybliżenia', () => {
    const box = chalkBox(1)
    expect(box.size[0]).toBe(TILE_METERS / 2)
    expect(box.position[0] - box.size[0] / 2).toBe(TILE_WORLD.x - TILE_METERS / 2)
    expect(box.size[2]).toBe(TILE_METERS)
    expect(eq(box.area, rat(1, 2))).toBe(true)
    const fifth = chalkBox(5)
    expect(eq(fifth.area, rat(1, 32))).toBe(true)
    expect(fifth.size[0]).toBe(TILE_METERS / 8)
    expect(fifth.size[2]).toBe(TILE_METERS / 4)
    const rest = remainderBox(5)
    expect(eq(rest.area, rat(1, 32))).toBe(true)
    expect(rest.size[0]).toBe(TILE_METERS / 8)
    expect(rest.size[2]).toBe(TILE_METERS / 4)
  })
})

describe('schody 1/2^n', () => {
  it('każdy stopień jest połową pozostałej drogi', () => {
    let sum = ZERO
    for (let k = 1; k <= 12; k++) {
      const half = rat(remainingBefore(k).n, remainingBefore(k).d * 2n)
      expect(eq(stepLength(k), half)).toBe(true)
      sum = rat(sum.n * stepLength(k).d + stepLength(k).n * sum.d, sum.d * stepLength(k).d)
      expect(eq(sum, traveledAfter(k))).toBe(true)
      expect(eq(traveledAfter(k), seriesPainted(k))).toBe(true)
      expect(cmp(traveledAfter(k), ONE)).toBe(-1)
    }
  })

  it('położenie stopni i odległość do bramy wychodzą z ułamka razy 8 m', () => {
    expect(treadBox(1).z0).toBe(0)
    expect(treadBox(1).z1).toBe(4)
    expect(treadBox(1).size[2]).toBe(4)
    expect(treadBox(2).z0).toBe(4)
    expect(treadBox(2).z1).toBe(6)
    expect(treadBox(4).z0).toBe(7)
    expect(treadBox(4).z1).toBe(7.5)
    expect(avatarOnStep(4)[2]).toBe(7.5)
    expect(remainderSpan(4)).toMatchObject({ z0: 7.5, z1: PATH_METERS })
    expect(eq(remainderSpan(4).remaining, rat(1, 16))).toBe(true)
    for (let n = 0; n <= 8; n++) {
      const span = remainderSpan(n)
      expect(span.z1 - span.z0).toBe(PATH_METERS / 2 ** n)
      expect(eq(span.remaining, invPow2(n))).toBe(true)
    }
  })
})

describe('oś ciągów', () => {
  it('a_n = 1/2^n i b_n = 1/n stoją w punkcie wartość · długość osi', () => {
    expect(eq(aN(1), rat(1, 2))).toBe(true)
    expect(eq(aN(10), rat(1, 1024))).toBe(true)
    expect(eq(bN(1), ONE)).toBe(true)
    expect(eq(bN(10), rat(1, 10))).toBe(true)
    expect(eq(bN(100), rat(1, 100))).toBe(true)
    expect(axisOffset(aN(1))).toBe(AXIS_METERS / 2)
    expect(axisOffset(aN(2))).toBe(AXIS_METERS / 4)
    expect(axisOffset(aN(10))).toBe(AXIS_METERS / 1024)
    expect(axisOffset(bN(2))).toBe(axisOffset(aN(1)))
    expect(axisOffset(bN(10))).toBe(axisOffset(rat(1, 10)))
    expect(cmp(aN(10), bN(10))).toBe(-1)
  })
})
