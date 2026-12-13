// SPDX-FileCopyrightText: 2026 Politechnika Warszawska
// SPDX-License-Identifier: CC-BY-SA-4.0

import { describe, expect, it } from 'vitest'
import { reduceChamber } from '../chamber'
import { gateAccepts } from './relay'
import { cmp, eq, rat, toNumber } from './rational'
import {
  POST_SPACING,
  bramaIwoHeight,
  bramaJanGate,
  bramaMariaDelta,
  bramaMariaGate,
  chamberCode,
  chamberInfo,
  chamberSketch,
  echoA,
  echoCountAbove,
  echoHomes,
  echoResidueSum,
  echoSquareResidue,
  echoTerm,
  eGapInside,
  eLower,
  ePainted,
  ePaintTurns,
  eUpper,
  firstHarmonicAbove,
  geometricRemainder,
  harmonicGreaterThan,
  harmonicValue,
  heronErrorDenom,
  mariaFirstInside,
  mariaPoint,
  pow3plus4i,
  rootInside,
  spiralFirstInside,
  spiralModulusInside,
  spiralReturn,
  strazFlags,
  strazPlaces,
  strazTerm,
  ucieczkaAbs,
  ucieczkaB,
  ucieczkaCeilingGate,
  ucieczkaEscape,
  ucieczkaFirstAbove,
  ucieczkaOdd,
  wiezaA,
  wiezaArgmax,
  wiezaCountBelow,
  wiezaD,
  wiezaDrops,
  wiezaHeight,
  wiezaSupInverse,
  wiadraFirstOver,
  wiadraMariaN,
  wiadraPartial,
  wzorDivisibleBy7,
  wzorDivisibleCount,
  wzorFirstRightTaller,
  wzorLeft,
  wzorRight,
  wzorSmallestAbove,
  wzorTerm,
  type ChamberId,
  type VisualRow,
} from './chambers'

const CODES: Record<ChamberId, readonly [number, number, number]> = {
  1: [5, 10, 33],
  2: [4, 11, 22],
  3: [6, 36, 631],
  4: [11, 16, 145],
  5: [9, 18, 52],
  6: [6, 400, 272],
  7: [7, 6, 8],
  8: [4, 5, 83],
  9: [8, 9, 12],
}

const WRONG: Record<ChamberId, readonly (readonly [number, number, number])[]> = {
  1: [
    [4, 11, 37],
    [5, 499, 1663],
    [5, 9, 30],
    [5, 10, 3],
    [5, 10, 34],
  ],
  2: [
    [5, 15, 30],
    [4, 12, 24],
    [4, 11, 11],
    [4, 11, 122],
  ],
  3: [
    [5, 25, 301],
    [6, 35, 596],
    [6, 37, 667],
    [6, 6, 16],
    [6, 36, 649],
    [6, 36, 316],
  ],
  4: [
    [10, 15, 136],
    [11, 11, 100],
    [11, 16, 144],
  ],
  5: [
    [8, 16, 48],
    [9, 9, 30],
    [9, 18, 694],
  ],
  6: [
    [5, 5184, 3523],
    [7, 7744, 5263],
    [6, 4, 3],
    [6, 400, 301],
  ],
  7: [
    [5, 4, 1],
    [7, 7, 7],
    [7, 6, 13],
  ],
  8: [
    [3, 7, 616],
    [4, 6, 227],
    [4, 5, 256],
  ],
  9: [
    [3, 6, 38],
    [8, 8, 15],
    [8, 9, 28],
  ],
}

function row(id: ChamberId, rowId: string): VisualRow {
  const found = chamberSketch(id).rows.find((item) => item.id === rowId)
  if (!found) throw new Error(rowId)
  return found
}

describe('kody komnat', () => {
  it('liczy dziewięć kodów z wzorów, a brama odrzuca kody typowych błędów', () => {
    for (const id of [1, 2, 3, 4, 5, 6, 7, 8, 9] as const) {
      expect(chamberCode(id), chamberInfo(id).name).toEqual(CODES[id])
      expect(gateAccepts(CODES[id], chamberCode(id))).toBe(true)
      for (const wrong of WRONG[id]) {
        expect(gateAccepts(wrong, chamberCode(id)), `${id} ${wrong.join(',')}`).toBe(false)
      }
      const opened = reduceChamber(
        {
          id,
          drums: [CODES[id][0], CODES[id][1], CODES[id][2]],
          focus: 0,
          open: false,
          magnifier: 1,
          along: 0,
          feedback: '',
        },
        'open-chamber',
      )
      expect(opened.open).toBe(true)
      const shut = reduceChamber(
        {
          ...opened,
          open: false,
          drums: [CODES[id][0], CODES[id][1], CODES[id][2] + 1],
        },
        'open-chamber',
      )
      expect(shut.open).toBe(false)
    }
  })
})

