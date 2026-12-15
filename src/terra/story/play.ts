// SPDX-FileCopyrightText: 2026 Politechnika Warszawska
// SPDX-License-Identifier: AGPL-3.0-only

import { chamberCode, type ChamberId } from '../math/chambers'
import { chapterBook, quizFor, type Choice } from './book'
import { CAST_LABEL, castLine, type CastId, type SolverId } from './cast'
import { interactById, interactHitsTarget, type InteractId } from './interact'
import { START_PLACES, applyStep, nearStation, taskById, type Pose } from './stations'
import { chapterScript, type NarrBeat } from './narracja'
import { relayStepValue, type RoundId } from './relayBook'

export type StoryPhase = 'scene' | 'quiz' | 'relay' | 'chamber' | 'finale'

export type GuideNote = {
  cast: SolverId
  given: string
  ok: boolean
  key: string
  why: string
}

export type StoryState = {
  chapter: RoundId
  phase: StoryPhase
  /** opening: przed quizem, bridge: między quizem a sztafetą. */
  lane: 'opening' | 'bridge'
  scene: number
  solo: boolean
  quizDone: Partial<Record<SolverId, true>>
  relayTurn: 0 | 1 | 2
  relayGot: [number | null, number | null, number | null]
  chamberStep: number
  drums: [number, number, number]
  drumFocus: 0 | 1 | 2
  chamberOpen: boolean
  /** Przy quizie kwestii: właściwe zdanie jest już odkryte i można je przeczytać. */
  lineShown: boolean
  scores: Record<CastId, number>
  /** Punkty ze stanowisk, osobno od punktów opowieści. */
  bonus: Record<CastId, number>
  earned: { id: string; cast: CastId }[]
  places: Record<CastId, Pose>
  /** Komnata, do której postać weszła teleporterem. Null zostawia ją na scenie. */
  visits: Record<CastId, ChamberId | null>
  interact: Partial<Record<InteractId, number>>
  note: string
  guide: GuideNote[]
}

export type StoryAction =
  | { type: 'next' }
  | { type: 'back' }
  | { type: 'pick-line'; text: string }
  | { type: 'goto-chapter'; chapter: RoundId }
  | { type: 'set-interact'; id: InteractId; value: number }
  | { type: 'solve-interact'; id: InteractId }
  | { type: 'move'; yaw: number; forward: -1 | 0 | 1 }
  | { type: 'duty' }
  | { type: 'visit'; chamber: ChamberId | null }
  | { type: 'station'; id: string; answer: string }
  | { type: 'quiz'; picks: readonly [Choice, Choice] }
  | { type: 'relay'; value: number }
  | { type: 'drum'; id: string }
  | { type: 'open-chamber' }

const SOLVERS: readonly SolverId[] = ['iwo', 'maria', 'jan']

export function initialStory(solo = false): StoryState {
  return {
    chapter: 1,
    phase: 'scene',
    lane: 'opening',
    scene: 0,
    solo,
    quizDone: {},
    relayTurn: 0,
    relayGot: [null, null, null],
    chamberStep: 0,
    drums: [0, 0, 0],
    drumFocus: 0,
    chamberOpen: false,
    lineShown: false,
    scores: { iwo: 0, maria: 0, jan: 0, euklides: 0 },
    bonus: { iwo: 0, maria: 0, jan: 0, euklides: 0 },
    earned: [],
    places: {
      iwo: { ...START_PLACES.iwo },
      maria: { ...START_PLACES.maria },
      jan: { ...START_PLACES.jan },
      euklides: { ...START_PLACES.euklides },
    },
    visits: { iwo: null, maria: null, jan: null, euklides: null },
    interact: {},
    note: 'Euklides czyta pierwszą scenę.',
    guide: [],
  }
}

export function currentChamber(state: StoryState): ChamberId | null {
  if (state.phase !== 'chamber') return null
  return chapterBook(state.chapter).chambers[state.chamberStep] ?? null
}

export function currentBeat(state: StoryState): NarrBeat | null {
  if (state.phase !== 'scene') return null
  const script = chapterScript(state.chapter)
  const list = state.lane === 'bridge' ? script.bridge : script.opening
  return list[state.scene] ?? null
}

