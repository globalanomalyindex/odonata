/**
 * Our baseline implementations of the two designs the algorithm memo rejected,
 * built only so the V13 comparison can set all
 * three on one population with the same seeds. They are experiment code, not
 * Selection; nothing in the app imports them.
 *
 * Design 1, our tournament baseline: fixed log grid of 8 Candidates 0.5 octave apart
 * centred on the Current sensitivity; each Generation the survivors are paired with
 * their neighbour and the pair member with the higher mean log Fitness in that
 * Generation survives (8 -> 4 -> 2 -> 1). From Generation 4 on, the champion
 * and the last finalist are replayed head to head, the leader decided by their
 * pooled within-Generation contrast. Ideal range: span of the survivors plus
 * half a grid step either side. Visits per Generation: 8, split evenly, in a
 * random order (memo 1: "order is arbitrary").
 *
 * Design 2, our GP + expected-improvement baseline: Gaussian-process model of log Fitness
 * (squared-exponential kernel plus a constant and a shared per-Generation
 * level), hyperparameters refitted by marginal likelihood on a small grid at
 * the start of each Generation, each next Candidate chosen by expected
 * improvement on a 0.05-octave grid over the Current sensitivity +- 1.75 Octaves. Ideal
 * sensitivity: maximiser of the posterior mean. Ideal range: central 90% of
 * the maximiser over 300 joint posterior draws (memo 1: "posterior interval of
 * the maximiser").
 */
import { createRng, type Rng } from './rng.ts'
import { DEFAULT_SELECTION, fitnessFromPrey, warmupSchedule, type SelectionConfig } from './selection.ts'
import { currentPeakedness, fitnessRatio, playVisit, startSession, trueRangeLoss, type Level0Player } from './simulatedPlayer.ts'
import { cholesky, choleskySolve, normalCdf, quantile } from './stats.ts'
import type { GenerationOutcome, PlayerOutcome } from './experiment.ts'

interface SimpleVisit {
  generation: number
  x: number
  logF: number
  variance: number
}

function outcomeRow(p: Level0Player, g: number, xHat: number, lo: number, hi: number, minutes: number): GenerationOutcome {
  const flat = Number.isNaN(p.ideal)
  const covered = flat ? null : lo <= p.ideal && p.ideal <= hi
  return {
    generation: g, ideal: p.ideal, xHat, lo, hi, bounded: true, covered, reportedLo: lo, reportedHi: hi, reportedCovered: covered,
    error: flat ? NaN : xHat - p.ideal,
    fitnessRatio: fitnessRatio(p, xHat),
    status: 'PROVISIONAL', lackOfFitFlag: false, lackOfFitShapeRejects: false, lackOfFitDispersionRejects: false,
    a: NaN, vaa: NaN, b: NaN, vbb: NaN, df: NaN, tCrit: NaN, tFlat: NaN, peakednessUpper: NaN,
    trueRangeLoss: trueRangeLoss(p, lo, hi), vertexSe: NaN, minutes,
  }
}

function playSequence(p: Level0Player, xs: number[], rng: Rng, adaptedTo: number, g: number, config: SelectionConfig): { visits: SimpleVisit[]; minutes: number } {
  const keys = new Map<number, number>()
  const idx = xs.map((x) => {
    if (!keys.has(x)) keys.set(x, keys.size)
    return keys.get(x) as number
  })
  const warm = warmupSchedule(idx, config)
  const session = startSession(p, adaptedTo, rng)
  const visits = xs.map((x, i) => {
    const played = playVisit(p, session, x, warm[i] as number, config.scoredPrey, rng)
    const f = fitnessFromPrey(played.captures, played.times)
    return { generation: g, x, logF: f.logF, variance: f.variance }
  })
  return { visits, minutes: session.time }
}

// ---------------------------------------------------------------------------
// Design 1: our tournament baseline

