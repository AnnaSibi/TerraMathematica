// SPDX-FileCopyrightText: 2026 Politechnika Warszawska
// SPDX-License-Identifier: AGPL-3.0-only

import { chapterById } from './chapters'
import {
  AXIS_WORLD,
  STORY_PAINT_STEPS,
  VISIBLE_STEPS,
  aN,
  avatarOnStep,
  bN,
  paintedSum,
  remainingAfter,
  traveledAfter,
} from './math/geometry'
import {
  chapter1RelayCode,
  equalPartsAfterFolds,
  foldsForEqualParts,
  gateAccepts,
  IWO_EQUAL_PARTS,
  isSmallestHarmonicN,
  janCheckLine,
  janEpsilon,
  mariaCheckLine,
  mariaEpsilon,
  smallestHalvingBelow,
  speedLine,
} from './math/relay'
import { nextDrums, type DrumAction } from './drums'
import { cmp, formatRat } from './math/rational'

export type Role = 'solo' | 'child' | 'parent'
export type Phase = 'lobby' | 'iwo' | 'wait' | 'maria' | 'jan' | 'gate' | 'opened'
export type Faster = 'halving' | 'harmonic'

export type PeerProgress = {
  from: 'child' | 'parent'
  rev: number
  paintCount: number
  stairStep: number
  k1: number | null
  fractionReady: boolean
  placedThrough: number
  mariaN: number
  k2: number | null
  faster: Faster | null
  janN: number
  janRev: number
  janOk: boolean
  k3: number | null
  drums: [number, number, number]
  drumRev: number
  avatar: [number, number, number]
}

export type NetMessage =
  | { kind: 'hello' }
  | { kind: 'assign'; youAre: 'child' | 'parent'; progress: PeerProgress }
  | { kind: 'progress'; progress: PeerProgress }
  | { kind: 'open' }

export type GameState = {
  role: Role
  phase: Phase
  paintCount: number
  stairStep: number
  k1: number | null
  fractionReady: boolean
  placedThrough: number
  mariaN: number
  k2: number | null
  faster: Faster | null
  janN: number
  janRev: number
  childJanOk: boolean
  parentJanOk: boolean
  k3: number | null
  drums: [number, number, number]
  drumRev: number
  gateOpen: boolean
  beat: string
  lineIndex: number
  feedback: string | null
  remotePaint: number
  remoteStep: number
  remotePlaced: number
  childRev: number
  parentRev: number
  rev: number
}

export type Action =
  | { type: 'start-solo' }
  | { type: 'start-role'; role: 'child' | 'parent' }
  | { type: 'pick-chapter'; id: number }
  | { type: 'paint' }
  | { type: 'climb'; dir: 1 | -1 }
  | { type: 'goto-step'; step: number }
  | { type: 'confirm-k1' }
  | { type: 'count-fraction' }
  | { type: 'place-point' }
  | { type: 'maria-n'; dir: 1 | -1 }
  | { type: 'confirm-k2' }
  | { type: 'faster'; which: Faster }
  | { type: 'jan-n'; delta: number }
  | { type: 'confirm-k3' }
  | DrumAction
  | { type: 'open-gate' }
  | { type: 'next-line' }
  | { type: 'peer'; progress: PeerProgress }
  | { type: 'peer-open' }

export const INITIAL_GAME: GameState = {
  role: 'solo',
  phase: 'lobby',
  paintCount: 0,
  stairStep: 0,
  k1: null,
  fractionReady: false,
  placedThrough: 0,
  mariaN: 1,
  k2: null,
  faster: null,
  janN: 1,
  janRev: 0,
  childJanOk: false,
  parentJanOk: false,
  k3: null,
  drums: [0, 0, 0],
  drumRev: 0,
  gateOpen: false,
  beat: 'intro',
  lineIndex: 0,
  feedback: null,
  remotePaint: 0,
  remoteStep: 0,
  remotePlaced: 0,
  childRev: -1,
  parentRev: -1,
  rev: 0,
}

function clamp(n: number, lo: number, hi: number): number {
  if (!Number.isFinite(n)) return lo
  return Math.min(hi, Math.max(lo, Math.trunc(n)))
}

function note(s: GameState, feedback: string): GameState {
  return { ...s, feedback }
}

function applyDrums(s: GameState, action: DrumAction): GameState {
  if (s.phase !== 'gate') return note(s, 'Bębny są przy Złotej Bramie.')
  const drums = nextDrums(s.drums, action)
  return commit(s, { drums, drumRev: s.drumRev + 1, feedback: `Bębny [${drums.join(', ')}].` })
}

