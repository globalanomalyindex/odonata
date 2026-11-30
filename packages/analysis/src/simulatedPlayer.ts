/**
 * Level 0 Simulated player (algorithm specification 2.4, curve-level model).
 *
 * A Simulated player is a Fitness curve over x = log2(Counts per 360) with an
 * exactly known peak, plus the nuisances of specification 2.4: adaptation to
 * the current Candidate, Familiarity at the Current sensitivity, session
 * drift, a rise over the first minute, a day-to-day level, and per-Prey noise.
 * It emits per-Prey (Capture, Fitness-clock time) pairs, the same records the
 * Niche will emit, so the estimator sees only measured Fitness (ADR-0005,
 * ADR-0008).
 *
 * Model choices the specification leaves open are marked "E5 choice".
 */
import { createRng, type Rng } from './rng.ts'

export type Stratum = 'peaked' | 'middle' | 'flat' | 'exactlyFlat' | 'twoPeak' | 'outlier'

/** Peaked stratum: c >= PEAKED_MIN (specification 2.4 Strata, ST-2). */
export const PEAKED_MIN = 0.15
/** Flat stratum: c < FLAT_MAX; middle: FLAT_MAX <= c < PEAKED_MIN. */
export const FLAT_MAX = 0.06

export function stratumOf(c: number): 'peaked' | 'middle' | 'flat' {
  return c >= PEAKED_MIN ? 'peaked' : c >= FLAT_MAX ? 'middle' : 'flat'
}

export interface Level0Player {
  id: number
  /** Stratum by Peakedness (peaked c >= 0.15, middle 0.06-0.15, flat < 0.06) or a special stratum. */
  stratum: Stratum
  /** Peakedness c: mean over the two sides of the fraction of Fitness lost one Octave from the peak (curve without Familiarity). */
  c: number
  /** Ratio of the two sides' losses, low side / high side. */
  asymmetry: number
  /** Peak of the curve without Familiarity, log2(Counts per 360). */
  peak: number
  /** log-Fitness curvature per squared Octave below and above the peak: -ln(1 - c_side). */
  kLow: number
  kHigh: number
  /** Current sensitivity, log2(Counts per 360): the value the Player plays at before Selection. */
  currentSensitivity: number
  /** Centre of the Familiarity term; the Current sensitivity unless Familiarity follows use (ST-12). */
  familiarityCentre: number
  /** Per-Prey coefficient of variation of the Fitness estimate (CV1). */
  cv1: number
  /** Capture ratio per Prey. E5 choice: uniform 0.80-0.95 (inside the difficulty check). */
  captureRatio: number
  /** Adaptation time constant, minutes of session time. */
  tauAdapt: number
  /** Fitness lost per squared Octave of misadaptation, as log-Fitness: exp(-kappa m^2). */
  misadaptLoss: number
  /** Familiarity at the Current sensitivity, fraction of Fitness. */
  familiarity: number
  /** Familiarity width: Gaussian SD in Octaves (E5 choice for "width 0.5 octave"). */
  familiarityWidth: number
  /** Second peak (two-peak stratum): offset in Octaves and height relative to the first. */
  secondPeak: { offset: number; relHeight: number } | null
  /** Share of scored Visits that are outliers (outlier stratum). */
  outlierRate: number
  /** Loop latency of this Player's Niche, seconds (the clock; ST-8 makes it a parameter). */
  latency: number
  /** Mean Fitness-clock seconds per Prey at peak Fitness. */
  meanPreyTimeAtPeak: number
  /** Known Ideal sensitivity: maximiser of the curve including Familiarity (current peak, ADR-0013). NaN when exactly flat. */
  ideal: number
  /** Peak without the Familiarity term (recorded, not validated against). */
  idealNoFamiliarity: number
}