export function simulateTournament(p: Level0Player, seed: number, generations: number, config: SelectionConfig = DEFAULT_SELECTION): PlayerOutcome {
  const step = 0.5
  let survivors = [-1.75, -1.25, -0.75, -0.25, 0.25, 0.75, 1.25, 1.75].map((d) => p.currentSensitivity + d)
  let finalists: number[] = []
  const all: SimpleVisit[] = []
  const rows: GenerationOutcome[] = []
  let leader = p.currentSensitivity
  for (let g = 1; g <= generations; g++) {
    const selRng = createRng(seed, p.id, g, 1)
    const playRng = createRng(seed, p.id, g, 2)
    const field = survivors.length > 1 ? survivors : finalists
    const per = Math.max(1, Math.floor(8 / field.length))
    const xs: number[] = []
    for (const x of field) for (let k = 0; k < per; k++) xs.push(x)
    selRng.shuffle(xs)
    const { visits, minutes } = playSequence(p, xs, playRng, p.currentSensitivity, g, config)
    all.push(...visits)
    const meanAt = (x: number, gens: (g: number) => boolean) => {
      const vs = all.filter((v) => v.x === x && gens(v.generation))
      // Each Generation's visits are centred on that Generation's mean, so day level cancels.
      return vs.reduce((s, v) => s + v.logF - genCentre(all, v.generation), 0) / vs.length
    }
    if (survivors.length > 1) {
      const sorted = [...survivors].sort((a, b) => a - b)
      const next: number[] = []
      for (let i = 0; i + 1 < sorted.length; i += 2) {
        const xa = sorted[i] as number
        const xb = sorted[i + 1] as number
        const ma = mean(visits.filter((v) => v.x === xa).map((v) => v.logF))
        const mb = mean(visits.filter((v) => v.x === xb).map((v) => v.logF))
        next.push(ma >= mb ? xa : xb)
      }
      if (next.length === 1) finalists = sorted
      survivors = next
      leader = survivors.length === 1
        ? (survivors[0] as number)
        : survivors.reduce((best, x) => (meanAt(x, () => true) > meanAt(best, () => true) ? x : best), survivors[0] as number)
    } else {
      // Head to head of the two finalists, pooled over Generation 3 onward.
      leader = finalists.reduce((best, x) => (meanAt(x, (gg) => gg >= 3) > meanAt(best, (gg) => gg >= 3) ? x : best), finalists[0] as number)
      survivors = [leader]
    }
    const lo = Math.min(...survivors) - step / 2
    const hi = Math.max(...survivors) + step / 2
    rows.push(outcomeRow(p, g, leader, lo, hi, minutes))
  }
  return { id: p.id, stratum: p.stratum, c: p.c, cCurrent: currentPeakedness(p), ideal: p.ideal, currentSensitivity: p.currentSensitivity, tauAdapt: p.tauAdapt, generations: rows }
}

function genCentre(all: SimpleVisit[], g: number): number {
  const vs = all.filter((v) => v.generation === g)
  return vs.reduce((s, v) => s + v.logF, 0) / vs.length
}

function mean(xs: number[]): number {
  return xs.reduce((s, v) => s + v, 0) / xs.length
}

// ---------------------------------------------------------------------------
// Design 2: our GP + expected-improvement baseline

interface GpHyper {
  sf: number
  ell: number
}

const GP_CONST_SD = 1
const GP_DAY_SD = 0.07
const GP_GRID_HALF = 1.75

function kernel(h: GpHyper, x1: number, x2: number): number {
  const d = x1 - x2
  return GP_CONST_SD * GP_CONST_SD + h.sf * h.sf * Math.exp((-0.5 * d * d) / (h.ell * h.ell))
}

interface GpFit {
  h: GpHyper
  l: number[][]
  alpha: number[]
  data: SimpleVisit[]
  /**
   * Pooled mean of log Fitness. The GP models logF - offset, so the zero-mean
   * prior and the constant kernel term (SD GP_CONST_SD) act as a vague prior on
   * the remaining level instead of shrinking a raw level of about 3.7 toward 0.
   */
  offset: number
}

function gpFit(data: SimpleVisit[], h: GpHyper): GpFit | null {
  const n = data.length
  const k: number[][] = []
  for (let i = 0; i < n; i++) {
    const row: number[] = []
    const di = data[i] as SimpleVisit
    for (let j = 0; j < n; j++) {
      const dj = data[j] as SimpleVisit
      let v = kernel(h, di.x, dj.x)
      if (di.generation === dj.generation) v += GP_DAY_SD * GP_DAY_SD
      if (i === j) v += di.variance + 1e-9
      row.push(v)
    }
    k.push(row)
  }
  const l = cholesky(k)
  if (l === null) return null
  const offset = data.reduce((s, d) => s + d.logF, 0) / n
  return { h, l, alpha: choleskySolve(l, data.map((d) => d.logF - offset)), data, offset }
}

function logMarginal(fit: GpFit): number {
  let ld = 0
  for (let i = 0; i < fit.l.length; i++) ld += Math.log((fit.l[i] as number[])[i] as number)
  let q = 0
  fit.data.forEach((d, i) => (q += (d.logF - fit.offset) * (fit.alpha[i] as number)))
  return -0.5 * q - ld
}

function chooseHyper(data: SimpleVisit[]): GpHyper {
  let best: GpHyper = { sf: 0.2, ell: 1 }
  let bestLm = -Infinity
  for (const ell of [0.5, 0.75, 1, 1.5, 2, 3]) {
    for (const sf of [0.05, 0.1, 0.2, 0.4]) {
      const f = gpFit(data, { sf, ell })
      if (f === null) continue
      const lm = logMarginal(f)
      if (lm > bestLm) {
        bestLm = lm
        best = { sf, ell }
      }
    }
  }
  return best
}

function predict(fit: GpFit, x: number): { m: number; s2: number } {
  const ks = fit.data.map((d) => kernel(fit.h, x, d.x))
  let m = fit.offset
  ks.forEach((k, i) => (m += k * (fit.alpha[i] as number)))
  const v = choleskySolve(fit.l, ks)
  let q = 0
  ks.forEach((k, i) => (q += k * (v[i] as number)))
  return { m, s2: Math.max(kernel(fit.h, x, x) - q, 1e-12) }
}

