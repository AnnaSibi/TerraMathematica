import { cross, length, scalarTriple, type Vec3 } from './vec'

export type Rng = () => number

export function mulberry32(seed: number): Rng {
  let s = seed | 0
  return () => {
    s = (s + 0x6d2b79f5) | 0
    let t = Math.imul(s ^ (s >>> 15), 1 | s)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export function irand(rng: Rng, lo: number, hi: number): number {
  return lo + Math.floor(rng() * (hi - lo + 1))
}

export function pick<T>(rng: Rng, items: T[]): T {
  return items[Math.floor(rng() * items.length)]
}

export function shuffle<T>(rng: Rng, items: T[]): T[] {
  const out = items.slice()
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1))
    ;[out[i], out[j]] = [out[j], out[i]]
  }
  return out
}

export function ivec(rng: Rng, lo: number, hi: number, dim: 2 | 3): Vec3 {
  for (let k = 0; k < 40; k++) {
    const v: Vec3 = [irand(rng, lo, hi), irand(rng, lo, hi), dim === 2 ? 0 : irand(rng, lo, hi)]
    if (v[0] !== 0 || v[1] !== 0 || v[2] !== 0) return v
  }
  return dim === 2 ? [1, 0, 0] : [1, 0, 0]
}

export function key(v: Vec3): string {
  return `${v[0]},${v[1]},${v[2]}`
}

export function uniqueVecs(rng: Rng, n: number, lo: number, hi: number, dim: 2 | 3, required: Vec3[] = []): Vec3[] {
  const seen = new Set(required.map(key))
  const out = required.slice()
  let guard = 0
  while (out.length < n && guard++ < 200) {
    const v = ivec(rng, lo, hi, dim)
    if (seen.has(key(v))) continue
    seen.add(key(v))
    out.push(v)
  }
  return shuffle(rng, out)
}

export function decoys(rng: Rng, n: number, lo: number, hi: number, dim: 2 | 3, forbidden: Vec3[] = []): Vec3[] {
  const seen = new Set(forbidden.map(key))
  const out: Vec3[] = []
  let guard = 0
  while (out.length < n && guard++ < 240) {
    const v = ivec(rng, lo, hi, dim)
    if (seen.has(key(v))) continue
    seen.add(key(v))
    out.push(v)
  }
  return out
}

export function notCollinear(rng: Rng, lo: number, hi: number, dim: 2 | 3 = 3): [Vec3, Vec3] {
  for (let i = 0; i < 50; i++) {
    const a = ivec(rng, lo, hi, dim)
    const b = ivec(rng, lo, hi, dim)
    if (length(cross(a, b)) >= 1) return [a, b]
  }
  return dim === 2
    ? [
        [2, 1, 0],
        [1, 2, 0],
      ]
    : [
        [1, 0, 0],
        [0, 1, 0],
      ]
}

/** Para o całkowitym |a×b|, żeby quiz o polu nie zaokrąglał √n. */
export function integerCrossArea(rng: Rng, lo: number, hi: number): { a: Vec3; b: Vec3; area: number } {
  for (let i = 0; i < 80; i++) {
    const [a, b] = notCollinear(rng, lo, hi, 3)
    const area = length(cross(a, b))
    const rounded = Math.round(area)
    if (rounded > 0 && Math.abs(area - rounded) < 1e-9) return { a, b, area: rounded }
  }
  return { a: [3, 0, 0], b: [0, 2, 0], area: 6 }
}

export function thirdIndependent(rng: Rng, a: Vec3, b: Vec3, lo: number, hi: number): Vec3 {
  for (let i = 0; i < 60; i++) {
    const c = ivec(rng, lo, hi, 3)
    if (Math.abs(scalarTriple(a, b, c)) >= 1) return c
  }
  return [0, 0, 1]
}

export function quiz(rng: Rng, correct: string, wrongs: string[]): { options: string[]; correct: number } {
  const seen = new Set<string>([correct])
  const unique = [correct]
  const extras = wrongs.slice()
  const n = Number(correct)
  if (Number.isFinite(n) && correct.trim() !== '' && !Number.isNaN(n) && String(n) === correct) {
    extras.push(
      String(-n === n ? n + 3 : -n),
      String(n + 4),
      String(n - 5),
      String(n + 7),
      String(n - 3),
      String(n === 0 ? 2 : 0),
    )
  }
  for (const w of extras) {
    if (seen.has(w)) continue
    seen.add(w)
    unique.push(w)
    if (unique.length >= 4) break
  }
  const options = shuffle(rng, unique)
  return { options, correct: options.indexOf(correct) }
}

export function fmtI(n: number): string {
  return Object.is(n, -0) ? '0' : String(n)
}

export function fmtV(v: Vec3, dim: 2 | 3 = 3): string {
  if (dim === 2) return `(${fmtI(v[0])}, ${fmtI(v[1])})`
  return `(${fmtI(v[0])}, ${fmtI(v[1])}, ${fmtI(v[2])})`
}

export function combo(v: Vec3): string {
  const pieces: string[] = []
  const axes: [number, string][] = [
    [v[0], 'i'],
    [v[1], 'j'],
    [v[2], 'k'],
  ]
  for (const [n, sym] of axes) {
    if (n === 0) continue
    const mag = Math.abs(n)
    const body = mag === 1 ? sym : `${mag}${sym}`
    pieces.push(pieces.length === 0 ? (n < 0 ? `−${body}` : body) : n < 0 ? ` − ${body}` : ` + ${body}`)
  }
  return pieces.join('') || '0'
}