/** Default timing constants (specification 2.4 Timing: clock 200 ms). */
export const TIMING = {
  /** Loop latency, seconds (curve-level default clock). */
  latency: 0.2,
  /** Gap number I: uniform 2-4 latencies, not on the Fitness clock. */
  gapMin: 2,
  gapMax: 4,
  /**
   * Mean Fitness-clock seconds per Prey at peak Fitness at the 200 ms clock.
   * E5 choice: one Generation (330 Prey) takes about 10.2 minutes:
   * 10.2 * 60 / 330 = 1.855 s per Prey, less the 0.6 s mean gap.
   */
  meanPreyTimeAtPeak: 1.255,
} as const

/** Session nuisances of specification 2.4. */
export const NUISANCE = {
  /** Session drift: SD of log Fitness per 10 minutes, random walk. */
  driftSdPer10Min: 0.05,
  /** Rise over the first minute: Fitness starts 8% low and rises linearly. */
  firstMinuteRise: 0.08,
  /** Day-to-day level: SD of log Fitness per Generation. */
  dayLevelSd: 0.07,
  /** Outlier Visit: Fitness multiplied by a log-uniform factor in this range (E5 choice). */
  outlierFactorLo: 0.4,
  outlierFactorHi: 0.7,
} as const

/** log of the curve without Familiarity, relative to its own peak. */
export function logBaseCurve(p: Level0Player, x: number): number {
  const one = sidedLog(p.kLow, p.kHigh, x - p.peak)
  if (p.secondPeak === null) return one
  const two = Math.log(p.secondPeak.relHeight) + sidedLog(p.kLow, p.kHigh, x - p.peak - p.secondPeak.offset)
  // The Player uses whichever movement strategy (for example wrist or arm) does better here.
  return Math.max(one, two)
}

function sidedLog(kLow: number, kHigh: number, d: number): number {
  return d < 0 ? -kLow * d * d : -kHigh * d * d
}

/** log of the full current curve (base plus Familiarity), unnormalised. */
export function logCurve(p: Level0Player, x: number): number {
  const z = (x - p.familiarityCentre) / p.familiarityWidth
  return logBaseCurve(p, x) + Math.log(1 + p.familiarity * Math.exp(-0.5 * z * z))
}

function argmax(f: (x: number) => number, lo: number, hi: number): number {
  let best = lo
  let bestValue = -Infinity
  const step = 0.002
  for (let x = lo; x <= hi; x += step) {
    const v = f(x)
    if (v > bestValue) {
      bestValue = v
      best = x
    }
  }
  // Golden-section refinement inside one grid step either side.
  let a = best - step
  let b = best + step
  const r = (Math.sqrt(5) - 1) / 2
  for (let i = 0; i < 40; i++) {
    const c = b - r * (b - a)
    const d = a + r * (b - a)
    if (f(c) > f(d)) b = d
    else a = c
  }
  return 0.5 * (a + b)
}

/** Maximiser of the current curve (Familiarity included), or NaN when it is exactly flat. */
export function locateIdeal(p: Level0Player): number {
  if (!(p.c > 0 || p.familiarity > 0)) return NaN
  const lo = Math.min(p.peak, p.familiarityCentre) - 3
  const hi = Math.max(p.peak, p.familiarityCentre) + 3 + (p.secondPeak ? Math.abs(p.secondPeak.offset) : 0)
  return argmax((x) => logCurve(p, x), lo, hi)
}

/**
 * Peakedness of the current curve as the glossary defines it: the mean
 * fraction of Fitness lost one Octave either side of the Ideal sensitivity,
 * Familiarity and asymmetry included. 0 when exactly flat.
 */
export function currentPeakedness(p: Level0Player): number {
  if (Number.isNaN(p.ideal)) return 0
  const top = logCurve(p, p.ideal)
  return 1 - 0.5 * (Math.exp(logCurve(p, p.ideal - 1) - top) + Math.exp(logCurve(p, p.ideal + 1) - top))
}