function grid(center: number, half: number, step: number): number[] {
  const xs: number[] = []
  const n = Math.round((2 * half) / step)
  for (let i = 0; i <= n; i++) xs.push(center - half + i * step)
  return xs
}

function maximiserInterval(fit: GpFit, xs: number[], rng: Rng, draws: number, level: number): [number, number] {
  const n = xs.length
  const means = xs.map((x) => predict(fit, x).m)
  const ks = xs.map((x) => fit.data.map((d) => kernel(fit.h, x, d.x)))
  const vs = ks.map((k) => choleskySolve(fit.l, k))
  const cov: number[][] = []
  for (let i = 0; i < n; i++) {
    const row: number[] = []
    for (let j = 0; j < n; j++) {
      let q = 0
      const ki = ks[i] as number[]
      const vj = vs[j] as number[]
      for (let t = 0; t < ki.length; t++) q += (ki[t] as number) * (vj[t] as number)
      row.push(kernel(fit.h, xs[i] as number, xs[j] as number) - q + (i === j ? 1e-8 : 0))
    }
    cov.push(row)
  }
  let l = cholesky(cov)
  let jitter = 1e-6
  while (l === null && jitter < 1e-1) {
    for (let i = 0; i < n; i++) (cov[i] as number[])[i] = ((cov[i] as number[])[i] as number) + jitter
    l = cholesky(cov)
    jitter *= 10
  }
  if (l === null) return [xs[0] as number, xs[n - 1] as number]
  const arg: number[] = []
  const z = new Array<number>(n)
  for (let d = 0; d < draws; d++) {
    for (let i = 0; i < n; i++) z[i] = rng.normal()
    let best = -Infinity
    let bestX = xs[0] as number
    for (let i = 0; i < n; i++) {
      const li = l[i] as number[]
      let f = means[i] as number
      for (let k = 0; k <= i; k++) f += (li[k] as number) * (z[k] as number)
      if (f > best) {
        best = f
        bestX = xs[i] as number
      }
    }
    arg.push(bestX)
  }
  arg.sort((a, b) => a - b)
  return [quantile(arg, (1 - level) / 2), quantile(arg, 1 - (1 - level) / 2)]
}

export function simulateBayesOpt(p: Level0Player, seed: number, generations: number, config: SelectionConfig = DEFAULT_SELECTION): PlayerOutcome {
  const xs = grid(p.currentSensitivity, GP_GRID_HALF, 0.05)
  const coarse = grid(p.currentSensitivity, GP_GRID_HALF, 0.1)
  const data: SimpleVisit[] = []
  const rows: GenerationOutcome[] = []
  let h: GpHyper = { sf: 0.2, ell: 1 }
  for (let g = 1; g <= generations; g++) {
    const selRng = createRng(seed, p.id, g, 1)
    const playRng = createRng(seed, p.id, g, 2)
    if (data.length >= 4) h = chooseHyper(data)
    const session = startSession(p, p.currentSensitivity, playRng)
    const seen = new Set<number>()
    for (let i = 0; i < 2 * config.candidatesPerGeneration; i++) {
      let x = p.currentSensitivity
      if (data.length > 0) {
        const fit = gpFit(data, h)
        if (fit !== null) {
          let bestObs = -Infinity
          for (const d of data) bestObs = Math.max(bestObs, predict(fit, d.x).m)
          let bestEi = -Infinity
          for (const cand of xs) {
            const { m, s2 } = predict(fit, cand)
            const s = Math.sqrt(s2)
            const zz = (m - bestObs) / s
            const ei = (m - bestObs) * normalCdf(zz) + (s * Math.exp(-0.5 * zz * zz)) / Math.sqrt(2 * Math.PI)
            if (ei > bestEi) {
              bestEi = ei
              x = cand
            }
          }
        }
      }
      const warm = (i === 0 ? config.warmupFirstVisitExtra : 0) + (seen.has(x) ? config.warmupReturn : config.warmupOutward)
      seen.add(x)
      const played = playVisit(p, session, x, warm, config.scoredPrey, playRng)
      const f = fitnessFromPrey(played.captures, played.times)
      data.push({ generation: g, x, logF: f.logF, variance: f.variance })
    }
    const fit = gpFit(data, h)
    let xHat = p.currentSensitivity
    let range: [number, number] = [xs[0] as number, xs[xs.length - 1] as number]
    if (fit !== null) {
      let best = -Infinity
      for (const x of xs) {
        const m = predict(fit, x).m
        if (m > best) {
          best = m
          xHat = x
        }
      }
      range = maximiserInterval(fit, coarse, selRng, 300, config.confidence)
    }
    rows.push(outcomeRow(p, g, xHat, range[0], range[1], session.time))
  }
  return { id: p.id, stratum: p.stratum, c: p.c, cCurrent: currentPeakedness(p), ideal: p.ideal, currentSensitivity: p.currentSensitivity, tauAdapt: p.tauAdapt, generations: rows }
}
