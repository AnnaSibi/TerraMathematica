import { modulesFromTexts, stepsFromKroki } from './parseKurs'
import type { ModuleDef, Step } from './types'

function moduleIdOf(text: string): number | undefined {
  const match = text.match(/^id:\s*(\d+)\s*$/m)
  return match ? Number(match[1]) : undefined
}

function withExerciseSteps(modules: ModuleDef[], extras: Map<number, Step[]>): ModuleDef[] {
  return modules.map((mod) => {
    const extra = extras.get(mod.id)
    if (!extra?.length) return mod
    const seen = new Set(mod.steps.map((step) => step.id))
    for (const step of extra) {
      if (seen.has(step.id)) throw new Error(`Powtórzone id ${step.id} w module ${mod.id}`)
      seen.add(step.id)
    }
    const hasExercises = extra.some((step) => step.section === 'Ćwiczenia')
    return { ...mod, steps: [...mod.steps, ...extra], hasPractice: mod.hasPractice || hasExercises }
  })
}

/**
 * Teoria z docs/lekcje/*-teoria.yaml. Kroki z bliźniaczego *-cwiczenia.yaml sala dokleja na końcu.
 * `import.meta.glob(...)` Vite podmienia przy kompilacji. Nie wolno pytać `typeof import.meta.glob`:
 * ta właściwość w runtime nie jest funkcją, więc taki warunek zawsze odcinał lekcje.
 * W tsx (`npm run docs`) wywołanie rzuca wyjątek — wtedy zwracamy pustą listę, a skrypt czyta YAML z dysku.
 */
export function loadBundledModules(): ModuleDef[] {
  let teoria: Record<string, string>
  let cwiczenia: Record<string, string>
  try {
    teoria = import.meta.glob('../../docs/lekcje/*-teoria.yaml', {
      eager: true,
      query: '?raw',
      import: 'default',
    }) as Record<string, string>
    cwiczenia = import.meta.glob('../../docs/lekcje/*-cwiczenia.yaml', {
      eager: true,
      query: '?raw',
      import: 'default',
    }) as Record<string, string>
  } catch {
    return []
  }
  if (!teoria || typeof teoria !== 'object' || Object.keys(teoria).length === 0) return []
  const extras = new Map<number, Step[]>()
  for (const [file, text] of Object.entries(cwiczenia)) {
    if (file.endsWith('/00-egzamin-cwiczenia.yaml')) continue
    const id = moduleIdOf(text)
    if (id == null) continue
    const steps = stepsFromKroki(text, file)
    if (steps.length) extras.set(id, steps)
  }
  return withExerciseSteps(
    modulesFromTexts(Object.entries(teoria).map(([file, text]) => ({ file, text }))),
    extras,
  )
}
