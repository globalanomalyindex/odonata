/**
 * Selection's estimator (memo 3.1, Design 3: there-and-back sweep, pooled local
 * quadratic in log2 Counts per 360, Fieller confidence set for the vertex).
 *
 * This is the module that ships (ADR-0007). It sees only measured Fitness
 * (ADR-0008): per-visit Captures and Fitness-clock times. Every position is
 * x = log2(Counts per 360) (ADR-0002); no cm/360 or DPI appears here.
 */
import type { Rng } from './rng.ts'
import { chiSquareCdf, fCdf, fQuantile, tQuantile, weightedLeastSquares } from './stats.ts'

export interface SelectionConfig {
  /** Candidates per Generation (memo M). */
  candidatesPerGeneration: number
  /** Window half-width at the start, octaves (memo W0). */
  windowStart: number
  /** Window half-width floor, octaves (memo W_MIN). */
  windowMin: number
  /** Extra unscored Prey before the first visit of a Generation (memo N_LEAD). */
  leadPrey: number
  /** Warm-up Prey on the outward visit to a Candidate (memo N_W1). */
  warmupOutward: number
  /** Warm-up Prey on the return visit (memo N_W2). */
  warmupReturn: number
  /** Scored Prey per visit, one deck (memo N_S). */
  scoredPrey: number
  /** Confidence level of the Ideal range (memo CONF). */
  confidence: number
  /** Interval inflation (memo GAMMA). */
  gamma: number
  /** Earliest Generation at which Selection may stop (memo G_MIN). */
  minGenerations: number
  /** Last Generation (memo G_MAX). */
  maxGenerations: number
  /** CONFIRMED needs an Ideal range no wider than this, octaves (memo WIDTH_CONF). */
  widthConfirm: number
  /** CONFIRMED needs the Ideal sensitivity to move no more than this between Generations, octaves (memo STABLE). */
  stable: number
  /** CONFIRMED_FLAT equivalence margin: largest Fitness loss, as a fraction, still called flat (memo: 2%). */
  flatMargin: number
  /** One-sided level of the CONFIRMED_FLAT equivalence test. */
  flatAlpha: number
  /** Total level of the lack-of-fit check (split equally over its two components). */
  lackOfFitAlpha: number
}

/** Memo 3.1 constants (v1 proposals), with the two rules this module adds. */
export const DEFAULT_SELECTION: SelectionConfig = {
  candidatesPerGeneration: 4,
  windowStart: 1.0,
  windowMin: 0.75,
  leadPrey: 18,
  warmupOutward: 15,
  warmupReturn: 9,
  scoredPrey: 27,
  confidence: 0.9,
  gamma: 1.15,
  minGenerations: 3,
  maxGenerations: 8,
  widthConfirm: 0.6,
  stable: 0.15,
  flatMargin: 0.02,
  flatAlpha: 0.05,
  lackOfFitAlpha: 0.05,
}

/** One scored visit: a Candidate's deck after its Warm-up. */
export interface VisitRecord {
  generation: number
  /** Candidate position, log2(Counts per 360). */
  x: number
  /** Session time at the middle of the scored deck, minutes. */
  time: number
  /** log of measured Fitness (Captures per minute of Fitness clock). */
  logF: number
  /** Variance of logF from the visit's own per-Prey (Capture, time) pairs. */
  variance: number
}

/**
 * log Fitness of one scored deck and its delta-method variance from the
 * per-Prey (Capture, Fitness-clock time) pairs. Fitness = 60 * sum(C) / sum(T),
 * T in seconds, so Fitness is Captures per minute. A deck with no Capture uses
 * 0.5 Capture (continuity correction) so the logarithm is defined.
 */
export function fitnessFromPrey(captures: ArrayLike<number>, times: ArrayLike<number>): { logF: number; variance: number } {
  const n = captures.length
  let sc = 0
  let st = 0
  for (let i = 0; i < n; i++) {
    sc += captures[i] as number
    st += times[i] as number
  }
  const cbar = Math.max(sc, 0.5) / n
  const tbar = st / n
  let vcc = 0
  let vtt = 0
  let vct = 0
  for (let i = 0; i < n; i++) {
    const dc = (captures[i] as number) - sc / n
    const dt = (times[i] as number) - tbar
    vcc += dc * dc
    vtt += dt * dt
    vct += dc * dt
  }
  vcc /= n - 1
  vtt /= n - 1
  vct /= n - 1
  const perPrey = vcc / (cbar * cbar) + vtt / (tbar * tbar) - (2 * vct) / (cbar * tbar)
  // A deck with every Prey captured in identical time has zero sample variance;
  // floor at the size of one Capture in n squared so weights stay finite.
  const floor = 1 / (n * n)
  return { logF: Math.log((60 * Math.max(sc, 0.5)) / st), variance: Math.max(perPrey / n, floor) }
}