export function lineQuizPending(state: StoryState): boolean {
  const beat = currentBeat(state)
  return beat?.gate === 'quiz' && beat.distractors != null && !state.lineShown
}

export function gatePending(state: StoryState): boolean {
  const beat = currentBeat(state)
  return beat?.gate != null && !state.lineShown
}

export function canAdvanceBeat(state: StoryState, cast: CastId): boolean {
  const beat = currentBeat(state)
  if (!beat) return false
  if (gatePending(state)) {
    if (state.solo) return false
    return cast === 'euklides'
  }
  if (state.solo) return true
  if (cast === 'euklides') return true
  return cast === beat.owner
}

export function canAnswerLine(state: StoryState, cast: CastId): boolean {
  const beat = currentBeat(state)
  if (!lineQuizPending(state) || !beat) return false
  if (state.solo || beat.speaker === 'Narrator') return true
  return cast === beat.owner
}

/** Podejście i szukanie artefaktu. Narratora może wykonać każdy, kwestię postaci jej rola. */
export function canPerformDuty(state: StoryState, cast: CastId): boolean {
  const beat = currentBeat(state)
  if (!beat || (beat.gate !== 'walk' && beat.gate !== 'find') || state.lineShown) return false
  if (state.solo || beat.speaker === 'Narrator') return true
  return cast === beat.owner
}

export function nearSpot(pose: Pose, spot: { x: number; z: number }, reach = 1.35): boolean {
  return Math.hypot(pose.x - spot.x, pose.z - spot.z) <= reach
}

function previousBeat(state: StoryState): NarrBeat | null {
  if (state.phase === 'scene' && state.lane === 'opening' && state.scene === 0) return null
  if (state.phase === 'scene' && state.lane === 'opening') return chapterScript(state.chapter).opening[state.scene - 1] ?? null
  if (state.phase === 'scene' && state.lane === 'bridge' && state.scene > 0) {
    return chapterScript(state.chapter).bridge[state.scene - 1] ?? null
  }
  if (state.phase === 'scene' && state.lane === 'bridge') {
    const opening = chapterScript(state.chapter).opening
    return opening[opening.length - 1] ?? null
  }
  if (state.phase === 'quiz') {
    const opening = chapterScript(state.chapter).opening
    return opening[opening.length - 1] ?? null
  }
  if (state.phase === 'relay' && state.relayTurn === 0 && state.relayGot.every((value) => value == null)) {
    const bridge = chapterScript(state.chapter).bridge
    return bridge[bridge.length - 1] ?? null
  }
  return null
}

/** Właściciel kwestii, do której wracamy, albo Euklides. W solo każdy. */
export function canGoBack(state: StoryState, cast: CastId): boolean {
  const beat = previousBeat(state)
  if (!beat) return false
  if (state.solo) return true
  if (cast === 'euklides') return true
  return cast === beat.owner
}

function mix(seed: number): number {
  const next = Math.imul(seed, 1103515245) + 12345
  return next >>> 0
}

/** Ta sama kolejność u wszystkich w pokoju: wynika z rozdziału i numeru kwestii. */
export function lineChoices(state: StoryState): readonly string[] {
  const beat = currentBeat(state)
  if (!beat?.distractors) return []
  const items = [beat.display, beat.distractors[0], beat.distractors[1]]
  const order = [0, 1, 2]
  let seed = state.chapter * 97 + state.scene * 13 + (state.lane === 'bridge' ? 1 : 0) + 1
  for (let index = order.length - 1; index > 0; index -= 1) {
    seed = mix(seed)
    const swap = seed % (index + 1)
    const kept = order[index] ?? 0
    order[index] = order[swap] ?? 0
    order[swap] = kept
  }
  return order.map((index) => items[index] ?? '')
}

export function teamScore(state: StoryState): number {
  const roles = ['iwo', 'maria', 'jan', 'euklides'] as const
  return roles.reduce((sum, role) => sum + state.scores[role] + state.bonus[role], 0)
}

