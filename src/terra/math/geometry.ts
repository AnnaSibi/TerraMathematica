// SPDX-FileCopyrightText: 2026 Politechnika Warszawska
// SPDX-License-Identifier: AGPL-3.0-only

import { add, div, invPow2, mul, ONE, rat, sub, toNumber, TWO, ZERO, type Rat } from './rational'
import { rectArea, type Rect } from './rects'

export { rectArea }
export type { Rect }

/**
 * Długości świata są całkowite, żeby połowy 1/2^k wpadały w liczby
 * dokładnie reprezentowalne w float64 (ścieżka 8 m, kafel 2 m, oś 4 m).
 * Wzór jest w ułamkach; float powstaje dopiero w toNumber.
 */
export const PATH_METERS = 8
export const TILE_METERS = 2
export const AXIS_METERS = 4
export const STAIR_WIDTH = 1.2
export const STAIR_THICK = 0.08
export const RISE_METERS = 0.14
export const VISIBLE_STEPS = 8
/** Pięć zamalowań z bajki: zostaje 1/32, zamalowane jest 31/32. */
export const STORY_PAINT_STEPS = 5

export const TILE_WORLD = { x: -2.7, z: 1.05 } as const
/** Znacznik 0 osi liczb. Oś biegnie w +Z. */
export const AXIS_WORLD = { x: 2.45, z: 1.7 } as const
export const BOARD_WORLD = { x: 2.55, z: 5.15 } as const
export const GATE_Z = PATH_METERS

/** Prostokąt zamalowany w kroku k: połowa pozostałego prostokąta, na przemian pion i poziom. */
export function paintRect(k: number): Rect {
  if (!Number.isInteger(k) || k < 1) throw new Error('krok malowania')
  let x0 = ZERO
  let x1 = ONE
  let y0 = ZERO
  let y1 = ONE
  for (let i = 1; i <= k; i++) {
    if (i % 2 === 1) {
      const mid = div(add(x0, x1), TWO)
      if (i === k) return { x0, x1: mid, y0, y1 }
      x0 = mid
    } else {
      const mid = div(add(y0, y1), TWO)
      if (i === k) return { x0, x1, y0, y1: mid }
      y0 = mid
    }
  }
  throw new Error('krok malowania')
}

/** Niezamalowany prostokąt po n krokach. Jego pole to 1/2^n. */
export function remainderRect(n: number): Rect {
  if (!Number.isInteger(n) || n < 0) throw new Error('n')
  let x0 = ZERO
  let x1 = ONE
  let y0 = ZERO
  let y1 = ONE
  for (let i = 1; i <= n; i++) {
    if (i % 2 === 1) x0 = div(add(x0, x1), TWO)
    else y0 = div(add(y0, y1), TWO)
  }
  return { x0, x1, y0, y1 }
}

export function paintedSum(n: number): Rat {
  let s = ZERO
  for (let k = 1; k <= n; k++) s = add(s, rectArea(paintRect(k)))
  return s
}

/** 1 − 1/2^n. Suma pól kroków ma być równa tej wartości. */
export function seriesPainted(n: number): Rat {
  if (n === 0) return ZERO
  return sub(ONE, invPow2(n))
}

export function remainingAfter(n: number): Rat {
  if (!Number.isInteger(n) || n < 0) throw new Error('n')
  return invPow2(n)
}

export function traveledAfter(n: number): Rat {
  if (n === 0) return ZERO
  return sub(ONE, invPow2(n))
}

/** Długość stopnia k wzdłuż drogi: połowa tego, co jeszcze zostało, czyli 1/2^k. */
export function stepLength(k: number): Rat {
  if (!Number.isInteger(k) || k < 1) throw new Error('stopień')
  return invPow2(k)
}

export function remainingBefore(k: number): Rat {
  if (!Number.isInteger(k) || k < 1) throw new Error('stopień')
  return invPow2(k - 1)
}

