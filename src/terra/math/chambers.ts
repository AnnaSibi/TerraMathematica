// SPDX-FileCopyrightText: 2026 Politechnika Warszawska
// SPDX-License-Identifier: AGPL-3.0-only

import { TERRA_CHAPTERS } from '../chapters'
import { add, cmp, div, mul, ONE, rat, sub, toNumber, TWO, ZERO, type Rat } from './rational'

/**
 * Korytarz Granic. Słupek n stoi (n−1)·40 cm w głąb.
 * Lina wisi na wysokości oczu. Wysokość słupka to (aₙ − g) razy skala ściany.
 * W tunelu jest tylko słupek z |aₙ − g| < ε. Równość zostaje na szkle.
 */
export const POST_SPACING = 0.4
export const ROPE_Y = 1.6

export type ChamberId = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9
export type StoryChapter = 1 | 2 | 3 | 4 | 5
export type PostTone = 'inside' | 'outside' | 'stone' | 'gold' | 'above'

export type RoleTask = {
  role: 'Iwo' | 'Maria' | 'Jan'
  level: string
  text: string
}

export type ChamberInfo = {
  id: ChamberId
  name: string
  chapter: StoryChapter
  euclid: string
  tasks: readonly [RoleTask, RoleTask, RoleTask]
}

export type VisualPost = {
  n: number
  z: number
  /** Metry od podstawy (podłoga albo lina), przed lupą. */
  offset: number
  tone: PostTone
  onGlass: boolean
  label?: string
  color?: string
}

export type RowGuide = {
  offset: number
  label: string
}

export type VisualRow = {
  id: string
  title: string
  note: string
  x: number
  baseline: 'floor' | 'rope'
  magnify: boolean
  posts: VisualPost[]
  /** Promień tunelu w metrach, przed lupą. null, gdy ściana nie ma ε. */
  tunnel: number | null
  gateN: number | null
  gateLabel: string | null
  guides: RowGuide[]
  plaque: string | null
}

export type HelixBead = {
  n: number
  z: number
  x: number
  y: number
  tone: 'unit' | 'inside' | 'outside'
  onGlass: boolean
}

export type HelixArm = {
  id: string
  title: string
  note: string
  originX: number
  beads: HelixBead[]
  /** Promień walca w metrach. null, gdy walca nie ma. */
  cylinder: number | null
  gateN: number | null
}

export type RadiusInset = {
  title: string
  note: string
  glass: number
  beads: { n: number; radius: number; inside: boolean; onGlass: boolean }[]
}

export type DialSketch = {
  teeth: number
  step: number
  visit: number[]
  returnSteps: number
}

export type ChamberSketch = {
  info: ChamberInfo
  rows: VisualRow[]
  helices: HelixArm[]
  inset: RadiusInset | null
  dial: DialSketch | null
}

const INSIDE_PLAQUE = 'i tak dalej — wszystkie w tunelu'

function ipow(base: bigint, exp: number): bigint {
  if (!Number.isInteger(exp) || exp < 0) throw new Error('wykładnik')
  let result = 1n
  let factor = base
  let left = exp
  while (left > 0) {
    if (left % 2 === 1) result *= factor
    factor *= factor
    left = Math.floor(left / 2)
  }
  return result
}

function zOf(n: number): number {
  return (n - 1) * POST_SPACING
}

function meters(value: Rat, scale: Rat): number {
  return toNumber(mul(value, scale))
}

function noteScale(scale: Rat, what: string, rope: boolean): string {
  const text = formatScale(toNumber(scale))
  const lupa = rope ? ' Lupa rozciąga tylko pion.' : ''
  return `Skala ${text} m na jednostkę (${what}).${lupa}`
}

function formatScale(value: number): string {
  if (Number.isInteger(value)) return String(value)
  return value.toFixed(2).replace(/0+$/, '').replace(/\.$/, '').replace('.', ',')
}

export function isChamberId(id: number): id is ChamberId {
  return Number.isInteger(id) && id >= 1 && id <= 9
}

export function wzorLeft(n: number): number {
  return 3 * n - 1
}

export function wzorRight(n: number): number {
  return 2 ** (n - 1)
}

export function wzorFirstRightTaller(): number {
  for (let n = 1; n <= 16; n++) {
    if (wzorRight(n) > wzorLeft(n)) return n
  }
  throw new Error('brak n')
}

/** aₙ = 3 + (a₁ − 3)·2^(n−1). Dla a₁ = 5 jest aₙ = 2ⁿ + 3. */
export function wzorTerm(n: number, a1: number): Rat {
  if (!Number.isInteger(n) || n < 1) throw new Error('n')
  return add(rat(3), mul(rat(a1 - 3), rat(1n << BigInt(n - 1))))
}

export function wzorSmallestAbove(a1: number, limit: number): number {
  for (let n = 1; n <= 40; n++) {
    if (cmp(wzorTerm(n, a1), rat(limit)) > 0) return n
  }
  throw new Error('brak n')
}

export function wzorDivisibleBy7(n: number): boolean {
  let power = 1n
  for (let i = 0; i < n; i++) power = (power * 2n) % 7n
  return (power + 3n) % 7n === 0n
}

export function wzorDivisibleCount(limit: number): number {
  let count = 0
  for (let n = 1; n <= limit; n++) if (wzorDivisibleBy7(n)) count += 1
  return count
}

/** Nieparzyste n = 2m−1 mają wysokość m+1, parzyste n = 2m mają m+3. */
export function wiezaHeight(n: number): number {
  if (!Number.isInteger(n) || n < 1) throw new Error('n')
  if (n % 2 === 1) return (n + 1) / 2 + 1
  return n / 2 + 3
}

export function wiezaDrops(count = 10): number {
  let drops = 0
  for (let n = 1; n < count; n++) {
    if (wiezaHeight(n + 1) < wiezaHeight(n)) drops += 1
  }
  return drops
}

export function wiezaA(n: number, k1: number): Rat {
  return rat(k1 * n + 1, n + 2)
}

export function wiezaCountBelow(k1: number): number {
  const threshold = sub(rat(k1), rat(1, 2))
  let count = 0
  for (let n = 1; n <= 80; n++) {
    if (cmp(wiezaA(n, k1), threshold) < 0) count += 1
    else break
  }
  return count
}

export function wiezaD(n: number, k2: number): Rat {
  return rat(n, n * n + k2 * k2)
}

export function wiezaSupInverse(k2: number): number {
  let best = wiezaD(1, k2)
  const limit = Math.max(k2 * k2, 2)
  for (let n = 2; n <= limit; n++) {
    const value = wiezaD(n, k2)
    if (cmp(value, best) > 0) best = value
  }
  const inverse = div(ONE, best)
  if (inverse.d !== 1n) throw new Error('1/sup nie jest całkowite')
  return Number(inverse.n)
}

