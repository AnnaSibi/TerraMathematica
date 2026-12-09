// SPDX-FileCopyrightText: 2026 Politechnika Warszawska
// SPDX-License-Identifier: CC-BY-SA-4.0

import { describe, expect, it } from 'vitest'
import { MODULES } from './index'
import { parseStudentConsultations } from './parseKurs'

describe('konsultacje studenckie', () => {
  it('przyjmuje listę osób z opcjonalną notatką', () => {
    expect(
      parseStudentConsultations([
        { imie: 'Maria Bogusz' },
        { imie: '  Janina Nowak  ', notatka: '  uwagi do wersorów  ' },
        { imie: '   ' },
        '  Adam Lis  ',
      ]),
    ).toEqual([
      { imie: 'Maria Bogusz' },
      { imie: 'Janina Nowak', notatka: 'uwagi do wersorów' },
      { imie: 'Adam Lis' },
    ])
  })
})

describe('zestaw lekcji', () => {
  it('nie wnosi modułów mechaniki', () => {
    expect(MODULES).toEqual([])
  })
})
