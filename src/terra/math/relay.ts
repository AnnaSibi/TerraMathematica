// SPDX-FileCopyrightText: 2026 Politechnika Warszawska
// SPDX-License-Identifier: AGPL-3.0-only

import type { ChapterId } from '../chapters'
import { aN } from './geometry'
import { cmp, formatRat, invPow2, pow2, rat, type Rat } from './rational'

/**
 * Współczynniki z kart sztafety, runda I.
 * K1: złożenia, po których kartka ma IWO_EQUAL_PARTS równych części.
 * K2: najmniejsze n z 1/2^n < 1/(MARIA_EPS_FACTOR · K1).
 * K3: najmniejsze N takie, że dla każdego n ≥ N zachodzi 1/n < 1/(JAN_EPS_FACTOR · K2).
 * Nierówność jest ostra.
 */
export const IWO_EQUAL_PARTS = 16
export const MARIA_EPS_FACTOR = 250
export const JAN_EPS_FACTOR = 10

export function equalPartsAfterFolds(folds: number): number {
  if (!Number.isInteger(folds) || folds < 0 || folds > 53) throw new Error('złożenia')
  return Number(pow2(folds).n)
}

export function foldsForEqualParts(parts: number): number {
  if (!Number.isInteger(parts) || parts < 2) throw new Error('części')
  const p = BigInt(parts)
  if (p & (p - 1n)) throw new Error(`${parts} nie jest potęgą dwójki`)
  let folds = 0
  let v = 1n
  while (v < p) {
    v <<= 1n
    folds += 1
  }
  return folds
}

export function mariaEpsilon(k1: number): Rat {
  if (!Number.isInteger(k1) || k1 <= 0) throw new Error('K1')
  return rat(1, MARIA_EPS_FACTOR * k1)
}

export function janEpsilon(k2: number): Rat {
  if (!Number.isInteger(k2) || k2 <= 0) throw new Error('K2')
  return rat(1, JAN_EPS_FACTOR * k2)
}

/** Najmniejsze n ≥ 1 takie, że 1/2^n < ε. */
export function smallestHalvingBelow(eps: Rat): number {
  if (cmp(eps, rat(0)) <= 0) throw new Error('ε > 0')
  for (let n = 1; n <= 4096; n++) {
    if (cmp(invPow2(n), eps) < 0) return n
  }
  throw new Error('brak n')
}

/**
 * Najmniejsze naturalne N takie, że dla każdego n ≥ N jest 1/n < ε.
 * 1/k < num/den ⇔ k > den/num, więc N = ⌊den/num⌋ + 1.
 */
export function smallestHarmonicN(eps: Rat): number {
  if (cmp(eps, rat(0)) <= 0 || eps.n <= 0n) throw new Error('ε > 0')
  const n = eps.d / eps.n + 1n
  if (n > BigInt(Number.MAX_SAFE_INTEGER)) throw new Error('N za duże')
  return Number(n)
}

export function isSmallestHarmonicN(n: number, eps: Rat): boolean {
  if (!Number.isInteger(n) || n < 1) return false
  if (cmp(rat(1, n), eps) >= 0) return false
  if (n === 1) return true
  return cmp(rat(1, n - 1), eps) >= 0
}

export function chapter1RelayCode(): readonly [number, number, number] {
  const k1 = foldsForEqualParts(IWO_EQUAL_PARTS)
  const k2 = smallestHalvingBelow(mariaEpsilon(k1))
  const k3 = smallestHarmonicN(janEpsilon(k2))
  return [k1, k2, k3]
}

export function relayCodeForChapter(id: ChapterId): readonly [number, number, number] | null {
  if (id === 1) return chapter1RelayCode()
  return null
}

export function gateAccepts(
  drums: readonly [number, number, number],
  code: readonly [number, number, number],
): boolean {
  return drums[0] === code[0] && drums[1] === code[1] && drums[2] === code[2]
}

export function mariaCheckLine(k1: number, n: number): string {
  const eps = mariaEpsilon(k1)
  const a = aN(n)
  const sign = cmp(a, eps) < 0 ? '<' : cmp(a, eps) > 0 ? '>' : '='
  return `ε = 1/(${MARIA_EPS_FACTOR}·${k1}) = ${formatRat(eps)}. a_${n} = ${formatRat(a)} ${sign} ε.`
}

export function janCheckLine(k2: number, n: number): string {
  const eps = janEpsilon(k2)
  const here = rat(1, n)
  const hereSign = cmp(here, eps) < 0 ? '<' : cmp(here, eps) > 0 ? '>' : '='
  const prev =
    n > 1
      ? `1/${n - 1} ${cmp(rat(1, n - 1), eps) < 0 ? '<' : cmp(rat(1, n - 1), eps) > 0 ? '>' : '='} ε.`
      : ''
  return `N = ${n}. ε = 1/(${JAN_EPS_FACTOR}·${k2}) = ${formatRat(eps)}. 1/${n} ${hereSign} ε. ${prev}`.trim()
}

export function speedLine(n = 10): string {
  return `Dla n = ${n}: a_n = ${formatRat(aN(n))}, b_n = ${formatRat(rat(1, n))}.`
}