function awardBonus(state: StoryState, id: string, cast: CastId): StoryState {
  if (state.earned.some((item) => item.id === id)) return state
  return {
    ...state,
    earned: [...state.earned, { id, cast }],
    bonus: { ...state.bonus, [cast]: state.bonus[cast] + 1 },
  }
}

export function linePointId(chapter: RoundId, lane: StoryState['lane'], scene: number): string {
  return `line:${chapter}:${lane}:${scene}`
}

function award(state: StoryState, id: string, cast: CastId): StoryState {
  if (state.earned.some((item) => item.id === id)) return state
  return {
    ...state,
    earned: [...state.earned, { id, cast }],
    scores: { ...state.scores, [cast]: state.scores[cast] + 1 },
  }
}

function revokeIds(state: StoryState, ids: readonly string[]): StoryState {
  const drop = new Set(ids)
  const scores = { ...state.scores }
  const earned = state.earned.filter((item) => {
    if (!drop.has(item.id)) return true
    scores[item.cast] -= 1
    return false
  })
  return { ...state, earned, scores }
}

function revokePrefix(state: StoryState, prefix: string): StoryState {
  return revokeIds(
    state,
    state.earned.filter((item) => item.id.startsWith(prefix)).map((item) => item.id),
  )
}

function rewind(state: StoryState): StoryState | null {
  const script = chapterScript(state.chapter)
  if (state.phase === 'scene' && state.lane === 'opening') {
    if (state.scene === 0) return null
    const scene = state.scene - 1
    return revokeIds({ ...state, scene, lineShown: false }, [linePointId(state.chapter, 'opening', scene)])
  }
  if (state.phase === 'scene' && state.lane === 'bridge') {
    if (state.scene > 0) {
      const scene = state.scene - 1
      return revokeIds({ ...state, scene, lineShown: false }, [linePointId(state.chapter, 'bridge', scene)])
    }
    const scene = script.opening.length - 1
    return revokeIds(revokePrefix({
      ...state,
      phase: 'scene',
      lane: 'opening',
      scene,
      quizDone: {},
      lineShown: false,
    }, `quiz:${state.chapter}:`), [linePointId(state.chapter, 'opening', scene)])
  }
  if (state.phase === 'quiz') {
    const scene = script.opening.length - 1
    return revokeIds(revokePrefix({
      ...state,
      phase: 'scene',
      lane: 'opening',
      scene,
      quizDone: {},
      lineShown: false,
    }, `quiz:${state.chapter}:`), [linePointId(state.chapter, 'opening', scene)])
  }
  if (state.phase === 'relay' && state.relayTurn === 0 && state.relayGot.every((value) => value == null)) {
    const scene = script.bridge.length - 1
    return revokeIds({
      ...state,
      phase: 'scene',
      lane: 'bridge',
      scene,
      lineShown: false,
    }, [linePointId(state.chapter, 'bridge', scene)])
  }
  return null
}

export function waitingLabel(state: StoryState): string {
  if (state.phase === 'scene') {
    const beat = currentBeat(state)
    if (!beat) return 'Czekamy na kolejną kwestię.'
    if (lineQuizPending(state)) {
      const who = beat.speaker === 'Narrator' ? 'każdy' : castLine(beat.owner)
      return `Czekamy, aż ${who} wybierze swoją kwestię.`
    }
    if (gatePending(state) && beat.gate === 'walk') {
      const who = beat.speaker === 'Narrator' ? 'każdy' : castLine(beat.owner)
      return `Czekamy, aż ${who} podejdzie do znacznika.`
    }
    if (gatePending(state) && beat.gate === 'find') {
      const who = beat.speaker === 'Narrator' ? 'każdy' : castLine(beat.owner)
      return `Czekamy, aż ${who} znajdzie artefakt.`
    }
    if (beat.speaker === 'Narrator') return 'Czekamy, aż Euklides przeczyta narrację.'
    return `Czekamy, aż ${castLine(beat.owner)} przeczyta swoją kwestię.`
  }
  if (state.phase === 'quiz') {
    const left = SOLVERS.filter((cast) => !state.quizDone[cast])
    if (left.length === 0) return 'Quiz zamknięty.'
    return `Czekamy na: ${left.map(castLine).join(', ')}.`
  }
  if (state.phase === 'relay') return `Czekamy na: ${castLine(SOLVERS[state.relayTurn])}.`
  if (state.phase === 'chamber') return 'Czekamy, aż brama komnaty otworzy się na właściwy kod.'
  return 'Opowieść jest przeczytana.'
}