export function wiezaArgmax(k2: number): number {
  let bestN = 1
  let best = wiezaD(1, k2)
  const limit = Math.max(k2 * k2, 2)
  for (let n = 2; n <= limit; n++) {
    const value = wiezaD(n, k2)
    if (cmp(value, best) > 0) {
      best = value
      bestN = n
    }
  }
  return bestN
}

export function bramaIwoHeight(n: number): Rat {
  if (!Number.isInteger(n) || n < 1) throw new Error('n')
  return rat(16, 1n << BigInt(n - 1))
}

export function bramaIwoGate(glass = rat(1), count = 8): number {
  for (let gate = 1; gate <= count; gate++) {
    let open = true
    for (let n = gate; n <= count; n++) {
      if (cmp(bramaIwoHeight(n), glass) >= 0) open = false
    }
    if (open) return gate
  }
  throw new Error('brak bramy')
}

export function bramaMariaDelta(n: number): Rat {
  return rat(1, n + 1)
}

export function bramaMariaGate(eps: Rat): number {
  for (let n = 1; n <= 10000; n++) {
    if (cmp(bramaMariaDelta(n), eps) < 0) return n
  }
  throw new Error('brak N')
}

/**
 * aₙ = √(n² + k n) − n, g = k/2, aₙ < g.
 * g − aₙ < ε ⇔ n·2ε > (g − ε)², gdy 0 < ε < g.
 * Obie strony nierówności przed podniesieniem do kwadratu są dodatnie.
 */
export function rootInside(n: number, k: number, eps: Rat): boolean {
  const g = rat(k, 2)
  const margin = sub(g, eps)
  if (cmp(margin, ZERO) <= 0) return cmp(eps, ZERO) > 0
  const coef = sub(rat(k), mul(TWO, margin))
  if (cmp(coef, ZERO) <= 0) return false
  return cmp(mul(rat(n), coef), mul(margin, margin)) > 0
}

export function bramaJanGate(k: number, eps = rat(1, 4)): number {
  for (let n = 1; n <= 4000; n++) {
    if (rootInside(n, k, eps)) return n
  }
  throw new Error('brak N')
}

export function ucieczkaOdd(n: number): number {
  return 2 * n - 1
}

export function ucieczkaFirstAbove(ceiling = 20): number {
  for (let n = 1; n <= 100; n++) {
    if (ucieczkaOdd(n) > ceiling) return n
  }
  throw new Error('brak n')
}

export function ucieczkaB(n: number, k1: number): number {
  return n * n - k1 * n + 30
}

/** Najmniejsze N takie, że dla każdego n ≥ N jest bₙ > sufit. Od n > (k₁−1)/2 ciąg rośnie. */
export function ucieczkaCeilingGate(k1: number, ceiling = 100): number {
  const increasingFrom = Math.floor((k1 - 1) / 2) + 1
  for (let gate = 1; gate <= increasingFrom; gate++) {
    let open = ucieczkaB(increasingFrom, k1) > ceiling
    for (let n = gate; n <= increasingFrom; n++) {
      if (ucieczkaB(n, k1) <= ceiling) open = false
    }
    if (open) return gate
  }
  for (let n = increasingFrom; n <= 5000; n++) {
    if (ucieczkaB(n, k1) > ceiling) return n
  }
  throw new Error('brak N')
}

export function ucieczkaAbs(n: number, k2: number): Rat {
  return rat(n, n + k2)
}

/** |cₙ| > 9/10 ⇔ n > 9 k₂. Najmniejsze takie N, od którego warunek zostaje, to 9 k₂ + 1. */
export function ucieczkaEscape(k2: number): number {
  return 9 * k2 + 1
}

export const STRAZ_UPPER = [14, 12, 10, 9, 8] as const
export const STRAZ_LOWER = [0, 4, 6, 7, 8] as const

export function strazPlaces(post = 2): number {
  return STRAZ_UPPER[post - 1] - STRAZ_LOWER[post - 1] + 1
}

export function strazLimProduct(k1: number): number {
  return k1 * 2
}

/** xₙ = (kⁿ + (k−1)ⁿ)^(1/n). Pozycja na ścianie, nie rozstrzyga koloru. */
export function strazTerm(n: number, k: number): number {
  const ratio = (k - 1) / k
  return k * (1 + ratio ** n) ** (1 / n)
}

/** 1000ⁿ (kⁿ + (k−1)ⁿ) < 1001ⁿ kⁿ. */
export function strazFlags(k: number, max: number): { gate: number; inside: boolean[] } {
  const inside = [false]
  let gate = 0
  let thousand = 1n
  let thousandOne = 1n
  let high = 1n
  let low = 1n
  const upper = BigInt(k)
  const lower = upper - 1n
  for (let n = 1; n <= max; n++) {
    thousand *= 1000n
    thousandOne *= 1001n
    high *= upper
    low *= lower
    const ok = thousand * (high + low) < thousandOne * high
    inside.push(ok)
    if (ok && gate === 0) gate = n
  }
  if (gate === 0) throw new Error('brak N')
  return { gate, inside }
}

export function ePaintTurns(cells = 64): number {
  if (!Number.isInteger(cells) || cells < 2 || cells & (cells - 1)) throw new Error('kratki')
  let white = cells
  let turns = 0
  while (white > 1) {
    white /= 2
    turns += 1
  }
  return turns
}

export function ePainted(turn: number, cells = 64): number {
  return cells - cells / 2 ** turn
}

export function heronStep(x: Rat, area: Rat): Rat {
  return div(add(x, div(area, x)), TWO)
}

/** x₃² − pole = 1/K₂. Zwraca K₂. */
export function heronErrorDenom(area: number): number {
  let x = rat(2)
  const field = rat(area)
  x = heronStep(x, field)
  x = heronStep(x, field)
  const error = sub(mul(x, x), field)
  if (error.n !== 1n || error.d > BigInt(Number.MAX_SAFE_INTEGER)) throw new Error('K2')
  return Number(error.d)
}

export function eLower(n: number): number {
  return ((n + 1) / n) ** n
}

export function eUpper(n: number): number {
  return ((n + 1) / n) ** (n + 1)
}

/** bₙ − aₙ = aₙ/n < 4/K₂ ⇔ K₂·(n+1)ⁿ < 4·n^(n+1). */
export function eGapInside(n: number, k2: number): boolean {
  const left = BigInt(k2) * ipow(BigInt(n + 1), n)
  const right = 4n * ipow(BigInt(n), n + 1)
  return left < right
}

