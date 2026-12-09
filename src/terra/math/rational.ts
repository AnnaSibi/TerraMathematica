// SPDX-FileCopyrightText: 2026 Politechnika Warszawska
// SPDX-License-Identifier: AGPL-3.0-only

/** Ułamek nieskracalny. Mianownik jest dodatni. Porównania idą na bigint. */
export type Rat = { readonly n: bigint; readonly d: bigint }

function gcd(a: bigint, b: bigint): bigint {
  let x = a
  let y = b
  while (y !== 0n) {
    const t = x % y
    x = y
    y = t
  }
  return x
}

export function rat(n: bigint | number, d: bigint | number = 1): Rat {
  let nn = typeof n === 'bigint' ? n : BigInt(n)
  let dd = typeof d === 'bigint' ? d : BigInt(d)
  if (dd === 0n) throw new Error('Mianownik 0')
  if (dd < 0n) {
    nn = -nn
    dd = -dd
  }
  const g = gcd(nn < 0n ? -nn : nn, dd)
  return { n: nn / g, d: dd / g }
}

export const ZERO: Rat = rat(0)
export const ONE: Rat = rat(1)
export const TWO: Rat = rat(2)

export function add(a: Rat, b: Rat): Rat {
  return rat(a.n * b.d + b.n * a.d, a.d * b.d)
}

export function sub(a: Rat, b: Rat): Rat {
  return rat(a.n * b.d - b.n * a.d, a.d * b.d)
}

export function mul(a: Rat, b: Rat): Rat {
  return rat(a.n * b.n, a.d * b.d)
}

export function div(a: Rat, b: Rat): Rat {
  if (b.n === 0n) throw new Error('Dzielenie przez 0')
  return rat(a.n * b.d, a.d * b.n)
}

/** −1 gdy a < b, 0 gdy a = b, 1 gdy a > b. */
export function cmp(a: Rat, b: Rat): -1 | 0 | 1 {
  const left = a.n * b.d
  const right = b.n * a.d
  if (left < right) return -1
  if (left > right) return 1
  return 0
}

export function eq(a: Rat, b: Rat): boolean {
  return a.n === b.n && a.d === b.d
}

/** 2^k, k ≥ 0. */
export function pow2(k: number): Rat {
  if (!Number.isInteger(k) || k < 0 || k > 4096) throw new Error(`Zły wykładnik ${k}`)
  return rat(1n << BigInt(k), 1)
}

/** 1/2^k. */
export function invPow2(k: number): Rat {
  if (!Number.isInteger(k) || k < 0 || k > 4096) throw new Error(`Zły wykładnik ${k}`)
  return rat(1, 1n << BigInt(k))
}

export function formatRat(a: Rat): string {
  if (a.d === 1n) return a.n.toString()
  return `${a.n.toString()}/${a.d.toString()}`
}

export function compareLabel(a: Rat, b: Rat): '<' | '=' | '>' {
  const c = cmp(a, b)
  if (c < 0) return '<'
  if (c > 0) return '>'
  return '='
}

/**
 * Jedyny most do współrzędnej Three.js.
 * To wartość ułamka, nie długość dobrana na oko.
 */
export function toNumber(a: Rat): number {
  return Number(a.n) / Number(a.d)
}
