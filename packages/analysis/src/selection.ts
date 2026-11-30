/**
 * Selection's estimator (algorithm specification 2.2: a Sweep there and back,
 * a pooled local quadratic in log2 Counts per 360, the Fieller confidence set
 * for the vertex, and the three endings Confirmed, Flat top and Unresolved).
 *
 * This is the module that ships (ADR-0007). It sees only measured Fitness
 * (ADR-0008): per-Visit Captures and Fitness-clock times. Every position is
 * x = log2(Counts per 360) (ADR-0002); no cm/360 or DPI appears here.
 */
import type { Rng } from './rng.ts'
import { chiSquareCdf, fCdf, tQuantile } from './stats.ts'

export interface SelectionConfig {
  /** Candidates per Generation (spec M). */
  candidatesPerGeneration: number
  /** Window half-width at the start, Octaves (spec W0). */
  windowStart: number
  /** Window half-width floor, Octaves (spec W_MIN). */
  windowMin: number
  /** Extra Warm-up Prey on the first Visit of a Generation (spec N_FIRST). */
  warmupFirstVisitExtra: number
  /** Warm-up Prey on a Candidate's first Visit in a Generation (spec N_W1). */
  warmupOutward: number
  /** Warm-up Prey on a Candidate's return Visit (spec N_W2). */
  warmupReturn: number
  /** Scored Prey per Visit, one Deck (spec N_S). */
  scoredPrey: number
  /** Confidence level of the Ideal range (spec CONF). */
  confidence: number
  /** Interval inflation (spec GAMMA). */
  gamma: number
  /** Earliest Generation at which Selection may end Confirmed (spec G_MIN). */
  minGenerations: number
  /** Last Generation (spec G_MAX). */
  maxGenerations: number
  /** CONFIRMED needs an Ideal range no wider than this, Octaves (spec WIDTH_CONF). */
  widthConfirm: number
  /** CONFIRMED needs the Ideal sensitivity to move no more than this between Generations, Octaves (spec STABLE). */
  stable: number
  /** Total level of the lack-of-fit check (split equally over its two components). */
  lackOfFitAlpha: number
  /** Which lack-of-fit components block CONFIRMED and FLAT_TOP (ST-10). */
  lackOfFitBlocking: 'shapeAndDispersion' | 'dispersion'
  /** FLAT_TOP needs the upper bound on Peakedness below this (spec C_FLAT). */
  flatTopMaxPeakedness: number
  /** One-sided level of the Peakedness bound and the curvature guard (spec "flat level"). */
  flatTopLevel: number
  /** Earliest Generation at which Selection may end Flat top (spec G_FLAT_MIN). */
  flatTopMinGeneration: number
  /** FLAT_TOP needs the slope at the centre of the data not credibly non-zero (spec rule 5, first half). */
  flatTopSlopeCondition: boolean
  /** ST-5 (a): CONFIRMED needs the width condition at this Generation and the one before. */
  confirmWidthConsecutive: boolean
  /** ST-5 (b): Octaves added to each end of every bounded Ideal range (enters the width test and the next Window). */
  rangeAllowance: number
  /** ST-5 (b), reported variant: Octaves added to each end of a CONFIRMED result's reported range only. */
  confirmedRangeAllowance: number
  /** ST-5 (c): GAMMA used for a CONFIRMED result's reported range only; null uses `gamma`. */
  confirmedRangeGamma: number | null
  /**
   * ST-6: a coarse first Generation, or null. Generation 1 then places
   * `candidates` Candidates across a Window of half-width `halfWidth` Octaves
   * around the Current sensitivity, with the usual Sweep, Warm-up and Deck.
   * With `pooled` false (the algorithm memo's COARSE_GENERATION) it only
   * picks the centre of Generation 2, its best Candidate (coarseCentre), and
   * its Visits stay out of the fit; with `pooled` true they enter it.
   */
  coarseFirstGeneration: { candidates: number; halfWidth: number; pooled: boolean } | null
}