export function eFirstGap(k2: number): number {
  const hi = 400
  if (!eGapInside(hi, k2)) throw new Error('brak N')
  let lo = 1
  let right = hi
  while (lo < right) {
    const mid = Math.floor((lo + right) / 2)
    if (eGapInside(mid, k2)) right = mid
    else lo = mid + 1
  }
  return lo
}

export function echoHomes(): { red: number; blue: number; gap: number } {
  const redLast = 3
  const blueLast = 8
  const tail = 1
  const red = redLast - tail
  const blue = blueLast + tail
  return { red, blue, gap: blue - red }
}

export function echoA(n: number, k1: number): Rat {
  if (n % 2 === 0) return add(rat(k1), rat(1, n))
  return rat(1, n)
}

export function echoCountAbove(k1: number): number {
  const threshold = add(rat(k1), rat(1, 2 * k1))
  let count = 0
  for (let n = 1; n <= 2 * k1; n++) {
    if (cmp(echoA(n, k1), threshold) > 0) count += 1
  }
  return count
}

export function echoSquareResidue(n: number, modulus: number): number {
  return (n * n) % modulus
}

export function echoResidues(modulus: number): number[] {
  const found = new Set<number>()
  for (let n = 1; n <= modulus; n++) found.add(echoSquareResidue(n, modulus))
  return [...found].sort((left, right) => left - right)
}

export function echoResidueSum(modulus: number): number {
  return echoResidues(modulus).reduce((sum, residue) => sum + residue, 0)
}

export function echoTerm(n: number, modulus: number): Rat {
  return add(rat(echoSquareResidue(n, modulus)), rat(1, n))
}

export const WIADRO_CUPS = [12, 6, 4, 3] as const

export function wiadraPartial(cups: number): number {
  let sum = 0
  for (let i = 0; i < cups; i++) sum += WIADRO_CUPS[i]
  return sum
}

export function wiadraFirstOver(limit = 24): number {
  let sum = 0
  for (let i = 0; i < WIADRO_CUPS.length; i++) {
    sum += WIADRO_CUPS[i]
    if (sum > limit) return i + 1
  }
  throw new Error('brak kubka')
}

export function geometricTerm(k: number, k1: number): Rat {
  return rat(k1 - 1, ipow(BigInt(k1), k))
}

export function geometricPartial(n: number, k1: number): Rat {
  return sub(ONE, rat(1, ipow(BigInt(k1), n)))
}

export function geometricRemainder(n: number, k1: number): Rat {
  return rat(1, ipow(BigInt(k1), n))
}

export function wiadraMariaN(k1: number): number {
  let power = 1n
  const base = BigInt(k1)
  for (let n = 1; n <= 30; n++) {
    power *= base
    if (power > 1000n) return n
  }
  throw new Error('brak n')
}

export function harmonicGreaterThan(n: number, whole: number): boolean {
  let sum = ZERO
  const goal = rat(whole)
  for (let k = 1; k <= n; k++) sum = add(sum, rat(1, k))
  return cmp(sum, goal) > 0
}

export function firstHarmonicAbove(whole: number): number {
  let sum = ZERO
  const goal = rat(whole)
  for (let n = 1; n <= 400; n++) {
    sum = add(sum, rat(1, n))
    if (cmp(sum, goal) > 0) return n
  }
  throw new Error('brak n')
}

export function harmonicValue(n: number): number {
  let sum = 0
  for (let k = 1; k <= n; k++) sum += 1 / k
  return sum
}

export function spiralReturn(teeth = 8, step = 3): number {
  let position = 0
  for (let k = 1; k <= teeth * Math.max(step, 1); k++) {
    position = (position + step) % teeth
    if (position === 0) return k
  }
  throw new Error('brak powrotu')
}

export function mariaPoint(n: number, start: number): { x: Rat; y: Rat; d2: Rat } {
  let x = rat(start)
  let y = ZERO
  for (let i = 0; i < n; i++) {
    const nextX = div(sub(x, y), TWO)
    const nextY = div(add(x, y), TWO)
    x = nextX
    y = nextY
  }
  return { x, y, d2: add(mul(x, x), mul(y, y)) }
}

export function mariaFirstInside(start: number, radius = rat(1, 2)): number {
  const glass = mul(radius, radius)
  for (let n = 0; n <= 64; n++) {
    if (cmp(mariaPoint(n, start).d2, glass) < 0) return n
  }
  throw new Error('brak n')
}

export function pow3plus4i(n: number): { re: bigint; im: bigint } {
  let re = 1n
  let im = 0n
  for (let k = 0; k < n; k++) {
    const nextRe = 3n * re - 4n * im
    const nextIm = 4n * re + 3n * im
    re = nextRe
    im = nextIm
  }
  return { re, im }
}

/** |(3+4i)/m|ⁿ < 1/1000 ⇔ 1000·5ⁿ < mⁿ. */
export function spiralModulusInside(n: number, denominator: number): boolean {
  return 1000n * ipow(5n, n) < ipow(BigInt(denominator), n)
}

export function spiralFirstInside(denominator: number): number {
  for (let n = 1; n <= 40; n++) {
    if (spiralModulusInside(n, denominator)) return n
  }
  throw new Error('brak N')
}

const codeCache = new Map<ChamberId, readonly [number, number, number]>()

function computeCode(id: ChamberId): readonly [number, number, number] {
  switch (id) {
    case 1: {
      const k1 = wzorFirstRightTaller()
      const k2 = wzorSmallestAbove(k1, 1000)
      const k3 = wzorDivisibleCount(10 * k2)
      return [k1, k2, k3]
    }
    case 2: {
      const k1 = wiezaDrops(10)
      const k2 = wiezaCountBelow(k1)
      const k3 = wiezaSupInverse(k2)
      return [k1, k2, k3]
    }
    case 3: {
      const k1 = bramaIwoGate()
      const k2 = bramaMariaGate(rat(1, k1 * k1))
      const k3 = bramaJanGate(k2)
      return [k1, k2, k3]
    }
    case 4: {
      const k1 = ucieczkaFirstAbove(20)
      const k2 = ucieczkaCeilingGate(k1, 100)
      const k3 = ucieczkaEscape(k2)
      return [k1, k2, k3]
    }
    case 5: {
      const k1 = strazPlaces(2)
      const k2 = strazLimProduct(k1)
      const k3 = strazFlags(k2, 80).gate
      return [k1, k2, k3]
    }
    case 6: {
      const k1 = ePaintTurns(64)
      const k2 = heronErrorDenom(k1)
      const k3 = eFirstGap(k2)
      return [k1, k2, k3]
    }
    case 7: {
      const k1 = echoHomes().gap
      const k2 = echoCountAbove(k1)
      const k3 = echoResidueSum(k2)
      return [k1, k2, k3]
    }
    case 8: {
      const k1 = wiadraFirstOver(24)
      const k2 = wiadraMariaN(k1)
      const k3 = firstHarmonicAbove(k2)
      return [k1, k2, k3]
    }
    case 9: {
      const k1 = spiralReturn(8, 3)
      const k2 = mariaFirstInside(k1)
      const k3 = spiralFirstInside(k2)
      return [k1, k2, k3]
    }
    default: {
      const unreachable: never = id
      return unreachable
    }
  }
}

