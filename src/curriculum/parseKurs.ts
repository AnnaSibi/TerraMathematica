import { parse } from 'yaml'
import type { Vec3 } from '../lib/vec'
import type { Goal, ModuleDef, Narration, PathId, SceneSpec, Step, StudentConsultation } from './types'

const GOAL_TYPES = new Set([
  'none',
  'continue',
  'touch',
  'touch-any',
  'touch-all',
  'snap',
  'lambda',
  'place',
  'quiz',
  'dot-zero',
  'angle',
  'product-xx',
  'orientation',
  'toggle-antisym',
  'moved-both',
  'moved-any',
  'area-extrema',
  'swap-cross',
  'triple-volume',
  'permutation',
  'length',
  'components',
  'dot-value',
  'area-value',
  'menu',
  'play-motion',
])

const MODES = new Set(['auto', 'explore', 'goal'])

function fail(file: string, msg: string): never {
  throw new Error(`${file}: ${msg}`)
}

function rec(value: unknown, file: string, what: string): Record<string, unknown> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) fail(file, `${what} musi być obiektem`)
  return value as Record<string, unknown>
}

function asString(value: unknown, file: string, what: string): string {
  if (typeof value !== 'string') fail(file, `${what} musi być tekstem`)
  return value
}

function vec3(value: unknown, file: string, what: string): Vec3 {
  if (!Array.isArray(value) || value.length !== 3 || value.some((n) => typeof n !== 'number' || !Number.isFinite(n))) {
    fail(file, `${what} musi być [x, y, z]`)
  }
  return [value[0], value[1], value[2]]
}

function narrationOf(raw: unknown, file: string, stepId: string): Narration {
  if (typeof raw === 'string') return { A: raw, B: raw, C: raw }
  const n = rec(raw, file, `${stepId}: narracja`)
  const A = asString(n.A ?? '', file, `${stepId}: narracja.A`)
  const B = asString(n.B ?? A, file, `${stepId}: narracja.B`)
  const C = asString(n.C ?? B, file, `${stepId}: narracja.C`)
  return { A, B, C }
}

function goalOf(raw: unknown, file: string, stepId: string): Goal {
  const g = rec(raw, file, `${stepId}: cel`)
  const type = g.type
  if (typeof type !== 'string' || !GOAL_TYPES.has(type)) {
    fail(file, `${stepId}: nieznany cel „${String(type)}”. Nowy typ gestu wymaga kodu silnika.`)
  }
  return g as Goal
}

function sceneOf(raw: unknown, file: string, stepId: string): SceneSpec {
  const s = rec(raw, file, `${stepId}: scena`)
  const dim = s.dim
  if (dim !== 2 && dim !== 3) fail(file, `${stepId}: scena.dim musi być 2 albo 3`)
  const vectors = Array.isArray(s.vectors) ? s.vectors : []
  for (const v of vectors) {
    const vec = rec(v, file, `${stepId}: wektor`)
    asString(vec.id, file, `${stepId}: wektor.id`)
    asString(vec.color, file, `${stepId}: wektor ${String(vec.id)} color`)
    vec3(vec.from, file, `${stepId}: wektor ${String(vec.id)} from`)
    vec3(vec.to, file, `${stepId}: wektor ${String(vec.id)} to`)
  }
  const points = Array.isArray(s.points) ? s.points : []
  for (const p of points) {
    const pt = rec(p, file, `${stepId}: punkt`)
    asString(pt.id, file, `${stepId}: punkt.id`)
    vec3(pt.position, file, `${stepId}: punkt ${String(pt.id)}`)
  }
  return {
    ...(s as SceneSpec),
    dim,
    points: points as SceneSpec['points'],
    vectors: vectors as SceneSpec['vectors'],
    snaps: Array.isArray(s.snaps) ? (s.snaps as SceneSpec['snaps']) : [],
  }
}

function modeOf(goal: Goal, given: unknown, file: string, stepId: string): Step['mode'] {
  if (given == null || given === '') {
    if (goal.type === 'none') return 'auto'
    if (goal.type === 'continue') return 'explore'
    return 'goal'
  }
  if (typeof given !== 'string' || !MODES.has(given)) fail(file, `${stepId}: tryb „${String(given)}”`)
  return given as Step['mode']
}

function optText(value: unknown): string | undefined {
  return typeof value === 'string' && value.length > 0 ? value : undefined
}

