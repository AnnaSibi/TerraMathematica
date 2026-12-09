// SPDX-FileCopyrightText: 2026 Politechnika Warszawska
// SPDX-License-Identifier: CC-BY-SA-4.0

import { describe, expect, it } from 'vitest'
import { normalizeRoomCode, peerIdForCode } from './roomCode'

describe('kod pokoju', () => {
  it('zostawia cztery znaki bez I oraz O', () => {
    expect(normalizeRoomCode(' ab3k ')).toBe('AB3K')
    expect(normalizeRoomCode('ioIO')).toBe('')
    expect(normalizeRoomCode('a1b2c3')).toBe('AB2C')
    expect(peerIdForCode('AB3K')).toBe('tm-AB3K')
  })
})