export function chamberCode(id: ChamberId): readonly [number, number, number] {
  const cached = codeCache.get(id)
  if (cached) return cached
  const code = computeCode(id)
  codeCache.set(id, code)
  return code
}

const INFO: Record<ChamberId, ChamberInfo> = {
  1: {
    id: 1,
    name: 'Komnata Wzorów',
    chapter: 2,
    euclid: 'Ciąg to kolejka liczb, w której każda ma swój numer. Lewa ściana dokłada po trzy klocki. Prawa podwaja.',
    tasks: [
      {
        role: 'Iwo',
        level: 'podstawówka',
        text: 'Lewa wieża: 2, 5, 8, 11, … (za każdym razem 3 klocki). Prawa: 1, 2, 4, 8, … (za każdym razem dwa razy więcej). Przy którym numerze prawa jest pierwszy raz wyższa? To K₁.',
      },
      {
        role: 'Maria',
        level: 'liceum',
        text: 'a₁ = K₁, aₙ₊₁ = 2·aₙ − 3. Znajdź najmniejsze n, dla którego aₙ > 1000. To K₂.',
      },
      {
        role: 'Jan',
        level: 'studia',
        text: 'aₙ = 2ⁿ + 3. Ile spośród wyrazów a₁, …, a_{10·K₂} dzieli się przez 7? To K₃.',
      },
    ],
  },
  2: {
    id: 2,
    name: 'Komnata Wież',
    chapter: 2,
    euclid: 'Ciąg może iść w górę, a mimo to od czasu do czasu się potknąć. I może rosnąć zawsze, a mimo to nigdy nie dotknąć sufitu.',
    tasks: [
      {
        role: 'Iwo',
        level: 'podstawówka',
        text: 'Wysokości: 2, 4, 3, 5, 4, 6, 5, 7, 6, 8. Ile razy następna wieża jest niższa od tej, przy której stoisz? To K₁.',
      },
      {
        role: 'Maria',
        level: 'liceum',
        text: 'aₙ = (K₁·n + 1)/(n + 2). Ile wyrazów jest mniejszych niż K₁ − 1/2? To K₂. Próg równy kresowi się nie liczy.',
      },
      {
        role: 'Jan',
        level: 'studia',
        text: 'dₙ = n / (n² + K₂²). K₃ = 1 / sup dₙ.',
      },
    ],
  },
  3: {
    id: 3,
    name: 'Komnata Bramy',
    chapter: 1,
    euclid: 'Dla każdego tunelu, choćby najwęższego, jest brama, za którą wszystkie słupki są w środku. Słupek na szkle jeszcze nie wszedł.',
    tasks: [
      {
        role: 'Iwo',
        level: 'podstawówka',
        text: 'Wysokości nad liną: 16, 8, 4, 2, 1, pół, ćwierć, jedna ósma. Szkło jest na wysokości 1. Od którego numeru wszystkie słupki są niższe od szkła? To K₁.',
      },
      {
        role: 'Maria',
        level: 'liceum',
        text: 'aₙ = (5n + 6)/(n + 1), ε = 1/K₁². Najmniejsze N takie, że dla każdego n ≥ N jest |aₙ − g| < ε. To K₂.',
      },
      {
        role: 'Jan',
        level: 'studia',
        text: 'aₙ = √(n² + K₂·n) − n, ε = 1/4. Najmniejsze N takie, że dla każdego n ≥ N jest |aₙ − g| < ε. To K₃.',
      },
    ],
  },
  4: {
    id: 4,
    name: 'Komnata Ucieczek',
    chapter: 2,
    euclid: 'Można uciekać w górę bez końca. Można też skakać tam i z powrotem i nigdy się nie uspokoić.',
    tasks: [
      {
        role: 'Iwo',
        level: 'podstawówka',
        text: 'Lewa ściana: 1, 3, 5, 7, … Sufit na wysokości 20. Który pierwszy słupek jest wyższy niż sufit? To K₁.',
      },
      {
        role: 'Maria',
        level: 'liceum',
        text: 'bₙ = n² − K₁·n + 30. Najmniejsze N takie, że dla każdego n ≥ N jest bₙ > 100. To K₂.',
      },
      {
        role: 'Jan',
        level: 'studia',
        text: 'cₙ = (−1)ⁿ · n / (n + K₂). Najmniejsze N takie, że dla każdego n ≥ N jest |cₙ| > 9/10. To K₃.',
      },
    ],
  },
  5: {
    id: 5,
    name: 'Komnata Strażników',
    chapter: 3,
    euclid: 'Jeśli obaj strażnicy idą do tej samej liny, ślimak, który jest zawsze między nimi, też musi iść do tej liny.',
    tasks: [
      {
        role: 'Iwo',
        level: 'podstawówka',
        text: 'Górny strażnik: 14, 12, 10, 9, 8. Dolny: 0, 4, 6, 7, 8. Przy słupku 2 ile jest całych wysokości od dolnego do górnego, razem z nimi? To K₁.',
      },
      {
        role: 'Maria',
        level: 'liceum',
        text: 'aₙ = (K₁·n² − 3n)/(n² + 5), bₙ = (2n + 1)/n. K₂ = lim (aₙ·bₙ).',
      },
      {
        role: 'Jan',
        level: 'studia',
        text: 'xₙ = (K₂ⁿ + (K₂ − 1)ⁿ)^(1/n). Najmniejsze N takie, że dla każdego n ≥ N jest xₙ < K₂·(1 + 1/1000). To K₃.',
      },
    ],
  },
  6: {
    id: 6,
    name: 'Komnata Liczby e',
    chapter: 3,
    euclid: 'Jeśli coś zawsze rośnie, a nad sobą ma sufit, którego nie przebije, to musi się do czegoś zbliżać.',
    tasks: [
      {
        role: 'Iwo',
        level: 'podstawówka',
        text: 'Kafel ma 64 białe kratki. W każdej turze pomaluj połowę białych. Po ilu turach zostanie dokładnie jedna? To K₁.',
      },
      {
        role: 'Maria',
        level: 'liceum',
        text: 'Szukamy √K₁. x₁ = 2, xₙ₊₁ = (xₙ + K₁/xₙ)/2. Zapisz x₃² − K₁ jako 1/K₂.',
      },
      {
        role: 'Jan',
        level: 'studia',
        text: 'aₙ = (1 + 1/n)ⁿ rośnie, bₙ = (1 + 1/n)ⁿ⁺¹ maleje, ε = 4/K₂. Najmniejsze n, dla którego bₙ − aₙ < ε. To K₃.',
      },
    ],
  },
  7: {
    id: 7,
    name: 'Komnata Echa',
    chapter: 4,
    euclid: 'Ciąg może nie mieć jednej liny, a mimo to mieć kilka miejsc, do których ciągle wraca.',
    tasks: [
      {
        role: 'Iwo',
        level: 'podstawówka',
        text: 'Czerwone: 10, 6, 4, 3, skoki 4, potem 2, potem 1, a dalej połowy poprzedniego. Niebieskie: 1, 5, 7, 8, takie same skoki w górę. Ile kratek dzieli domy obu rodzin? To K₁.',
      },
      {
        role: 'Maria',
        level: 'liceum',
        text: 'Parzyste aₙ = K₁ + 1/n, nieparzyste aₙ = 1/n. Ile wyrazów jest większych niż K₁ + 1/(2·K₁)? To K₂.',
      },
      {
        role: 'Jan',
        level: 'studia',
        text: 'xₙ = (n² mod K₂) + 1/n. K₃ to suma wszystkich punktów skupienia.',
      },
    ],
  },
  8: {
    id: 8,
    name: 'Komnata Wiader',
    chapter: 2,
    euclid: 'Dodawanie nieskończenie wielu liczb to ciąg sum. To, że kubki maleją, jeszcze nic nie gwarantuje.',
    tasks: [
      {
        role: 'Iwo',
        level: 'podstawówka',
        text: 'Wiadro mieści 12 kostek. Kubki: 12, 6, 4, 3. Po którym kubku suma jest większa niż dwa wiadra, czyli 24 kostki? To K₁.',
      },
      {
        role: 'Maria',
        level: 'liceum',
        text: 'Kubek numer k ma (K₁ − 1)/K₁ᵏ wiadra. Najmniejsze n, dla którego do pełnego wiadra brakuje mniej niż 1/1000. To K₂.',
      },
      {
        role: 'Jan',
        level: 'studia',
        text: 'Hₙ = 1 + 1/2 + … + 1/n. Najmniejsze n, dla którego Hₙ > K₂. To K₃.',
      },
    ],
  },
  9: {
    id: 9,
    name: 'Komnata Spirali',
    chapter: 5,
    euclid: 'Gdy długość strzałki zostaje równa 1, koralik krąży po walcu. Gdy długość jest mniejsza od 1, spirala zwija się do liny.',
    tasks: [
      {
        role: 'Iwo',
        level: 'podstawówka',
        text: 'Tarcza ma 8 ząbków. Jeden krok to obrót o 3 ząbki. Po ilu krokach koralik pierwszy raz wraca na złoty ząbek? To K₁.',
      },
      {
        role: 'Maria',
        level: 'liceum',
        text: 'P₀ = (K₁, 0). Ruch: (x, y) przechodzi w ((x − y)/2, (x + y)/2). Po ilu ruchach odległość od liny jest pierwszy raz mniejsza niż 1/2? To K₂.',
      },
      {
        role: 'Jan',
        level: 'studia',
        text: 'w = (3 + 4i)/K₂. Najmniejsze N takie, że dla każdego n ≥ N jest |wⁿ| < 1/1000. To K₃. Obok helisa |z| = 1 dla z = (3 + 4i)/5 zostaje na walcu.',
      },
    ],
  },
}