export function parseStep(raw: unknown, file: string, index: number): Step {
  const s = rec(raw, file, `krok ${index + 1}`)
  const id = asString(s.id, file, `krok ${index + 1} id`)
  const goal = goalOf(s.goal ?? s.cel, file, id)
  const step: Step = {
    id,
    section: asString(s.section ?? s.sekcja, file, `${id}: sekcja`),
    title: asString(s.title ?? s.tytul, file, `${id}: tytuł`),
    mode: modeOf(goal, s.mode ?? s.tryb, file, id),
    narration: narrationOf(s.narration ?? s.narracja, file, id),
    scene: sceneOf(s.scene ?? s.scena, file, id),
    goal,
  }
  const hint = optText(s.hint)
  const goalLabel = optText(s.goalLabel)
  const wrongText = optText(s.wrongText ?? s.po_bledzie)
  const expectedText = optText(s.expectedText ?? s.oczekiwane)
  if (hint) step.hint = hint
  if (goalLabel) step.goalLabel = goalLabel
  if (wrongText) step.wrongText = wrongText
  if (expectedText) step.expectedText = expectedText
  if (s.celebrate === true) step.celebrate = true
  const paths = pathsOf(s.paths, file, id)
  if (paths) step.paths = paths
  const goalByPath = goalByPathOf(s.goalByPath, file, id)
  if (goalByPath) step.goalByPath = goalByPath
  return step
}

function pathsOf(raw: unknown, file: string, stepId: string): PathId[] | undefined {
  if (raw == null) return undefined
  if (!Array.isArray(raw) || raw.some((p) => p !== 'A' && p !== 'B' && p !== 'C')) {
    fail(file, `${stepId}: paths musi być listą A, B, C`)
  }
  return raw as PathId[]
}

function goalByPathOf(raw: unknown, file: string, stepId: string): Step['goalByPath'] {
  if (raw == null) return undefined
  const src = rec(raw, file, `${stepId}: goalByPath`)
  const out: NonNullable<Step['goalByPath']> = {}
  for (const key of ['A', 'B', 'C'] as const) {
    if (src[key] != null) out[key] = goalOf(src[key], file, `${stepId}/${key}`)
  }
  return out
}

/** Kroki z klucza `kroki` w pliku ćwiczeń. Szablon `cwiczenia:` (gen) jest pomijany. */
export function stepsFromKroki(text: string, file: string): Step[] {
  const doc = parse(text)
  if (!doc || typeof doc !== 'object' || Array.isArray(doc)) return []
  const list = (doc as Record<string, unknown>).kroki
  if (!Array.isArray(list)) return []
  return list.map((item, i) => parseStep(item, file, i))
}

function consultationFromRecord(item: Record<string, unknown>): StudentConsultation | null {
  const imie = typeof item.imie === 'string' ? item.imie.trim() : ''
  if (!imie) return null
  const notatka = typeof item.notatka === 'string' ? item.notatka.trim() : ''
  return notatka ? { imie, notatka } : { imie }
}

/** Napis zostaje jedną osobą. Lista obiektów `{ imie, notatka? }` dopisuje kolejne. */
export function parseStudentConsultations(value: unknown): StudentConsultation[] {
  if (typeof value === 'string') {
    const imie = value.trim()
    return imie ? [{ imie }] : []
  }
  if (!Array.isArray(value)) return []
  const people: StudentConsultation[] = []
  for (const item of value) {
    if (typeof item === 'string') {
      const imie = item.trim()
      if (imie) people.push({ imie })
      continue
    }
    if (item && typeof item === 'object' && !Array.isArray(item)) {
      const person = consultationFromRecord(item as Record<string, unknown>)
      if (person) people.push(person)
    }
  }
  return people
}

export function parseKursDocument(text: string, file: string): ModuleDef {
  const doc = rec(parse(text), file, 'plik')
  const id = doc.id
  if (typeof id !== 'number' || !Number.isInteger(id) || id < 1) {
    fail(file, `id modułu ${String(id)}`)
  }
  const list = doc.kroki ?? doc.steps
  if (!Array.isArray(list) || list.length === 0) fail(file, 'brak listy kroki')
  const steps = list.map((item, i) => parseStep(item, file, i))
  const seen = new Set<string>()
  for (const step of steps) {
    if (seen.has(step.id)) fail(file, `powtórzone id ${step.id}`)
    seen.add(step.id)
  }
  const hasPractice = doc.hasPractice === true
  return {
    id,
    title: asString(doc.title, file, 'title'),
    subtitle: asString(doc.subtitle, file, 'subtitle'),
    color: asString(doc.color, file, 'color'),
    dzial: optText(doc.dzial),
    blurb: optText(doc.blurb),
    konsultacjeStudenckie: parseStudentConsultations(doc.konsultacjeStudenckie),
    hasPractice,
    steps,
  }
}

export function modulesFromTexts(entries: { file: string; text: string }[]): ModuleDef[] {
  const modules = entries
    .filter((e) => e.file.endsWith('.yaml') || e.file.endsWith('.yml'))
    .map((e) => parseKursDocument(e.text, e.file))
    .sort((a, b) => a.id - b.id)
  if (modules.length === 0) return []
  const ids = new Set<number>()
  for (const mod of modules) {
    if (ids.has(mod.id)) fail('docs/lekcje', `dwa pliki modułu ${mod.id}`)
    ids.add(mod.id)
  }
  return modules
}
