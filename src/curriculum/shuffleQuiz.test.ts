// SPDX-FileCopyrightText: 2026 Politechnika Warszawska
// SPDX-License-Identifier: CC-BY-SA-4.0

import { describe, expect, it } from 'vitest'
import { emptyScene, say, type Step } from './types'
import { shuffleQuizOptions } from './shuffleQuiz'

const source: Step = {
  id: 'quiz',
  section: 'quiz',
  title: 'Quiz',
  mode: 'goal',
  narration: say(''),
  scene: emptyScene(2),
  goal: { type: 'quiz', options: ['(3, 1)', 'a', 'b', 'c'], correct: 0 },
}

describe('kolejność odpowiedzi w quizie', () => {
  it('zostawia treść poprawnej odpowiedzi i nie rusza oryginału', () => {
    expect(source.goal.type).toBe('quiz')
    if (source.goal.type !== 'quiz') return
    const before = source.goal.options.slice()
    const shuffled = shuffleQuizOptions([source], 7)[0]!
    expect(source.goal.options).toEqual(before)
    expect(source.goal.correct).toBe(0)
    expect(shuffled.goal.type).toBe('quiz')
    if (shuffled.goal.type !== 'quiz') return
    expect(shuffled.goal.options[shuffled.goal.correct]).toBe('(3, 1)')
    expect(shuffled.goal.options.slice().sort()).toEqual(before.slice().sort())
  })

  it('nie trzyma poprawnej odpowiedzi zawsze na pierwszym miejscu', () => {
    const indexes = new Set<number>()
    for (let seed = 1; seed <= 40; seed++) {
      const step = shuffleQuizOptions([source], seed)[0]!
      if (step.goal.type === 'quiz') indexes.add(step.goal.correct)
    }
    expect(indexes.size).toBeGreaterThan(1)
  })
})