export function chamberInfo(id: ChamberId): ChamberInfo {
  return INFO[id]
}

export const CHAMBER_MENU: readonly { chapter: StoryChapter; title: string; ids: readonly ChamberId[] }[] = [
  { chapter: 1, title: TERRA_CHAPTERS[0].title, ids: [3] },
  { chapter: 2, title: TERRA_CHAPTERS[1].title, ids: [1, 2, 4, 8] },
  { chapter: 3, title: TERRA_CHAPTERS[2].title, ids: [5, 6] },
  { chapter: 4, title: TERRA_CHAPTERS[3].title, ids: [7] },
  { chapter: 5, title: TERRA_CHAPTERS[4].title, ids: [9] },
]

function post(n: number, offset: number, tone: PostTone, onGlass: boolean, label?: string, color?: string): VisualPost {
  return { n, z: zOf(n), offset, tone, onGlass, label, color }
}

function sparseLabel(n: number, extra: number[], every: number): string | undefined {
  if (extra.includes(n) || n % every === 0 || n === 1) return String(n)
  return undefined
}

function buildSketch(id: ChamberId): ChamberSketch {
  const info = INFO[id]
  const [k1, k2, k3] = chamberCode(id)
  switch (id) {
    case 1:
      return { info, helices: [], inset: null, dial: null, rows: wzorRows(k1) }
    case 2:
      return { info, helices: [], inset: null, dial: null, rows: wiezaRows(k1, k2) }
    case 3:
      return { info, helices: [], inset: null, dial: null, rows: bramaRows(k1, k2) }
    case 4:
      return { info, helices: [], inset: null, dial: null, rows: ucieczkaRows(k1, k2, k3) }
    case 5:
      return { info, helices: [], inset: null, dial: null, rows: strazRows(k2, k3) }
    case 6:
      return { info, helices: [], inset: null, dial: null, rows: eulerRows(k3) }
    case 7:
      return { info, helices: [], inset: null, dial: null, rows: echoRows(k1, k2) }
    case 8:
      return { info, helices: [], inset: null, dial: null, rows: wiadraRows(k1, k2, k3) }
    case 9:
      return spiralSketch(info, k1, k2, k3)
    default: {
      const unreachable: never = id
      return unreachable
    }
  }
}

function wzorRows(k1: number): VisualRow[] {
  const scale = rat(3, 50)
  const count = 8
  const side = (name: string, x: number, value: (n: number) => number): VisualRow => ({
    id: name,
    title: name === 'wzor-lewa' ? 'lewa: 2, 5, 8, 11, …' : 'prawa: 1, 2, 4, 8, …',
    note: noteScale(scale, 'liczba klocków', false),
    x,
    baseline: 'floor',
    magnify: false,
    tunnel: null,
    gateN: null,
    gateLabel: null,
    guides: [],
    plaque: null,
    posts: Array.from({ length: count }, (_, index) => {
      const n = index + 1
      const height = value(n)
      return post(n, meters(rat(height), scale), n === k1 ? 'gold' : 'stone', false, `${n}: ${height}`)
    }),
  })
  return [side('wzor-lewa', -0.7, wzorLeft), side('wzor-prawa', 0.7, wzorRight)]
}