function commit(s: GameState, patch: Partial<GameState>): GameState {
  return advance({ ...s, ...patch, rev: s.rev + 1 })
}

export function stepBlurb(step: number): string {
  const parts = step <= 0 ? 1 : equalPartsAfterFolds(step)
  return `Stopień ${step}. Przebyte ${formatRat(traveledAfter(step))}, zostaje ${formatRat(remainingAfter(step))}. Równych części kartki: ${parts}.`
}

function advance(s: GameState): GameState {
  if (s.gateOpen || s.phase === 'opened') return s
  if (s.k3 != null && (s.phase === 'jan' || s.phase === 'wait' || s.phase === 'maria')) {
    return { ...s, phase: 'gate', beat: 'gate', lineIndex: 0, feedback: `K3 = ${s.k3}. Ustaw bębny.` }
  }
  if (s.role === 'parent' && s.phase === 'wait' && s.k1 != null) {
    return {
      ...s,
      phase: 'maria',
      beat: 'maria',
      lineIndex: 0,
      feedback: `Od Iwa: K1 = ${s.k1}. ${mariaCheckLine(s.k1, s.mariaN)}`,
    }
  }
  if (s.role === 'child' && s.phase === 'wait' && s.k2 != null) {
    return {
      ...s,
      phase: 'jan',
      beat: 'jan',
      lineIndex: 0,
      feedback: `Maria wyznaczyła K2 = ${s.k2}. Teraz razem.`,
    }
  }
  return s
}