/** Algorithm specification v1, section 2.2. */
export const DEFAULT_SELECTION: SelectionConfig = {
  candidatesPerGeneration: 4,
  windowStart: 1.0,
  windowMin: 0.75,
  warmupFirstVisitExtra: 18,
  warmupOutward: 15,
  warmupReturn: 9,
  scoredPrey: 27,
  confidence: 0.9,
  gamma: 1.21,
  minGenerations: 3,
  maxGenerations: 8,
  widthConfirm: 0.6,
  stable: 0.15,
  lackOfFitAlpha: 0.05,
  // ST-10: the shape component lowered two-peak confirmed-wrong by less than 1 point, so only dispersion blocks.
  lackOfFitBlocking: 'dispersion',
  flatTopMaxPeakedness: 0.15,
  flatTopLevel: 0.05,
  flatTopMinGeneration: 4,
  flatTopSlopeCondition: true,
  confirmWidthConsecutive: false,
  rangeAllowance: 0,
  // ST-5 (b): coverage among CONFIRMED was below 85%; 0.03 Octave on each end of a CONFIRMED result's reported range reaches it.
  confirmedRangeAllowance: 0.03,
  confirmedRangeGamma: null,
  // ST-6: the rule fired (within 25% at Generation 4 below 75% at +-2 Octaves), but both coarse designs fail
  // must-pass V-table marks (V1b among them; results key st6), so it stays off pending the orchestrator.
  coarseFirstGeneration: null,
}

/** One scored Visit: a Candidate's Deck after its Warm-up. */
export interface VisitRecord {
  generation: number
  /** Candidate position, log2(Counts per 360). */
  x: number
  /** Session time at the middle of the scored Deck, minutes. */
  time: number
  /** log of measured Fitness (Captures per minute of Fitness clock). */
  logF: number
  /** Variance of logF from the Visit's own per-Prey (Capture, time) pairs. */
  variance: number
}

/**
 * log Fitness of one scored Deck and its delta-method variance from the
 * per-Prey (Capture, Fitness-clock time) pairs. Fitness = 60 * sum(C) / sum(T),
 * T in seconds, so Fitness is Captures per minute. A Deck with no Capture uses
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
  // A Deck with every Prey captured in identical time has zero sample variance;
  // floor at the size of one Capture in n squared so weights stay finite.
  const floor = 1 / (n * n)
  return { logF: Math.log((60 * Math.max(sc, 0.5)) / st), variance: Math.max(perPrey / n, floor) }
}

export type VisitOrder = 'sweep' | 'random'

export interface GenerationPlan {
  /** Candidate positions, ascending. */
  candidates: number[]
  /** Index into `candidates` for each Visit, in play order. */
  visits: number[]
  /** Unscored Warm-up Prey before each Visit (the first Visit's extra included). */
  warmups: number[]
}

/**
 * Candidate positions for one Generation.
 * M = 4 (spec 2.2): { xc - w, xc - w/3 + j1, xc + w/3 + j2, xc + w }, j ~ U(-w/9, w/9).
 * Other M (ST-10 uses 5): edges at xc +- w, interior Candidates evenly spaced
 * between them, each jittered by U(-s/6, s/6) with s the spacing (the M = 4
 * rule has the same ratio).
 */
export function candidateLayout(xc: number, w: number, rng: Rng, m: number): number[] {
  if (m === 4) {
    const j1 = rng.between(-w / 9, w / 9)
    const j2 = rng.between(-w / 9, w / 9)
    return [xc - w, xc - w / 3 + j1, xc + w / 3 + j2, xc + w]
  }
  const s = (2 * w) / (m - 1)
  const out = [xc - w]
  for (let k = 1; k < m - 1; k++) out.push(xc - w + k * s + rng.between(-s / 6, s / 6))
  out.push(xc + w)
  return out
}

/**
 * Candidates and Visit order for one Generation (spec 2.2 GENERATION g).
 * 'sweep': ascending or descending (fair coin), then the reverse: 2M Visits.
 * 'random': the same Visits in a uniformly random order (comparison only).
 * Warm-up: warmupFirstVisitExtra on the first Visit of the Generation, plus
 * warmupOutward on a Candidate's first Visit in the Generation and
 * warmupReturn on later ones.
 */
export function planSweepGeneration(xc: number, w: number, rng: Rng, config: SelectionConfig, order: VisitOrder = 'sweep'): GenerationPlan {
  const m = config.candidatesPerGeneration
  const candidates = candidateLayout(xc, w, rng, m)
  const ascending = rng.bernoulli(0.5)
  const up = Array.from({ length: m }, (_, k) => k)
  const outward = ascending ? up : [...up].reverse()
  let visits = [...outward, ...[...outward].reverse()]
  if (order === 'random') visits = rng.shuffle(visits)
  return { candidates, visits, warmups: warmupSchedule(visits, config) }
}

