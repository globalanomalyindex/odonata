/**
 * Level 0 Simulated-player experiments: drive a Selection design with a
 * Simulated player and record, per Generation, what the estimator reported
 * against the known Ideal sensitivity. Every entry point takes an explicit seed.
 */
import { createRng } from './rng.ts'
import {
  DEFAULT_SELECTION, estimate, fitnessFromPrey, nextWindow, planSweepGeneration, stopStatus,
  type Estimate, type SelectionConfig, type SelectionStatus, type VisitOrder, type VisitRecord,
} from './selection.ts'
import {
  fitnessRatio, playVisit, startSession, trueRangeLoss, type Level0Player, type PlayedVisit,
} from './simulatedPlayer.ts'

/** Within 15% and within 25% of the known peak, as octaves (memo 3.4: "within 15% means within 0.20 octave"). */
export const WITHIN_15 = Math.log2(1.15)
export const WITHIN_25 = Math.log2(1.25)

export interface GenerationOutcome {
  generation: number
  xHat: number
  lo: number
  hi: number
  bounded: boolean
  /** Ideal range contains the known Ideal sensitivity (null when the Player is exactly flat). */
  covered: boolean | null
  /** xHat minus the known Ideal sensitivity, octaves (NaN when exactly flat). */
  error: number
  /** Fitness at xHat relative to peak Fitness. */
  fitnessRatio: number
  status: SelectionStatus
  lackOfFitFlag: boolean
  lackOfFitShapeP: number
  lackOfFitDispersionP: number
  /** CONFIRMED_FLAT equivalence bound, log Fitness (see selection.flatLossBound). */
  flatLossBound: number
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
  c: number
  ideal: number
  habitual: number
  tauAdapt: number
  generations: GenerationOutcome[]
}

export interface SweepOptions {
  config: SelectionConfig
  generations: number
  order: VisitOrder
  /** false: a control that never re-centres (Candidates stay at habitual +- W0). */
  recentre: boolean
  /** Fallback F3: the Player uses the provisional result between Generations. */
  provisionalBetweenGenerations: boolean
}

export const DEFAULT_SWEEP: SweepOptions = {
  config: DEFAULT_SELECTION,
  generations: 8,
  order: 'sweep',
  recentre: true,
  provisionalBetweenGenerations: false,
}

/** Vertex SD by the delta method from the (unscaled by GAMMA) covariance. */
export function vertexSe(est: Estimate, gamma: number): number {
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
  return {
    generation: g,
    xHat: est.xHat,
    lo: est.lo,
    hi: est.hi,
    bounded: est.bounded,
    covered: flat ? null : est.lo <= p.ideal && p.ideal <= est.hi,
    error: flat ? NaN : est.xHat - p.ideal,
    fitnessRatio: fitnessRatio(p, est.xHat),
    status: stopStatus(g, est, prev, config),
    lackOfFitFlag: est.lackOfFit.flagged,
    lackOfFitShapeP: est.lackOfFit.pShape,
    lackOfFitDispersionP: est.lackOfFit.pDispersion,
    flatLossBound: est.flatLossBound,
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
 * Simulate Design 3 (memo 3.1) on one Simulated player for `generations`
 * Generations without stopping, recording the stop status each Generation
 * would have returned (stopping depends only on data so far, so the first
 * non-CONTINUE status is where Selection would stop).
 */
export function simulateSweep(p: Level0Player, seed: number, options: Partial<SweepOptions> = {}, keepPrey = false): SweepTrace {
  const o: SweepOptions = { ...DEFAULT_SWEEP, ...options }
  const config = o.config
  const visits: VisitRecord[] = []
  const prey: PlayedVisit[] = []
  const generations: GenerationOutcome[] = []
  let center = p.habitual
  let half = config.windowStart
  let adaptedStart = p.habitual
  let prev: Estimate | null = null
  for (let g = 1; g <= o.generations; g++) {
    const selRng = createRng(seed, p.id, g, 1)
    const playRng = createRng(seed, p.id, g, 2)
    const plan = o.recentre
      ? planSweepGeneration(center, half, selRng, config, o.order)
      : planSweepGeneration(p.habitual, config.windowStart, selRng, config, o.order)
    const session = startSession(p, adaptedStart, playRng)
    plan.visits.forEach((k, i) => {
      const x = plan.candidates[k] as number
      const played = playVisit(p, session, x, plan.warmups[i] as number, config.scoredPrey, playRng)
      const f = fitnessFromPrey(played.captures, played.times)
      visits.push({ generation: g, x, time: played.midTime, logF: f.logF, variance: f.variance })
      if (keepPrey) prey.push(played)
    })
    const est = estimate(visits, config)
    generations.push(summariseGeneration(p, g, est, prev, config, session.time))
    prev = est
    const next = nextWindow(est, config)
    center = next.center
    half = next.halfWidth
    if (o.provisionalBetweenGenerations) adaptedStart = est.xHat
  }
  return {
    outcome: { id: p.id, stratum: p.stratum, c: p.c, ideal: p.ideal, habitual: p.habitual, tauAdapt: p.tauAdapt, generations },
    visits,
    prey,
  }
}

export function simulateSweepPopulation(players: Level0Player[], seed: number, options: Partial<SweepOptions> = {}): PlayerOutcome[] {
  return players.map((p) => simulateSweep(p, seed, options).outcome)
}
