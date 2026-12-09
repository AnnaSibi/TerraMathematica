// SPDX-FileCopyrightText: 2026 Politechnika Warszawska
// SPDX-License-Identifier: AGPL-3.0-only

import type { Action } from './game'
import type { GameState } from './game'

export function actionFromId(id: string): Action | null {
  switch (id) {
    case 'paint':
      return { type: 'paint' }
    case 'climb-up':
      return { type: 'climb', dir: 1 }
    case 'climb-down':
      return { type: 'climb', dir: -1 }
    case 'confirm-k1':
      return { type: 'confirm-k1' }
    case 'count':
      return { type: 'count-fraction' }
    case 'place':
      return { type: 'place-point' }
    case 'maria-dec':
      return { type: 'maria-n', dir: -1 }
    case 'maria-inc':
      return { type: 'maria-n', dir: 1 }
    case 'confirm-k2':
      return { type: 'confirm-k2' }
    case 'faster-a':
      return { type: 'faster', which: 'halving' }
    case 'faster-b':
      return { type: 'faster', which: 'harmonic' }
    case 'confirm-k3':
      return { type: 'confirm-k3' }
    case 'open':
      return { type: 'open-gate' }
    case 'next-line':
      return { type: 'next-line' }
    default:
      break
  }
  const jan = /^jan-([mp])(\d+)$/.exec(id)
  if (jan) {
    const sign = jan[1] === 'm' ? -1 : 1
    return { type: 'jan-n', delta: sign * Number(jan[2]) }
  }
  const drum = /^drum-([012])-([mp])(\d+)$/.exec(id)
  if (drum) {
    const sign = drum[2] === 'm' ? -1 : 1
    return { type: 'drum', index: Number(drum[1]) as 0 | 1 | 2, delta: sign * Number(drum[3]) }
  }
  const goto = /^goto-(\d+)$/.exec(id)
  if (goto) return { type: 'goto-step', step: Number(goto[1]) }
  return null
}

export function taskList(s: GameState): { id: string; label: string }[] {
  const line = { id: 'next-line', label: 'Następna kwestia' }
  switch (s.phase) {
    case 'lobby':
      return [line]
    case 'iwo':
      return [
        { id: 'paint', label: 'Zamaluj połowę reszty' },
        { id: 'climb-up', label: 'Stopień wyżej' },
        { id: 'climb-down', label: 'Stopień niżej' },
        { id: 'confirm-k1', label: 'To jest K1' },
        line,
      ]
    case 'wait':
      return [line]
    case 'maria':
      return [
        { id: 'count', label: 'Policz sumę pięciu kroków' },
        { id: 'place', label: 'Połóż kolejną parę punktów' },
        { id: 'maria-dec', label: 'n − 1' },
        { id: 'maria-inc', label: 'n + 1' },
        { id: 'confirm-k2', label: 'Zatwierdź najmniejsze n' },
        line,
      ]
    case 'jan':
      return [
        { id: 'faster-a', label: 'Szybciej dąży 1/2^n' },
        { id: 'faster-b', label: 'Szybciej dąży 1/n' },
        { id: 'jan-m100', label: 'N − 100' },
        { id: 'jan-m10', label: 'N − 10' },
        { id: 'jan-m1', label: 'N − 1' },
        { id: 'jan-p1', label: 'N + 1' },
        { id: 'jan-p10', label: 'N + 10' },
        { id: 'jan-p100', label: 'N + 100' },
        { id: 'confirm-k3', label: 'Zatwierdź N' },
        line,
      ]
    case 'gate': {
      const drums = [0, 1, 2].flatMap((index) => {
        const name = `K${index + 1}`
        return [
          { id: `drum-${index}-m100`, label: `${name} −100` },
          { id: `drum-${index}-m10`, label: `${name} −10` },
          { id: `drum-${index}-m1`, label: `${name} −1` },
          { id: `drum-${index}-p1`, label: `${name} +1` },
          { id: `drum-${index}-p10`, label: `${name} +10` },
          { id: `drum-${index}-p100`, label: `${name} +100` },
        ]
      })
      return [...drums, { id: 'open', label: 'Otwórz bramę' }, line]
    }
    case 'opened':
      return [line]
  }
}