function note(state: StoryState, text: string, guide: GuideNote[] = state.guide): StoryState {
  return { ...state, note: text, guide }
}

function freshQuiz(state: StoryState, chapter: RoundId, scene: number, phase: StoryPhase): StoryState {
  return {
    ...state,
    chapter,
    phase,
    scene,
    lane: 'opening',
    quizDone: {},
    relayTurn: 0,
    relayGot: [null, null, null],
    chamberStep: 0,
    drums: [0, 0, 0],
    chamberOpen: false,
    lineShown: false,
  }
}

function afterRelay(state: StoryState): StoryState {
  const chambers = chapterBook(state.chapter).chambers
  if (chambers.length === 0) return nextChapter(state)
  return note(
    { ...state, phase: 'chamber', chamberStep: 0, drums: [0, 0, 0], chamberOpen: false },
    `Sztafeta zamknięta. Komnata: kod z komnaty, nie z rundy.`,
  )
}

function nextChapter(state: StoryState): StoryState {
  if (state.chapter === 5) {
    return note({ ...state, phase: 'finale' }, 'Złota Brama stoi otworem.')
  }
  const chapter = (state.chapter + 1) as RoundId
  return note(freshQuiz(state, chapter, 0, 'scene'), `Rozdział ${chapter}. ${chapterBook(chapter).title}`)
}

function applyDrum(drums: [number, number, number], focus: 0 | 1 | 2, id: string): [number, number, number] | null {
  const digit = new RegExp(`^drum-${focus}-digit-([0-9])$`).exec(id)
  const back = id === `drum-${focus}-back`
  const set = new RegExp(`^drum-${focus}-set-(\\d+)$`).exec(id)
  const step = new RegExp(`^drum-${focus}-([mp])(\\d+)$`).exec(id)
  const next: [number, number, number] = [drums[0], drums[1], drums[2]]
  if (digit) {
    const grown = next[focus] * 10 + Number(digit[1])
    if (grown <= 9999) next[focus] = grown
    return next
  }
  if (back) {
    next[focus] = Math.floor(next[focus] / 10)
    return next
  }
  if (set) {
    next[focus] = Math.min(9999, Math.max(0, Number(set[1])))
    return next
  }
  if (step) {
    const sign = step[1] === 'm' ? -1 : 1
    next[focus] = Math.min(9999, Math.max(0, next[focus] + sign * Number(step[2])))
    return next
  }
  return null
}

export function actingCast(state: StoryState, self: CastId, action: StoryAction): CastId {
  if (!state.solo) return self
  if (action.type === 'quiz') return SOLVERS.find((solver) => !state.quizDone[solver]) ?? self
  if (action.type === 'relay') return SOLVERS[state.relayTurn]
  if ((action.type === 'drum' || action.type === 'open-chamber') && self === 'euklides') return 'iwo'
  return self
}

