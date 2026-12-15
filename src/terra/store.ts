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
import { connectRoom, type LinkStatus, type RoomLink, type RoomMessage, type TableSnapshot } from './room'
import { normalizeRoomCode, randomRoomCode } from './roomCode'
import { actionFromId } from './tasks'
import { CAST_ORDER, isCastId, type CastId } from './story/cast'
import { actingCast, currentChamber, initialStory, reduceStory, type StoryAction, type StoryState } from './story/play'
import { type ViewId } from './views'

const CLIENT_ID = crypto.randomUUID()

export type TableState = {
  host: boolean
  self: CastId | null
  seats: Partial<Record<CastId, string>>
  story: StoryState
  notice: string
}

type TerraState = {
  game: GameState
  viewLock: ViewId | null
  roomCode: string | null
  joinDraft: string
  link: LinkStatus
  sound: boolean
  eyes: boolean
  chamber: ChamberState
  drumFocus: DrumIndex
  table: TableState | null
  chosen: CastId | null
  pickCast: (cast: CastId) => void
  openTable: () => void
  joinTable: () => void
  openSolo: () => void
  beginReading: (cast?: CastId) => void
  storyAct: (action: StoryAction) => void
  reset: () => void
  leave: () => void
  act: (id: string) => void
  setView: (view: ViewId | null) => void
  setSound: (sound: boolean) => void
  setEyes: (eyes: boolean) => void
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
  eyes: false,
  chamber: INITIAL_CHAMBER,
  drumFocus: 0,
  table: null,
  chosen: null,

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
      table: null,
      chosen: null,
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
    const table = get().table
    if (table?.story.phase === 'chamber' && table.self) {
      const action: StoryAction = id === 'open-chamber' || id === 'open' ? { type: 'open-chamber' } : { type: 'drum', id }
      get().storyAct(action)
      return
    }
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
  setEyes: (eyes) => set({ eyes }),
  setDraft: (value) => set({ joinDraft: normalizeRoomCode(value) }),
  appendDraft: (char) => set({ joinDraft: normalizeRoomCode(get().joinDraft + char) }),
  backspaceDraft: () => set({ joinDraft: get().joinDraft.slice(0, -1) }),

  startSolo: () => {
    get().beginReading(get().chosen ?? 'euklides')
  },

  pickCast: (cast) => {
    const table = get().table
    if (table?.seats[cast] && table.seats[cast] !== CLIENT_ID) {
      set({ table: { ...table, notice: 'Ta postać jest już w pokoju.' }, chosen: get().chosen })
      return
    }
    set({ chosen: cast })
  },

  openTable: () => {
    const picked = get().chosen
    if (!picked) return
    room?.close()
    const code = randomRoomCode()
    const story = initialStory()
    const seats: Partial<Record<CastId, string>> = { [picked]: CLIENT_ID }
    set({
      roomCode: code,
      viewLock: null,
      chamber: INITIAL_CHAMBER,
      game: INITIAL_GAME,
      link: { broker: 'łączenie z PeerJS', partner: 'czekam', note: '' },
      table: { host: true, self: picked, seats, story, notice: 'Podaj kod czwórce.' },
    })
    room = connectRoom({
      mode: 'host',
      code,
      table: true,
      getSnapshot: () => snapshot(INITIAL_GAME),
      getTable: () => tableSnapshot(),
      onMessage: (message) => acceptTable(message),
      onStatus: (link) => set({ link }),
    })
  },

  joinTable: () => {
    const picked = get().chosen || get().table?.self
    const code = normalizeRoomCode(get().joinDraft)
    if (!picked) return
    if (code.length !== 4) {
      set({ link: { ...get().link, note: 'Kod pokoju ma 4 znaki.' } })
      return
    }
    room?.close()
    set({
      roomCode: code,
      viewLock: null,
      chamber: INITIAL_CHAMBER,
      game: INITIAL_GAME,
      link: { broker: 'łączenie z PeerJS', partner: 'czekam', note: '' },
      table: { host: false, self: picked, seats: { [picked]: CLIENT_ID }, story: initialStory(), notice: 'Łączę z pokojem.' },
    })
    room = connectRoom({
      mode: 'guest',
      code,
      table: true,
      getSnapshot: () => snapshot(INITIAL_GAME),
      getTable: () => tableSnapshot(),
      onMessage: (message) => acceptTable(message),
      onStatus: (link) => {
        set({ link })
        if (link.broker === 'PeerJS gotowy' || link.partner === 'jest w ogrodzie') {
          room?.send({ kind: 'seat', client: CLIENT_ID, cast: picked })
        }
      },
    })
    room.send({ kind: 'seat', client: CLIENT_ID, cast: picked })
  },

  beginReading: (cast) => {
    const picked = cast ?? get().chosen ?? 'euklides'
    set({ chosen: picked })
    get().openSolo()
  },

  openSolo: () => {
    const picked = get().chosen ?? 'euklides'
    room?.close()
    room = null
    const story = initialStory(true)
    set({
      roomCode: null,
      viewLock: null,
      chamber: INITIAL_CHAMBER,
      game: INITIAL_GAME,
      link: IDLE_LINK,
      chosen: picked,
      table: {
        host: true,
        self: picked,
        seats: { [picked]: CLIENT_ID },
        story,
        notice: 'Czytasz sam. Możesz przechodzić wszystkie kwestie.',
      },
    })
  },

  storyAct: (action) => {
    const table = get().table
    if (!table?.self) return
    const full = CAST_ORDER.every((cast) => table.seats[cast])
    const reading =
      action.type === 'back' ||
      action.type === 'pick-line' ||
      action.type === 'goto-chapter' ||
      action.type === 'set-interact' ||
      action.type === 'solve-interact' ||
      action.type === 'move' ||
      action.type === 'duty' ||
      action.type === 'visit' ||
      action.type === 'station' ||
      (action.type === 'next' && table.story.phase === 'scene')
    const ready = table.story.solo || full || reading
    if (!ready) {
      set({ table: { ...table, notice: 'Czekamy na cztery postacie: Iwo, Maria, Jan i Euklides.' } })
      return
    }
    if (table.host) {
      const next = applyHost(table, actingCast(table.story, table.self, action), action)
      set({ table: next.table, chamber: next.chamber, viewLock: null })
      room?.send({ kind: 'table', seats: next.table.seats, story: next.table.story })
      return
    }
    room?.send({ kind: 'story', cast: table.self, action })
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
      table: null,
      link: { broker: 'łączenie z PeerJS', partner: 'czekam', note: '' },
    })
    room = connectRoom({
      mode: 'host',
      code,
      hostRole: role,
      getSnapshot: () => snapshot(useTerra.getState().game),
      onMessage: (message) => {
        if (message.kind === 'hello' || message.kind === 'assign' || message.kind === 'progress' || message.kind === 'open') {
          accept(message)
        }
      },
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
      table: null,
      link: { broker: 'łączenie z PeerJS', partner: 'czekam', note: '' },
    })
    room = connectRoom({
      mode: 'guest',
      code,
      getSnapshot: () => snapshot(useTerra.getState().game),
      onMessage: (message) => {
        if (message.kind === 'hello' || message.kind === 'assign' || message.kind === 'progress' || message.kind === 'open') {
          accept(message)
        }
      },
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

function tableSnapshot(): TableSnapshot {
  const table = useTerra.getState().table
  return { seats: table?.seats ?? {}, story: table?.story ?? initialStory() }
}

function applyHost(table: TableState, cast: CastId, action: StoryAction): { table: TableState; chamber: ChamberState } {
  const story = reduceStory(table.story, cast, action)
  return { table: { ...table, story, notice: story.note }, chamber: chamberFromStory(story) }
}

function acceptTable(message: RoomMessage) {
  if (message.kind === 'hello' || message.kind === 'assign' || message.kind === 'progress' || message.kind === 'open') return
  const api = useTerra.getState()
  const table = api.table
  if (!table) return
  if (message.kind === 'table') {
    setTable({ ...table, seats: message.seats, story: message.story, notice: message.story.note })
    return
  }
  if (message.kind === 'seat-deny') {
    if (message.client === CLIENT_ID) {
      setTable({ ...table, self: null, notice: 'Ta postać jest już zajęta. Wybierz inną.' })
    }
    return
  }
  if (!table.host) return
  if (message.kind === 'seat') {
    if (!isCastId(message.cast)) return
    const taken = table.seats[message.cast]
    if (taken && taken !== message.client) {
      room?.send({ kind: 'seat-deny', client: message.client, cast: message.cast })
      room?.send({ kind: 'table', seats: table.seats, story: table.story })
      return
    }
    const seats = { ...table.seats, [message.cast]: message.client }
    const next = { ...table, seats }
    setTable(next)
    room?.send({ kind: 'table', seats, story: table.story })
    return
  }
  if (message.kind === 'story') {
    const owner = table.seats[message.cast]
    if (!owner) return
    const next = applyHost(table, message.cast, message.action)
    setTable(next.table)
    useTerra.setState({ chamber: next.chamber, viewLock: null })
    room?.send({ kind: 'table', seats: next.table.seats, story: next.table.story })
  }
}

function setTable(table: TableState) {
  const chamber = chamberFromStory(table.story)
  useTerra.setState({ table, chamber, viewLock: null })
}

function chamberFromStory(story: StoryState): ChamberState {
  const self = useTerra.getState().table?.self
  const visit = self ? story.visits[self] : null
  const id = currentChamber(story) ?? (story.phase === 'chamber' ? null : visit)
  if (!id) return INITIAL_CHAMBER
  const previous = useTerra.getState().chamber
  return {
    id,
    drums: story.drums,
    focus: story.drumFocus,
    open: story.chamberOpen,
    magnifier: previous.id === id ? previous.magnifier : 1,
    along: previous.id === id ? previous.along : 0,
    feedback: story.note,
  }
}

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
