// SPDX-FileCopyrightText: 2026 Politechnika Warszawska
// SPDX-License-Identifier: AGPL-3.0-only

import type { NarrationLine } from './lines'

/** Odtwarza slot nagrania, jeśli plik już jest. Bez syntezy mowy. */
export function playLine(line: NarrationLine, sound: boolean): HTMLAudioElement | null {
  if (!sound || !line.recorded || !line.audioSlot) return null
  if (typeof Audio === 'undefined') return null
  const audio = new Audio(`/${line.audioSlot}`)
  void audio.play().catch(() => undefined)
  return audio
}