export function reduceStory(state: StoryState, cast: CastId, action: StoryAction): StoryState {
  if (state.phase === 'finale') return state
  if (action.type === 'next') {
    if (state.phase !== 'scene') return note(state, waitingLabel(state))
    if (!canAdvanceBeat(state, cast)) return note(state, waitingLabel(state))
    const script = chapterScript(state.chapter)
    const list = state.lane === 'bridge' ? script.bridge : script.opening
    if (state.scene + 1 < list.length) {
      return note({ ...state, scene: state.scene + 1, lineShown: false }, 'Następna kwestia.')
    }
    if (state.lane === 'opening') {
      return note({ ...state, phase: 'quiz', quizDone: {}, scene: 0, lineShown: false }, 'Quiz. Każdy rozwiązuje swoje pytania.')
    }
    return note({ ...state, phase: 'relay', relayTurn: 0, relayGot: [null, null, null], scene: 0, lineShown: false }, 'Sztafeta: najpierw Iwo.')
  }
  if (action.type === 'back') {
    if (!canGoBack(state, cast)) return note(state, 'Tej kwestii nie cofa ta osoba.')
    const undone = rewind(state)
    if (!undone) return note(state, 'To pierwsza kwestia rozdziału.')
    return note(undone, 'Wracamy o jedną kwestię.')
  }
  if (action.type === 'pick-line') {
    const beat = currentBeat(state)
    if (!beat?.distractors || !canAnswerLine(state, cast)) return note(state, waitingLabel(state))
    if (action.text === beat.display) {
      const shown = award(
        { ...state, lineShown: true },
        linePointId(state.chapter, state.lane, state.scene),
        beat.owner,
      )
      return note(shown, 'To jest ta kwestia. Przeczytaj ją na głos.')
    }
    return note(state, 'Spróbuj jeszcze raz. Wybierz zdanie, które pada w tej chwili opowieści.')
  }
  if (action.type === 'goto-chapter') {
    return note(
      {
        ...state,
        chapter: action.chapter,
        phase: 'scene',
        lane: 'opening',
        scene: 0,
        lineShown: false,
        quizDone: {},
        relayTurn: 0,
        relayGot: [null, null, null],
        chamberStep: 0,
        drums: [0, 0, 0],
        drumFocus: 0,
        chamberOpen: false,
      },
      `Rozdział ${action.chapter}. ${chapterBook(action.chapter).title}`,
    )
  }
  if (action.type === 'set-interact') {
    const spec = interactById(action.id)
    if (!spec) return state
    const value = Math.min(spec.max, Math.max(spec.min, Math.round(action.value)))
    return { ...state, interact: { ...state.interact, [action.id]: value }, note: '' }
  }
  if (action.type === 'solve-interact') {
    const spec = interactById(action.id)
    if (!spec || state.chapter !== spec.chapter) return note(state, 'Ta interakcja jest w innym rozdziale.')
    const value = state.interact[action.id] ?? spec.min
    if (!interactHitsTarget(action.id, value)) return note(state, spec.hint)
    const solved = award(state, `interact:${action.id}`, spec.role)
    return note(solved, 'Zgadza się. Punkt dla tej roli.')
  }
  if (action.type === 'move') {
    const from = state.places[cast]
    const next = applyStep(from, action.yaw, action.forward)
    return { ...state, places: { ...state.places, [cast]: next } }
  }
  if (action.type === 'duty') {
    const beat = currentBeat(state)
    if (!beat?.spot || !canPerformDuty(state, cast)) return note(state, waitingLabel(state))
    const pose = state.places[cast]
    if (!pose || !nearSpot(pose, beat.spot)) return note(state, 'Podejdź bliżej znacznika na scenie.')
    const done = award(
      { ...state, lineShown: true },
      linePointId(state.chapter, state.lane, state.scene),
      beat.owner,
    )
    return note(done, beat.gate === 'find' ? 'Artefakt znaleziony. Przeczytaj kwestię.' : 'Jesteś na miejscu. Przeczytaj kwestię.')
  }
  if (action.type === 'visit') {
    return note(
      { ...state, visits: { ...state.visits, [cast]: action.chamber } },
      action.chamber == null ? 'Wracasz na scenę opowieści.' : `Wchodzisz do komnaty ${action.chamber}.`,
    )
  }
  if (action.type === 'station') {
    const found = taskById(action.id)
    const pose = state.places[cast]
    if (!found || !pose) return state
    if (!nearStation(pose, found.station)) return note(state, 'Podejdź bliżej stanowiska.')
    if (state.earned.some((item) => item.id === `station:${found.task.id}`)) {
      return note(state, 'To zadanie dodatkowe jest już zaliczone.')
    }
    if (action.answer !== found.task.answer) return note(state, 'Spróbuj jeszcze raz.')
    return note(awardBonus(state, `station:${found.task.id}`, cast), 'Zadanie dodatkowe zaliczone.')
  }
  if (action.type === 'quiz') {
    if (state.phase !== 'quiz' || cast === 'euklides') return note(state, 'Teraz quiz rozwiązują Iwo, Maria i Jan.')
    if (state.quizDone[cast]) return note(state, 'Twoje odpowiedzi są już złożone.')
    const items = quizFor(state.chapter, cast)
    const ok = items.every((item, index) => item.answer === action.picks[index])
    const guide = [
      ...state.guide,
      ...items.map((item, index) => ({
        cast,
        given: action.picks[index],
        ok: item.answer === action.picks[index],
        key: item.answer,
        why: item.why,
      })),
    ]
    if (!ok) return note(state, 'Któraś odpowiedź nie zgadza się z kluczem. Sprawdź i złóż jeszcze raz.', guide)
    const quizDone = { ...state.quizDone, [cast]: true as const }
    let scored = state
    items.forEach((_, index) => {
      scored = award(scored, `quiz:${state.chapter}:${cast}:${index}`, cast)
    })
    const all = SOLVERS.every((solver) => quizDone[solver])
    if (!all) return note({ ...scored, quizDone }, 'Odpowiedzi złożone. Czekamy na resztę zespołu.', guide)
    return note(
      { ...scored, quizDone, phase: 'scene', lane: 'bridge', scene: 0 },
      'Quiz zamknięty. Most do sztafety.',
      guide,
    )
  }
  if (action.type === 'relay') {
    if (state.phase !== 'relay' || cast === 'euklides') return note(state, waitingLabel(state))
    if (SOLVERS[state.relayTurn] !== cast) return note(state, waitingLabel(state))
    const expected = relayStepValue(state.chapter, state.relayTurn)
    const book = chapterBook(state.chapter)
    const guide = [
      ...state.guide,
      {
        cast,
        given: String(action.value),
        ok: action.value === expected,
        key: String(expected),
        why: book.relayWhy[state.relayTurn],
      },
    ]
    if (action.value !== expected) return note(state, 'To nie jest wynik z karty sztafety.', guide)
    const scored = award(state, `relay:${state.chapter}:${state.relayTurn}`, cast)
    const relayGot: [number | null, number | null, number | null] = [state.relayGot[0], state.relayGot[1], state.relayGot[2]]
    relayGot[state.relayTurn] = action.value
    if (state.relayTurn < 2) {
      const relayTurn = (state.relayTurn + 1) as 1 | 2
      return note({ ...scored, relayGot, relayTurn }, `K${state.relayTurn + 1} przyjęte. Teraz ${CAST_LABEL[SOLVERS[relayTurn]].name}.`, guide)
    }
    return afterRelay(note({ ...scored, relayGot }, 'Kod sztafety się zgadza.', guide))
  }
  if (action.type === 'drum' || action.type === 'open-chamber') {
    if (state.phase !== 'chamber') return note(state, waitingLabel(state))
    if (cast === 'euklides') return note(state, 'Euklides nie ustawia bębnów. Widzi klucz i podpowiada.')
    const chamber = currentChamber(state)
    if (chamber == null) return state
    if (action.type === 'drum') {
      const focus = /^drum-focus-([012])$/.exec(action.id)
      if (focus) return { ...state, drumFocus: Number(focus[1]) as 0 | 1 | 2 }
      const drums = applyDrum(state.drums, state.drumFocus, action.id)
      if (!drums) return state
      return { ...state, drums, chamberOpen: false, note: `Bębny [${drums.join(', ')}].` }
    }
    const code = chamberCode(chamber)
    if (state.drums[0] !== code[0] || state.drums[1] !== code[1] || state.drums[2] !== code[2]) {
      return note(state, `Bębny [${state.drums.join(', ')}] nie otwierają komnaty.`)
    }
    const book = chapterBook(state.chapter)
    const chamberStep = state.chamberStep + 1
    if (chamberStep < book.chambers.length) {
      return note(
        { ...state, chamberStep, drums: [0, 0, 0], chamberOpen: false },
        'Komnata otwarta. Następna komnata tego rozdziału.',
      )
    }
    return nextChapter({ ...state, chamberOpen: true })
  }
  return state
}
