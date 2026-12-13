// SPDX-FileCopyrightText: 2026 Politechnika Warszawska
// SPDX-License-Identifier: AGPL-3.0-only

/** Cztery postacie jednej sesji. Poziomy z książeczki, bez wieku. */
export type CastId = 'iwo' | 'maria' | 'jan' | 'euklides'

export type SolverId = Exclude<CastId, 'euklides'>

export const CAST_ORDER: readonly CastId[] = ['iwo', 'maria', 'jan', 'euklides']

export const CAST_LABEL: Record<CastId, { name: string; level: string }> = {
  iwo: { name: 'Iwo', level: 'podstawówka' },
  maria: { name: 'Maria', level: 'liceum' },
  jan: { name: 'Jan', level: 'studia' },
  euklides: { name: 'Euklides', level: 'przewodnik' },
}

export function castLine(id: CastId): string {
  const label = CAST_LABEL[id]
  return `${label.name} · ${label.level}`
}

export function isCastId(value: string): value is CastId {
  return value === 'iwo' || value === 'maria' || value === 'jan' || value === 'euklides'
}
