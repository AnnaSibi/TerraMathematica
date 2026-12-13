// SPDX-FileCopyrightText: 2026 Politechnika Warszawska
// SPDX-License-Identifier: AGPL-3.0-only

import { create } from 'zustand'
import { INITIAL_CHAMBER, reduceChamber, type ChamberState } from './chamber'
import type { DrumIndex } from './drums'
import {
  INITIAL_GAME,
  reduce,
  snapshot,
  type GameState,
  type NetMessage,
  type PeerProgress,
} from './game'
import { connectRoom, type LinkStatus, type RoomLink } from './room'
import { normalizeRoomCode, randomRoomCode } from './roomCode'
import { actionFromId } from './tasks'
import { type ViewId } from './views'

type TerraState = {
  game: GameState
  viewLock: ViewId | null
  roomCode: string | null
  joinDraft: string
  link: LinkStatus
  sound: boolean
  chamber: ChamberState
  drumFocus: DrumIndex
  reset: () => void
  leave: () => void
  act: (id: string) => void
  setView: (view: ViewId | null) => void
  setSound: (sound: boolean) => void
  setDraft: (value: string) => void
  appendDraft: (char: string) => void
  backspaceDraft: () => void
  startSolo: () => void
  host: (role: 'child' | 'parent') => void
  join: () => void
  pick: (id: number) => void
  chamberAct: (id: string) => void
  beginRole: (role: 'child' | 'parent') => void
  receive: (progress: PeerProgress) => void
  receiveOpen: () => void
}

const IDLE_LINK: LinkStatus = { broker: 'wyłączony', partner: 'brak', note: '' }

let room: RoomLink | null = null

function publish(game: GameState) {
  if (!room || game.role === 'solo' || game.phase === 'lobby') return
  try {
    room.send({ kind: 'progress', progress: snapshot(game) })
    if (game.gateOpen) room.send({ kind: 'open' })
  } catch {
    /* kanał już zamknięty */
  }
}

export const useTerra = create<TerraState>((set, get) => ({
  game: INITIAL_GAME,
  viewLock: null,
  roomCode: null,
  joinDraft: '',
  link: IDLE_LINK,
  sound: true,
  chamber: INITIAL_CHAMBER,
  drumFocus: 0,

  reset: () => {
    room?.close()
    room = null
    set({
      game: INITIAL_GAME,
      viewLock: null,
      roomCode: null,
      joinDraft: '',
      link: IDLE_LINK,
      chamber: INITIAL_CHAMBER,
      drumFocus: 0,
    })
  },

  leave: () => {
    get().reset()
  },

  act: (id) => {
    if (id === 'leave-chamber' || id.startsWith('chamber-') || id.startsWith('lupa-') || id.startsWith('along-') || id === 'open-chamber') {
      set({ chamber: reduceChamber(get().chamber, id), viewLock: null })
      return
    }
    if (/^drum-focus-[012]$/.test(id)) {
      set({ drumFocus: Number(id.slice(-1)) as DrumIndex })
      return
    }
    const action = actionFromId(id)
    if (!action) return
    const before = get().game.phase
    const game = reduce(get().game, action)
    set({
      game,
      viewLock: game.phase === before ? get().viewLock : null,
    })
    publish(game)
  },

  chamberAct: (id) => {
    if (/^drum-focus-[012]$/.test(id)) {
      const focus = Number(id.slice(-1)) as DrumIndex
      set({
        drumFocus: focus,
        chamber: reduceChamber(get().chamber, id),
      })
      return
    }
    set({ chamber: reduceChamber(get().chamber, id), viewLock: id.startsWith('chamber-') || id === 'leave-chamber' ? null : get().viewLock })
  },

  setView: (viewLock) => set({ viewLock }),
  setSound: (sound) => set({ sound }),
  setDraft: (value) => set({ joinDraft: normalizeRoomCode(value) }),
  appendDraft: (char) => set({ joinDraft: normalizeRoomCode(get().joinDraft + char) }),
  backspaceDraft: () => set({ joinDraft: get().joinDraft.slice(0, -1) }),

  startSolo: () => {
    room?.close()
    room = null
    set({
      roomCode: null,
      link: IDLE_LINK,
      game: reduce(get().game.phase === 'lobby' ? get().game : INITIAL_GAME, { type: 'start-solo' }),
      viewLock: null,
      chamber: INITIAL_CHAMBER,
    })
  },

  host: (role) => {
    room?.close()
    const code = randomRoomCode()
    const game = reduce(INITIAL_GAME, { type: 'start-role', role })
    set({
      game,
      roomCode: code,
      viewLock: null,
      chamber: INITIAL_CHAMBER,
      link: { broker: 'łączenie z PeerJS', partner: 'czekam', note: '' },
    })
    room = connectRoom({
      mode: 'host',
      code,
      hostRole: role,
      getSnapshot: () => snapshot(useTerra.getState().game),
      onMessage: (message) => accept(message),
      onStatus: (link) => set({ link }),
    })
  },

  join: () => {
    const code = normalizeRoomCode(get().joinDraft)
    if (code.length !== 4) {
      set({ link: { ...get().link, note: 'Kod pokoju ma 4 znaki.' } })
      return
    }
    room?.close()
    set({
      game: INITIAL_GAME,
      roomCode: code,
      viewLock: null,
      chamber: INITIAL_CHAMBER,
      link: { broker: 'łączenie z PeerJS', partner: 'czekam', note: '' },
    })
    room = connectRoom({
      mode: 'guest',
      code,
      getSnapshot: () => snapshot(useTerra.getState().game),
      onMessage: (message) => accept(message),
      onStatus: (link) => set({ link }),
    })
  },

  pick: (id) => {
    if (get().game.phase !== 'lobby') return
    set({ game: reduce(get().game, { type: 'pick-chapter', id }) })
  },

  beginRole: (role) => {
    set({ game: reduce(get().game, { type: 'start-role', role }), viewLock: null })
  },

  receive: (progress) => {
    set({ game: reduce(get().game, { type: 'peer', progress }) })
  },

  receiveOpen: () => {
    set({ game: reduce(get().game, { type: 'peer-open' }), viewLock: null })
  },
}))

function accept(message: NetMessage) {
  const api = useTerra.getState()
  if (message.kind === 'assign') {
    api.beginRole(message.youAre)
    api.receive(message.progress)
    return
  }
  if (message.kind === 'progress') {
    api.receive(message.progress)
    return
  }
  if (message.kind === 'open') api.receiveOpen()
}