describe('wzory ścian', () => {
  it('komnata 1: wieże, rekurencja i podzielność przez 7', () => {
    expect(wzorLeft(5)).toBe(14)
    expect(wzorRight(5)).toBe(16)
    expect(wzorRight(4)).toBe(8)
    expect(wzorLeft(4)).toBe(11)
    expect(wzorFirstRightTaller()).toBe(5)
    expect(eq(wzorTerm(10, 5), rat(1027))).toBe(true)
    expect(eq(wzorTerm(9, 5), rat(515))).toBe(true)
    expect(wzorSmallestAbove(5, 1000)).toBe(10)
    expect(wzorDivisibleBy7(2)).toBe(true)
    expect(wzorDivisibleBy7(1)).toBe(false)
    expect(wzorDivisibleCount(100)).toBe(33)
    for (let n = 1; n <= 30; n++) expect(wzorDivisibleBy7(n)).toBe(n % 3 === 2)
    const left = row(1, 'wzor-lewa')
    const right = row(1, 'wzor-prawa')
    for (const post of left.posts) {
      expect(post.z).toBeCloseTo((post.n - 1) * POST_SPACING, 10)
      expect(post.offset).toBeCloseTo((3 * post.n - 1) * 0.06, 12)
    }
    expect(right.posts[4].offset).toBeCloseTo(16 * 0.06, 12)
    expect(right.posts[4].tone).toBe('gold')
  })

  it('komnata 2: spadki, próg 7/2 i maksimum', () => {
    expect([1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(wiezaHeight)).toEqual([2, 4, 3, 5, 4, 6, 5, 7, 6, 8])
    expect(wiezaDrops(10)).toBe(4)
    expect(eq(wiezaA(12, 4), rat(7, 2))).toBe(true)
    expect(cmp(wiezaA(11, 4), rat(7, 2))).toBe(-1)
    expect(wiezaCountBelow(4)).toBe(11)
    expect(eq(wiezaD(11, 11), rat(1, 22))).toBe(true)
    expect(wiezaArgmax(11)).toBe(11)
    expect(wiezaSupInverse(11)).toBe(22)
    const maria = row(2, 'wieza-maria')
    const onThreshold = maria.posts.find((post) => post.n === 12)
    expect(onThreshold?.onGlass).toBe(true)
    expect(onThreshold?.tone).toBe('outside')
    expect(maria.posts.filter((post) => post.tone === 'inside')).toHaveLength(11)
    const jan = row(2, 'wieza-jan')
    expect(jan.posts[10].tone).toBe('gold')
    expect(jan.posts[10].offset).toBeCloseTo(1, 12)
  })

  it('komnata 3: szkło Iwa, ε = 1/36 i pierwiastek', () => {
    expect(eq(bramaIwoHeight(5), rat(1))).toBe(true)
    expect(cmp(bramaIwoHeight(6), rat(1))).toBe(-1)
    expect(bramaMariaGate(rat(1, 36))).toBe(36)
    expect(cmp(bramaMariaDelta(35), rat(1, 36))).toBe(0)
    expect(cmp(bramaMariaDelta(36), rat(1, 36))).toBe(-1)
    expect(rootInside(630, 36, rat(1, 4))).toBe(false)
    expect(rootInside(631, 36, rat(1, 4))).toBe(true)
    expect(bramaJanGate(36)).toBe(631)
    const iwo = row(3, 'brama-iwo')
    expect(iwo.posts[4].onGlass).toBe(true)
    expect(iwo.posts[4].tone).toBe('outside')
    expect(iwo.posts[5].tone).toBe('inside')
    expect(iwo.gateN).toBe(6)
    const maria = row(3, 'brama-maria')
    for (const post of maria.posts) {
      expect(post.offset).toBeCloseTo(toNumber(rat(2, post.n + 1)), 12)
      const inside = cmp(rat(1, post.n + 1), rat(1, 36)) < 0
      expect(post.tone).toBe(inside ? 'inside' : 'outside')
      expect(post.onGlass).toBe(post.n === 35)
    }
    expect(maria.gateN).toBe(36)
    expect(maria.tunnel).toBeCloseTo(toNumber(rat(2, 36)), 12)
  })

  it('komnata 4: sufit 20, b₁₆ i szkło 9/10', () => {
    expect(ucieczkaOdd(10)).toBe(19)
    expect(ucieczkaOdd(11)).toBe(21)
    expect(ucieczkaFirstAbove(20)).toBe(11)
    expect([1, 2, 3, 4, 5, 6, 7, 8].map((n) => ucieczkaB(n, 11))).toEqual([20, 12, 6, 2, 0, 0, 2, 6])
    expect(ucieczkaB(15, 11)).toBe(90)
    expect(ucieczkaB(16, 11)).toBe(110)
    expect(ucieczkaCeilingGate(11, 100)).toBe(16)
    expect(eq(ucieczkaAbs(144, 16), rat(9, 10))).toBe(true)
    expect(cmp(ucieczkaAbs(145, 16), rat(9, 10))).toBe(1)
    expect(ucieczkaEscape(16)).toBe(145)
    const jump = row(4, 'ucieczka-skok')
    const glass = jump.posts.find((post) => post.n === 144)
    const out = jump.posts.find((post) => post.n === 145)
    expect(glass?.onGlass).toBe(true)
    expect(glass?.tone).toBe('outside')
    expect(out?.tone).toBe('outside')
    expect(out?.offset).toBeCloseTo(-(145 / 161) * 1.1, 10)
    expect(jump.gateN).toBe(145)
  })

  it('komnata 5: miejsca ślimaka i brama potęgi', () => {
    expect(strazPlaces(2)).toBe(9)
    expect(strazTerm(1, 18)).toBe(35)
    const flags = strazFlags(18, 60)
    expect(flags.gate).toBe(52)
    expect(flags.inside[51]).toBe(false)
    expect(flags.inside[52]).toBe(true)
    expect(flags.inside[60]).toBe(true)
    const jan = row(5, 'straz-jan')
    expect(jan.posts[0].offset).toBeCloseTo(1.7, 12)
    expect(jan.posts[50].tone).toBe('outside')
    expect(jan.posts[51].tone).toBe('inside')
    expect(jan.gateN).toBe(52)
  })

  it('komnata 6: połowy kafla, Heron i widełki e', () => {
    expect(ePaintTurns(64)).toBe(6)
    expect([1, 2, 3, 4, 5, 6].map((turn) => ePainted(turn))).toEqual([32, 48, 56, 60, 62, 63])
    expect(eLower(1)).toBe(2)
    expect(eLower(2)).toBe(2.25)
    expect(eUpper(1)).toBe(4)
    expect(heronErrorDenom(6)).toBe(400)
    expect(eGapInside(271, 400)).toBe(false)
    expect(eGapInside(272, 400)).toBe(true)
    const lower = row(6, 'euler-dol')
    expect(lower.posts[0].offset).toBeCloseTo(1, 12)
    expect(lower.posts[270].tone).toBe('stone')
    expect(lower.posts[271].tone).toBe('gold')
    expect(lower.gateN).toBe(272)
    const painted = row(6, 'euler-iwo')
    expect(painted.posts.map((post) => Math.round(post.offset / 0.02))).toEqual([32, 48, 56, 60, 62, 63])
  })

  it('komnata 7: domy, próg i reszty kwadratów', () => {
    expect(echoHomes()).toEqual({ red: 2, blue: 9, gap: 7 })
    expect(eq(echoA(2, 7), rat(15, 2))).toBe(true)
    expect(eq(echoA(14, 7), addSafe())).toBe(true)
    expect(echoCountAbove(7)).toBe(6)
    expect(echoSquareResidue(2, 6)).toBe(4)
    expect(echoResidueSum(6)).toBe(8)
    const maria = row(7, 'echo-maria')
    const threshold = maria.posts.find((post) => post.n === 14)
    expect(threshold?.onGlass).toBe(true)
    expect(maria.posts.filter((post) => post.tone === 'above')).toHaveLength(6)
    const jan = row(7, 'echo-jan')
    expect(jan.posts[1].offset).toBeCloseTo(toNumber(echoTerm(2, 6)) * 0.32, 12)
    expect(new Set(jan.posts.map((post) => post.color)).size).toBe(4)
  })

  it('komnata 8: kubki, reszta 1/4ⁿ i Hₙ', () => {
    expect([1, 2, 3, 4].map(wiadraPartial)).toEqual([12, 18, 22, 25])
    expect(wiadraFirstOver(24)).toBe(4)
    expect(eq(geometricRemainder(4, 4), rat(1, 256))).toBe(true)
    expect(eq(geometricRemainder(5, 4), rat(1, 1024))).toBe(true)
    expect(wiadraMariaN(4)).toBe(5)
    expect(harmonicGreaterThan(82, 5)).toBe(false)
    expect(harmonicGreaterThan(83, 5)).toBe(true)
    expect(firstHarmonicAbove(5)).toBe(83)
    expect(harmonicValue(1)).toBe(1)
    const geo = row(8, 'wiadra-maria')
    expect(geo.posts[3].tone).toBe('outside')
    expect(geo.posts[4].tone).toBe('inside')
    expect(geo.posts[4].offset).toBeCloseTo(-toNumber(rat(12, 5)) / 1024, 12)
    expect(geo.gateN).toBe(5)
    expect(row(8, 'wiadra-jan').gateN).toBe(83)
    expect(row(8, 'wiadra-iwo').posts[2].tone).toBe('stone')
    expect(row(8, 'wiadra-iwo').posts[3].tone).toBe('above')
  })

  it('komnata 9: tarcza, ruch Euklidesa i |w|ⁿ', () => {
    expect(spiralReturn(8, 3)).toBe(8)
    expect(eq(mariaPoint(1, 8).x, rat(4))).toBe(true)
    expect(eq(mariaPoint(1, 8).y, rat(4))).toBe(true)
    expect(eq(mariaPoint(8, 8).x, rat(1, 2))).toBe(true)
    expect(eq(mariaPoint(8, 8).y, rat(0))).toBe(true)
    expect(eq(mariaPoint(8, 8).d2, rat(1, 4))).toBe(true)
    for (let n = 0; n <= 10; n++) {
      expect(eq(mariaPoint(n, 8).d2, rat(64, 1n << BigInt(n)))).toBe(true)
    }
    expect(mariaFirstInside(8)).toBe(9)
    const unit = pow3plus4i(4)
    expect(unit.re * unit.re + unit.im * unit.im).toBe(5n ** 8n)
    expect(spiralModulusInside(11, 9)).toBe(false)
    expect(spiralModulusInside(12, 9)).toBe(true)
    expect(spiralFirstInside(9)).toBe(12)
    const sketch = chamberSketch(9)
    const maria = sketch.helices.find((arm) => arm.id === 'spirala-maria')
    const circle = sketch.helices.find((arm) => arm.id === 'spirala-jednostkowa')
    const inward = sketch.helices.find((arm) => arm.id === 'spirala-w')
    expect(maria?.beads[8].onGlass).toBe(true)
    expect(maria?.beads[8].tone).toBe('outside')
    expect(maria?.beads[9].tone).toBe('inside')
    expect(maria?.beads[8].x).toBeCloseTo(0.1, 12)
    expect(maria?.gateN).toBe(9)
    expect(circle?.beads.every((bead) => Math.hypot(bead.x, bead.y))).toBeTruthy()
    for (const bead of circle?.beads ?? []) {
      expect(Math.hypot(bead.x, bead.y)).toBeCloseTo(0.75, 8)
      expect(bead.z).toBeCloseTo(bead.n * 0.4, 10)
    }
    expect(inward?.beads[11].tone).toBe('outside')
    expect(inward?.beads[12].tone).toBe('inside')
    expect(inward?.gateN).toBe(12)
    expect(sketch.dial?.returnSteps).toBe(8)
    expect(sketch.inset?.beads[0].inside).toBe(false)
    expect(sketch.inset?.beads[1].inside).toBe(true)
    expect(sketch.inset?.beads[1].radius).toBeLessThan(sketch.inset?.glass ?? 0)
    expect(sketch.inset?.beads[0].radius).toBeGreaterThan(sketch.inset?.glass ?? 1)
  })
})

function addSafe() {
  return rat(7 * 14 + 1, 14)
}