export function reduce(s: GameState, action: Action): GameState {
  switch (action.type) {
    case 'start-solo':
      if (s.phase !== 'lobby') return s
      return { ...s, role: 'solo', phase: 'iwo', beat: 'iwo', lineIndex: 0, feedback: null }
    case 'start-role':
      if (s.phase !== 'lobby') return s
      if (action.role === 'child') {
        return { ...s, role: 'child', phase: 'iwo', beat: 'iwo', lineIndex: 0, feedback: null }
      }
      return {
        ...s,
        role: 'parent',
        phase: 'wait',
        beat: 'intro',
        lineIndex: 0,
        feedback: 'Czekam, aż Iwo skończy połowienie.',
      }
    case 'pick-chapter': {
      const chapter = chapterById(action.id)
      if (!chapter) return s
      if (!chapter.available) {
        return note(s, `Rozdział ${chapter.id}. ${chapter.title} — w przygotowaniu.`)
      }
      return note(s, `Rozdział ${chapter.id}. ${chapter.title}`)
    }
    case 'paint': {
      if (s.phase !== 'iwo' || (s.role !== 'solo' && s.role !== 'child')) {
        return note(s, 'Kafel maluje Iwo.')
      }
      if (s.paintCount >= STORY_PAINT_STEPS) {
        return note(
          s,
          `Po pięciu krokach zostaje ${formatRat(remainingAfter(STORY_PAINT_STEPS))}. Zawsze coś zostaje — wejdź na schody.`,
        )
      }
      const paintCount = s.paintCount + 1
      return commit(s, {
        paintCount,
        feedback: `Krok ${paintCount}: zamalowane ${formatRat(paintedSum(paintCount))}, zostaje ${formatRat(remainingAfter(paintCount))}.`,
      })
    }
    case 'climb':
    case 'goto-step': {
      if (s.phase !== 'iwo' || (s.role !== 'solo' && s.role !== 'child')) {
        return note(s, 'Na schody wchodzi Iwo.')
      }
      const stairStep =
        action.type === 'climb' ? clamp(s.stairStep + action.dir, 0, VISIBLE_STEPS) : clamp(action.step, 0, VISIBLE_STEPS)
      if (stairStep === s.stairStep) return s
      return commit(s, { stairStep, feedback: stepBlurb(stairStep) })
    }
    case 'confirm-k1': {
      if (s.role === 'parent') return note(s, 'K1 wyznacza Iwo.')
      if (s.phase !== 'iwo') return s
      if (s.paintCount < STORY_PAINT_STEPS) {
        return note(s, `Najpierw pięć zamalowań. Zostało ${formatRat(remainingAfter(s.paintCount))}.`)
      }
      const need = foldsForEqualParts(IWO_EQUAL_PARTS)
      if (s.stairStep !== need) {
        return note(s, `${stepBlurb(s.stairStep)} Szukamy stopnia, po którym zostaje 1/${IWO_EQUAL_PARTS}.`)
      }
      const phase = s.role === 'solo' ? 'maria' : 'wait'
      return commit(s, {
        k1: s.stairStep,
        phase,
        beat: phase === 'maria' ? 'maria' : 'iwo',
        lineIndex: 0,
        feedback: `K1 = ${s.stairStep}. Po tylu złożeniach kartka ma ${equalPartsAfterFolds(s.stairStep)} równych części.`,
      })
    }
    case 'count-fraction': {
      if (s.phase !== 'maria' || (s.role !== 'solo' && s.role !== 'parent')) {
        return note(s, 'Sumę liczy Maria.')
      }
      const sum = paintedSum(STORY_PAINT_STEPS)
      return commit(s, {
        fractionReady: true,
        feedback: `Suma pięciu połówek = ${formatRat(sum)}. Zostaje ${formatRat(remainingAfter(STORY_PAINT_STEPS))}.`,
      })
    }
    case 'place-point': {
      if (s.phase !== 'maria' || (s.role !== 'solo' && s.role !== 'parent')) {
        return note(s, 'Punkty kładzie Maria.')
      }
      if (s.placedThrough >= 10) return note(s, 'Punkty a_n i b_n leżą na osi aż do n = 10.')
      const n = s.placedThrough + 1
      return commit(s, {
        placedThrough: n,
        feedback: `n = ${n}: a_n = ${formatRat(aN(n))}, b_n = ${formatRat(bN(n))}.`,
      })
    }
    case 'maria-n': {
      if (s.phase !== 'maria' || (s.role !== 'solo' && s.role !== 'parent')) return s
      const mariaN = clamp(s.mariaN + action.dir, 1, 24)
      if (mariaN === s.mariaN) return s
      const feedback = s.k1 != null ? mariaCheckLine(s.k1, mariaN) : 'Brak K1.'
      return commit(s, { mariaN, feedback })
    }
    case 'confirm-k2': {
      if (s.phase !== 'maria' || (s.role !== 'solo' && s.role !== 'parent')) return note(s, 'K2 wyznacza Maria.')
      if (s.k1 == null) return note(s, 'Brak K1.')
      if (!s.fractionReady) return note(s, 'Najpierw policz zamalowaną część po pięciu krokach.')
      if (s.placedThrough < 10) return note(s, 'Połóż na osi punkty obu ciągów aż do n = 10.')
      const eps = mariaEpsilon(s.k1)
      const value = aN(s.mariaN)
      if (cmp(value, eps) >= 0) {
        return note(s, `${mariaCheckLine(s.k1, s.mariaN)} Jeszcze nie bliżej niż ε.`)
      }
      const need = smallestHalvingBelow(eps)
      if (s.mariaN !== need) {
        return note(s, `${mariaCheckLine(s.k1, s.mariaN)} Sprawdź mniejszy numer — szukamy najmniejszego n.`)
      }
      return commit(s, {
        k2: s.mariaN,
        phase: 'jan',
        beat: 'jan',
        lineIndex: 0,
        feedback: `K2 = ${s.mariaN}.`,
      })
    }
    case 'faster': {
      if (s.phase !== 'jan') return note(s, 'Porównanie tempa jest przy Janie.')
      if (action.which === 'harmonic') {
        return note(s, `${speedLine(10)} Mniejszy jest ciąg 1/2^n.`)
      }
      return commit(s, { faster: 'halving', feedback: `${speedLine(10)} Tak — 1/2^n dąży do zera szybciej.` })
    }
    case 'jan-n': {
      if (s.phase !== 'jan') return s
      const janN = clamp(s.janN + action.delta, 1, 5000)
      if (janN === s.janN) return s
      const feedback = s.k2 != null ? janCheckLine(s.k2, janN) : 'Brak K2.'
      return commit(s, {
        janN,
        janRev: s.janRev + 1,
        childJanOk: false,
        parentJanOk: false,
        feedback,
      })
    }
    case 'confirm-k3': {
      if (s.phase !== 'jan') return s
      if (s.k2 == null) return note(s, 'Brak K2.')
      if (s.faster !== 'halving') return note(s, 'Najpierw wskaż ciąg, który szybciej dąży do zera.')
      const eps = janEpsilon(s.k2)
      if (!isSmallestHarmonicN(s.janN, eps)) {
        return note(s, `To jeszcze nie to N. ${janCheckLine(s.k2, s.janN)}`)
      }
      if (s.role === 'solo') {
        return commit(s, {
          k3: s.janN,
          phase: 'gate',
          beat: 'gate',
          lineIndex: 0,
          feedback: `K3 = ${s.janN}.`,
        })
      }
      const childJanOk = s.role === 'child' ? true : s.childJanOk
      const parentJanOk = s.role === 'parent' ? true : s.parentJanOk
      if (childJanOk && parentJanOk) {
        return commit(s, {
          childJanOk,
          parentJanOk,
          k3: s.janN,
          phase: 'gate',
          beat: 'gate',
          lineIndex: 0,
          feedback: `K3 = ${s.janN}. Oboje potwierdzili.`,
        })
      }
      const other = s.role === 'child' ? 'rodzic' : 'dziecko'
      return commit(s, {
        childJanOk,
        parentJanOk,
        feedback: `N = ${s.janN} spełnia definicję. Czekam, aż ${other} potwierdzi.`,
      })
    }
    case 'drum':
      return applyDrums(s, action)
    case 'drum-set':
      return applyDrums(s, action)
    case 'drum-digit':
      return applyDrums(s, action)
    case 'drum-back':
      return applyDrums(s, action)
    case 'open-gate': {
      if (s.phase !== 'gate') return s
      const code = chapter1RelayCode()
      if (s.k1 == null || s.k2 == null || s.k3 == null) return note(s, 'Najpierw zbierz K1, K2 i K3.')
      if (s.k1 !== code[0] || s.k2 !== code[1] || s.k3 !== code[2]) {
        return note(s, 'Wyniki zadań nie zgadzają się z kodem sztafety.')
      }
      if (!gateAccepts(s.drums, [code[0], code[1], code[2]])) {
        return note(s, `Bębny [${s.drums.join(', ')}] nie otwierają bramy.`)
      }
      return {
        ...s,
        gateOpen: true,
        phase: 'opened',
        beat: 'opened',
        lineIndex: 0,
        feedback: 'Złota Brama stoi otworem. Dalej jest rozdział 2.',
        rev: s.rev + 1,
      }
    }
    case 'next-line':
      return { ...s, lineIndex: s.lineIndex + 1 }
    case 'peer':
      return applyPeer(s, action.progress)
    case 'peer-open':
      if (s.gateOpen) return s
      return {
        ...s,
        gateOpen: true,
        phase: 'opened',
        beat: 'opened',
        lineIndex: 0,
        feedback: 'Złota Brama stoi otworem. Dalej jest rozdział 2.',
      }
    default: {
      const unreachable: never = action
      return unreachable
    }
  }
}