export type VisitOrder = 'sweep' | 'random'

export interface GenerationPlan {
  /** Candidate positions, ascending. */
  candidates: number[]
  /** Index into `candidates` for each visit, in play order. */
  visits: number[]
  /** Unscored Warm-up Prey before each visit (lead-in included on the first). */
  warmups: number[]
}

/**
 * Candidates and visit order for one Generation (memo 3.1 GENERATION g).
 * C = { xc - w, xc - w/3 + j1, xc + w/3 + j2, xc + w }, j ~ U(-w/9, w/9).
 * 'sweep': ascending or descending (fair coin), then the reverse: 8 visits.
 * 'random': the same 8 visits in a uniformly random order (memo 1 comparison).
 * Warm-up: leadPrey on the first visit of the Generation, plus warmupOutward on
 * a Candidate's first visit in the Generation and warmupReturn on later ones.
 */
export function planSweepGeneration(xc: number, w: number, rng: Rng, config: SelectionConfig, order: VisitOrder = 'sweep'): GenerationPlan {
  const j1 = rng.between(-w / 9, w / 9)
  const j2 = rng.between(-w / 9, w / 9)
  const candidates = [xc - w, xc - w / 3 + j1, xc + w / 3 + j2, xc + w]
  const ascending = rng.bernoulli(0.5)
  const outward = ascending ? [0, 1, 2, 3] : [3, 2, 1, 0]
  let visits = [...outward, ...[...outward].reverse()]
  if (order === 'random') visits = rng.shuffle(visits)
  return { candidates, visits, warmups: warmupSchedule(visits, config) }
}

/** Warm-up lengths for a visit sequence under the memo 3.1 rule. */
export function warmupSchedule(visits: number[], config: SelectionConfig): number[] {
  const seen = new Set<number>()
  return visits.map((k, i) => {
    const first = !seen.has(k)
    seen.add(k)
    return (i === 0 ? config.leadPrey : 0) + (first ? config.warmupOutward : config.warmupReturn)
  })
}

export interface LackOfFit {
  /** Pure-error F test of the quadratic against one mean per Candidate per Generation. */
  pShape: number
  /** Chi-square test of replicate scatter against the per-Prey variances. */
  pDispersion: number
  flagged: boolean
}

export interface Estimate {
  /** Ideal sensitivity, log2(Counts per 360). */
  xHat: number
  /** Ideal range, log2(Counts per 360). */
  lo: number
  hi: number
  /** True when the Fieller set is a bounded interval around a maximum inside the explored span. */
  bounded: boolean
  /** Curvature and slope of log Fitness about xbar. */
  a: number
  b: number
  /** GAMMA^2-inflated covariance entries of (a, b). */
  vaa: number
  vab: number
  vbb: number
  df: number
  /** Critical value t(1 - (1 - CONF)/2, df). */
  tCrit: number
  xbar: number
  /** Span of every Candidate shown so far. */
  spanLo: number
  spanHi: number
  lackOfFit: LackOfFit
  /**
   * Simultaneous (1 - flatAlpha) upper bound on the largest log-Fitness
   * difference between any two points of the Ideal range.
   */
  flatLossBound: number
}

interface DesignColumns {
  rows: number[][]
  generations: number[]
}

function generationIndex(visits: VisitRecord[]): Map<number, number> {
  const gens = [...new Set(visits.map((v) => v.generation))].sort((p, q) => p - q)
  return new Map(gens.map((g, i) => [g, i]))
}

function generationMeanTimes(visits: VisitRecord[], index: Map<number, number>): number[] {
  const sums = new Array<number>(index.size).fill(0)
  const counts = new Array<number>(index.size).fill(0)
  for (const v of visits) {
    const k = index.get(v.generation) as number
    sums[k] = (sums[k] as number) + v.time
    counts[k] = (counts[k] as number) + 1
  }
  return sums.map((s, i) => s / (counts[i] as number))
}

