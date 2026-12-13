// SPDX-FileCopyrightText: 2026 Politechnika Warszawska
// SPDX-License-Identifier: CC-BY-SA-4.0

import { describe, expect, it } from 'vitest'
import { chamberCode, type ChamberId } from '../math/chambers'
import { quizKey } from './book'
import { initialStory, reduceStory, waitingLabel } from './play'
import { relayCode, round3Gap, round3Gate } from './relayBook'
import { cmp, rat } from '../math/rational'

const BOOKLET_QUIZ: Record<number, string> = {
  1: 'BCAABA',
  2: 'BAABBA',
  3: 'BABABA',
  4: 'ABBABA',
  5: 'AABBCB',
}

const BOOKLET_RELAY: Record<number, readonly [number, number, number]> = {
  1: [4, 10, 101],
  2: [17, 3, 9],
  3: [10, 5, 188],
  4: [16, 4, 8],
  5: [3, 6, 18],
}

describe('książeczka', () => {
  it('klucze quizów są z dodatku A', () => {
    for (const chapter of [1, 2, 3, 4, 5] as const) {
      expect(quizKey(chapter).join('')).toBe(BOOKLET_QUIZ[chapter])
    }
  })

  it('kody rund I–V liczą się ze wzorów dodatku C i różnią się od kodów komnat', () => {
    for (const round of [1, 2, 3, 4, 5] as const) {
      expect(relayCode(round)).toEqual(BOOKLET_RELAY[round])
    }
    expect(cmp(round3Gap(187, 5), rat(1, 100)) < 0).toBe(false)
    expect(cmp(round3Gap(188, 5), rat(1, 100)) < 0).toBe(true)
    expect(round3Gate(5)).toBe(188)
    const chamberCodes = ([1, 2, 3, 4, 5, 6, 7, 8, 9] as const satisfies readonly ChamberId[]).map((id) => chamberCode(id))
    const relayFlat = Object.values(BOOKLET_RELAY).map((code) => code.join(','))
    for (const code of chamberCodes) {
      expect(relayFlat).not.toContain(code.join(','))
    }
  })

  it('sztafeta nie puszcza dalej, dopóki właściwa osoba nie złoży dobrego wyniku', () => {
    let state = initialStory()
    state = reduceStory(state, 'iwo', { type: 'next' })
    expect(state.scene).toBe(0)
    expect(waitingLabel(state)).toContain('Euklidesa')
    for (let i = 0; i < 4; i++) state = reduceStory(state, 'euklides', { type: 'next' })
    expect(state.phase).toBe('quiz')

    state = reduceStory(state, 'iwo', { type: 'quiz', picks: ['A', 'A'] })
    expect(state.phase).toBe('quiz')
    expect(state.quizDone.iwo).toBeUndefined()
    state = reduceStory(state, 'iwo', { type: 'quiz', picks: ['B', 'A'] })
    expect(state.quizDone.iwo).toBe(true)
    expect(state.phase).toBe('quiz')
    expect(waitingLabel(state)).toContain('Maria · liceum')

    state = reduceStory(state, 'maria', { type: 'quiz', picks: ['C', 'A'] })
    state = reduceStory(state, 'jan', { type: 'quiz', picks: ['B', 'A'] })
    expect(state.phase).toBe('relay')

    state = reduceStory(state, 'maria', { type: 'relay', value: 10 })
    expect(state.relayTurn).toBe(0)
    expect(waitingLabel(state)).toContain('Iwo · podstawówka')
    state = reduceStory(state, 'iwo', { type: 'relay', value: 3 })
    expect(state.relayTurn).toBe(0)
    state = reduceStory(state, 'iwo', { type: 'relay', value: 4 })
    expect(state.relayTurn).toBe(1)
    state = reduceStory(state, 'maria', { type: 'relay', value: 10 })
    state = reduceStory(state, 'jan', { type: 'relay', value: 101 })
    expect(state.phase).toBe('chamber')
    expect(state.chapter).toBe(1)
  })
})