function applyPeer(s: GameState, p: PeerProgress): GameState {
  if (s.role === 'solo' || p.from === s.role) return s
  if (p.from === 'child' && p.rev < s.childRev) return s
  if (p.from === 'parent' && p.rev < s.parentRev) return s
  const next: GameState = { ...s }
  if (p.from === 'child') {
    next.childRev = p.rev
    next.remotePaint = p.paintCount
    next.remoteStep = p.stairStep
    if (p.k1 != null) next.k1 = p.k1
    next.childJanOk = p.janOk
  } else {
    next.parentRev = p.rev
    next.remotePlaced = p.placedThrough
    next.placedThrough = p.placedThrough
    next.mariaN = p.mariaN
    if (p.fractionReady) next.fractionReady = true
    if (p.k2 != null) next.k2 = p.k2
    next.parentJanOk = p.janOk
  }
  if (p.faster === 'halving') next.faster = 'halving'
  if (p.janRev > next.janRev) {
    next.janN = p.janN
    next.janRev = p.janRev
    next.childJanOk = false
    next.parentJanOk = false
    if (p.from === 'child') next.childJanOk = p.janOk
    else next.parentJanOk = p.janOk
  } else if (p.janN === next.janN) {
    if (p.from === 'child') next.childJanOk = p.janOk
    else next.parentJanOk = p.janOk
  }
  if (p.drumRev > next.drumRev) {
    next.drums = [p.drums[0], p.drums[1], p.drums[2]]
    next.drumRev = p.drumRev
  }
  if (p.k3 != null) next.k3 = p.k3
  return advance(next)
}

export function snapshot(s: GameState): PeerProgress {
  if (s.role === 'solo') throw new Error('Solo nie wysyła stanu')
  return {
    from: s.role,
    rev: s.rev,
    paintCount: s.paintCount,
    stairStep: s.stairStep,
    k1: s.k1,
    fractionReady: s.fractionReady,
    placedThrough: s.placedThrough,
    mariaN: s.mariaN,
    k2: s.k2,
    faster: s.faster,
    janN: s.janN,
    janRev: s.janRev,
    janOk: s.role === 'child' ? s.childJanOk : s.parentJanOk,
    k3: s.k3,
    drums: [s.drums[0], s.drums[1], s.drums[2]],
    drumRev: s.drumRev,
    avatar: s.role === 'child' ? avatarOnStep(s.stairStep) : [AXIS_WORLD.x - 0.7, 0, AXIS_WORLD.z + 0.35],
  }
}

