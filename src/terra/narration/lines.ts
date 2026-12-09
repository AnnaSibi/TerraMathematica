// SPDX-FileCopyrightText: 2026 Politechnika Warszawska
// SPDX-License-Identifier: AGPL-3.0-only

import narrationFile from './narration_lines.json' with { type: 'json' }

export type Speaker = 'narrator' | 'euklides' | 'iwo' | 'maria' | 'jan'

export type NarrationLine = {
  id: string
  chapter: number
  beat: string
  speaker: Speaker
  text: string
  audioSlot: string
  recorded: boolean
}

export type NarrationFile = {
  license: string
  copyright: string
  author: string
  series: string
  tale: string
  note: string
  lines: NarrationLine[]
}

export const NARRATION = narrationFile as NarrationFile

export const SPEAKER_LABEL: Record<Speaker, string> = {
  narrator: 'Narrator',
  euklides: 'Euklides',
  iwo: 'Iwo',
  maria: 'Maria',
  jan: 'Jan',
}

export function linesFor(beat: string, chapter = 1): NarrationLine[] {
  return NARRATION.lines.filter((line) => line.chapter === chapter && line.beat === beat)
}

export function lineAt(beat: string, index: number, chapter = 1): NarrationLine | null {
  const lines = linesFor(beat, chapter)
  if (lines.length === 0) return null
  const safe = ((index % lines.length) + lines.length) % lines.length
  return lines[safe] ?? null
}
