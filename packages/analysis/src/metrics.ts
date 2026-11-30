/**
 * Validation metrics over Simulated-player outcomes (memo 7, V table and
 * fallback table), each with its Monte Carlo standard error.
 */
import { WITHIN_15, WITHIN_25, type GenerationOutcome, type PlayerOutcome } from './experiment.ts'
import { createRng } from './rng.ts'
import { median } from './stats.ts'

export interface Estimate1 {
  value: number
  /** Monte Carlo standard error. */
  se: number
  n: number
}

export function proportion(flags: boolean[]): Estimate1 {
  const n = flags.length
  if (n === 0) return { value: NaN, se: NaN, n }
  const k = flags.filter(Boolean).length
  const p = k / n
  return { value: p, se: Math.sqrt((p * (1 - p)) / n), n }
}

export function meanWithSe(xs: number[]): Estimate1 {
  const n = xs.length
  if (n === 0) return { value: NaN, se: NaN, n }
  const m = xs.reduce((s, v) => s + v, 0) / n
  const v = xs.reduce((s, x) => s + (x - m) ** 2, 0) / Math.max(n - 1, 1)
  return { value: m, se: Math.sqrt(v / n), n }
}

/** Median with a bootstrap standard error over Players (fixed seed). */
export function medianWithSe(xs: number[], seed = 12345, reps = 200): Estimate1 {
  const n = xs.length
  if (n === 0) return { value: NaN, se: NaN, n }
  const rng = createRng(seed, n)
  const meds: number[] = []
  const buf = new Array<number>(n)
  for (let r = 0; r < reps; r++) {
    for (let i = 0; i < n; i++) buf[i] = xs[rng.int(n)] as number
    meds.push(median(buf))
  }
  const mm = meds.reduce((s, v) => s + v, 0) / reps
  const sd = Math.sqrt(meds.reduce((s, v) => s + (v - mm) ** 2, 0) / (reps - 1))
  return { value: median(xs), se: sd, n }
}

export type StratumFilter = (o: PlayerOutcome) => boolean
export const ALL: StratumFilter = () => true
export const PEAKED: StratumFilter = (o) => o.stratum === 'peaked'
export const MIDDLE: StratumFilter = (o) => o.stratum === 'middle'
export const FLAT: StratumFilter = (o) => o.stratum === 'flat'

export function atGeneration(o: PlayerOutcome, g: number): GenerationOutcome {
  const r = o.generations[g - 1]
  if (r === undefined) throw new Error(`Generation ${g} not simulated`)
  return r
}

export function shareWithin(outs: PlayerOutcome[], g: number, tol: number, filter: StratumFilter = ALL): Estimate1 {
  return proportion(outs.filter(filter).map((o) => Math.abs(atGeneration(o, g).error) <= tol))
}

export function coverage(outs: PlayerOutcome[], g: number, filter: StratumFilter = ALL): Estimate1 {
  return proportion(outs.filter(filter).map((o) => atGeneration(o, g).covered).filter((c): c is boolean => c !== null))
}

export function medianWidth(outs: PlayerOutcome[], g: number, filter: StratumFilter = ALL): Estimate1 {
  return medianWithSe(outs.filter(filter).map((o) => atGeneration(o, g).hi - atGeneration(o, g).lo))
}

export function fitnessWithin(outs: PlayerOutcome[], g: number, loss: number, filter: StratumFilter = ALL): Estimate1 {
  return proportion(outs.filter(filter).map((o) => atGeneration(o, g).fitnessRatio >= 1 - loss))
}

/** First Generation <= gMax whose status is `status`, or null. */
export function firstStatus(o: PlayerOutcome, status: GenerationOutcome['status'], gMax: number): GenerationOutcome | null {
  for (const r of o.generations) {
    if (r.generation > gMax) break
    if (r.status === status) return r
  }
  return null
}

/** First non-CONTINUE status (where Selection stops), or the last simulated Generation. */
export function stoppingGeneration(o: PlayerOutcome): GenerationOutcome {
  for (const r of o.generations) if (r.status !== 'CONTINUE') return r
  return o.generations[o.generations.length - 1] as GenerationOutcome
}

/** V6: among Players CONFIRMED by Generation gMax, share within tol at the confirming Generation. */
export function confirmedWithin(outs: PlayerOutcome[], gMax: number, tol: number, filter: StratumFilter = ALL): Estimate1 {
  const rs = outs.filter(filter).map((o) => firstStatus(o, 'CONFIRMED', gMax)).filter((r): r is GenerationOutcome => r !== null)
  return proportion(rs.map((r) => Math.abs(r.error) <= tol))
}

export function shareReaching(outs: PlayerOutcome[], status: GenerationOutcome['status'], gMax: number, filter: StratumFilter = ALL): Estimate1 {
  return proportion(outs.filter(filter).map((o) => firstStatus(o, status, gMax) !== null))
}

/** V8: mean signed error toward the habitual value, octaves. */
export function biasTowardHabitual(outs: PlayerOutcome[], g: number, filter: StratumFilter = ALL): Estimate1 {
  return meanWithSe(
    outs.filter(filter).filter((o) => !Number.isNaN(o.ideal)).map((o) => {
      const dir = Math.sign(o.habitual - o.ideal)
      return atGeneration(o, g).error * (dir === 0 ? 0 : dir)
    }),
  )
}

export function rmse(outs: PlayerOutcome[], g: number, filter: StratumFilter = ALL): Estimate1 {
  const e2 = outs.filter(filter).filter((o) => !Number.isNaN(o.ideal)).map((o) => atGeneration(o, g).error ** 2)
  const m = meanWithSe(e2)
  const value = Math.sqrt(m.value)
  return { value, se: m.se / (2 * value), n: m.n }
}

export function fmt(e: Estimate1, digits = 3): string {
  return `${e.value.toFixed(digits)} ± ${e.se.toFixed(digits)} (n=${e.n})`
}