/**
 * The plan of Generation g: the coarse first Generation when configured
 * (ST-6) and g = 1, otherwise planSweepGeneration on the current Window.
 */
export function planGeneration(g: number, xc: number, w: number, rng: Rng, config: SelectionConfig, order: VisitOrder = 'sweep'): GenerationPlan {
  const coarse = config.coarseFirstGeneration
  if (g === 1 && coarse !== null) {
    return planSweepGeneration(xc, coarse.halfWidth, rng, { ...config, candidatesPerGeneration: coarse.candidates }, order)
  }
  return planSweepGeneration(xc, w, rng, config, order)
}

/**
 * Centre of Generation 2 after an unpooled coarse first Generation: the
 * Candidate with the highest mean log Fitness over its Visits (memo
 * COARSE_GENERATION, "the best"). In a Sweep each Candidate's two Visits sit
 * symmetrically about the session's middle, so a linear time trend cancels.
 */
export function coarseCentre(visits: VisitRecord[]): number {
  const sums = new Map<number, { s: number; n: number }>()
  for (const v of visits) {
    const cell = sums.get(v.x) ?? { s: 0, n: 0 }
    cell.s += v.logF
    cell.n += 1
    sums.set(v.x, cell)
  }
  let best = NaN
  let bestValue = -Infinity
  for (const [x, cell] of sums) {
    if (cell.s / cell.n > bestValue) {
      bestValue = cell.s / cell.n
      best = x
    }
  }
  return best
}

/** Warm-up lengths for a Visit sequence under the spec 2.2 rule. */
export function warmupSchedule(visits: number[], config: SelectionConfig): number[] {
  const seen = new Set<number>()
  return visits.map((k, i) => {
    const first = !seen.has(k)
    seen.add(k)
    return (i === 0 ? config.warmupFirstVisitExtra : 0) + (first ? config.warmupOutward : config.warmupReturn)
  })
}

export interface LackOfFit {
  /** Pure-error F test of the quadratic against one mean per Candidate per Generation. */
  pShape: number
  /** Chi-square test of replicate scatter against the per-Prey variances. */
  pDispersion: number
  /** True when a blocking component rejects (see SelectionConfig.lackOfFitBlocking). */
  flagged: boolean
  /** True when the shape component rejects at its level, blocking or not. */
  shapeRejects: boolean
  /** True when the dispersion component rejects at its level. */
  dispersionRejects: boolean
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
  /** Critical value t(1 - (1 - CONF)/2, df) of the Ideal range and the slope test. */
  tCrit: number
  /** One-sided critical value t(1 - flatTopLevel, df) of the Peakedness bound. */
  tFlat: number
  /** One-sided upper bound on Peakedness, c_U = 1 - exp(-(-a + tFlat sqrt(V_aa))). */
  peakednessUpper: number
  xbar: number
  /** Span of every Candidate shown so far. */
  spanLo: number
  spanHi: number
  lackOfFit: LackOfFit
}

/**
 * One Generation's Visits after the Generation's level and time slope are
 * projected out (weights 1/v). With z = x - ref and q = z^2, the pooled fit's
 * (b, a) block depends on the data only through these cross-products
 * (Frisch-Waugh-Lovell), so the estimate costs O(Visits), not O(Visits x
 * Generations^2), and equals the dense weighted least squares exactly in
 * exact arithmetic (test/selection.test.ts checks it against the dense fit).
 */
interface GenerationBlock {
  ref: number
  /** Residualised columns per Visit, in input order. */
  rz: number[]
  rq: number[]
  ry: number[]
  w: number[]
  /** Original Visits of the block (for the nuisance coefficients and the saturated fit). */
  visits: VisitRecord[]
  /** Unweighted mean session time of the Generation (time centring). */
  tbar: number
  /** Weighted residual sum of squares of the saturated within-Generation model, or null if singular. */
  rssSaturated: number | null
  /** Parameters of the saturated within-Generation model: one mean per Candidate plus one time slope. */
  pSaturated: number
}

/** Weighted regression of `col` on [1, T] within one Generation: returns (alpha, beta), or null if singular. */
function levelSlope(col: number[], T: number[], w: number[]): [number, number] | null {
  let W = 0
  let WT = 0
  let WTT = 0
  let Wc = 0
  let WTc = 0
  for (let i = 0; i < col.length; i++) {
    const wi = w[i] as number
    const ti = T[i] as number
    const ci = col[i] as number
    W += wi
    WT += wi * ti
    WTT += wi * ti * ti
    Wc += wi * ci
    WTc += wi * ti * ci
  }
  const det = W * WTT - WT * WT
  if (!(det > 0)) return null
  return [(WTT * Wc - WT * WTc) / det, (W * WTc - WT * Wc) / det]
}

