// SPDX-FileCopyrightText: 2026 Politechnika Warszawska
// SPDX-License-Identifier: CC-BY-SA-4.0

import { describe, expect, it } from 'vitest'
import { chamberCode, type ChamberId } from '../math/chambers'
import bookletRaw from './ksiazeczka.txt?raw'
import { quizKey } from './book'
import { allNarrationBeats, beatShown, chapterScript } from './narracja'
import { FORMULA_FIXES } from './wzory'
import { actingCast, canAdvanceBeat, initialStory, reduceStory, waitingLabel } from './play'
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
    expect(waitingLabel(state)).toContain('Euklides')
    const opening = chapterScript(1).opening.length
    for (let i = 0; i < opening; i++) state = reduceStory(state, 'euklides', { type: 'next' })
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
    expect(state.phase).toBe('scene')
    expect(state.lane).toBe('bridge')
    const bridge = chapterScript(1).bridge.length
    for (let i = 0; i < bridge; i++) state = reduceStory(state, 'euklides', { type: 'next' })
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

  it('kwestię przesuwa właściciel, Euklides może pominąć, a w trybie solo każdy', () => {
    const state = initialStory()
    const beat = chapterScript(1).opening[0]
    expect(beat.owner).toBe('euklides')
    expect(canAdvanceBeat(state, 'iwo')).toBe(false)
    expect(canAdvanceBeat(state, 'euklides')).toBe(true)
    expect(canAdvanceBeat(initialStory(true), 'iwo')).toBe(true)
    const said = reduceStory(state, 'euklides', { type: 'next' })
    expect(said.scene).toBe(1)
    const solo = initialStory(true)
    expect(actingCast(solo, 'euklides', { type: 'quiz', picks: ['A', 'A'] })).toBe('iwo')
    expect(actingCast(solo, 'euklides', { type: 'relay', value: 1 })).toBe('iwo')
  })

  it('każda kwestia narracji jest fragmentem książeczki', () => {
    const booklet = bookletRaw.replace(/\f/g, '\n').replace(/-\n\s*/g, '').replace(/\s+/g, ' ')
    for (const beat of allNarrationBeats()) {
      expect(booklet.includes(beat.text), beat.text.slice(0, 80)).toBe(true)
    }
  })

  it('pokazywany tekst nie ma glifów OCR, a wzór jest zapisany czytelnie', () => {
    const booklet = bookletRaw.replace(/\f/g, '\n').replace(/-\n\s*/g, '').replace(/\s+/g, ' ')
    const maths = /[\u{1D400}-\u{1D7FF}]/u
    for (const beat of allNarrationBeats()) {
      const shown = beatShown(beat)
      expect(shown, shown.slice(0, 80)).not.toMatch(maths)
      expect(shown).not.toContain('A dla starszych')
      expect(shown).not.toContain('Pytanie do dzieci')
      expect(shown).not.toContain('{{')
    }
    for (const fix of FORMULA_FIXES) {
      expect(booklet.includes(fix.ocr), fix.ocr).toBe(true)
      expect(fix.plain).not.toMatch(maths)
      const beat = allNarrationBeats().find((item) => item.text.includes(fix.ocr) && beatShown(item).includes(fix.plain))
      expect(beat, `${fix.ocr} → ${fix.plain}`).toBeTruthy()
    }
    const older = allNarrationBeats().filter((beat) => beat.text.startsWith('A dla starszych'))
    expect(older).toHaveLength(5)
    for (const beat of older) {
      expect(beat.levels).toEqual(['maria', 'jan'])
    }
    const younger = allNarrationBeats().filter((beat) => beat.text.startsWith('Pytanie do dzieci'))
    expect(younger).toHaveLength(5)
    for (const beat of younger) {
      expect(beat.levels).toEqual(['iwo'])
    }
  })
})
