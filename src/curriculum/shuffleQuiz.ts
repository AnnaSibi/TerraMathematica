import { mulberry32, shuffle } from '../lib/rng'
import type { Step } from './types'

/** Tasuje odpowiedzi quizu i przesuwa indeks poprawnej. Źródłowy krok zostaje nietknięty. */
export function shuffleQuizOptions(steps: Step[], seed: number): Step[] {
  const rng = mulberry32(seed >>> 0)
  return steps.map((step) => {
    const goal = step.goal
    if (goal.type !== 'quiz' || goal.options.length < 2 || goal.locked) return step
    const tagged = goal.options.map((label, index) => ({
      label,
      ok: index === goal.correct,
    }))
    const mixed = shuffle(rng, tagged)
    return {
      ...step,
      goal: {
        ...goal,
        options: mixed.map((item) => item.label),
        correct: mixed.findIndex((item) => item.ok),
      },
    }
  })
}