export interface PopulationOptions {
  size: number
  seed: number
  /** Special stratum for every Player, or a mixed population (default). */
  special?: 'exactlyFlat' | 'twoPeak' | 'outlier'
  /** Fix c for every Player. */
  fixedC?: number
  /** Fix the adaptation time constant. */
  fixedTauAdapt?: number
  /** Fix CV1 (benign checks). */
  fixedCv1?: number
  /** Benign case: symmetric, no adaptation loss, no Familiarity. Drift and day level remain. */
  benign?: boolean
  /** Place the Current sensitivity this many Octaves from the peak (0: centred; ST-6 start offsets). */
  fixedCurrentOffset?: number
  /** Loop latency of the Niche, seconds (ST-8; default TIMING.latency). */
  clock?: number
  /** With `clock`: scale the time per Prey in proportion to the clock (true) or hold it at 1.255 s (false). */
  scalePreyTimeWithClock?: boolean
}

/**
 * Draw a Level 0 population with the specification 2.4 ranges. Each Player
 * has its own seeded stream, and every draw happens whatever the overrides, so
 * overrides change only the overridden parameter (common random numbers).
 */
export function drawPopulation(opts: PopulationOptions): Level0Player[] {
  const players: Level0Player[] = []
  for (let id = 0; id < opts.size; id++) players.push(drawPlayer(id, opts))
  return players
}

export function drawPlayer(id: number, opts: PopulationOptions): Level0Player {
  const rng = createRng(opts.seed, id, 0x51a7)
  let c = rng.logUniform(0.03, 0.3)
  let asymmetry = rng.logUniform(0.5, 2)
  const peak = rng.between(12, 15)
  let offset = rng.normal() * 0.5
  offset = Math.max(-1, Math.min(1, offset))
  let cv1 = rng.between(0.58, 1.16)
  const captureRatio = rng.between(0.8, 0.95)
  let tauAdapt = rng.logUniform(0.2, 1.0)
  let misadaptLoss = rng.between(0.5, 2)
  let familiarity = rng.between(0, 0.05)
  const secondSide = rng.bernoulli(0.5) ? 1 : -1
  const secondHeight = rng.between(0.85, 1.0)
  const twoPeakC = rng.logUniform(0.12, 0.3)

  if (opts.fixedC !== undefined) c = opts.fixedC
  if (opts.fixedTauAdapt !== undefined) tauAdapt = opts.fixedTauAdapt
  if (opts.fixedCv1 !== undefined) cv1 = opts.fixedCv1
  if (opts.benign) {
    asymmetry = 1
    misadaptLoss = 0
    familiarity = 0
  }
  if (opts.fixedCurrentOffset !== undefined) offset = opts.fixedCurrentOffset

  let stratum: Stratum = stratumOf(c)
  let secondPeak: Level0Player['secondPeak'] = null
  let outlierRate = 0
  if (opts.special === 'exactlyFlat') {
    stratum = 'exactlyFlat'
    c = 0
    familiarity = 0
  } else if (opts.special === 'twoPeak') {
    stratum = 'twoPeak'
    c = twoPeakC
    secondPeak = { offset: 1.5 * secondSide, relHeight: secondHeight }
  } else if (opts.special === 'outlier') {
    stratum = 'outlier'
    outlierRate = 0.05
  }

  const latency = opts.clock ?? TIMING.latency
  const preyScale = opts.scalePreyTimeWithClock === false ? 1 : latency / TIMING.latency
  const cLow = (2 * c * asymmetry) / (1 + asymmetry)
  const cHigh = (2 * c) / (1 + asymmetry)
  const player: Level0Player = {
    id, stratum, c, asymmetry, peak,
    kLow: -Math.log(1 - cLow), kHigh: -Math.log(1 - cHigh),
    currentSensitivity: peak + offset, familiarityCentre: peak + offset, cv1, captureRatio, tauAdapt, misadaptLoss, familiarity,
    familiarityWidth: 0.5, secondPeak, outlierRate,
    latency, meanPreyTimeAtPeak: TIMING.meanPreyTimeAtPeak * preyScale,
    ideal: NaN, idealNoFamiliarity: NaN,
  }
  player.ideal = locateIdeal(player)
  if (c > 0) {
    player.idealNoFamiliarity = secondPeak === null ? peak : argmax((x) => logBaseCurve(player, x), peak - 3, peak + 3)
  }
  return player
}

