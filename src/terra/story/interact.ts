// SPDX-FileCopyrightText: 2026 Politechnika Warszawska
// SPDX-License-Identifier: AGPL-3.0-only

import type { CastId } from './cast'
import type { RoundId } from './relayBook'
import { add, div, formatRat, invPow2, mul, pow2, rat, sub, type Rat } from '../math/rational'

export type InteractId = 'ch1-n' | 'ch2-n' | 'ch2-q' | 'ch3-n' | 'ch4-x' | 'ch5-t' | 'ch5-limit'

export type InteractSpec = {
  id: InteractId
  chapter: RoundId
  role: CastId
  fromScene: number
  title: string
  min: number
  max: number
  /** Wartość pokrętła, która daje punkt. */
  target: number
  hint: string
}

export const INTERACTS: readonly InteractSpec[] = [
  {
    id: 'ch1-n',
    chapter: 1,
    role: 'iwo',
    fromScene: 6,
    title: 'Po n połowieniach zostaje 1/2^n, zamalowane jest 1 − 1/2^n',
    min: 1,
    max: 10,
    target: 5,
    hint: 'Ustaw n = 5. Zostaje 1/32.',
  },
  {
    id: 'ch2-n',
    chapter: 2,
    role: 'maria',
    fromScene: 2,
    title: 'Kamyki na drabinie: a_n = 4n − 1',
    min: 1,
    max: 8,
    target: 5,
    hint: 'Piąty wyraz to 19.',
  },
  {
    id: 'ch2-q',
    chapter: 2,
    role: 'iwo',
    fromScene: 7,
    title: 'Podwajanie: b_n = 3·2^(n−1)',
    min: 1,
    max: 6,
    target: 5,
    hint: 'Piąty wyraz to 48.',
  },
  {
    id: 'ch3-n',
    chapter: 3,
    role: 'maria',
    fromScene: 2,
    title: '(1 + 1/n)^n',
    min: 1,
    max: 8,
    target: 2,
    hint: 'Dla n = 2 wychodzi 9/4.',
  },
  {
    id: 'ch4-x',
    chapter: 4,
    role: 'jan',
    fromScene: 3,
    title: '(x^2 − 4)/(x − 2) = x + 2 dla x ≠ 2',
    min: 0,
    max: 5,
    target: 0,
    hint: 'Indeks 0 to x = 19/10. Wartość jest 39/10.',
  },
  {
    id: 'ch5-t',
    chapter: 5,
    role: 'iwo',
    fromScene: 1,
    title: 'Świece: wysokość 6 − 3t i 2 − t',
    min: 0,
    max: 2,
    target: 1,
    hint: 'Po jednej minucie stosunek wysokości jest 3.',
  },
  {
    id: 'ch5-limit',
    chapter: 5,
    role: 'jan',
    fromScene: 8,
    title: 'Granica (e^x − 1)/x przy x → 0',
    min: 0,
    max: 1,
    target: 1,
    hint: 'Granica jest 1, nie 0.',
  },
]

export function interactById(id: string): InteractSpec | undefined {
  return INTERACTS.find((item) => item.id === id)
}

export function interactsFor(chapter: RoundId, scene: number): readonly InteractSpec[] {
  return INTERACTS.filter((item) => item.chapter === chapter && scene >= item.fromScene)
}

function powRat(base: Rat, exp: number): Rat {
  let acc = rat(1)
  for (let i = 0; i < exp; i += 1) acc = mul(acc, base)
  return acc
}

/** Zostaje 1/2^n. */
export function halvingRemain(n: number): Rat {
  return invPow2(n)
}

/** Zamalowane 1 − 1/2^n, suma 1/2 + … + 1/2^n. */
export function halvingPainted(n: number): Rat {
  return sub(rat(1), invPow2(n))
}

/** a_n = 4n − 1. Suma n pierwszych to n(2n + 1). */
export function arithTerm(n: number): Rat {
  return rat(4 * n - 1)
}

export function arithSum(n: number): Rat {
  return rat(n * (2 * n + 1))
}

/** b_n = 3·2^(n−1). */
export function geomTerm(n: number): Rat {
  return mul(rat(3), pow2(n - 1))
}

/** Suma n pierwszych wyrazów 3, 6, 12, … to 3(2^n − 1). */
export function geomSum(n: number): Rat {
  return mul(rat(3), sub(pow2(n), rat(1)))
}

