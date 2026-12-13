// SPDX-FileCopyrightText: 2026 Politechnika Warszawska
// SPDX-License-Identifier: CC-BY-SA-4.0

import { describe, expect, it } from 'vitest'
import { avatarOnStep } from './math/geometry'
import { chapter1RelayCode } from './math/relay'
import {
  detailText,
  INITIAL_GAME,
  reduce,
  snapshot,
  type Action,
  type GameState,
} from './game'

function play(actions: Action[], start: GameState = INITIAL_GAME): GameState {
  return actions.reduce(reduce, start)
}

function soloToGate(): GameState {
  const paints = Array.from({ length: 5 }, () => ({ type: 'paint' }) as const)
  const climbs = Array.from({ length: 4 }, () => ({ type: 'climb', dir: 1 }) as const)
  const places = Array.from({ length: 10 }, () => ({ type: 'place-point' }) as const)
  const mariaUps = Array.from({ length: 9 }, () => ({ type: 'maria-n', dir: 1 }) as const)
  return play([
    { type: 'start-solo' },
    ...paints,
    ...climbs,
    { type: 'confirm-k1' },
    { type: 'count-fraction' },
    ...places,
    ...mariaUps,
    { type: 'confirm-k2' },
    { type: 'faster', which: 'halving' },
    { type: 'jan-n', delta: 100 },
    { type: 'confirm-k3' },
  ])
}

describe('rozdział 1, solo', () => {
  it('przechodzi Iwa, Marię, Jana i bramę do kodu [4, 10, 101]', () => {
    const atFive = play([{ type: 'start-solo' }, ...Array.from({ length: 5 }, () => ({ type: 'paint' }) as const)])
    expect(detailText(atFive)).toContain('31/32')
    expect(detailText(atFive)).toContain('1/32')
    expect(atFive.paintCount).toBe(5)

    const early = play([{ type: 'confirm-k1' }], atFive)
    expect(early.k1).toBeNull()

    const onFour = play(
      [
        { type: 'climb', dir: 1 },
        { type: 'climb', dir: 1 },
        { type: 'climb', dir: 1 },
        { type: 'climb', dir: 1 },
        { type: 'confirm-k1' },
      ],
      atFive,
    )
    expect(onFour.k1).toBe(4)
    expect(onFour.phase).toBe('maria')
    expect(onFour.stairStep).toBe(4)

    const done = soloToGate()
    expect(done.k1).toBe(4)
    expect(done.k2).toBe(10)
    expect(done.k3).toBe(101)
    expect(done.phase).toBe('gate')
    expect([done.k1, done.k2, done.k3]).toEqual([...chapter1RelayCode()])

    const wrong = play(
      [
        { type: 'drum', index: 0, delta: 4 },
        { type: 'drum', index: 1, delta: 10 },
        { type: 'drum', index: 2, delta: 100 },
        { type: 'open-gate' },
      ],
      done,
    )
    expect(wrong.gateOpen).toBe(false)
    expect(wrong.phase).toBe('gate')

    const open = play([{ type: 'drum', index: 2, delta: 1 }, { type: 'open-gate' }], wrong)
    expect(open.drums).toEqual([4, 10, 101])
    expect(open.gateOpen).toBe(true)
    expect(open.phase).toBe('opened')

    const typed = play(
      [
        { type: 'drum-set', index: 0, value: 4 },
        { type: 'drum-digit', index: 1, digit: 1 },
        { type: 'drum-digit', index: 1, digit: 0 },
        { type: 'drum-set', index: 2, value: 101 },
        { type: 'open-gate' },
      ],
      done,
    )
    expect(typed.drums).toEqual([4, 10, 101])
    expect(typed.gateOpen).toBe(true)
  })

  it('odrzuca zbyt małe i zbyt duże n oraz N = 100', () => {
    let s = play([
      { type: 'start-solo' },
      ...Array.from({ length: 5 }, () => ({ type: 'paint' }) as const),
      { type: 'goto-step', step: 4 },
      { type: 'confirm-k1' },
      { type: 'count-fraction' },
      ...Array.from({ length: 10 }, () => ({ type: 'place-point' }) as const),
    ])
    const tooSmall = play([{ type: 'maria-n', dir: 1 }, { type: 'maria-n', dir: 1 }, { type: 'maria-n', dir: 1 }, { type: 'maria-n', dir: 1 }, { type: 'maria-n', dir: 1 }, { type: 'maria-n', dir: 1 }, { type: 'maria-n', dir: 1 }, { type: 'maria-n', dir: 1 }, { type: 'confirm-k2' }], s)
    expect(tooSmall.mariaN).toBe(9)
    expect(tooSmall.k2).toBeNull()
    s = play([...Array.from({ length: 9 }, () => ({ type: 'maria-n', dir: 1 }) as const), { type: 'confirm-k2' }], s)
    expect(s.k2).toBe(10)
    const slow = play([{ type: 'faster', which: 'harmonic' }, { type: 'jan-n', delta: 100 }, { type: 'confirm-k3' }], s)
    expect(slow.k3).toBeNull()
    const almost = play([{ type: 'faster', which: 'halving' }, { type: 'jan-n', delta: 99 }, { type: 'confirm-k3' }], s)
    expect(almost.janN).toBe(100)
    expect(almost.k3).toBeNull()
    expect(detailText(almost)).toContain('1/100')
  })
})