function residualise(col: number[], T: number[], w: number[]): number[] | null {
  const ab = levelSlope(col, T, w)
  if (ab === null) return null
  return col.map((c, i) => c - ab[0] - ab[1] * (T[i] as number))
}

/** Saturated within-Generation fit: one mean per Candidate (exact x) and one time slope. */
function saturatedBlock(visits: VisitRecord[], T: number[], w: number[]): { rss: number | null; p: number } {
  const cells = new Map<number, number[]>()
  visits.forEach((v, i) => {
    const list = cells.get(v.x) ?? []
    list.push(i)
    cells.set(v.x, list)
  })
  const ry = new Array<number>(visits.length).fill(0)
  const rT = new Array<number>(visits.length).fill(0)
  for (const idx of cells.values()) {
    let sw = 0
    let sy = 0
    let st = 0
    for (const i of idx) {
      const wi = w[i] as number
      sw += wi
      sy += wi * (visits[i] as VisitRecord).logF
      st += wi * (T[i] as number)
    }
    for (const i of idx) {
      ry[i] = (visits[i] as VisitRecord).logF - sy / sw
      rT[i] = (T[i] as number) - st / sw
    }
  }
  let stt = 0
  let sty = 0
  for (let i = 0; i < visits.length; i++) {
    stt += (w[i] as number) * (rT[i] as number) ** 2
    sty += (w[i] as number) * (rT[i] as number) * (ry[i] as number)
  }
  const p = cells.size + 1
  if (!(stt > 0)) return { rss: null, p }
  const beta = sty / stt
  let rss = 0
  for (let i = 0; i < visits.length; i++) rss += (w[i] as number) * ((ry[i] as number) - beta * (rT[i] as number)) ** 2
  return { rss, p }
}

function buildBlocks(visits: VisitRecord[]): GenerationBlock[] | null {
  const groups = new Map<number, VisitRecord[]>()
  for (const v of visits) {
    const list = groups.get(v.generation) ?? []
    list.push(v)
    groups.set(v.generation, list)
  }
  const blocks: GenerationBlock[] = []
  for (const g of [...groups.keys()].sort((p, q) => p - q)) {
    const vs = groups.get(g) as VisitRecord[]
    const tbar = vs.reduce((s, v) => s + v.time, 0) / vs.length
    const ref = vs.reduce((s, v) => s + v.x, 0) / vs.length
    const T = vs.map((v) => v.time - tbar)
    const w = vs.map((v) => 1 / v.variance)
    const z = vs.map((v) => v.x - ref)
    const rz = residualise(z, T, w)
    const rq = residualise(z.map((d) => d * d), T, w)
    const ry = residualise(vs.map((v) => v.logF), T, w)
    if (rz === null || rq === null || ry === null) return null
    const sat = saturatedBlock(vs, T, w)
    blocks.push({ ref, rz, rq, ry, w, visits: vs, tbar, rssSaturated: sat.rss, pSaturated: sat.p })
  }
  return blocks
}

/**
 * The Fieller set { u : (b + 2au)^2 <= t^2 (V_bb + 4u V_ab + 4u^2 V_aa) },
 * shifted by xbar and clipped to the explored span. Unbounded, empty, or
 * around a minimum (a >= 0): the explored span, `bounded` false.
 */
export function fiellerRange(
  a: number, b: number, vaa: number, vab: number, vbb: number, tCrit: number, xbar: number, spanLo: number, spanHi: number,
): { lo: number; hi: number; bounded: boolean } {
  const t2 = tCrit * tCrit
  const A = a * a - t2 * vaa
  const B = a * b - t2 * vab
  const C = (b * b - t2 * vbb) / 4
  if (a < 0 && A > 0) {
    const disc = B * B - 4 * A * C
    if (disc >= 0) {
      const r = Math.sqrt(disc)
      const u1 = (-B - r) / (2 * A)
      const u2 = (-B + r) / (2 * A)
      const l = Math.max(xbar + Math.min(u1, u2), spanLo)
      const h = Math.min(xbar + Math.max(u1, u2), spanHi)
      if (l <= h) return { lo: l, hi: h, bounded: true }
    }
  }
  return { lo: spanLo, hi: spanHi, bounded: false }
}