export function shownPaint(s: GameState): number {
  return s.role === 'parent' ? s.remotePaint : s.paintCount
}

export function shownStep(s: GameState): number {
  return s.role === 'parent' ? s.remoteStep : s.stairStep
}

export function shownPlaced(s: GameState): number {
  return s.role === 'child' ? Math.max(s.placedThrough, s.remotePlaced) : s.placedThrough
}

export function phaseTitle(s: GameState): string {
  switch (s.phase) {
    case 'lobby':
      return 'Ogród Euklidesa'
    case 'iwo':
      return 'Iwo · połowa reszty'
    case 'wait':
      return s.role === 'parent' ? 'Czekam na Iwa' : 'Czekam na Marię'
    case 'maria':
      return 'Maria · ciągi na osi'
    case 'jan':
      return 'Jan · ε i N'
    case 'gate':
      return 'Złota Brama'
    case 'opened':
      return 'Brama otwarta'
  }
}

export function objectiveText(s: GameState): string {
  switch (s.phase) {
    case 'lobby':
      return 'Możesz iść sam albo we dwoje: dziecko maluje schody Iwa, rodzic kładzie punkty Marii. Jana robicie razem.'
    case 'iwo':
      return 'Zamaluj połowę reszty kafla pięć razy. Potem stań na stopniu, po którym zostaje dokładnie 1/16 drogi. Tyle złożeń daje 16 równych części — to K1.'
    case 'wait':
      return s.role === 'parent'
        ? 'Iwo maluje kafel i wchodzi na schody. Jego K1 odblokuje twoją oś.'
        : 'Maria liczy ε i kładzie punkty ciągów. Jej K2 otworzy zadanie Jana.'
    case 'maria':
      return 'Policz, ile kafla jest zamalowane po pięciu krokach. Połóż na osi a_n = 1/2^n i b_n = 1/n dla n od 1 do 10. Znajdź najmniejsze n takie, że a_n < ε, gdzie ε = 1/(250·K1).'
    case 'jan':
      return 'Wskaż, który ciąg szybciej dąży do zera. Dla ε = 1/(10·K2) znajdź najmniejsze N takie, że dla każdego n ≥ N zachodzi 1/n < ε. Sprawdź też wyraz N−1 — nierówność jest ostra.'
    case 'gate':
      return 'Ustaw na trzech bębnach kod sztafety [K1, K2, K3]. Wpisz liczbę z klawiatury albo z klawiatury przy bramie. Dobry kod otwiera bramę ku rozdziałowi 2.'
    case 'opened':
      return 'Brama jest otwarta. Rozdział 2 czeka w tym samym ogrodzie, jeszcze bez zadań. Zakończenie tego rozdziału to Komnata Bramy.'
  }
}

export function detailText(s: GameState): string {
  if (s.phase === 'iwo' || s.phase === 'wait' || s.phase === 'lobby') {
    const paint = shownPaint(s)
    const step = shownStep(s)
    return `Kafel po ${paint} krokach: zamalowane ${formatRat(paintedSum(paint))}, zostaje ${formatRat(remainingAfter(paint))}. ${stepBlurb(step)}`
  }
  if (s.phase === 'maria') {
    if (s.k1 == null) return 'Brak K1.'
    return `${mariaCheckLine(s.k1, s.mariaN)} Punkty do n = ${shownPlaced(s)}. Suma pięciu kroków = ${formatRat(paintedSum(STORY_PAINT_STEPS))}.`
  }
  if (s.phase === 'jan') {
    if (s.k2 == null) return 'Brak K2.'
    const who =
      s.role === 'solo'
        ? ''
        : ` Potwierdzenia: dziecko ${s.childJanOk ? 'tak' : 'nie'}, rodzic ${s.parentJanOk ? 'tak' : 'nie'}.`
    return `${speedLine(10)} ${janCheckLine(s.k2, s.janN)}${who}`
  }
  return `K1 ${s.k1 ?? '—'} · K2 ${s.k2 ?? '—'} · K3 ${s.k3 ?? '—'} · bębny [${s.drums.join(', ')}]`
}
