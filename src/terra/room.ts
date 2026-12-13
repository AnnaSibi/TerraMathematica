// SPDX-FileCopyrightText: 2026 Politechnika Warszawska
// SPDX-License-Identifier: AGPL-3.0-only

import type { NetMessage, PeerProgress } from './game'
import { peerIdForCode } from './roomCode'
import type { CastId } from './story/cast'
import type { StoryAction, StoryState } from './story/play'

export type TableSnapshot = {
  seats: Partial<Record<CastId, string>>
  story: StoryState
}

export type TableMessage =
  | { kind: 'seat'; client: string; cast: CastId }
  | { kind: 'seat-deny'; client: string; cast: CastId }
  | { kind: 'story'; cast: CastId; action: StoryAction }
  | { kind: 'table'; seats: Partial<Record<CastId, string>>; story: StoryState }

export type RoomMessage = NetMessage | TableMessage

/**
 * Pokój prototypu.
 * Internet: WebRTC przez publiczny broker PeerJS (0.peerjs.com oraz jego STUN/TURN).
 * Ten sam komputer: BroadcastChannel, więc dwa okna łączą się kodem także bez brokera.
 * Późniejszy serwer PW podstawia się w tym pliku — protokół NetMessage zostaje.
 */
export type LinkStatus = {
  broker: string
  partner: string
  note: string
}

export type RoomLink = {
  send: (message: RoomMessage) => void
  close: () => void
}

type Wire = {
  send: (data: unknown) => void
  close: () => void
  on(event: 'open', cb: () => void): void
  on(event: 'data', cb: (data: unknown) => void): void
  on(event: 'error', cb: () => void): void
}

function asMessage(data: unknown): RoomMessage | null {
  if (!data || typeof data !== 'object') return null
  const kind = (data as { kind?: unknown }).kind
  if (kind === 'hello') return { kind: 'hello' }
  if (kind === 'open') return { kind: 'open' }
  if (kind === 'assign') {
    const msg = data as { youAre?: unknown; progress?: PeerProgress }
    if ((msg.youAre !== 'child' && msg.youAre !== 'parent') || !msg.progress) return null
    return { kind: 'assign', youAre: msg.youAre, progress: msg.progress }
  }
  if (kind === 'progress') {
    const progress = (data as { progress?: PeerProgress }).progress
    if (!progress || (progress.from !== 'child' && progress.from !== 'parent')) return null
    return { kind: 'progress', progress }
  }
  if (kind === 'seat' || kind === 'seat-deny' || kind === 'story' || kind === 'table') {
    return data as TableMessage
  }
  return null
}

export function connectRoom(opts: {
  mode: 'host' | 'guest'
  code: string
  hostRole?: 'child' | 'parent'
  getSnapshot: () => PeerProgress
  onMessage: (message: RoomMessage) => void
  onStatus: (status: LinkStatus) => void
  table?: boolean
  getTable?: () => TableSnapshot
}): RoomLink {
  let closed = false
  const conns: { open: boolean; send: (data: RoomMessage) => void; close: () => void }[] = []
  let destroyPeer: (() => void) | null = null
  const status: LinkStatus = {
    broker: 'łączenie z PeerJS',
    partner: 'czekam',
    note: '',
  }
  const emit = () => {
    if (!closed) opts.onStatus({ ...status })
  }
  const send = (message: RoomMessage) => {
    if (closed) return
    channel?.postMessage(message)
    for (const conn of conns) {
      if (conn.open) conn.send(message)
    }
  }
  const markPartner = () => {
    status.partner = 'jest w ogrodzie'
    emit()
  }
  const welcome = () => {
    if (opts.mode !== 'host') return
    markPartner()
    if (opts.table && opts.getTable) {
      const table = opts.getTable()
      send({ kind: 'table', seats: table.seats, story: table.story })
      return
    }
    if (!opts.hostRole) return
    send({
      kind: 'assign',
      youAre: opts.hostRole === 'child' ? 'parent' : 'child',
      progress: opts.getSnapshot(),
    })
  }

  let channel: BroadcastChannel | null = null
  try {
    channel = new BroadcastChannel(`mechanicsvr-terra-${opts.code}`)
    channel.onmessage = (event) => {
      const message = asMessage(event.data)
      if (!message) return
      if (message.kind === 'hello') {
        if (opts.mode === 'host') welcome()
        return
      }
      opts.onMessage(message)
      if (message.kind !== 'open') markPartner()
    }
    if (opts.mode === 'guest') channel.postMessage({ kind: 'hello' } satisfies RoomMessage)
  } catch {
    status.note = 'Ta przeglądarka nie otworzyła kanału lokalnego. Zostaje PeerJS.'
  }

  const wire = (conn: Wire) => {
    const entry = {
      open: false,
      send: (data: RoomMessage) => conn.send(data),
      close: () => conn.close(),
    }
    conns.push(entry)
    conn.on('open', () => {
      entry.open = true
      if (opts.mode === 'host') welcome()
    })
    conn.on('data', (data) => {
      const message = asMessage(data)
      if (!message || message.kind === 'hello') return
      opts.onMessage(message)
      markPartner()
    })
    conn.on('error', () => {
      status.note = 'Kanał WebRTC zgłosił błąd. Dwa okna na tym komputerze nadal łączą się lokalnie.'
      emit()
    })
  }

  void (async () => {
    try {
      const { default: Peer } = await import('peerjs')
      if (closed) return
      const peer =
        opts.mode === 'host' ? new Peer(peerIdForCode(opts.code), { debug: 0 }) : new Peer({ debug: 0 })
      destroyPeer = () => peer.destroy()
      peer.on('error', (error) => {
        if (closed) return
        status.broker = `PeerJS: ${error.type}`
        status.note =
          error.type === 'peer-unavailable'
            ? 'Nie ma tego kodu na brokerze. Na tym komputerze poczekaj chwilę na kanał lokalny.'
            : 'Broker PeerJS niedostępny. Dwa okna na tym komputerze łączą się kodem lokalnie.'
        emit()
      })
      peer.on('connection', (conn) => wire(conn))
      peer.on('open', () => {
        if (closed) return
        status.broker = 'PeerJS gotowy'
        emit()
        if (opts.mode === 'guest') wire(peer.connect(peerIdForCode(opts.code), { reliable: true, serialization: 'json' }))
      })
    } catch {
      if (closed) return
      status.broker = 'PeerJS niedostępny'
      status.note = 'Zdalne gogle potrzebują brokera. Dwa okna na tym komputerze łączą się kodem lokalnie.'
      emit()
    }
  })()

  emit()
  return {
    send,
    close: () => {
      closed = true
      channel?.close()
      for (const conn of conns) conn.close()
      destroyPeer?.()
    },
  }
}