/**
 * ESTIMATE(D) of spec 2.2.
 *
 * Weighted least squares with weights 1/v of
 *   log F = m_g + d_g (t - tbar_g) + b (x - xbar) + a (x - xbar)^2.
 * The covariance of (a, b) is the WLS covariance s^2 (X'WX)^-1, with
 * s^2 = weighted RSS / df and df = Visits - (2G + 2), inflated by GAMMA^2.
 * The Ideal range is the Fieller set at t(1 - (1 - CONF)/2, df) (see
 * fiellerRange), widened by `rangeAllowance` on each end when bounded, always
 * clipped to the explored span. The Ideal sensitivity is the vertex
 * xbar - b/(2a) when a < 0, otherwise the Candidate with the highest adjusted
 * mean log Fitness; it is clipped to the explored span. c_U is the one-sided
 * upper bound on Peakedness, 1 - exp(-(-a + t1 sqrt(V_aa))), t1 = t(1 - flat level, df).
 *
 * The fit is computed Generation by Generation (Frisch-Waugh-Lovell): each
 * Generation's level and time slope are projected out, and the shared (b, a)
 * come from the pooled 2 x 2 normal equations of the residualised columns.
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
  const noFit: LackOfFit = { pShape: 1, pDispersion: 1, flagged: false, shapeRejects: false, dispersionRejects: false }
  const fallback = (): Estimate => ({
    xHat: 0.5 * (spanLo + spanHi), lo: spanLo, hi: spanHi, bounded: false, a: 0, b: 0, vaa: Infinity, vab: 0, vbb: Infinity,
    df: 0, tCrit: Infinity, tFlat: Infinity, peakednessUpper: 1, xbar, spanLo, spanHi, lackOfFit: noFit,
  })
  const blocks = buildBlocks(visits)
  const G = blocks === null ? 0 : blocks.length
  const pQuadratic = 2 * G + 2
  const df = visits.length - pQuadratic
  if (blocks === null || df <= 0) return fallback()

  let suu = 0
  let suv = 0
  let svv = 0
  let suy = 0
  let svy = 0
  for (const blk of blocks) {
    const d = blk.ref - xbar
    let szz = 0
    let szq = 0
    let sqq = 0
    let szy = 0
    let sqy = 0
    for (let i = 0; i < blk.w.length; i++) {
      const wi = blk.w[i] as number
      const rz = blk.rz[i] as number
      const rq = blk.rq[i] as number
      const ry = blk.ry[i] as number
      szz += wi * rz * rz
      szq += wi * rz * rq
      sqq += wi * rq * rq
      szy += wi * rz * ry
      sqy += wi * rq * ry
    }
    // u = z + d and u^2 = q + 2 d z + d^2; the projection removes constants.
    suu += szz
    suv += szq + 2 * d * szz
    svv += sqq + 4 * d * szq + 4 * d * d * szz
    suy += szy
    svy += sqy + 2 * d * szy
  }
  const det = suu * svv - suv * suv
  if (!(suu > 0) || !(det > 0)) return fallback()
  const b = (svv * suy - suv * svy) / det
  const a = (suu * svy - suv * suy) / det
  let rss = 0
  for (const blk of blocks) {
    const d = blk.ref - xbar
    for (let i = 0; i < blk.w.length; i++) {
      const ru = blk.rz[i] as number
      const rv = (blk.rq[i] as number) + 2 * d * ru
      const e = (blk.ry[i] as number) - b * ru - a * rv
      rss += (blk.w[i] as number) * e * e
    }
  }
  const s2 = rss / df
  const g2 = config.gamma * config.gamma
  const vbb = (g2 * s2 * svv) / det
  const vaa = (g2 * s2 * suu) / det
  const vab = (-g2 * s2 * suv) / det
  const tCrit = tQuantile(1 - (1 - config.confidence) / 2, df)
  const tFlat = tQuantile(1 - config.flatTopLevel, df)

  const range = fiellerRange(a, b, vaa, vab, vbb, tCrit, xbar, spanLo, spanHi)
  let { lo, hi } = range
  if (range.bounded && config.rangeAllowance > 0) {
    lo = Math.max(lo - config.rangeAllowance, spanLo)
    hi = Math.min(hi + config.rangeAllowance, spanHi)
  }

  let xHat = a < 0 ? xbar - b / (2 * a) : bestAdjustedCandidate(blocks, xbar, a, b)
  xHat = Math.min(Math.max(xHat, spanLo), spanHi)

  return {
    xHat, lo, hi, bounded: range.bounded, a, b, vaa, vab, vbb, df, tCrit, tFlat,
    peakednessUpper: 1 - Math.exp(-(-a + tFlat * Math.sqrt(vaa))),
    xbar, spanLo, spanHi,
    lackOfFit: lackOfFit(blocks, rss, pQuadratic, visits.length, config),
  }
}

/**
 * Lack-of-fit check (spec 2.2; blocking rule per SelectionConfig.lackOfFitBlocking).
 *
 * Two components, each at level lackOfFitAlpha / 2:
 *
 * 1. Shape (Candidate means). Fit the saturated model, one mean per Candidate
 *    per Generation plus one time slope per Generation, by the same weighted
 *    least squares. With weighted residual sums RSS_q (quadratic) and RSS_s
 *    (saturated), F = [(RSS_q - RSS_s)/(p_s - p_q)] / [RSS_s/(n - p_s)] is
 *    referred to F(p_s - p_q, n - p_s). Rejection means the Candidate means
 *    are not a quadratic in log2 Counts per 360 (two peaks, strong asymmetry).
 *
 * 2. Dispersion. Under the model, with weights 1/v from each Visit's own
 *    per-Prey variance, RSS_s is approximately chi-square on n - p_s degrees
 *    of freedom. An upper-tail rejection means replicate Visits of one
 *    Candidate disagree by more than their Prey-level noise allows (outlier
 *    Visits, an interrupted session).
 *
 * A flagged check blocks CONFIRMED and FLAT_TOP for that Generation, so a
 * Selection whose check keeps failing ends UNRESOLVED at G_MAX. Neither
 * component changes the Ideal sensitivity or the Ideal range.
 */