function wiezaRows(k1: number, k2: number): VisualRow[] {
  const block = rat(3, 25)
  const approach = rat(9, 20)
  const hump = rat(k2 * 2)
  const threshold = sub(rat(k1), rat(1, 2))
  const limit = rat(k1)
  const best = wiezaArgmax(k2)
  const iwo: VisualRow = {
    id: 'wieza-iwo',
    title: 'wieże Iwa',
    note: noteScale(block, 'klocek', false),
    x: -1.35,
    baseline: 'floor',
    magnify: false,
    tunnel: null,
    gateN: null,
    gateLabel: null,
    guides: [],
    plaque: null,
    posts: Array.from({ length: 10 }, (_, index) => {
      const n = index + 1
      const height = wiezaHeight(n)
      const drop = n < 10 && wiezaHeight(n + 1) < height
      return post(n, meters(rat(height), block), 'stone', false, drop ? `${n}: ${height} ↓` : `${n}: ${height}`)
    }),
  }
  const maria: VisualRow = {
    id: 'wieza-maria',
    title: 'aₙ = (K₁ n + 1)/(n + 2)',
    note: `${noteScale(approach, 'aₙ − K₁', true)} Lina to kres górny ${k1}.`,
    x: 0,
    baseline: 'rope',
    magnify: true,
    tunnel: null,
    gateN: null,
    gateLabel: null,
    guides: [{ offset: meters(sub(threshold, limit), approach), label: 'próg K₁ − 1/2' }],
    plaque: 'i tak dalej — słupki rosną i nie dotykają liny',
    posts: Array.from({ length: 16 }, (_, index) => {
      const n = index + 1
      const value = wiezaA(n, k1)
      const compare = cmp(value, threshold)
      return post(
        n,
        meters(sub(value, limit), approach),
        compare < 0 ? 'inside' : 'outside',
        compare === 0,
        n <= 14 ? `${n}` : undefined,
      )
    }),
  }
  const jan: VisualRow = {
    id: 'wieza-jan',
    title: 'dₙ = n / (n² + K₂²)',
    note: noteScale(hump, 'dₙ', false),
    x: 1.35,
    baseline: 'floor',
    magnify: false,
    tunnel: null,
    gateN: null,
    gateLabel: null,
    guides: [],
    plaque: null,
    posts: Array.from({ length: best + 10 }, (_, index) => {
      const n = index + 1
      return post(n, meters(mul(wiezaD(n, k2), hump), ONE), n === best ? 'gold' : 'stone', false, n === best ? `${n} max` : undefined)
    }),
  }
  return [iwo, maria, jan]
}

function bramaRows(k1: number, k2: number): VisualRow[] {
  const iwoScale = rat(3, 25)
  const mariaScale = rat(2)
  const glass = rat(1)
  const eps = rat(1, k1 * k1)
  const iwo: VisualRow = {
    id: 'brama-iwo',
    title: 'słupki Iwa',
    note: `${noteScale(iwoScale, 'klocek nad liną', true)} Szkło na wysokości 1.`,
    x: -0.85,
    baseline: 'rope',
    magnify: true,
    tunnel: meters(glass, iwoScale),
    gateN: k1,
    gateLabel: `brama ${k1}`,
    guides: [],
    plaque: INSIDE_PLAQUE,
    posts: Array.from({ length: 8 }, (_, index) => {
      const n = index + 1
      const height = bramaIwoHeight(n)
      const compare = cmp(height, glass)
      return post(n, meters(height, iwoScale), compare < 0 ? 'inside' : 'outside', compare === 0, String(n))
    }),
  }
  const maria: VisualRow = {
    id: 'brama-maria',
    title: 'aₙ − 5 = 1/(n + 1)',
    note: `${noteScale(mariaScale, 'aₙ − 5', true)} ε = 1/${k1 * k1}.`,
    x: 0.85,
    baseline: 'rope',
    magnify: true,
    tunnel: meters(eps, mariaScale),
    gateN: k2,
    gateLabel: `brama ${k2}`,
    guides: [],
    plaque: INSIDE_PLAQUE,
    posts: Array.from({ length: 48 }, (_, index) => {
      const n = index + 1
      const delta = bramaMariaDelta(n)
      const compare = cmp(delta, eps)
      const show = n === k2 || n === k2 - 1 || n % 6 === 0 || n <= 4
      return post(n, meters(delta, mariaScale), compare < 0 ? 'inside' : 'outside', compare === 0, show ? String(n) : undefined)
    }),
  }
  return [iwo, maria]
}

function ucieczkaRows(k1: number, k2: number, k3: number): VisualRow[] {
  const oddScale = rat(3, 50)
  const jumpScale = rat(11, 10)
  const eps = rat(9, 10)
  const left: VisualRow = {
    id: 'ucieczka-sufit',
    title: '1, 3, 5, 7, …',
    note: `${noteScale(oddScale, 'klocek', false)} Sufit 20.`,
    x: -0.9,
    baseline: 'floor',
    magnify: false,
    tunnel: null,
    gateN: k1,
    gateLabel: `przebicie ${k1}`,
    guides: [{ offset: meters(rat(20), oddScale), label: 'sufit 20' }],
    plaque: 'i tak dalej — słupki uciekają nad sufit',
    posts: Array.from({ length: 14 }, (_, index) => {
      const n = index + 1
      const height = ucieczkaOdd(n)
      return post(n, meters(rat(height), oddScale), height > 20 ? 'above' : 'stone', height === 20, String(n))
    }),
  }
  const right: VisualRow = {
    id: 'ucieczka-skok',
    title: 'cₙ = (−1)ⁿ n / (n + K₂)',
    note: `${noteScale(jumpScale, 'cₙ', true)} Tunel 9/10 wokół zera. Bramy zbieżności nie ma.`,
    x: 0.9,
    baseline: 'rope',
    magnify: true,
    tunnel: meters(eps, jumpScale),
    gateN: k3,
    gateLabel: `poza tunelem od ${k3}`,
    guides: [],
    plaque: 'i tak dalej — słupki zostają poza tunelem',
    posts: Array.from({ length: k3 + 8 }, (_, index) => {
      const n = index + 1
      const abs = ucieczkaAbs(n, k2)
      const compare = cmp(abs, eps)
      const sign = n % 2 === 0 ? 1 : -1
      const show = sparseLabel(n, [k3 - 1, k3], 20)
      return post(n, sign * meters(abs, jumpScale), compare < 0 ? 'inside' : 'outside', compare === 0, show)
    }),
  }
  return [left, right]
}

