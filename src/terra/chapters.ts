// SPDX-FileCopyrightText: 2026 Politechnika Warszawska
// SPDX-License-Identifier: AGPL-3.0-only

/**
 * Pięć rozdziałów bajki. Każdy jest otwarty: narracja, quiz, sztafeta i komnata.
 */
export type ChapterId = 1 | 2 | 3 | 4 | 5

export type TerraChapter = {
  id: ChapterId
  title: string
  available: boolean
}

export const TERRA_SERIES = 'Terra Mathematica'
export const TERRA_TALE = 'Tajemnica Schodów do Złotej Bramy'
export const TERRA_AUTHOR = 'dr inż. Anna Sibilska'
/** Krótka nazwa grywalnego modułu rozdziału 1. */
export const TERRA_CHAPTER1 = 'Schody połówkowe'

export const TERRA_CHAPTERS: readonly TerraChapter[] = [
  { id: 1, title: 'Schody, które dzielą drogę na pół', available: true },
  { id: 2, title: 'Dwa rodzaje schodów – ciąg arytmetyczny i geometryczny', available: true },
  { id: 3, title: 'Liczba e i twierdzenia o granicach', available: true },
  { id: 4, title: 'Mgła nad zerem – granica funkcji i pochodna', available: true },
  { id: 5, title: 'Klucz de l’Hospitala', available: true },
]

export function chapterById(id: number): TerraChapter | undefined {
  return TERRA_CHAPTERS.find((chapter) => chapter.id === id)
}

export function nextChapter(id: ChapterId): TerraChapter | undefined {
  return chapterById(id + 1)
}
