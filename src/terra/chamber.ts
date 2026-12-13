// SPDX-FileCopyrightText: 2026 Politechnika Warszawska
// SPDX-License-Identifier: AGPL-3.0-only

import { nextDrums, parseDrumId, type DrumIndex, type DrumTriple } from './drums'
import { chamberCode, chamberSteps, isChamberId, type ChamberId } from './math/chambers'
import { gateAccepts } from './math/relay'

export type Magnifier = 1 | 10 | 100

export type ChamberState = {
  id: ChamberId | null
  drums: DrumTriple
  focus: DrumIndex
  open: boolean
  magnifier: Magnifier
  along: number
  feedback: string
}

export const INITIAL_CHAMBER: ChamberState = {
  id: null,
  drums: [0, 0, 0],
  focus: 0,
  open: false,
  magnifier: 1,
  along: 0,
  feedback: '',
}

function magnifierOf(value: number): Magnifier | null {
  if (value === 1 || value === 10 || value === 100) return value
  return null
}

export function reduceChamber(state: ChamberState, id: string): ChamberState {
  if (id === 'leave-chamber') return INITIAL_CHAMBER
  const enter = /^chamber-(\d+)$/.exec(id)
  if (enter) {
    const numeric = Number(enter[1])
    if (!isChamberId(numeric)) return state
    return { ...INITIAL_CHAMBER, id: numeric }
  }
  if (state.id == null) return state
  const lupa = /^lupa-(\d+)$/.exec(id)
  if (lupa) {
    const magnifier = magnifierOf(Number(lupa[1]))
    if (!magnifier) return state
    return { ...state, magnifier }
  }
  const focus = /^drum-focus-([012])$/.exec(id)
  if (focus) return { ...state, focus: Number(focus[1]) as DrumIndex }
  const travel = /^along-([mp])(\d+)$/.exec(id)
  if (travel) {
    const sign = travel[1] === 'm' ? -1 : 1
    const steps = sign * Number(travel[2])
    const along = Math.min(chamberSteps(state.id), Math.max(0, state.along + steps))
    return { ...state, along }
  }
  if (id === 'open-chamber') {
    const code = chamberCode(state.id)
    if (!gateAccepts(state.drums, [code[0], code[1], code[2]])) {
      return { ...state, open: false, feedback: `Bębny [${state.drums.join(', ')}] nie otwierają komnaty.` }
    }
    return { ...state, open: true, feedback: `Kod [${code.join(', ')}] otwiera komnatę.` }
  }
  const drum = parseDrumId(id)
  if (!drum) return state
  const drums = nextDrums(state.drums, drum)
  return { ...state, drums, open: false, feedback: `Bębny [${drums.join(', ')}].` }
}