/** Quadratic model: one level and one time slope per Generation, shared b and a. */
function quadraticDesign(visits: VisitRecord[], xbar: number): DesignColumns {
  const index = generationIndex(visits)
  const tbar = generationMeanTimes(visits, index)
  const G = index.size
  const rows = visits.map((v) => {
    const k = index.get(v.generation) as number
    const row = new Array<number>(2 * G + 2).fill(0)
    row[k] = 1
    row[G + k] = v.time - (tbar[k] as number)
    const u = v.x - xbar
    row[2 * G] = u
    row[2 * G + 1] = u * u
    return row
  })
  return { rows, generations: [...index.keys()] }
}

/** Saturated model for lack of fit: one mean per (Generation, Candidate) and one time slope per Generation. */
function saturatedDesign(visits: VisitRecord[]): number[][] {
  const index = generationIndex(visits)
  const tbar = generationMeanTimes(visits, index)
  const cells = new Map<string, number>()
  for (const v of visits) {
    const key = `${v.generation}:${v.x}`
    if (!cells.has(key)) cells.set(key, cells.size)
  }
  const G = index.size
  const K = cells.size
  return visits.map((v) => {
    const row = new Array<number>(K + G).fill(0)
    row[cells.get(`${v.generation}:${v.x}`) as number] = 1
    const k = index.get(v.generation) as number
    row[K + k] = v.time - (tbar[k] as number)
    return row
  })
}

/**
 * Lack-of-fit check (memo 9 risk 7; helper-2 request 6).
 *
 * Two components, each at level lackOfFitAlpha / 2, flagged if either rejects:
 *
 * 1. Shape (Candidate means). Fit the saturated model, one mean per Candidate
 *    per Generation plus one time slope per Generation, by the same weighted
 *    least squares. With weighted residual sums RSS_q (quadratic) and RSS_s
 *    (saturated), F = [(RSS_q - RSS_s)/(p_s - p_q)] / [RSS_s/(n - p_s)] is
 *    referred to F(p_s - p_q, n - p_s). Rejection means the Candidate means
 *    are not a quadratic in log2 Counts per 360 (two peaks, strong asymmetry).
 *
 * 2. Dispersion. Under the model, with weights 1/v from each visit's own
 *    per-Prey variance, RSS_s is approximately chi-square on n - p_s degrees
 *    of freedom. An upper-tail rejection means replicate visits of one
 *    Candidate disagree by more than their Prey-level noise allows (outlier
 *    visits, an interrupted session).
 *
 * A flagged check blocks CONFIRMED and CONFIRMED_FLAT for that Generation, so a
 * Selection whose check keeps failing ends UNRESOLVED at G_MAX (memo 9, risk 7).
 * Neither component changes the Ideal sensitivity or the Ideal range.
 */
export function lackOfFit(visits: VisitRecord[], rssQuadratic: number, pQuadratic: number, alpha: number): LackOfFit {
  const y = visits.map((v) => v.logF)
  const w = visits.map((v) => 1 / v.variance)
  const sat = weightedLeastSquares(saturatedDesign(visits), y, w)
  if (sat === null || sat.df <= 0 || sat.p - pQuadratic <= 0) return { pShape: 1, pDispersion: 1, flagged: false }
  const dfLof = sat.p - pQuadratic
  const fStat = (Math.max(rssQuadratic - sat.rss, 0) / dfLof) / (sat.rss / sat.df)
  const pShape = 1 - fCdf(fStat, dfLof, sat.df)
  const pDispersion = 1 - chiSquareCdf(sat.rss, sat.df)
  return { pShape, pDispersion, flagged: pShape < alpha / 2 || pDispersion < alpha / 2 }
}

/**
 * ESTIMATE(D) of memo 3.1.
 *
 * Weighted least squares with weights 1/v of
 *   log F = m_g + d_g (t - tbar_g) + b (x - xbar) + a (x - xbar)^2.
 * The covariance of (a, b) is the usual WLS covariance s^2 (X'WX)^-1, with
 * s^2 = weighted RSS / df, inflated by GAMMA^2. The Ideal range is the Fieller
 * set { u : (b + 2 a u)^2 <= t^2 (V_bb + 4 u V_ab + 4 u^2 V_aa) } shifted by
 * xbar, with t = t(1 - (1 - CONF)/2, df). When the set is unbounded, empty, or
 * surrounds a minimum (a >= 0), the Ideal range is the explored span; the
 * result is always clipped to the explored span. The Ideal sensitivity is the
 * vertex xbar - b/(2a) when a < 0, otherwise the Candidate with the highest
 * adjusted mean log Fitness; it is clipped to the explored span.
 */