describe('dwoje graczy', () => {
  it('dziecko daje K1, rodzic K2, oboje potwierdzają K3', () => {
    let child = play([
      { type: 'start-role', role: 'child' },
      ...Array.from({ length: 5 }, () => ({ type: 'paint' }) as const),
      { type: 'goto-step', step: 4 },
      { type: 'confirm-k1' },
    ])
    expect(child.phase).toBe('wait')
    expect(child.k1).toBe(4)
    expect(snapshot(child).avatar[2]).toBe(avatarOnStep(4)[2])

    let parent = play([{ type: 'start-role', role: 'parent' }])
    expect(parent.phase).toBe('wait')
    parent = reduce(parent, { type: 'peer', progress: snapshot(child) })
    expect(parent.phase).toBe('maria')
    expect(parent.k1).toBe(4)
    expect(parent.remotePaint).toBe(5)
    expect(parent.remoteStep).toBe(4)

    parent = play(
      [
        { type: 'count-fraction' },
        ...Array.from({ length: 10 }, () => ({ type: 'place-point' }) as const),
        ...Array.from({ length: 9 }, () => ({ type: 'maria-n', dir: 1 }) as const),
        { type: 'confirm-k2' },
      ],
      parent,
    )
    expect(parent.k2).toBe(10)
    expect(parent.phase).toBe('jan')

    child = reduce(child, { type: 'peer', progress: snapshot(parent) })
    expect(child.phase).toBe('jan')
    expect(child.k2).toBe(10)
    expect(child.placedThrough).toBe(10)

    child = play(
      [
        { type: 'faster', which: 'halving' },
        { type: 'jan-n', delta: 100 },
        { type: 'confirm-k3' },
      ],
      child,
    )
    expect(child.k3).toBeNull()
    expect(child.childJanOk).toBe(true)

    parent = reduce(parent, { type: 'peer', progress: snapshot(child) })
    expect(parent.janN).toBe(101)
    expect(parent.faster).toBe('halving')
    parent = reduce(parent, { type: 'confirm-k3' })
    expect(parent.k3).toBe(101)
    expect(parent.phase).toBe('gate')

    child = reduce(child, { type: 'peer', progress: snapshot(parent) })
    expect(child.k3).toBe(101)
    expect(child.phase).toBe('gate')

    parent = play(
      [
        { type: 'drum', index: 0, delta: 4 },
        { type: 'drum', index: 1, delta: 10 },
        { type: 'drum', index: 2, delta: 101 },
        { type: 'open-gate' },
      ],
      parent,
    )
    expect(parent.gateOpen).toBe(true)
    child = reduce(child, { type: 'peer-open' })
    expect(child.phase).toBe('opened')
  })
})
