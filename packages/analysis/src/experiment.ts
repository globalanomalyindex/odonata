/**
 * Level 0 Simulated-player experiments: drive a Selection design with a
 * Simulated player and record, per Generation, what the estimator reported
 * against the known Ideal sensitivity. Every entry point takes an explicit seed.
 */
import { createRng } from './rng.ts'
import {
  DEFAULT_SELECTION, coarseCentre, estimate, fitnessFromPrey, nextWindow, planGeneration, reportedRange, stopStatus,
  type Estimate, type SelectionConfig, type SelectionStatus, type VisitOrder, type VisitRecord,
} from './selection.ts'
import {
  currentPeakedness, fitnessRatio, playVisit, startSession, trueRangeLoss, withFamiliarityCentre, type Level0Player, type PlayedVisit,
} from './simulatedPlayer.ts'

/** Within 15% and within 25% of the known peak, in Octaves (log2 1.15 and log2 1.25). */
export const WITHIN_15 = Math.log2(1.15)
export const WITHIN_25 = Math.log2(1.25)

export interface GenerationOutcome {
  generation: number
  /** Known Ideal sensitivity in this Generation (moves only when Familiarity follows use, ST-12). */
  ideal: number
  xHat: number
  /** Ideal range (internal: the range the width test and the next Window use). */
  lo: number
  hi: number
  bounded: boolean
  /** Ideal range contains the known Ideal sensitivity (null when the Player is exactly flat). */
  covered: boolean | null
  /** Range reported to the Player at this status (differs from [lo, hi] only for CONFIRMED under ST-5 (b, reported) or (c)). */
  reportedLo: number
  reportedHi: number
  reportedCovered: boolean | null
  /** xHat minus the known Ideal sensitivity, Octaves (NaN when exactly flat). */
  error: number
  /** Fitness at xHat relative to peak Fitness. */
  fitnessRatio: number
  status: SelectionStatus
  lackOfFitFlag: boolean
  lackOfFitShapeRejects: boolean
  lackOfFitDispersionRejects: boolean
  /** Curvature and its GAMMA-inflated variance; slope and its variance; critical values. */
  a: number
  vaa: number
  b: number
  vbb: number
  df: number
  tCrit: number
  tFlat: number
  /** One-sided upper bound on Peakedness, c_U. */
  peakednessUpper: number
  /** True log-Fitness range over the Ideal range. */
  trueRangeLoss: number
  /** Delta-method SD of the vertex from the fit (NaN unless a < 0). */
  vertexSe: number
  /** Session minutes in this Generation. */
  minutes: number
}

export interface PlayerOutcome {
  id: number
  stratum: Level0Player['stratum']
  /** Model Peakedness (curve without Familiarity). */
  c: number
  /** Glossary Peakedness of the current curve (Familiarity and asymmetry included). */
  cCurrent: number
  ideal: number
  currentSensitivity: number
  tauAdapt: number
  generations: GenerationOutcome[]
}

export interface SweepOptions {
  config: SelectionConfig
  generations: number
  order: VisitOrder
  /** false: a control that never re-centres (Candidates stay at the Current sensitivity +- W0). */
  recentre: boolean
  /** Fallback F3: the Player uses the provisional result between Generations. */
  provisionalBetweenGenerations: boolean
  /**
   * ST-12: share of the way the Familiarity centre moves to the value in use
   * after each Generation (0: fixed at the Current sensitivity; 1: fully; 0.5:
   * by half). Needs provisionalBetweenGenerations.
   */
  familiarityFollowsUse: number
}

export const DEFAULT_SWEEP: SweepOptions = {
  config: DEFAULT_SELECTION,
  generations: 8,
  order: 'sweep',
  recentre: true,
  provisionalBetweenGenerations: false,
  familiarityFollowsUse: 0,
}

/** Vertex SD by the delta method from the (unscaled by GAMMA) covariance. */
export function vertexSe(est: Pick<Estimate, 'a' | 'b' | 'vaa' | 'vab' | 'vbb'>, gamma: number): number {
  if (!(est.a < 0)) return NaN
  const g2 = gamma * gamma
  const a = est.a
  const b = est.b
  // x = xbar - b/(2a); dx/db = -1/(2a); dx/da = b/(2a^2)
  const db = -1 / (2 * a)
  const da = b / (2 * a * a)
  const v = (db * db * est.vbb + 2 * db * da * est.vab + da * da * est.vaa) / g2
  return Math.sqrt(Math.max(v, 0))
}

