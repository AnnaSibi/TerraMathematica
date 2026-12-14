// SPDX-FileCopyrightText: 2026 Politechnika Warszawska
// SPDX-License-Identifier: AGPL-3.0-only

import type { CastId } from './cast'
import {
  arithSum,
  arithTerm,
  bridgeHeight,
  bridgeLimit,
  candleAt,
  candleHalf,
  compound,
  geomSum,
  geomTerm,
  halvingPainted,
  halvingRemain,
} from './interact'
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

export type StationTask = {
  id: string
  prompt: string
  /** Dokładna odpowiedź, ten sam zapis co formatRat. */
  answer: string
  options: readonly [string, string, string]
}

export type Station = {
  id: string
  title: string
  x: number
  z: number
  tasks: readonly [StationTask, StationTask]
}

function task(id: string, prompt: string, answer: string, a: string, b: string): StationTask {
  return { id, prompt, answer, options: [answer, a, b] }
}

const half = candleHalf()

export const STATIONS: readonly Station[] = [
  {
    id: 'polowy',
    title: 'Schody połówek',
    x: -3.6,
    z: 3.1,
    tasks: [
      task('polowy-4', 'Po czterech połowieniach zostaje', show(halvingRemain(4)), 'cały kafel', 'pusta ścieżka'),
      task('polowy-6', 'Po sześciu połowieniach zamalowane jest', show(halvingPainted(6)), 'nietknięty kamień', 'sama trawa'),
    ],
  },
  {
    id: 'drabina',
    title: 'Słupki ciągu',
    x: -1.4,
    z: 4.6,
    tasks: [
      task('drabina-suma', 'Suma pierwszych czterech wyrazów a_n = 4n − 1 to', show(arithSum(4)), 'pusty stopień', 'sama balustrada'),
      task('drabina-23', 'Numer wyrazu a_n = 4n − 1 równego 23 to', show(ratOfTerm23()), 'pierwszy stopień', 'koniec ścieżki'),
    ],
  },
  {
    id: 'kule',
    title: 'Kule podwajania',
    x: 1.6,
    z: 4.6,
    tasks: [
      task('kule-suma', 'Suma pierwszych czterech wyrazów b_n = 3·2^(n−1) to', show(geomSum(4)), 'jeden kamyk', 'wygasła świeca'),
      task('kule-6', 'Szósty wyraz ciągu b_n = 3·2^(n−1) to', show(geomTerm(6)), 'pusta dłoń', 'krawędź wzgórza'),
    ],
  },
  {
    id: 'wieza',
    title: 'Wieża procentu',
    x: 3.8,
    z: 3.1,
    tasks: [
      task('wieza-1', 'Dla n = 1 wartość (1 + 1/n)^n to', show(compound(1)), 'pusta moneta', 'sam stolik'),
      task('wieza-3', 'Dla n = 3 wartość (1 + 1/n)^n to', show(compound(3)), 'zgaszona świeca', 'krawędź tarasu'),
    ],
  },
  {
    id: 'most',
    title: 'Most z przerwą',
    x: -2.4,
    z: 6.4,
    tasks: [
      task('most-21', 'Dla x = 21/10 wysokość (x^2 − 4)/(x − 2) to', show(bridgeHeight(5)), 'mgła bez deski', 'brzeg strumienia'),
      task('most-granica', 'Gdy x dąży do 2, wysokość dąży do', show(bridgeLimit()), 'przerwa w deskach', 'koniec mostu'),
    ],
  },
  {
    id: 'swiece',
    title: 'Dwie świece',
    x: 2.6,
    z: 6.4,
    tasks: [
      task('swiece-zgasnie', 'Pierwsza świeca gaśnie po minutach', show(rat(candleAt(2).high.n === 0n ? 2 : 0)), 'płomień zostaje', 'świeca na trawie'),
      task(
        'swiece-pol',
        'Przy t = 1/2 wysokości wysokiej i niskiej świecy to',
        `${show(half.high)} i ${show(half.low)}`,
        'obie już zgasły',
        'jedna świeca na postumencie',
      ),
    ],
  },
]

function rat(n: number): { n: bigint; d: bigint } {
  return { n: BigInt(n), d: 1n }
}

function ratOfTerm23(): { n: bigint; d: bigint } {
  const target = 23
  for (let n = 1; n <= 12; n += 1) {
    if (arithTerm(n).n === BigInt(target) && arithTerm(n).d === 1n) return { n: BigInt(n), d: 1n }
  }
  return { n: 0n, d: 1n }
}

export function stationById(id: string): Station | undefined {
  return STATIONS.find((item) => item.id === id)
}

export function taskById(id: string): { station: Station; task: StationTask } | undefined {
  for (const station of STATIONS) {
    const task = station.tasks.find((item) => item.id === id)
    if (task) return { station, task }
  }
  return undefined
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

export function stationOptions(task: StationTask): readonly string[] {
  const order = [0, 1, 2]
  let seed = task.id.length * 17
  for (let index = 2; index > 0; index -= 1) {
    seed = Math.imul(seed, 1103515245) + 12345
    const swap = Math.abs(seed) % (index + 1)
    const kept = order[index] ?? 0
    order[index] = order[swap] ?? 0
    order[swap] = kept
  }
  return order.map((index) => task.options[index] ?? task.answer)
}