/** (1 + 1/n)^n = (n+1)^n / n^n. */
export function compound(n: number): Rat {
  return powRat(rat(n + 1, n), n)
}

const BRIDGE_X: readonly Rat[] = [rat(19, 10), rat(199, 100), rat(1999, 1000), rat(2001, 1000), rat(201, 100), rat(21, 10)]

/** Dla x ≠ 2 ułamek (x^2 − 4)/(x − 2) jest równy x + 2. */
export function bridgeX(index: number): Rat {
  const x = BRIDGE_X[index]
  if (!x) throw new Error('brak x')
  return x
}

export function bridgeHeight(index: number): Rat {
  return add(bridgeX(index), rat(2))
}

/** Wysoka świeca 6 − 3t, niska 2 − t. Dla t ≠ 2 stosunek jest 3. */
export function candleAt(t: number): { high: Rat; low: Rat; ratio: Rat | null } {
  const high = rat(6 - 3 * t)
  const low = rat(2 - t)
  if (low.n === 0n) return { high, low, ratio: null }
  return { high, low, ratio: div(high, low) }
}

/** t = 1/2: wysoka 9/2, niska 3/2. */
export function candleHalf(): { high: Rat; low: Rat } {
  const t = rat(1, 2)
  return { high: sub(rat(6), mul(rat(3), t)), low: sub(rat(2), t) }
}

/** Granica (x^2 − 4)/(x − 2) przy x → 2 jest wartością x + 2 w x = 2. */
export function bridgeLimit(): Rat {
  return add(rat(2), rat(2))
}

function factorial(k: number): Rat {
  let acc = rat(1)
  for (let i = 2; i <= k; i += 1) acc = mul(acc, rat(i))
  return acc
}

/**
 * (e^x − 1)/x = suma x^k / (k+1)! od k = 0.
 * Suma urywa się po 18 wyrazach; test pilnuje zgodności pierwszych cyfr z książeczką.
 */
export function expSlope(x: Rat, terms = 18): Rat {
  let sum = rat(0)
  let power = rat(1)
  for (let k = 0; k < terms; k += 1) {
    sum = add(sum, div(power, factorial(k + 1)))
    power = mul(power, x)
  }
  return sum
}

export function decimal(value: Rat, places: number): string {
  const scale = 10n ** BigInt(places + 1)
  const shifted = (value.n * scale) / value.d
  let rounded = shifted / 10n
  if (shifted % 10n >= 5n) rounded += 1n
  const body = rounded.toString().padStart(places + 1, '0')
  return `${body.slice(0, body.length - places)}.${body.slice(body.length - places)}`
}

const EXP_X: readonly Rat[] = [rat(1), rat(1, 2), rat(1, 10), rat(1, 100)]

export function expSample(index: number): { x: Rat; value: Rat } {
  const x = EXP_X[index] ?? rat(1)
  return { x, value: expSlope(x) }
}

export function interactReadout(id: InteractId, value: number): string {
  if (id === 'ch1-n') {
    return `n = ${value}. Zostaje ${formatRat(halvingRemain(value))}. Zamalowane ${formatRat(halvingPainted(value))}.`
  }
  if (id === 'ch2-n') {
    return `n = ${value}. a_n = ${formatRat(arithTerm(value))}. Suma = ${formatRat(arithSum(value))}.`
  }
  if (id === 'ch2-q') return `n = ${value}. b_n = ${formatRat(geomTerm(value))}.`
  if (id === 'ch3-n') return `n = ${value}. (1 + 1/n)^n = ${formatRat(compound(value))}.`
  if (id === 'ch4-x') return `x = ${formatRat(bridgeX(value))}. Wartość = ${formatRat(bridgeHeight(value))}.`
  if (id === 'ch5-t') {
    const candle = candleAt(value)
    const ratio = candle.ratio ? formatRat(candle.ratio) : 'obie gasną'
    return `t = ${value}. Wysoka ${formatRat(candle.high)}, niska ${formatRat(candle.low)}, stosunek ${ratio}.`
  }
  const rows = [0, 1, 2, 3]
    .map((index) => {
      const sample = expSample(index)
      return `x = ${formatRat(sample.x)} ≈ ${decimal(sample.value, 5)}`
    })
    .join('; ')
  return `${rows}. Wybór granicy: ${value === 1 ? '1' : '0'}.`
}

export function interactHitsTarget(id: InteractId, value: number): boolean {
  const spec = interactById(id)
  if (!spec) return false
  if (id === 'ch5-limit') return value === 1
  return value === spec.target
}
