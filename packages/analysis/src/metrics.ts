/**
 * Validation metrics over Simulated-player outcomes (spec 2.5, the V table
 * and the fallback table), each with its Monte Carlo standard error.
 */
import type { GenerationOutcome, PlayerOutcome } from './experiment.ts'
import { createRng } from './rng.ts'
import type { SelectionStatus } from './selection.ts'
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

/** Where Selection ends by Generation gMax: the first Generation whose status is not PROVISIONAL, or null. */
export function firstEnding(o: PlayerOutcome, gMax: number): GenerationOutcome | null {
  for (const r of o.generations) {
    if (r.generation > gMax) break
    if (r.status !== 'PROVISIONAL') return r
  }
  return null
}

/** The Generation at which Selection ended with `status` by gMax, or null (Selection ends at its first non-PROVISIONAL status). */
export function firstStatus(o: PlayerOutcome, status: SelectionStatus, gMax: number): GenerationOutcome | null {
  const r = firstEnding(o, gMax)
  return r !== null && r.status === status ? r : null
}

/** First non-PROVISIONAL status (where Selection ends), or the last simulated Generation. */
export function stoppingGeneration(o: PlayerOutcome): GenerationOutcome {
  return firstEnding(o, Infinity) ?? (o.generations[o.generations.length - 1] as GenerationOutcome)
}

/** V6: among Players CONFIRMED by Generation gMax, share within tol at the confirming Generation. */
export function confirmedWithin(outs: PlayerOutcome[], gMax: number, tol: number, filter: StratumFilter = ALL): Estimate1 {
  const rs = outs.filter(filter).map((o) => firstStatus(o, 'CONFIRMED', gMax)).filter((r): r is GenerationOutcome => r !== null)
  return proportion(rs.map((r) => Math.abs(r.error) <= tol))
}

/** Share of Players whose Selection ended with `status` by Generation gMax. */
export function shareReaching(outs: PlayerOutcome[], status: SelectionStatus, gMax: number, filter: StratumFilter = ALL): Estimate1 {
  return proportion(outs.filter(filter).map((o) => firstStatus(o, status, gMax) !== null))
}

/** Shares of each status after gMax Generations (PROVISIONAL: Selection still running). */
export function statusShares(outs: PlayerOutcome[], gMax: number, filter: StratumFilter = ALL): Record<SelectionStatus, Estimate1> {
  const sel = outs.filter(filter)
  const ends = sel.map((o) => firstEnding(o, gMax))
  const share = (s: SelectionStatus) => proportion(ends.map((r) => (r === null ? s === 'PROVISIONAL' : r.status === s)))
  return { CONFIRMED: share('CONFIRMED'), FLAT_TOP: share('FLAT_TOP'), UNRESOLVED: share('UNRESOLVED'), PROVISIONAL: share('PROVISIONAL') }
}

/**
 * V8: mean signed error along the direction of the Current sensitivity
 * (positive: toward it), Octaves, against the Generation's known peak.
 */
export function biasTowardCurrentSensitivity(outs: PlayerOutcome[], g: number, filter: StratumFilter = ALL): Estimate1 {
  return meanWithSe(
    outs.filter(filter).filter((o) => !Number.isNaN(o.ideal)).map((o) => {
      const r = atGeneration(o, g)
      const dir = Math.sign(o.currentSensitivity - r.ideal)
      return r.error * (dir === 0 ? 0 : dir)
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