export function estimate(visits: VisitRecord[], config: SelectionConfig = DEFAULT_SELECTION): Estimate {
  let spanLo = Infinity
  let spanHi = -Infinity
  let xsum = 0
  for (const v of visits) {
    spanLo = Math.min(spanLo, v.x)
    spanHi = Math.max(spanHi, v.x)
    xsum += v.x
  }
  const xbar = xsum / visits.length
  const design = quadraticDesign(visits, xbar)
  const y = visits.map((v) => v.logF)
  const w = visits.map((v) => 1 / v.variance)
  const fit = weightedLeastSquares(design.rows, y, w)
  const fallback = (): Estimate => ({
    xHat: 0.5 * (spanLo + spanHi), lo: spanLo, hi: spanHi, bounded: false, a: 0, b: 0, vaa: Infinity, vab: 0, vbb: Infinity,
    df: 0, tCrit: Infinity, xbar, spanLo, spanHi, lackOfFit: { pShape: 1, pDispersion: 1, flagged: false }, flatLossBound: Infinity,
  })
  if (fit === null || fit.df <= 0) return fallback()
  const G = design.generations.length
  const ib = 2 * G
  const ia = 2 * G + 1
  const b = fit.coef[ib] as number
  const a = fit.coef[ia] as number
  const s2 = fit.rss / fit.df
  const g2 = config.gamma * config.gamma
  const vbb = g2 * s2 * ((fit.xtwxInverse[ib] as number[])[ib] as number)
  const vaa = g2 * s2 * ((fit.xtwxInverse[ia] as number[])[ia] as number)
  const vab = g2 * s2 * ((fit.xtwxInverse[ia] as number[])[ib] as number)
  const tCrit = tQuantile(1 - (1 - config.confidence) / 2, fit.df)
  const t2 = tCrit * tCrit

  // Fieller set: A u^2 + B u + C <= 0.
  const A = a * a - t2 * vaa
  const B = a * b - t2 * vab
  const C = (b * b - t2 * vbb) / 4
  let lo = spanLo
  let hi = spanHi
  let bounded = false
  if (a < 0 && A > 0) {
    const disc = B * B - 4 * A * C
    if (disc >= 0) {
      const r = Math.sqrt(disc)
      const u1 = (-B - r) / (2 * A)
      const u2 = (-B + r) / (2 * A)
      const l = Math.max(xbar + Math.min(u1, u2), spanLo)
      const h = Math.min(xbar + Math.max(u1, u2), spanHi)
      if (l <= h) {
        lo = l
        hi = h
        bounded = true
      }
    }
  }

  let xHat: number
  if (a < 0) {
    xHat = xbar - b / (2 * a)
  } else {
    xHat = bestAdjustedCandidate(visits, design.rows, fit.coef, ib)
  }
  xHat = Math.min(Math.max(xHat, spanLo), spanHi)

  return {
    xHat, lo, hi, bounded, a, b, vaa, vab, vbb, df: fit.df, tCrit, xbar, spanLo, spanHi,
    lackOfFit: lackOfFit(visits, fit.rss, fit.p, config.lackOfFitAlpha),
    flatLossBound: flatLossBound(lo - xbar, hi - xbar, a, b, vaa, vab, vbb, fit.df, config.flatAlpha),
  }
}

/** Candidate whose visits have the highest mean log F after removing each Generation's level and time slope. */
function bestAdjustedCandidate(visits: VisitRecord[], rows: number[][], coef: number[], nuisanceColumns: number): number {
  const sums = new Map<number, { s: number; n: number }>()
  visits.forEach((v, i) => {
    const row = rows[i] as number[]
    let nuisance = 0
    for (let k = 0; k < nuisanceColumns; k++) nuisance += (row[k] as number) * (coef[k] as number)
    const cell = sums.get(v.x) ?? { s: 0, n: 0 }
    cell.s += v.logF - nuisance
    cell.n += 1
    sums.set(v.x, cell)
  })
  let best = NaN
  let bestValue = -Infinity
  for (const [x, cell] of sums) {
    const m = cell.s / cell.n
    if (m > bestValue) {
      bestValue = m
      best = x
    }
  }
  return best
}