function strazRows(k2: number, k3: number): VisualRow[] {
  const block = rat(2, 25)
  const scale = 0.1
  const flags = strazFlags(k2, 60)
  const pair = (name: string, x: number, values: readonly number[], title: string): VisualRow => ({
    id: name,
    title,
    note: noteScale(block, 'klocek', false),
    x,
    baseline: 'floor',
    magnify: false,
    tunnel: null,
    gateN: null,
    gateLabel: null,
    guides: [],
    plaque: null,
    posts: values.map((height, index) => post(index + 1, meters(rat(height), block), 'stone', false, `${index + 1}: ${height}`)),
  })
  const jan: VisualRow = {
    id: 'straz-jan',
    title: 'xₙ = (K₂ⁿ + (K₂−1)ⁿ)^(1/n)',
    note: `Odchylenie od ${k2} razy 0,1 m. Tunel: xₙ < ${k2}·1,001. Kolor ze porównania 1000ⁿ(K₂ⁿ+(K₂−1)ⁿ) < 1001ⁿ K₂ⁿ. Lupa rozciąga tylko pion.`,
    x: 0.85,
    baseline: 'rope',
    magnify: true,
    tunnel: k2 * 0.001 * scale,
    gateN: flags.gate,
    gateLabel: `brama ${flags.gate}`,
    guides: [],
    plaque: INSIDE_PLAQUE,
    posts: Array.from({ length: 60 }, (_, index) => {
      const n = index + 1
      const offset = (strazTerm(n, k2) - k2) * scale
      const inside = flags.inside[n] === true
      return post(n, offset, inside ? 'inside' : 'outside', false, sparseLabel(n, [k3 - 1, k3], 10))
    }),
  }
  return [pair('straz-dol', -1.45, STRAZ_LOWER, 'dolny strażnik'), pair('straz-gora', -0.95, STRAZ_UPPER, 'górny strażnik'), jan]
}

function eulerRows(k3: number): VisualRow[] {
  const block = rat(1, 50)
  const scale = 0.5
  const painted: VisualRow = {
    id: 'euler-iwo',
    title: 'pomalowane kratki',
    note: `${noteScale(block, 'kratka', false)} Sufit 64.`,
    x: -1.55,
    baseline: 'floor',
    magnify: false,
    tunnel: null,
    gateN: null,
    gateLabel: null,
    guides: [{ offset: meters(rat(64), block), label: 'sufit 64' }],
    plaque: 'zostaje coraz mniejsza biała reszta',
    posts: Array.from({ length: 6 }, (_, index) => {
      const turn = index + 1
      const paintedCount = ePainted(turn)
      return post(turn, meters(rat(paintedCount), block), 'stone', false, `${turn}: ${paintedCount}`)
    }),
  }
  const sequence = (name: string, x: number, value: (n: number) => number, title: string, gate: boolean): VisualRow => ({
    id: name,
    title,
    note: `Wysokość = wartość · 0,5 m. Brama stoi tam, gdzie szerokość widełek aₙ/n schodzi poniżej 1/100. Kolor bramy jest z nierówności całkowitej, nie z przybliżenia.`,
    x,
    baseline: 'floor',
    magnify: false,
    tunnel: null,
    gateN: gate ? k3 : null,
    gateLabel: gate ? `widełki od ${k3}` : null,
    guides: [],
    plaque: gate ? 'i tak dalej — widełki dalej się zwężają' : null,
    posts: Array.from({ length: k3 + 8 }, (_, index) => {
      const n = index + 1
      return post(n, value(n) * scale, n >= k3 ? 'gold' : 'stone', false, sparseLabel(n, [k3 - 1, k3], 40))
    }),
  })
  return [
    painted,
    sequence('euler-dol', -0.35, eLower, 'aₙ = (1 + 1/n)ⁿ', true),
    sequence('euler-gora', 0.35, eUpper, 'bₙ = (1 + 1/n)ⁿ⁺¹', false),
  ]
}

function echoRows(k1: number, modulus: number): VisualRow[] {
  const scale = rat(8, 25)
  const family: Record<number, string> = { 0: '#7eb6d9', 1: '#e2b657', 3: '#e07a5f', 4: '#c49bde' }
  const residues = echoResidues(modulus)
  const sup = rat(9, 2)
  return [
    {
      id: 'echo-jan',
      title: 'xₙ = (n² mod K₂) + 1/n',
      note: `${noteScale(scale, 'xₙ', false)} Linie to reszty kwadratów. Najwyższa kreska to sup, nie echo.`,
      x: 0,
      baseline: 'floor',
      magnify: false,
      tunnel: null,
      gateN: null,
      gateLabel: null,
      guides: [
        ...residues.map((residue) => ({ offset: meters(rat(residue), scale), label: `echo ${residue}` })),
        { offset: meters(sup, scale), label: 'sup 9/2' },
      ],
      plaque: null,
      posts: Array.from({ length: 36 }, (_, index) => {
        const n = index + 1
        const residue = echoSquareResidue(n, modulus)
        const value = echoTerm(n, modulus)
        return post(n, meters(value, scale), 'stone', false, n % 6 === 0 ? String(n) : undefined, family[residue] ?? '#d7d0c4')
      }),
    },
    {
      id: 'echo-maria',
      title: 'dwie rodziny Marii',
      note: `${noteScale(rat(1, 5), 'aₙ', false)} Górna rodzina dąży do ${k1}, dolna do 0.`,
      x: 1.4,
      baseline: 'floor',
      magnify: false,
      tunnel: null,
      gateN: null,
      gateLabel: null,
      guides: [
        { offset: meters(rat(k1), rat(1, 5)), label: `dom ${k1}` },
        { offset: 0, label: 'dom 0' },
      ],
      plaque: null,
      posts: Array.from({ length: 16 }, (_, index) => {
        const n = index + 1
        const value = echoA(n, k1)
        const threshold = add(rat(k1), rat(1, 2 * k1))
        const compare = cmp(value, threshold)
        return post(
          n,
          meters(value, rat(1, 5)),
          compare > 0 ? 'above' : 'stone',
          compare === 0,
          `${n}`,
          n % 2 === 0 ? '#d24b4b' : '#7eb6d9',
        )
      }),
    },
  ]
}

