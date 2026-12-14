// SPDX-FileCopyrightText: 2026 Politechnika Warszawska
// SPDX-License-Identifier: AGPL-3.0-only

import type { CastId } from './cast'
import { arithTerm, bridgeHeight, candleAt, compound, geomTerm, halvingRemain } from './interact'
import { formatRat as show } from '../math/rational'

export type Pose = { x: number; z: number; yaw: number }

export const STEP = 0.45
export const REACH = 1.65
export const BODY = 0.34
const BOUNDS = 7.2
const CORE = 0.55

export const START_PLACES: Record<CastId, Pose> = {
  iwo: { x: -0.9, z: 0.15, yaw: 0 },
  maria: { x: -0.3, z: 0.15, yaw: 0 },
  jan: { x: 0.3, z: 0.15, yaw: 0 },
  euklides: { x: 0.9, z: 0.15, yaw: 0 },
}

export type Station = {
  id: string
  title: string
  prompt: string
  /** Dokładna odpowiedź, ten sam zapis co formatRat. */
  answer: string
  options: readonly [string, string, string]
  x: number
  z: number
}

function choices(answer: string, a: string, b: string): readonly [string, string, string] {
  return [answer, a, b]
}

export const STATIONS: readonly Station[] = [
  {
    id: 'polowy',
    title: 'Schody połówek',
    prompt: 'Po pięciu połowieniach zostaje',
    answer: show(halvingRemain(5)),
    options: choices(show(halvingRemain(5)), 'cały kafel', 'pusta ścieżka'),
    x: -3.6,
    z: 3.1,
  },
  {
    id: 'drabina',
    title: 'Słupki ciągu',
    prompt: 'Piąty wyraz ciągu a_n = 4n − 1 to',
    answer: show(arithTerm(5)),
    options: choices(show(arithTerm(5)), 'pierwszy kamyk', 'pusta drabina'),
    x: -1.4,
    z: 4.6,
  },
  {
    id: 'kule',
    title: 'Kule podwajania',
    prompt: 'Piąty wyraz ciągu b_n = 3·2^(n−1) to',
    answer: show(geomTerm(5)),
    options: choices(show(geomTerm(5)), 'jeden kamyk', 'wygasła świeca'),
    x: 1.6,
    z: 4.6,
  },
  {
    id: 'wieza',
    title: 'Wieża procentu',
    prompt: 'Dla n = 2 wartość (1 + 1/n)^n to',
    answer: show(compound(2)),
    options: choices(show(compound(2)), 'pusta moneta', 'sam stolik'),
    x: 3.8,
    z: 3.1,
  },
  {
    id: 'most',
    title: 'Most z przerwą',
    prompt: 'Dla x = 19/10 wysokość (x^2 − 4)/(x − 2) to',
    answer: show(bridgeHeight(0)),
    options: choices(show(bridgeHeight(0)), 'mgła bez deski', 'brzeg strumienia'),
    x: -2.4,
    z: 6.4,
  },
  {
    id: 'swiece',
    title: 'Dwie świece',
    prompt: 'Po jednej minucie stosunek wysokości świec to',
    answer: show(candleAt(1).ratio ?? { n: 3n, d: 1n }),
    options: choices(show(candleAt(1).ratio ?? { n: 3n, d: 1n }), 'zgaszone obie', 'jedna świeca'),
    x: 2.6,
    z: 6.4,
  },
]

export function stationById(id: string): Station | undefined {
  return STATIONS.find((item) => item.id === id)
}

export function nearStation(pose: Pose, station: Station): boolean {
  return Math.hypot(pose.x - station.x, pose.z - station.z) <= REACH
}

function blocked(x: number, z: number): boolean {
  if (Math.hypot(x, z - 2.2) > BOUNDS) return true
  return STATIONS.some((station) => Math.hypot(x - station.x, z - station.z) < CORE + BODY)
}

/** yaw 0 patrzy w +z. forward 1 robi krok, 0 tylko obraca. */
export function applyStep(pose: Pose, yaw: number, forward: -1 | 0 | 1): Pose {
  const turned = { ...pose, yaw }
  if (forward === 0) return turned
  const x = pose.x + Math.sin(yaw) * STEP * forward
  const z = pose.z + Math.cos(yaw) * STEP * forward
  if (blocked(x, z)) return turned
  return { x, z, yaw }
}

export function stationOptions(station: Station): readonly string[] {
  const order = [0, 1, 2]
  let seed = station.id.length * 17 + station.x * 10
  for (let index = 2; index > 0; index -= 1) {
    seed = Math.imul(seed, 1103515245) + 12345
    const swap = Math.abs(seed) % (index + 1)
    const kept = order[index] ?? 0
    order[index] = order[swap] ?? 0
    order[swap] = kept
  }
  return order.map((index) => station.options[index] ?? station.answer)
}
