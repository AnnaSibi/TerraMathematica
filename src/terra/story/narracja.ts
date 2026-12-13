// SPDX-FileCopyrightText: 2026 Politechnika Warszawska
// SPDX-License-Identifier: AGPL-3.0-only

import script from './narracja.json'
import type { CastId } from './cast'
import type { RoundId } from './relayBook'

export type SpeakerName = 'Narrator' | 'Euklides' | 'Iwo' | 'Maria' | 'Jan'

export type NarrBeat = {
  speaker: SpeakerName
  text: string
  /** Kto czyta na głos. Narrator i postacie poboczne należą do Euklidesa. */
  owner: CastId
}

type RawBeat = { speaker: SpeakerName; text: string }

const OWNER: Record<SpeakerName, CastId> = {
  Narrator: 'euklides',
  Euklides: 'euklides',
  Iwo: 'iwo',
  Maria: 'maria',
  Jan: 'jan',
}

function beats(rows: readonly RawBeat[]): NarrBeat[] {
  return rows.map((row) => ({ speaker: row.speaker, text: row.text, owner: OWNER[row.speaker] }))
}

export type ChapterScript = {
  id: RoundId
  opening: readonly NarrBeat[]
  bridge: readonly NarrBeat[]
}

export const NARRATION: readonly ChapterScript[] = script.chapters.map((chapter) => ({
  id: chapter.id as RoundId,
  opening: beats(chapter.opening as RawBeat[]),
  bridge: beats(chapter.bridge as RawBeat[]),
}))

export function chapterScript(id: RoundId): ChapterScript {
  const found = NARRATION.find((chapter) => chapter.id === id)
  if (!found) throw new Error('narracja')
  return found
}

export function allNarrationBeats(): NarrBeat[] {
  return NARRATION.flatMap((chapter) => [...chapter.opening, ...chapter.bridge])
}
