// SPDX-FileCopyrightText: 2026 Politechnika Warszawska
// SPDX-License-Identifier: CC-BY-SA-4.0

import { describe, expect, it } from 'vitest'
import { chamberCode, type ChamberId } from '../math/chambers'
import bookletRaw from './ksiazeczka.txt?raw'
import { quizKey } from './book'
import { allNarrationBeats, beatShown, chapterScript } from './narracja'
import { FORMULA_FIXES } from './wzory'
import { actingCast, canAdvanceBeat, canGoBack, initialStory, lineChoices, reduceStory, teamScore, waitingLabel } from './play'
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
    const spoken = allNarrationBeats().map((beat) => beat.text).join('\n')
    for (const fix of FORMULA_FIXES) {
      expect(booklet.includes(fix.ocr), fix.ocr).toBe(true)
      expect(fix.plain).not.toMatch(maths)
      if (!spoken.includes(fix.ocr)) continue
      const beat = allNarrationBeats().find((item) => item.text.includes(fix.ocr) && beatShown(item).includes(fix.plain))
      expect(beat, `${fix.ocr} → ${fix.plain}`).toBeTruthy()
    }
    const older = allNarrationBeats().filter((beat) => beat.text.startsWith('A dla starszych'))
    expect(older).toHaveLength(5)
    for (const beat of older) {
      expect(beat.levels).toEqual(['maria', 'jan'])
    }
    const younger = allNarrationBeats().filter((beat) => beat.text.includes('Pytanie do dzieci'))
    expect(younger).toHaveLength(5)
    for (const beat of younger) {
      expect(beat.levels).toEqual(['iwo'])
    }
  })

  it('quiz kwestii ma trzy zdania, a właściwe jest kwestią z książeczki', () => {
    const booklet = bookletRaw.replace(/\f/g, '\n').replace(/-\n\s*/g, '').replace(/\s+/g, ' ')
    const maths = /[\u{1D400}-\u{1D7FF}]/u
    const counts: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 }
    for (const chapter of [1, 2, 3, 4, 5] as const) {
      for (const beat of [...chapterScript(chapter).opening, ...chapterScript(chapter).bridge]) {
        if (!beat.distractors) continue
        counts[chapter] += 1
        expect(beat.distractors).toHaveLength(2)
        expect(new Set([beat.display, ...beat.distractors]).size).toBe(3)
        expect(booklet.includes(beat.text), beat.text.slice(0, 60)).toBe(true)
        for (const option of [beatShown(beat), beat.distractors[0], beat.distractors[1]]) {
          expect(option, option.slice(0, 40)).not.toMatch(maths)
        }
        const state = { ...initialStory(), chapter, scene: chapterScript(chapter).opening.indexOf(beat) }
        if (state.scene < 0) continue
        const choices = lineChoices(state)
        expect(choices).toHaveLength(3)
        expect(choices).toContain(beat.display)
        expect(lineChoices(state)).toEqual(choices)
      }
    }
    for (const count of Object.values(counts)) {
      expect(count).toBeGreaterThanOrEqual(2)
    }
  })

  it('otwarcie rozdziału pokrywa tekst książeczki, a co druga lub trzecia kwestia jest zadaniem', () => {
    const prepared = bookletRaw
      .replace(/\f/g, '\n')
      .replace(/-\n\s*/g, '')
      .replace(/T E R R A M A T H E M A T I C A\s*⋅\s*dr inż\. Anna Sibilska\s+\d+/g, '\n')
    const markers = [
      'Poranek w ogrodzie czarodzieja',
      'Na wzgórzu schody rozdzielały',
      'Powyżej rozdroża schody',
      'Ostatni odcinek drogi prowadził',
      'Na szczycie wzgórza, tuż przed złotą bramą',
    ]
    for (const chapter of [1, 2, 3, 4, 5] as const) {
      const start = prepared.indexOf(markers[chapter - 1] ?? '')
      const next = chapter === 5 ? prepared.length : prepared.indexOf(markers[chapter] ?? '')
      const chunk = prepared.slice(start, next)
      const quizAt = chunk.search(/\n\s*Quiz\b/)
      const body = (quizAt >= 0 ? chunk.slice(0, quizAt) : chunk).replace(/\s+/g, ' ').trim()
      const opening = chapterScript(chapter).opening
      expect(opening.map((beat) => beat.text).join(' ')).toBe(body)
      let plain = 0
      let gates = 0
      for (const beat of opening) {
        if (beat.gate) {
          gates += 1
          plain = 0
          if (beat.gate !== 'quiz') expect(beat.spot).not.toBeNull()
        } else {
          plain += 1
          expect(plain).toBeLessThanOrEqual(2)
        }
      }
      expect(gates / opening.length).toBeGreaterThanOrEqual(0.38)
      expect(gates / opening.length).toBeLessThanOrEqual(0.5)
    }
  })

  it('wstecz cofa jedną kwestię i czyści quiz oraz odkrytą kwestię', () => {
    const start = initialStory()
    expect(canGoBack(start, 'euklides')).toBe(false)
    expect(reduceStory(start, 'euklides', { type: 'back' }).scene).toBe(0)

    const later = { ...initialStory(), scene: 8 }
    const previous = chapterScript(1).opening[7]
    if (!previous) throw new Error('brak kwestii')
    const other = previous.owner === 'iwo' ? 'maria' : 'iwo'
    expect(canGoBack(later, previous.owner)).toBe(true)
    expect(canGoBack(later, other)).toBe(false)
    expect(reduceStory(later, previous.owner, { type: 'back' }).scene).toBe(7)

    const quizBeat = chapterScript(1).opening.findIndex((beat) => beat.distractors && beat.owner === 'euklides')
    expect(quizBeat).toBeGreaterThan(0)
    const asking = { ...initialStory(), scene: quizBeat }
    const line = chapterScript(1).opening[quizBeat]
    if (!line?.distractors) throw new Error('brak quizu')
    const wrong = reduceStory(asking, 'euklides', { type: 'pick-line', text: line.distractors[0] })
    expect(wrong.lineShown).toBe(false)
    expect(wrong.scene).toBe(quizBeat)
    expect(wrong.note).toContain('Spróbuj jeszcze raz')
    const right = reduceStory(asking, 'euklides', { type: 'pick-line', text: line.display })
    expect(right.lineShown).toBe(true)
    const forward = reduceStory(right, 'euklides', { type: 'next' })
    expect(forward.scene).toBe(quizBeat + 1)
    expect(forward.lineShown).toBe(false)
    const back = reduceStory(forward, 'euklides', { type: 'back' })
    expect(back.scene).toBe(quizBeat)
    expect(back.lineShown).toBe(false)

    let chapterQuiz = initialStory()
    const opening = chapterScript(1).opening.length
    for (let index = 0; index < opening; index += 1) chapterQuiz = reduceStory(chapterQuiz, 'euklides', { type: 'next' })
    expect(chapterQuiz.phase).toBe('quiz')
    chapterQuiz = reduceStory(chapterQuiz, 'iwo', { type: 'quiz', picks: ['B', 'A'] })
    expect(chapterQuiz.quizDone.iwo).toBe(true)
    const undone = reduceStory(chapterQuiz, 'euklides', { type: 'back' })
    expect(undone.phase).toBe('scene')
    expect(undone.lane).toBe('opening')
    expect(undone.scene).toBe(opening - 1)
    expect(undone.quizDone.iwo).toBeUndefined()
    expect(undone.scores.iwo).toBe(0)
  })

  it('punkt za dobrą odpowiedź znika po wstecz i zostaje przy zmianie rozdziału', () => {
    const quizBeat = chapterScript(1).opening.findIndex((beat) => beat.distractors && beat.owner === 'euklides')
    const line = chapterScript(1).opening[quizBeat]
    if (!line) throw new Error('brak kwestii')
    const asking = { ...initialStory(), scene: quizBeat }
    const right = reduceStory(asking, 'euklides', { type: 'pick-line', text: line.display })
    expect(right.scores.euklides).toBe(1)
    expect(teamScore(right)).toBe(1)
    const again = reduceStory(right, 'euklides', { type: 'pick-line', text: line.display })
    expect(again.scores.euklides).toBe(1)
    const forward = reduceStory(right, 'euklides', { type: 'next' })
    const back = reduceStory(forward, 'euklides', { type: 'back' })
    expect(back.scores.euklides).toBe(0)
    const jumped = reduceStory(right, 'iwo', { type: 'goto-chapter', chapter: 2 })
    expect(jumped.chapter).toBe(2)
    expect(jumped.scene).toBe(0)
    expect(jumped.scores.euklides).toBe(1)
    const solved = reduceStory(
      { ...jumped, scene: 2, interact: { 'ch2-n': 5 } },
      'maria',
      { type: 'solve-interact', id: 'ch2-n' },
    )
    expect(solved.scores.maria).toBe(1)
    const miss = reduceStory({ ...jumped, scene: 2, interact: { 'ch2-n': 3 } }, 'maria', { type: 'solve-interact', id: 'ch2-n' })
    expect(miss.scores.maria).toBe(0)
  })

  it('podejście odblokowuje kwestię i punkt, a Wstecz je cofa', () => {
    const scene = chapterScript(1).opening.findIndex((beat) => beat.gate === 'walk' && beat.spot)
    const beat = chapterScript(1).opening[scene]
    if (!beat?.spot) throw new Error('brak znacznika')
    const places = { ...initialStory(true).places, [beat.owner]: { x: beat.spot.x, z: beat.spot.z, yaw: 0 } }
    const standing = { ...initialStory(true), scene, places }
    const far = reduceStory(standing, beat.owner, { type: 'duty' })
    expect(far.lineShown).toBe(true)
    expect(far.scores[beat.owner]).toBe(1)
    const ahead = reduceStory(far, beat.owner, { type: 'next' })
    const back = reduceStory(ahead, beat.owner, { type: 'back' })
    expect(back.scene).toBe(scene)
    expect(back.lineShown).toBe(false)
    expect(back.scores[beat.owner]).toBe(0)
    const skipped = reduceStory({ ...initialStory(), scene }, 'euklides', { type: 'next' })
    expect(skipped.scene).toBe(scene + 1)
    expect(skipped.scores[beat.owner]).toBe(0)
  })

  it('pozycja i teleporter idą w jednym obrazie pokoju', () => {
    const start = initialStory()
    const moved = reduceStory(start, 'iwo', { type: 'move', yaw: 0, forward: 1 })
    const guest = moved
    expect(guest.places.iwo).toEqual(moved.places.iwo)
    expect(guest.places.iwo.z).not.toBe(start.places.iwo.z)
    const inside = reduceStory(moved, 'jan', { type: 'visit', chamber: 3 })
    expect(inside.visits.jan).toBe(3)
    expect(inside.visits.iwo).toBeNull()
    expect(inside.places.jan).toEqual(start.places.jan)
    const returned = reduceStory(inside, 'jan', { type: 'visit', chamber: null })
    expect(returned.visits.jan).toBeNull()
  })
})