export function stepInterval(k: number): { start: Rat; end: Rat; length: Rat } {
  return {
    start: k === 1 ? ZERO : sub(ONE, invPow2(k - 1)),
    end: sub(ONE, invPow2(k)),
    length: stepLength(k),
  }
}

export function aN(n: number): Rat {
  if (!Number.isInteger(n) || n < 1) throw new Error('n')
  return invPow2(n)
}

export function bN(n: number): Rat {
  if (!Number.isInteger(n) || n < 1) throw new Error('n')
  return rat(1, n)
}

export type Box = {
  position: [number, number, number]
  size: [number, number, number]
}

/** Ślad kredy na kaflu. XZ są wyliczone z prostokąta, bez wstawki „na oko”. */
export function chalkBox(k: number): Box & { area: Rat } {
  const r = paintRect(k)
  const s = TILE_METERS
  const x0 = toNumber(mul(r.x0, rat(s)))
  const x1 = toNumber(mul(r.x1, rat(s)))
  const z0 = toNumber(mul(r.y0, rat(s)))
  const z1 = toNumber(mul(r.y1, rat(s)))
  const w = x1 - x0
  const d = z1 - z0
  return {
    position: [TILE_WORLD.x + (x0 + x1) / 2 - s / 2, 0.03 + k * 0.004, TILE_WORLD.z + (z0 + z1) / 2 - s / 2],
    size: [w, 0.02, d],
    area: rectArea(r),
  }
}

/** Niezamalowany prostokąt po n krokach, w tych samych współrzędnych co kreda. */
export function remainderBox(n: number): Box & { area: Rat } {
  const r = remainderRect(n)
  const s = TILE_METERS
  const x0 = toNumber(mul(r.x0, rat(s)))
  const x1 = toNumber(mul(r.x1, rat(s)))
  const z0 = toNumber(mul(r.y0, rat(s)))
  const z1 = toNumber(mul(r.y1, rat(s)))
  return {
    position: [TILE_WORLD.x + (x0 + x1) / 2 - s / 2, 0.05, TILE_WORLD.z + (z0 + z1) / 2 - s / 2],
    size: [x1 - x0, 0.025, z1 - z0],
    area: rectArea(r),
  }
}

export function treadBox(k: number): Box & { z0: number; z1: number; length: Rat } {
  const iv = stepInterval(k)
  const z0 = toNumber(mul(iv.start, rat(PATH_METERS)))
  const z1 = toNumber(mul(iv.end, rat(PATH_METERS)))
  const y = k * RISE_METERS
  return {
    z0,
    z1,
    length: iv.length,
    position: [0, y, (z0 + z1) / 2],
    size: [STAIR_WIDTH, STAIR_THICK, z1 - z0],
  }
}

/** Stopy Iwa na końcu przebytej drogi. X jest obok osi schodów, Z jest z wzoru. */
export function avatarOnStep(step: number): [number, number, number] {
  const z = toNumber(mul(traveledAfter(step), rat(PATH_METERS)))
  const y = step <= 0 ? 0 : step * RISE_METERS + STAIR_THICK
  return [-0.42, y, z]
}

/** Odcinek od aktualnego miejsca do bramy. Jego długość to PATH · 1/2^step. */
export function remainderSpan(step: number): { z0: number; z1: number; remaining: Rat } {
  return {
    z0: toNumber(mul(traveledAfter(step), rat(PATH_METERS))),
    z1: PATH_METERS,
    remaining: remainingAfter(step),
  }
}

/** Położenie wartości na osi [0, 1] o długości AXIS_METERS. */
export function axisOffset(value: Rat): number {
  return toNumber(mul(value, rat(AXIS_METERS)))
}

export function axisPoint(value: Rat, lift: number): [number, number, number] {
  return [AXIS_WORLD.x, lift, AXIS_WORLD.z + axisOffset(value)]
}