function lackOfFit(blocks: GenerationBlock[], rssQuadratic: number, pQuadratic: number, n: number, config: SelectionConfig): LackOfFit {
  const none: LackOfFit = { pShape: 1, pDispersion: 1, flagged: false, shapeRejects: false, dispersionRejects: false }
  let rssS = 0
  let pS = 0
  for (const blk of blocks) {
    if (blk.rssSaturated === null) return none
    rssS += blk.rssSaturated
    pS += blk.pSaturated
  }
  const dfS = n - pS
  if (dfS <= 0 || pS - pQuadratic <= 0) return none
  const dfLof = pS - pQuadratic
  const fStat = (Math.max(rssQuadratic - rssS, 0) / dfLof) / (rssS / dfS)
  const pShape = 1 - fCdf(fStat, dfLof, dfS)
  const pDispersion = 1 - chiSquareCdf(rssS, dfS)
  const half = config.lackOfFitAlpha / 2
  const shapeRejects = pShape < half
  const dispersionRejects = pDispersion < half
  const flagged = config.lackOfFitBlocking === 'dispersion' ? dispersionRejects : shapeRejects || dispersionRejects
  return { pShape, pDispersion, flagged, shapeRejects, dispersionRejects }
}

/** Candidate whose Visits have the highest mean log F after removing each Generation's level and time slope. */
function bestAdjustedCandidate(blocks: GenerationBlock[], xbar: number, a: number, b: number): number {
  const sums = new Map<number, { s: number; n: number }>()
  for (const blk of blocks) {
    const T = blk.visits.map((v) => v.time - blk.tbar)
    const col = blk.visits.map((v) => v.logF - b * (v.x - xbar) - a * (v.x - xbar) ** 2)
    const ms = levelSlope(col, T, blk.w) as [number, number]
    blk.visits.forEach((v, i) => {
      const nuisance = ms[0] + ms[1] * (T[i] as number)
      const cell = sums.get(v.x) ?? { s: 0, n: 0 }
      cell.s += v.logF - nuisance
      cell.n += 1
      sums.set(v.x, cell)
    })
  }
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

/** NEXT GENERATION of spec 2.2: re-centre on the Ideal sensitivity; Window from the Ideal range. */
export function nextWindow(est: Estimate, config: SelectionConfig = DEFAULT_SELECTION): { center: number; halfWidth: number } {
  const half = 0.5 * (est.hi - est.lo)
  return { center: est.xHat, halfWidth: Math.min(Math.max(1.25 * half, config.windowMin), config.windowStart) }
}

export type SelectionStatus = 'PROVISIONAL' | 'CONFIRMED' | 'FLAT_TOP' | 'UNRESOLVED'

/** What the FLAT_TOP rule reads from an estimate. */
export type FlatTopInputs = Pick<Estimate, 'hi' | 'lo' | 'peakednessUpper' | 'a' | 'vaa' | 'b' | 'vbb' | 'tCrit' | 'tFlat'> & {
  lackOfFit: Pick<LackOfFit, 'flagged'>
}

/** The FLAT_TOP conditions of spec 2.2 and section 3, apart from "not CONFIRMED" (checked first by stopStatus). */
export function flatTopHolds(g: number, est: FlatTopInputs, config: SelectionConfig = DEFAULT_SELECTION): boolean {
  return (
    g >= config.flatTopMinGeneration &&
    !est.lackOfFit.flagged &&
    est.hi - est.lo > config.widthConfirm &&
    est.peakednessUpper < config.flatTopMaxPeakedness &&
    (!config.flatTopSlopeCondition || Math.abs(est.b) <= est.tCrit * Math.sqrt(est.vbb)) &&
    est.a - est.tFlat * Math.sqrt(est.vaa) <= 0
  )
}

/**
 * Status after Generation g (1-based), given the estimates of Generations
 * g-1 and g (spec 2.2 AFTER GENERATION g).
 * PROVISIONAL if g < G_MIN.
 * CONFIRMED: the Ideal range bounded, width(R) <= WIDTH_CONF (also at g-1
 *   under ST-5 (a)), |xHat(g) - xHat(g-1)| <= STABLE, lack of fit not flagged.
 * FLAT_TOP: otherwise, if flatTopHolds.
 * UNRESOLVED: otherwise, if g = G_MAX. PROVISIONAL otherwise.
 */
export function stopStatus(g: number, current: Estimate, previous: Estimate | null, config: SelectionConfig = DEFAULT_SELECTION): SelectionStatus {
  if (g < config.minGenerations) return 'PROVISIONAL'
  const fitOk = !current.lackOfFit.flagged
  const widthOk = current.hi - current.lo <= config.widthConfirm &&
    (!config.confirmWidthConsecutive || (previous !== null && previous.hi - previous.lo <= config.widthConfirm))
  if (fitOk && previous !== null && current.bounded && widthOk && Math.abs(current.xHat - previous.xHat) <= config.stable) {
    return 'CONFIRMED'
  }
  if (flatTopHolds(g, current, config)) return 'FLAT_TOP'
  return g >= config.maxGenerations ? 'UNRESOLVED' : 'PROVISIONAL'
}

/**
 * The Ideal range reported to the Player. It is the Ideal range, except for a
 * CONFIRMED result under the ST-5 options (b, reported variant) and (c): the
 * Fieller set recomputed at confirmedRangeGamma, then confirmedRangeAllowance
 * added to each end, clipped to the explored span.
 */
export function reportedRange(est: Estimate, status: SelectionStatus, config: SelectionConfig = DEFAULT_SELECTION): { lo: number; hi: number } {
  if (status !== 'CONFIRMED') return { lo: est.lo, hi: est.hi }
  let lo = est.lo
  let hi = est.hi
  if (config.confirmedRangeGamma !== null && config.confirmedRangeGamma !== config.gamma) {
    const s = (config.confirmedRangeGamma / config.gamma) ** 2
    const r = fiellerRange(est.a, est.b, est.vaa * s, est.vab * s, est.vbb * s, est.tCrit, est.xbar, est.spanLo, est.spanHi)
    lo = r.bounded ? Math.max(r.lo - config.rangeAllowance, est.spanLo) : r.lo
    hi = r.bounded ? Math.min(r.hi + config.rangeAllowance, est.spanHi) : r.hi
  }
  if (config.confirmedRangeAllowance > 0) {
    lo = Math.max(lo - config.confirmedRangeAllowance, est.spanLo)
    hi = Math.min(hi + config.confirmedRangeAllowance, est.spanHi)
  }
  return { lo, hi }
}

/** Ideal sensitivity and Ideal range in Counts per 360 (spec 2.2 report). */
export function toCountsPer360(est: Estimate): { idealSensitivity: number; idealRange: [number, number] } {
  return { idealSensitivity: 2 ** est.xHat, idealRange: [2 ** est.lo, 2 ** est.hi] }
}