/** The same Player with the Familiarity term centred elsewhere, and its current peak relocated (ST-12). */
export function withFamiliarityCentre(p: Level0Player, centre: number): Level0Player {
  const q: Level0Player = { ...p, familiarityCentre: centre }
  q.ideal = locateIdeal(q)
  return q
}

/** The Player's state within one session (one Generation). */
export interface SessionState {
  /** Session time, minutes. */
  time: number
  /** Value the Player is currently adapted to, log2(Counts per 360). */
  adapted: number
  /** Random-walk drift of log Fitness. */
  drift: number
  /** Day-to-day level of log Fitness. */
  dayLevel: number
}

export function startSession(p: Level0Player, adaptedTo: number, rng: Rng): SessionState {
  return { time: 0, adapted: adaptedTo, drift: 0, dayLevel: rng.normal() * NUISANCE.dayLevelSd }
}

export interface PlayedVisit {
  captures: Uint8Array
  times: Float64Array
  /** Session time at the middle of the scored Deck, minutes. */
  midTime: number
}

/**
 * Play one Visit: `warmup` unscored Prey then `scored` scored Prey at Candidate x.
 * Every Prey advances the session clock by its Fitness-clock time plus a gap,
 * moves the adaptation state toward x, and steps the drift.
 */
export function playVisit(p: Level0Player, s: SessionState, x: number, warmup: number, scored: number, rng: Rng): PlayedVisit {
  const outlierDraw = rng.uniform()
  const outlierFactor = outlierDraw < p.outlierRate
    ? Math.exp(Math.log(NUISANCE.outlierFactorLo) + rng.uniform() * Math.log(NUISANCE.outlierFactorHi / NUISANCE.outlierFactorLo))
    : 1
  const pCap = p.captureRatio
  const shapeExcess = p.cv1 * p.cv1 - (1 - pCap) / pCap
  const shape = 1 / Math.max(shapeExcess, 0.02)
  const peakLog = Number.isNaN(p.ideal) ? 0 : logCurve(p, p.ideal)
  const curveAtX = logCurve(p, x) - peakLog
  const captures = new Uint8Array(scored)
  const times = new Float64Array(scored)
  let midTime = 0
  const total = warmup + scored
  for (let i = 0; i < total; i++) {
    const isScored = i >= warmup
    const mis = x - s.adapted
    const ramp = s.time < 1 ? 1 - NUISANCE.firstMinuteRise * (1 - s.time) : 1
    let logRel = curveAtX - p.misadaptLoss * mis * mis + s.drift + s.dayLevel + Math.log(ramp)
    if (isScored) logRel += Math.log(outlierFactor)
    const meanTime = p.meanPreyTimeAtPeak * Math.exp(-logRel)
    const t = (rng.gamma(shape) * meanTime) / shape
    const cap = rng.uniform() < pCap ? 1 : 0
    const gap = p.latency * rng.between(TIMING.gapMin, TIMING.gapMax)
    if (isScored) {
      captures[i - warmup] = cap
      times[i - warmup] = t
      if (i - warmup === Math.floor(scored / 2)) midTime = s.time
    }
    const dt = (t + gap) / 60
    s.time += dt
    s.adapted = x + (s.adapted - x) * Math.exp(-dt / p.tauAdapt)
    s.drift += rng.normal() * NUISANCE.driftSdPer10Min * Math.sqrt(dt / 10)
  }
  return { captures, times, midTime }
}

/** True log-Fitness range (largest minus smallest) over [lo, hi] on a 41-point grid. */
export function trueRangeLoss(p: Level0Player, lo: number, hi: number): number {
  let mx = -Infinity
  let mn = Infinity
  for (let i = 0; i <= 40; i++) {
    const v = logCurve(p, lo + ((hi - lo) * i) / 40)
    mx = Math.max(mx, v)
    mn = Math.min(mn, v)
  }
  return mx - mn
}

/** Fitness at x relative to peak Fitness (Familiarity included). */
export function fitnessRatio(p: Level0Player, x: number): number {
  if (Number.isNaN(p.ideal)) return 1
  return Math.exp(logCurve(p, x) - logCurve(p, p.ideal))
}