export function summariseGeneration(
  p: Level0Player, g: number, est: Estimate, prev: Estimate | null, config: SelectionConfig, minutes: number,
): GenerationOutcome {
  const flat = Number.isNaN(p.ideal)
  const status = stopStatus(g, est, prev, config)
  const rep = reportedRange(est, status, config)
  return {
    generation: g,
    ideal: p.ideal,
    xHat: est.xHat,
    lo: est.lo,
    hi: est.hi,
    bounded: est.bounded,
    covered: flat ? null : est.lo <= p.ideal && p.ideal <= est.hi,
    reportedLo: rep.lo,
    reportedHi: rep.hi,
    reportedCovered: flat ? null : rep.lo <= p.ideal && p.ideal <= rep.hi,
    error: flat ? NaN : est.xHat - p.ideal,
    fitnessRatio: fitnessRatio(p, est.xHat),
    status,
    lackOfFitFlag: est.lackOfFit.flagged,
    lackOfFitShapeRejects: est.lackOfFit.shapeRejects,
    lackOfFitDispersionRejects: est.lackOfFit.dispersionRejects,
    a: est.a,
    vaa: est.vaa,
    b: est.b,
    vbb: est.vbb,
    df: est.df,
    tCrit: est.tCrit,
    tFlat: est.tFlat,
    peakednessUpper: est.peakednessUpper,
    trueRangeLoss: trueRangeLoss(p, est.lo, est.hi),
    vertexSe: vertexSe(est, config.gamma),
    minutes,
  }
}

export interface SweepTrace {
  outcome: PlayerOutcome
  visits: VisitRecord[]
  prey: PlayedVisit[]
}

/**
 * Simulate Selection (spec 2.2) on one Simulated player for `generations`
 * Generations without stopping, recording the status each Generation would
 * have returned (it depends only on data so far, so the first status that is
 * not PROVISIONAL is where Selection would end).
 */
export function simulateSweep(p0: Level0Player, seed: number, options: Partial<SweepOptions> = {}, keepPrey = false): SweepTrace {
  const o: SweepOptions = { ...DEFAULT_SWEEP, ...options }
  const config = o.config
  const visits: VisitRecord[] = []
  const prey: PlayedVisit[] = []
  const generations: GenerationOutcome[] = []
  let p = p0
  let center = p.currentSensitivity
  let half = config.windowStart
  let adaptedStart = p.currentSensitivity
  let prev: Estimate | null = null
  for (let g = 1; g <= o.generations; g++) {
    const selRng = createRng(seed, p.id, g, 1)
    const playRng = createRng(seed, p.id, g, 2)
    const plan = o.recentre
      ? planGeneration(g, center, half, selRng, config, o.order)
      : planGeneration(g, p.currentSensitivity, config.windowStart, selRng, config, o.order)
    const session = startSession(p, adaptedStart, playRng)
    const genVisits: VisitRecord[] = []
    const genPrey: PlayedVisit[] = []
    plan.visits.forEach((k, i) => {
      const x = plan.candidates[k] as number
      const played = playVisit(p, session, x, plan.warmups[i] as number, config.scoredPrey, playRng)
      const f = fitnessFromPrey(played.captures, played.times)
      genVisits.push({ generation: g, x, time: played.midTime, logF: f.logF, variance: f.variance })
      genPrey.push(played)
    })
    let est: Estimate
    const coarse = config.coarseFirstGeneration
    if (g === 1 && coarse !== null && !coarse.pooled) {
      // Unpooled coarse first Generation: it reports its best Candidate and its explored span, centres
      // Generation 2 there with the full Window, and its Visits stay out of the fit.
      const own = estimate(genVisits, config)
      est = { ...own, xHat: coarseCentre(genVisits), lo: own.spanLo, hi: own.spanHi, bounded: false }
      center = est.xHat
      half = config.windowStart
    } else {
      visits.push(...genVisits)
      if (keepPrey) prey.push(...genPrey)
      est = estimate(visits, config)
      const next = nextWindow(est, config)
      center = next.center
      half = next.halfWidth
    }
    generations.push(summariseGeneration(p, g, est, prev, config, session.time))
    prev = est
    if (o.provisionalBetweenGenerations) {
      adaptedStart = est.xHat
      if (o.familiarityFollowsUse > 0) {
        p = withFamiliarityCentre(p, p.familiarityCentre + o.familiarityFollowsUse * (est.xHat - p.familiarityCentre))
      }
    }
  }
  return {
    outcome: {
      id: p0.id, stratum: p0.stratum, c: p0.c, cCurrent: currentPeakedness(p0), ideal: p0.ideal,
      currentSensitivity: p0.currentSensitivity, tauAdapt: p0.tauAdapt, generations,
    },
    visits,
    prey,
  }
}

export function simulateSweepPopulation(players: Level0Player[], seed: number, options: Partial<SweepOptions> = {}): PlayerOutcome[] {
  return players.map((p) => simulateSweep(p, seed, options).outcome)
}
