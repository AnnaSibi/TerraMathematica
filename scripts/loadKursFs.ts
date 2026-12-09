import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { modulesFromTexts, stepsFromKroki } from '../src/curriculum/parseKurs'
import type { ModuleDef, Step } from '../src/curriculum/types'

function moduleIdOf(text: string): number | undefined {
  const match = text.match(/^id:\s*(\d+)\s*$/m)
  return match ? Number(match[1]) : undefined
}

/** Odczyt teorii z docs/lekcje plus kroki z bliźniaczych plików ćwiczeń. */
export function loadKursDir(dir: string): ModuleDef[] {
  if (!existsSync(dir)) return []
  const names = readdirSync(dir).filter((name) => name.endsWith('.yaml') || name.endsWith('.yml'))
  const teoria = names.filter((name) => !name.includes('-cwiczenia.'))
  const extras = new Map<number, Step[]>()
  for (const name of names) {
    if (!name.includes('-cwiczenia.') || name.startsWith('00-egzamin')) continue
    const text = readFileSync(join(dir, name), 'utf8')
    const id = moduleIdOf(text)
    if (id == null) continue
    const steps = stepsFromKroki(text, name)
    if (steps.length) extras.set(id, steps)
  }
  const modules = modulesFromTexts(
    teoria.map((name) => ({
      file: name,
      text: readFileSync(join(dir, name), 'utf8'),
    })),
  )
  return modules.map((mod) => {
    const extra = extras.get(mod.id)
    if (!extra?.length) return mod
    const hasExercises = extra.some((step) => step.section === 'Ćwiczenia')
    return { ...mod, steps: [...mod.steps, ...extra], hasPractice: mod.hasPractice || hasExercises }
  })
}
