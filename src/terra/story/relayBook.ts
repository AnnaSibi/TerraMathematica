// SPDX-FileCopyrightText: 2026 Politechnika Warszawska
// SPDX-License-Identifier: AGPL-3.0-only

import { chapter1RelayCode } from '../math/relay'
import { cmp, rat, type Rat } from '../math/rational'

export type RoundId = 1 | 2 | 3 | 4 | 5

/** Runda I: złożenia do 16 części, ε = 1/(250 K1), potem 1/n < 1/(10 K2). */
export function round1Code(): readonly [number, number, number] {
  return chapter1RelayCode()
}

/** Runda II: piąty kamyk 5+4·3, różnica r, suma  r(2^n−1) > 1000. */
export function round2Code(): readonly [number, number, number] {
  const stones = [5, 8, 11, 14, 17]
  const k1 = stones[4]
  if ((k1 - 5) % 4 !== 0) throw new Error('różnica')
  const k2 = (k1 - 5) / 4
  let k3 = 0
  for (let n = 1; n <= 30; n++) {
    const sum = k2 * (2 ** n - 1)
    if (sum > 1000) {
      k3 = n
      break
    }
  }
  if (k3 === 0) throw new Error('brak n')
  return [k1, k2, k3]
}

function absRat(value: Rat): Rat {
  return value.n < 0n ? rat(-value.n, value.d) : value
}

/** |c_n − K2| dla c_n = (K2 n² + 2n + 1)/(n² + 5). */
export function round3Gap(n: number, k2: number): Rat {
  const num = k2 * n * n + 2 * n + 1
  const den = n * n + 5
  return absRat(rat(num - k2 * den, den))
}

/** Najmniejsze N takie, że dla każdego n ≥ N jest |c_n − K2| < 1/100. */
export function round3Gate(k2: number): number {
  const eps = rat(1, 100)
  const inside = (n: number) => cmp(round3Gap(n, k2), eps) < 0
  for (let gate = 1; gate <= 400; gate++) {
    let ok = true
    for (let n = gate; n <= 400; n++) {
      if (!inside(n)) ok = false
    }
    if (ok && inside(400)) return gate
  }
  throw new Error('brak N')
}

/** Runda III: 4+3+2+1, granica K1/2, brama ε = 1/100. */
export function round3Code(): readonly [number, number, number] {
  const k1 = 4 + 3 + 2 + 1
  const k2 = k1 / 2
  return [k1, k2, round3Gate(k2)]
}

/** Runda IV: deska we mgle, granica sinusa 4, pochodna 2x w punkcie K2. */
export function round4Code(): readonly [number, number, number] {
  const left = [13, 14, 15]
  const right = [17, 18, 19]
  const k1 = left[left.length - 1] + 1
  if (k1 !== right[0] - 1) throw new Error('mgła')
  const k2 = 4
  const k3 = 2 * k2
  return [k1, k2, k3]
}

/** Runda V: 6/2, granica (x²−9)/(x−3), druga reguła daje K2²/2. */
export function round5Code(): readonly [number, number, number] {
  const k1 = 6 / 2
  const k2 = k1 * 2
  const k3 = (k2 * k2) / 2
  return [k1, k2, k3]
}

export function relayCode(round: RoundId): readonly [number, number, number] {
  switch (round) {
    case 1:
      return round1Code()
    case 2:
      return round2Code()
    case 3:
      return round3Code()
    case 4:
      return round4Code()
    case 5:
      return round5Code()
    default: {
      const unreachable: never = round
      return unreachable
    }
  }
}

export function relayStepValue(round: RoundId, step: 0 | 1 | 2): number {
  return relayCode(round)[step]
}
