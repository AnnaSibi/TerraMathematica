// SPDX-FileCopyrightText: 2026 Politechnika Warszawska
// SPDX-License-Identifier: CC-BY-SA-4.0

import { describe, expect, it } from 'vitest'
import { nextDrums, parseDrumId } from './drums'
import { actionFromId } from './tasks'

describe('bębny', () => {
  it('składa liczbę z cyfr i obcina do 0–9999', () => {
    let drums: [number, number, number] = [0, 0, 0]
    for (const digit of [6, 3, 1]) {
      drums = nextDrums(drums, { type: 'drum-digit', index: 2, digit })
    }
    expect(drums).toEqual([0, 0, 631])
    drums = nextDrums(drums, { type: 'drum-set', index: 1, value: 400 })
    drums = nextDrums(drums, { type: 'drum-set', index: 0, value: 12000 })
    drums = nextDrums(drums, { type: 'drum-back', index: 2 })
    expect(drums).toEqual([9999, 400, 63])
    drums = nextDrums(drums, { type: 'drum', index: 1, delta: -1000 })
    expect(drums[1]).toBe(0)
    const stuck = nextDrums([999, 0, 0], { type: 'drum-digit', index: 0, digit: 9 })
    expect(stuck[0]).toBe(9999)
    const held = nextDrums([1000, 0, 0], { type: 'drum-digit', index: 0, digit: 1 })
    expect(held[0]).toBe(1000)
  })

  it('czyta identyfikatory klawiatury i skoków', () => {
    expect(parseDrumId('drum-2-set-631')).toEqual({ type: 'drum-set', index: 2, value: 631 })
    expect(parseDrumId('drum-0-digit-4')).toEqual({ type: 'drum-digit', index: 0, digit: 4 })
    expect(parseDrumId('drum-1-back')).toEqual({ type: 'drum-back', index: 1 })
    expect(parseDrumId('drum-2-p1000')).toEqual({ type: 'drum', index: 2, delta: 1000 })
    expect(parseDrumId('drum-0-m10')).toEqual({ type: 'drum', index: 0, delta: -10 })
    expect(actionFromId('drum-1-set-36')).toEqual({ type: 'drum-set', index: 1, value: 36 })
    expect(actionFromId('paint')).toEqual({ type: 'paint' })
  })
})