function wiadraRows(k1: number, k2: number, k3: number): VisualRow[] {
  const geoScale = rat(12, 5)
  const harmScale = 0.26
  const eps = rat(1, 1000)
  const geometric: VisualRow = {
    id: 'wiadra-maria',
    title: 'Sₙ = 1 − 1/K₁ⁿ',
    note: `${noteScale(geoScale, 'Sₙ − 1', true)} ε = 1/1000.`,
    x: -0.8,
    baseline: 'rope',
    magnify: true,
    tunnel: meters(eps, geoScale),
    gateN: k2,
    gateLabel: `brama ${k2}`,
    guides: [],
    plaque: INSIDE_PLAQUE,
    posts: Array.from({ length: 10 }, (_, index) => {
      const n = index + 1
      const remainder = geometricRemainder(n, k1)
      const compare = cmp(remainder, eps)
      return post(n, -meters(remainder, geoScale), compare < 0 ? 'inside' : 'outside', compare === 0, String(n))
    }),
  }
  const harmonic: VisualRow = {
    id: 'wiadra-jan',
    title: 'Hₙ = 1 + 1/2 + … + 1/n',
    note: 'Wysokość to suma 1/k w metrach razy 0,26. Próg K₂. Kolor z dokładnego porównania ułamka z K₂.',
    x: 0.8,
    baseline: 'floor',
    magnify: false,
    tunnel: null,
    gateN: k3,
    gateLabel: `Hₙ > ${k2} od ${k3}`,
    guides: [{ offset: k2 * harmScale, label: `próg ${k2}` }],
    plaque: 'i tak dalej — sumy rosną bez kresu',
    posts: Array.from({ length: k3 + 8 }, (_, index) => {
      const n = index + 1
      const over = n >= k3
      return post(n, harmonicValue(n) * harmScale, over ? 'above' : 'stone', false, sparseLabel(n, [k3 - 1, k3], 10))
    }),
  }
  const cups: VisualRow = {
    id: 'wiadra-iwo',
    title: 'kostki w kubkach',
    note: noteScale(rat(1, 20), 'kostka sumy', false),
    x: -1.7,
    baseline: 'floor',
    magnify: false,
    tunnel: null,
    gateN: k1,
    gateLabel: `ponad 24 od kubka ${k1}`,
    guides: [{ offset: meters(rat(24), rat(1, 20)), label: 'dwa wiadra' }],
    plaque: null,
    posts: WIADRO_CUPS.map((_, index) => {
      const n = index + 1
      const sum = wiadraPartial(n)
      return post(n, meters(rat(sum), rat(1, 20)), sum > 24 ? 'above' : 'stone', sum === 24, `${n}: ${sum}`)
    }),
  }
  return [cups, geometric, harmonic]
}

function complexBead(n: number, denominator: bigint, scale: Rat): { x: number; y: number } {
  const value = pow3plus4i(n)
  const den = ipow(denominator, n)
  return {
    x: toNumber(mul(rat(value.re, den), scale)),
    y: toNumber(mul(rat(value.im, den), scale)),
  }
}

function spiralSketch(info: ChamberInfo, k1: number, k2: number, k3: number): ChamberSketch {
  const mariaScale = rat(1, 5)
  const unitScale = rat(3, 4)
  const inwardScale = rat(5, 4)
  const glass2 = rat(1, 4)
  const mariaBeads: HelixBead[] = Array.from({ length: 13 }, (_, n) => {
    const point = mariaPoint(n, k1)
    const compare = cmp(point.d2, glass2)
    return {
      n,
      z: n * POST_SPACING,
      x: meters(point.x, mariaScale),
      y: meters(point.y, mariaScale),
      tone: compare < 0 ? 'inside' : 'outside',
      onGlass: compare === 0,
    }
  })
  const unitBeads: HelixBead[] = Array.from({ length: 17 }, (_, n) => {
    const place = complexBead(n, 5n, unitScale)
    return { n, z: n * POST_SPACING, x: place.x, y: place.y, tone: 'unit', onGlass: true }
  })
  const inwardBeads: HelixBead[] = Array.from({ length: 17 }, (_, n) => {
    const place = complexBead(n, BigInt(k2), inwardScale)
    const inside = n > 0 && spiralModulusInside(n, k2)
    return { n, z: n * POST_SPACING, x: place.x, y: place.y, tone: inside ? 'inside' : 'outside', onGlass: false }
  })
  const lupa = rat(7, 25)
  const insetBeads = [k3 - 1, k3].map((n) => {
    const radius = toNumber(mul(rat(1000n * ipow(5n, n), ipow(BigInt(k2), n)), lupa))
    return { n, radius, inside: spiralModulusInside(n, k2), onGlass: false }
  })
  const visit = [0]
  let position = 0
  const steps = spiralReturn(8, 3)
  for (let k = 0; k < steps; k++) {
    position = (position + 3) % 8
    visit.push(position)
  }
  return {
    info,
    rows: [],
    dial: { teeth: 8, step: 3, visit, returnSteps: steps },
    inset: {
      title: 'lupa ×1000',
      note: 'Tylko n = 11 i 12, promień |w|ⁿ razy 1000. Szkło to 1. Reszta helisy jest w skali prawdziwej.',
      glass: toNumber(lupa),
      beads: insetBeads,
    },
    helices: [
      {
        id: 'spirala-maria',
        title: 'ruch (x − y)/2, (x + y)/2',
        note: 'Skala 0,2 m na jednostkę. Tunel ma promień 1/2. P₈ leży na szkle.',
        originX: -2.6,
        beads: mariaBeads,
        cylinder: meters(rat(1, 2), mariaScale),
        gateN: k2,
      },
      {
        id: 'spirala-jednostkowa',
        title: 'z = (3 + 4i)/5',
        note: 'Skala 0,75 m. |z| = 1, więc koraliki zostają na walcu.',
        originX: 0,
        beads: unitBeads,
        cylinder: toNumber(unitScale),
        gateN: null,
      },
      {
        id: 'spirala-w',
        title: 'w = (3 + 4i)/K₂',
        note: 'Skala 1,25 m. |w| < 1, spirala zwija się do liny. Brama, gdy |wⁿ| < 1/1000.',
        originX: 3.3,
        beads: inwardBeads,
        cylinder: null,
        gateN: k3,
      },
    ],
  }
}

const sketchCache = new Map<ChamberId, ChamberSketch>()

export function chamberSketch(id: ChamberId): ChamberSketch {
  const cached = sketchCache.get(id)
  if (cached) return cached
  const sketch = buildSketch(id)
  sketchCache.set(id, sketch)
  return sketch
}

/** Ile kroków po 40 cm dzieli wejście od najdalszego słupka albo koralika. */
export function chamberSteps(id: ChamberId): number {
  const sketch = chamberSketch(id)
  let max = 0
  for (const row of sketch.rows) {
    for (const item of row.posts) max = Math.max(max, item.n - 1)
  }
  for (const arm of sketch.helices) {
    for (const bead of arm.beads) max = Math.max(max, bead.n)
  }
  return max
}
