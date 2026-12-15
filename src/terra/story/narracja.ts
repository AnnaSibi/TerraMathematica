// SPDX-FileCopyrightText: 2026 Politechnika Warszawska
// SPDX-License-Identifier: AGPL-3.0-only

import script from './narracja.json'
import type { CastId } from './cast'
import { castLine } from './cast'
import type { RoundId } from './relayBook'
import { shownLine } from './wzory'

export type SpeakerName = 'Narrator' | 'Euklides' | 'Iwo' | 'Maria' | 'Jan'

export type NarrBeat = {
  speaker: SpeakerName
  /** Cytat z tekstu książeczki (OCR). Służy testowi podciągu. */
  text: string
  /** Tekst na ekranie. Wzory są w {{ }} i nie zawierają glifów OCR. */
  display: string
  /** Kto czyta na głos. Narrator i postacie poboczne należą do Euklidesa. */
  owner: CastId
  /** Poziom pytania zamiast nagłówka „Pytanie do dzieci” albo „A dla starszych”. */
  levels: readonly CastId[]
  /** Dwa fałszywe zdania. Właściwa kwestia to pole display. */
  distractors: readonly [string, string] | null
  /** Działanie, po którym kwestia się odblokowuje. */
  gate: 'quiz' | 'walk' | 'find' | null
  /** Miejsce podejścia albo artefaktu na scenie. */
  spot: { x: number; z: number } | null
}

type RawBeat = {
  speaker: SpeakerName
  text: string
  display?: string
  levels?: CastId[]
  distractors?: [string, string]
  gate?: 'quiz' | 'walk' | 'find'
  spot?: { x: number; z: number }
}

const OWNER: Record<SpeakerName, CastId> = {
  Narrator: 'euklides',
  Euklides: 'euklides',
  Iwo: 'iwo',
  Maria: 'maria',
  Jan: 'jan',
}

function beats(rows: readonly RawBeat[]): NarrBeat[] {
  return rows.map((row) => ({
    speaker: row.speaker,
    text: row.text,
    display: row.display ?? row.text,
    owner: OWNER[row.speaker],
    levels: row.levels ?? [],
    distractors: row.distractors ?? null,
    gate: row.gate ?? null,
    spot: row.spot ?? null,
  }))
}

export function beatShown(beat: NarrBeat): string {
  return shownLine(beat.display)
}

export function levelCaption(beat: NarrBeat): string {
  return beat.levels.map((cast) => castLine(cast)).join(', ')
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
