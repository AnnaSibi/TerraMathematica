// SPDX-FileCopyrightText: 2026 Politechnika Warszawska
// SPDX-License-Identifier: CC-BY-SA-4.0

import { describe, expect, it } from 'vitest'
import { TERRA_AUTHOR, TERRA_CHAPTER1, TERRA_CHAPTERS } from '../chapters'
import { NARRATION, linesFor } from './lines'
import { playLine } from './play'

describe('kwestie rozdziału 1', () => {
  it('należą do dr inż. Anny Sibilskiej i mają puste sloty audio', () => {
    expect(NARRATION.author).toBe(TERRA_AUTHOR)
    expect(NARRATION.author).toBe('dr inż. Anna Sibilska')
    expect(NARRATION.note.toLowerCase()).toContain('nie używa innej syntezy')
    expect(NARRATION.lines.length).toBeGreaterThan(20)
    const ids = new Set<string>()
    for (const line of NARRATION.lines) {
      expect(line.recorded).toBe(false)
      expect(line.audioSlot.startsWith('terra/narracja/rozdzial-1/')).toBe(true)
      expect(line.text.length).toBeGreaterThan(8)
      expect(playLine(line, true)).toBeNull()
      expect(ids.has(line.id)).toBe(false)
      ids.add(line.id)
    }
    for (const beat of ['intro', 'iwo', 'maria', 'jan', 'gate', 'opened']) {
      expect(linesFor(beat).length).toBeGreaterThan(0)
    }
    const all = JSON.stringify(NARRATION)
    expect(all).toContain('trzydzieści jeden trzydziestych drugich')
    expect(all).toContain('sto jeden')
    expect(all.includes('Sibilska-Mroziewicz')).toBe(false)
  })

  it('zostawia grywalny tylko rozdział 1, Schody połówkowe', () => {
    expect(TERRA_CHAPTER1).toBe('Schody połówkowe')
    expect(TERRA_CHAPTERS.map((chapter) => chapter.available)).toEqual([true, false, false, false, false])
  })
})
