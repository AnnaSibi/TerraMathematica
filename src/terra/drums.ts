// SPDX-FileCopyrightText: 2026 Politechnika Warszawska
// SPDX-License-Identifier: AGPL-3.0-only

/** Bębny bramy przyjmują liczby całkowite od 0 do 9999. */
export const DRUM_MIN = 0
export const DRUM_MAX = 9999

export type DrumIndex = 0 | 1 | 2
export type DrumTriple = [number, number, number]

export type DrumAction =
  | { type: 'drum'; index: DrumIndex; delta: number }
  | { type: 'drum-set'; index: DrumIndex; value: number }
  | { type: 'drum-digit'; index: DrumIndex; digit: number }
  | { type: 'drum-back'; index: DrumIndex }

export function clampDrum(value: number): number {
  if (!Number.isFinite(value)) return DRUM_MIN
  return Math.min(DRUM_MAX, Math.max(DRUM_MIN, Math.trunc(value)))
}

function indexOf(raw: string): DrumIndex | null {
  if (raw === '0' || raw === '1' || raw === '2') return Number(raw) as DrumIndex
  return null
}

/** Identyfikatory przycisków: drum-0-p100, drum-1-set-631, drum-2-digit-4, drum-0-back. */
export function parseDrumId(id: string): DrumAction | null {
  const set = /^drum-([012])-set-(\d+)$/.exec(id)
  if (set) {
    const index = indexOf(set[1])
    if (index == null) return null
    return { type: 'drum-set', index, value: Number(set[2]) }
  }
  const digit = /^drum-([012])-digit-([0-9])$/.exec(id)
  if (digit) {
    const index = indexOf(digit[1])
    if (index == null) return null
    return { type: 'drum-digit', index, digit: Number(digit[2]) }
  }
  const back = /^drum-([012])-back$/.exec(id)
  if (back) {
    const index = indexOf(back[1])
    if (index == null) return null
    return { type: 'drum-back', index }
  }
  const step = /^drum-([012])-([mp])(\d+)$/.exec(id)
  if (step) {
    const index = indexOf(step[1])
    if (index == null) return null
    const sign = step[2] === 'm' ? -1 : 1
    return { type: 'drum', index, delta: sign * Number(step[3]) }
  }
  return null
}

export function nextDrums(drums: readonly [number, number, number], action: DrumAction): DrumTriple {
  const next: DrumTriple = [drums[0], drums[1], drums[2]]
  if (action.type === 'drum') {
    next[action.index] = clampDrum(next[action.index] + action.delta)
    return next
  }
  if (action.type === 'drum-set') {
    next[action.index] = clampDrum(action.value)
    return next
  }
  if (action.type === 'drum-back') {
    next[action.index] = clampDrum(Math.floor(next[action.index] / 10))
    return next
  }
  if (!Number.isInteger(action.digit) || action.digit < 0 || action.digit > 9) return next
  const grown = next[action.index] * 10 + action.digit
  if (grown <= DRUM_MAX) next[action.index] = grown
  return next
}