/**
 * CONFIRMED_FLAT equivalence bound (memo 3.1 rule, rebuilt as memo 9 risk 12 asks).
 *
 * The fitted log Fitness about xbar is f(u) = b u + a u^2. For every ordered
 * pair (u_i, u_j) on an 11-point grid over the Ideal range, the difference
 * f(u_i) - f(u_j) = c'(b, a) with c = (u_i - u_j, u_i^2 - u_j^2) gets the
 * Scheffe upper bound c'theta + q sqrt(c'Vc), q^2 = 2 F(1 - alpha; 2, df),
 * simultaneous over all such contrasts. The returned value is the largest of
 * these bounds: with confidence 1 - alpha no point of the Ideal range is more
 * than that far (in log Fitness) below any other point of it. CONFIRMED_FLAT
 * requires it to be below -ln(1 - flatMargin).
 */
export function flatLossBound(uLo: number, uHi: number, a: number, b: number, vaa: number, vab: number, vbb: number, df: number, alpha: number): number {
  if (!(df > 0) || !Number.isFinite(vaa) || !Number.isFinite(vbb)) return Infinity
  const q = Math.sqrt(2 * fQuantile(1 - alpha, 2, df))
  const n = 11
  const us: number[] = []
  for (let i = 0; i < n; i++) us.push(uLo + ((uHi - uLo) * i) / (n - 1))
  let worst = 0
  for (const ui of us) {
    for (const uj of us) {
      if (ui === uj) continue
      const c1 = ui - uj
      const c2 = ui * ui - uj * uj
      const diff = b * c1 + a * c2
      const v = c1 * c1 * vbb + 2 * c1 * c2 * vab + c2 * c2 * vaa
      worst = Math.max(worst, diff + q * Math.sqrt(Math.max(v, 0)))
    }
  }
  return worst
}

/** NEXT GENERATION of memo 3.1: re-centre on the Ideal sensitivity; window from the Ideal range. */
export function nextWindow(est: Estimate, config: SelectionConfig = DEFAULT_SELECTION): { center: number; halfWidth: number } {
  const half = 0.5 * (est.hi - est.lo)
  return { center: est.xHat, halfWidth: Math.min(Math.max(1.25 * half, config.windowMin), config.windowStart) }
}

export type SelectionStatus = 'CONTINUE' | 'CONFIRMED' | 'CONFIRMED_FLAT' | 'UNRESOLVED'

/**
 * STOP rule of memo 3.1, evaluated after Generation g (1-based) with the
 * estimates of Generations g-1 and g.
 * CONFIRMED: g >= G_MIN, |xHat(g) - xHat(g-1)| <= STABLE, width(R) <= WIDTH_CONF,
 *   the Fieller set bounded, and the lack-of-fit check passed.
 * CONFIRMED_FLAT: g >= G_MIN, not CONFIRMED, lack-of-fit passed, and the
 *   equivalence bound below -ln(1 - flatMargin) (see flatLossBound).
 * UNRESOLVED: g = G_MAX and neither of the above.
 */
export function stopStatus(g: number, current: Estimate, previous: Estimate | null, config: SelectionConfig = DEFAULT_SELECTION): SelectionStatus {
  if (g < config.minGenerations) return 'CONTINUE'
  const fitOk = !current.lackOfFit.flagged
  if (
    fitOk && previous !== null && current.bounded &&
    Math.abs(current.xHat - previous.xHat) <= config.stable &&
    current.hi - current.lo <= config.widthConfirm
  ) {
    return 'CONFIRMED'
  }
  if (fitOk && current.flatLossBound < -Math.log(1 - config.flatMargin)) return 'CONFIRMED_FLAT'
  return g >= config.maxGenerations ? 'UNRESOLVED' : 'CONTINUE'
}

/** Ideal sensitivity and Ideal range in Counts per 360 (memo 3.1 RESULT). */
export function toCountsPer360(est: Estimate): { idealSensitivity: number; idealRange: [number, number] } {
  return { idealSensitivity: 2 ** est.xHat, idealRange: [2 ** est.lo, 2 ** est.hi] }
}
