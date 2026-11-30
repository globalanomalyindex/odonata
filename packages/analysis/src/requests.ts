/**
 * The helper-2 verification requests of memo 10 (requests 1-7) as pure,
 * seeded experiment functions. Each returns plain data; the Node-only script
 * scripts/experiments.ts writes it to disk. Population size and seed are
 * parameters so tests can exercise the same code small.
 */
import { simulateBayesOpt, simulateTournament } from './alternatives.ts'
import {
  simulateSweep, simulateSweepPopulation, WITHIN_15, WITHIN_25, type GenerationOutcome, type PlayerOutcome, type SweepOptions,
} from './experiment.ts'
import {
  FLAT, MIDDLE, PEAKED, atGeneration, biasTowardHabitual, confirmedWithin, coverage, firstStatus, fitnessWithin,
  medianWidth, meanWithSe, proportion, rmse, shareReaching, shareWithin, stoppingGeneration, type Estimate1, type StratumFilter,
} from './metrics.ts'
import { discriminability, strikePanel, type MissRule } from './missProxy.ts'
import { createRng, deriveSeed } from './rng.ts'
import { DEFAULT_SELECTION, estimate, fitnessFromPrey, type SelectionConfig, type VisitRecord } from './selection.ts'
import { drawPlayer, drawPopulation, type Level0Player, type PopulationOptions } from './simulatedPlayer.ts'
import { median, normalCdf, standardDeviation } from './stats.ts'

const withGamma = (gamma: number): SelectionConfig => ({ ...DEFAULT_SELECTION, gamma })

// ---------------------------------------------------------------------------
// Request 1: V table and fallback table (memo 7)

export interface VRow {
  id: string
  criterion: string
  passMark: string
  memo: string
  memoValue: number | null
  reproduced: Estimate1
  pass: boolean | null
}

export function simulateMain(size: number, seed: number, options: Partial<SweepOptions> = {}): PlayerOutcome[] {
  return simulateSweepPopulation(drawPopulation({ size, seed }), seed, { generations: 8, ...options })
}

export function simulateSpecial(size: number, seed: number, special: NonNullable<PopulationOptions['special']>, options: Partial<SweepOptions> = {}): PlayerOutcome[] {
  return simulateSweepPopulation(drawPopulation({ size, seed, special }), seed, { generations: 8, ...options })
}

/** V9 at Level 0: translate a Player by +1 octave (double every Counts per 360); the result must translate by exactly 1. */
export function equivarianceCheck(size: number, seed: number): { maxDeviation: number; players: number } {
  let worst = 0
  for (let id = 0; id < size; id++) {
    const p = drawPlayer(id, { size, seed })
    const q: Level0Player = { ...p, peak: p.peak + 1, habitual: p.habitual + 1, ideal: p.ideal + 1, idealNoFamiliarity: p.idealNoFamiliarity + 1 }
    const a = simulateSweep(p, seed, { generations: 4 }).outcome
    const b = simulateSweep(q, seed, { generations: 4 }).outcome
    a.generations.forEach((r, i) => {
      const s = b.generations[i] as GenerationOutcome
      worst = Math.max(worst, Math.abs(s.xHat - r.xHat - 1), Math.abs(s.lo - r.lo - 1), Math.abs(s.hi - r.hi - 1))
    })
  }
  return { maxDeviation: worst, players: size }
}

export function vTable(main: PlayerOutcome[], exactlyFlat: PlayerOutcome[], equivariance: { maxDeviation: number }): VRow[] {
  const rows: VRow[] = []
  const v1 = shareWithin(main, 4, WITHIN_15, PEAKED)
  rows.push({ id: 'V1', criterion: 'Within 15%, peaked stratum, after 4 Generations', passMark: '>= 75%', memo: '83%', memoValue: 0.83, reproduced: v1, pass: v1.value >= 0.75 })
  const v2 = shareWithin(main, 4, WITHIN_25)
  rows.push({ id: 'V2', criterion: 'Within 25%, whole population, after 4 Generations', passMark: '>= 75%', memo: '79%', memoValue: 0.79, reproduced: v2, pass: v2.value >= 0.75 })
  const v3 = fitnessWithin(main, 4, 0.02)
  rows.push({ id: 'V3', criterion: 'Fitness at the result within 2% of peak Fitness, whole population, after 4 Generations', passMark: '>= 85%', memo: '91%', memoValue: 0.91, reproduced: v3, pass: v3.value >= 0.85 })
  for (let g = 2; g <= 6; g++) {
    const all = coverage(main, g)
    const strata = [PEAKED, MIDDLE, FLAT].map((f) => coverage(main, g, f).value)
    rows.push({ id: `V4 g${g} overall`, criterion: `Coverage of the 90% Ideal range, Generation ${g}, overall`, passMark: '85-95%', memo: '88-93%', memoValue: null, reproduced: all, pass: all.value >= 0.85 && all.value <= 0.95 && Math.min(...strata) >= 0.8 })
    const pk = coverage(main, g, PEAKED)
    rows.push({ id: `V4 g${g} peaked`, criterion: `Coverage, Generation ${g}, peaked stratum`, passMark: '>= 80%', memo: '85-91%', memoValue: null, reproduced: pk, pass: pk.value >= 0.8 })
    const md = coverage(main, g, MIDDLE)
    rows.push({ id: `V4 g${g} middle`, criterion: `Coverage, Generation ${g}, middle stratum`, passMark: '>= 80%', memo: 'not given', memoValue: null, reproduced: md, pass: md.value >= 0.8 })
    const fl = coverage(main, g, FLAT)
    rows.push({ id: `V4 g${g} flat`, criterion: `Coverage, Generation ${g}, flat stratum`, passMark: '>= 80%', memo: 'not given', memoValue: null, reproduced: fl, pass: fl.value >= 0.8 })
  }
  const v5a = medianWidth(main, 4, PEAKED)
  rows.push({ id: 'V5a', criterion: 'Median Ideal range width, peaked stratum, after 4 Generations (octaves)', passMark: '<= 0.6', memo: '0.52', memoValue: 0.52, reproduced: v5a, pass: v5a.value <= 0.6 })
  const v5b = medianWidth(main, 4, FLAT)
  rows.push({ id: 'V5b', criterion: 'Median width, flat stratum, after 4 Generations (octaves)', passMark: '>= 1.5', memo: '2.3', memoValue: 2.3, reproduced: v5b, pass: v5b.value >= 1.5 })
  const widths = [2, 3, 4, 5, 6, 7, 8].map((g) => medianWidth(main, g).value)
  const nonIncreasing = widths.every((w, i) => i === 0 || w <= (widths[i - 1] as number) + 1e-12)
  rows.push({ id: 'V5c', criterion: `Median width from Generation 2 onward never increases (G2..G8: ${widths.map((w) => w.toFixed(3)).join(', ')})`, passMark: 'never increases', memo: 'Held', memoValue: null, reproduced: { value: nonIncreasing ? 1 : 0, se: 0, n: main.length }, pass: nonIncreasing })
  const v6a = confirmedWithin(main, 5, WITHIN_15)
  rows.push({ id: 'V6 (15%)', criterion: 'Among results CONFIRMED by Generation 5, within 15%', passMark: '>= 75%', memo: '80%', memoValue: 0.8, reproduced: v6a, pass: v6a.value >= 0.75 })
  const v6b = confirmedWithin(main, 5, WITHIN_25)
  rows.push({ id: 'V6 (25%)', criterion: 'Among results CONFIRMED by Generation 5, within 25%', passMark: '>= 90%', memo: '93%', memoValue: 0.93, reproduced: v6b, pass: v6b.value >= 0.9 })
  const v7 = shareReaching(exactlyFlat, 'CONFIRMED', 6)
  rows.push({ id: 'V7', criterion: 'CONFIRMED on exactly flat Fitness by Generation 6', passMark: '<= 5%', memo: '3%', memoValue: 0.03, reproduced: v7, pass: v7.value <= 0.05 })
  const v8 = biasTowardHabitual(main, 4, (o) => o.tauAdapt <= 0.5)
  rows.push({ id: 'V8', criterion: 'Mean signed error toward the habitual value, time constant <= 0.5 min, after 4 Generations (octaves)', passMark: '|.| <= 0.05', memo: '0.04 to 0.06', memoValue: 0.05, reproduced: v8, pass: Math.abs(v8.value) <= 0.05 })
  rows.push({ id: 'V9 (Level 0 proxy)', criterion: 'Doubling every Counts per 360 of the Simulated player (+1 octave) moves the result by exactly +1 octave, same seed (max deviation)', passMark: 'exact', memo: 'Not executed', memoValue: null, reproduced: { value: equivariance.maxDeviation, se: 0, n: 0 }, pass: equivariance.maxDeviation < 1e-9 })
  return rows
}

/** Memo C36 and memo 7 ADR-goal figures that sit beside the V table. */
export function c36Figures(main: PlayerOutcome[]): Record<string, Estimate1> {
  return {
    within15AllG4: shareWithin(main, 4, WITHIN_15),
    within15PeakedG4: shareWithin(main, 4, WITHIN_15, PEAKED),
    within25AllG4: shareWithin(main, 4, WITHIN_25),
    coverageAllG4: coverage(main, 4),
    medianWidthAllG4: medianWidth(main, 4),
    medianWidthPeakedG4: medianWidth(main, 4, PEAKED),
    medianWidthFlatG4: medianWidth(main, 4, FLAT),
    fitnessWithin2AllG4: fitnessWithin(main, 4, 0.02),
    confirmedByG5Peaked: shareReaching(main, 'CONFIRMED', 5, PEAKED),
    confirmedByG5All: shareReaching(main, 'CONFIRMED', 5),
    medianMinutesPerGeneration: { value: median(main.flatMap((o) => o.generations.slice(0, 4).map((r) => r.minutes))), se: NaN, n: main.length * 4 },
  }
}

export interface FallbackRow {
  id: string
  label: string
  memo: [string, string, string]
  memoValues: [number | null, number | null, number | null]
  reproduced: [Estimate1, Estimate1, Estimate1]
}

export function fallbackTable(size: number, seed: number, main: PlayerOutcome[]): FallbackRow[] {
  const triple = (outs: PlayerOutcome[], g: number): [Estimate1, Estimate1, Estimate1] => [
    shareWithin(outs, g, WITHIN_15, PEAKED), shareWithin(outs, g, WITHIN_15), shareWithin(outs, g, WITHIN_25),
  ]
  // 15-minute Generations: 330 Prey is about 10.2 min, so about 485 Prey; Warm-ups unchanged (114), scored (485 - 114) / 8 = 46 per visit.
  const f1 = simulateMain(size, seed, { generations: 4, config: { ...DEFAULT_SELECTION, scoredPrey: 46 } })
  const f3 = simulateMain(size, seed, { generations: 4, provisionalBetweenGenerations: true })
  const flatOnly = main.filter(FLAT)
  return [
    { id: 'F1', label: '15-minute Generations (46 scored Prey per visit), 4 of them', memo: ['93%', '71%', '86%'], memoValues: [0.93, 0.71, 0.86], reproduced: triple(f1, 4) },
    { id: 'F2', label: '10-minute Generations, 8 of them', memo: ['90%', '71%', '87%'], memoValues: [0.9, 0.71, 0.87], reproduced: triple(main, 8) },
    { id: 'F3', label: '10-minute Generations, 4 of them, Player uses the provisional result between Generations', memo: ['88%', '71%', '85%'], memoValues: [0.88, 0.71, 0.85], reproduced: triple(f3, 4) },
    { id: 'F4', label: 'c below 0.06 (flat stratum), within 15% after 8 Generations (memo: "Not reachable within 8 Generations")', memo: ['not reachable', '-', '-'], memoValues: [null, null, null], reproduced: [shareWithin(flatOnly, 8, WITHIN_15), shareWithin(flatOnly, 8, WITHIN_15), shareWithin(flatOnly, 8, WITHIN_25)] },
  ]
}

// ---------------------------------------------------------------------------
// Request 2: SD formula, coverage, GAMMA, bootstrap

/** Memo 3.4 (C35): SD(xHat) ~= CV1 / (2 c w sqrt(0.556 N_s G)). */
export function formulaSd(cv1: number, c: number, w: number, scoredPerGeneration: number, g: number): number {
  return cv1 / (2 * c * w * Math.sqrt(0.556 * scoredPerGeneration * g))
}

export interface FormulaRow {
  c: number
  formulaSd: number
  /** Same formula with the log curvature k = -ln(1 - c) in place of c. */
  formulaSdLogCurvature: number
  simulatedSd: Estimate1
  simulatedRobustSd: number
  relativeError: number
  relativeErrorLogCurvature: number
  within15Simulated: Estimate1
  within15Formula: number
  fullDesignSd: number
  fullDesignWithin15: Estimate1
}

function robustSd(xs: number[]): number {
  const m = median(xs)
  return 1.4826 * median(xs.map((x) => Math.abs(x - m)))
}

function sdWithSe(xs: number[]): Estimate1 {
  const s = standardDeviation(xs)
  return { value: s, se: s / Math.sqrt(2 * (xs.length - 1)), n: xs.length }
}

export function formulaCheck(size: number, seed: number, cs = [0.05, 0.08, 0.12, 0.2, 0.3], g = 4): FormulaRow[] {
  return cs.map((c) => {
    const benign = drawPopulation({ size, seed, fixedC: c, fixedCv1: 0.85, benign: true, centred: true })
    const outs = simulateSweepPopulation(benign, seed, { generations: g, recentre: false })
    const errs = outs.map((o) => atGeneration(o, g).error)
    const full = simulateSweepPopulation(drawPopulation({ size, seed, fixedC: c, fixedCv1: 0.85 }), seed, { generations: g })
    const fullErrs = full.map((o) => atGeneration(o, g).error)
    const f = formulaSd(0.85, c, 1, 216, g)
    const fk = formulaSd(0.85, -Math.log(1 - c), 1, 216, g)
    const sim = sdWithSe(errs)
    const z = WITHIN_15 / f
    return {
      c, formulaSd: f, formulaSdLogCurvature: fk, simulatedSd: sim, simulatedRobustSd: robustSd(errs),
      relativeError: (sim.value - f) / f, relativeErrorLogCurvature: (sim.value - fk) / fk,
      within15Simulated: proportion(errs.map((e) => Math.abs(e) <= WITHIN_15)),
      within15Formula: 2 * normalCdf(z) - 1,
      fullDesignSd: standardDeviation(fullErrs),
      fullDesignWithin15: proportion(fullErrs.map((e) => Math.abs(e) <= WITHIN_15)),
    }
  })
}

export interface CoverageReport {
  recentred: Record<string, Estimate1>
  notRecentred: Record<string, Estimate1>
  atStop: Record<string, Estimate1>
}

export function coverageReport(main: PlayerOutcome[], control: PlayerOutcome[]): CoverageReport {
  const per = (outs: PlayerOutcome[]) => {
    const r: Record<string, Estimate1> = {}
    for (let g = 1; g <= 6; g++) {
      r[`g${g} all`] = coverage(outs, g)
      r[`g${g} peaked`] = coverage(outs, g, PEAKED)
      r[`g${g} middle`] = coverage(outs, g, MIDDLE)
      r[`g${g} flat`] = coverage(outs, g, FLAT)
    }
    r['pooled g2-6 all'] = proportion(outs.flatMap((o) => o.generations.slice(1, 6).map((x) => x.covered)).filter((c): c is boolean => c !== null))
    return r
  }
  const stops = main.map((o) => stoppingGeneration(o))
  const byStatus = (s: GenerationOutcome['status']) => proportion(stops.filter((r) => r.status === s).map((r) => r.covered).filter((c): c is boolean => c !== null))
  return {
    recentred: per(main),
    notRecentred: per(control),
    atStop: {
      'all stops': proportion(stops.map((r) => r.covered).filter((c): c is boolean => c !== null)),
      CONFIRMED: byStatus('CONFIRMED'),
      CONFIRMED_FLAT: byStatus('CONFIRMED_FLAT'),
      UNRESOLVED: byStatus('UNRESOLVED'),
      'share CONFIRMED': proportion(stops.map((r) => r.status === 'CONFIRMED')),
      'share CONFIRMED_FLAT': proportion(stops.map((r) => r.status === 'CONFIRMED_FLAT')),
      'share UNRESOLVED': proportion(stops.map((r) => r.status === 'UNRESOLVED')),
      'mean stopping Generation': meanWithSe(stops.map((r) => r.generation)),
    },
  }
}

export interface GammaRow {
  gamma: number
  pooledG2to6: Estimate1
  minPerGenerationOverall: number
  maxPerGenerationOverall: number
  minPerStratum: number
  atStop: Estimate1
}

export function gammaCalibration(size: number, seed: number, gammas = [1.0, 1.05, 1.1, 1.15, 1.2, 1.25, 1.3]): { rows: GammaRow[]; chosen: number | null; interpolated: number | null } {
  const players = drawPopulation({ size, seed })
  const rows = gammas.map((gamma) => {
    const outs = simulateSweepPopulation(players, seed, { generations: 8, config: withGamma(gamma) })
    const perG = [2, 3, 4, 5, 6].map((g) => coverage(outs, g).value)
    const perStratum = [2, 3, 4, 5, 6].flatMap((g) => [PEAKED, MIDDLE, FLAT].map((f) => coverage(outs, g, f).value))
    const stops = outs.map((o) => stoppingGeneration(o))
    return {
      gamma,
      pooledG2to6: proportion(outs.flatMap((o) => o.generations.slice(1, 6).map((x) => x.covered)).filter((c): c is boolean => c !== null)),
      minPerGenerationOverall: Math.min(...perG),
      maxPerGenerationOverall: Math.max(...perG),
      minPerStratum: Math.min(...perStratum),
      atStop: proportion(stops.map((r) => r.covered).filter((c): c is boolean => c !== null)),
    }
  })
  const ok = rows.find((r) => r.pooledG2to6.value >= 0.9)
  // Linear interpolation of the pooled coverage between the grid points that bracket 90%.
  let interpolated: number | null = null
  for (let i = 1; i < rows.length; i++) {
    const a = rows[i - 1] as GammaRow
    const b = rows[i] as GammaRow
    if (a.pooledG2to6.value < 0.9 && b.pooledG2to6.value >= 0.9) {
      interpolated = a.gamma + ((0.9 - a.pooledG2to6.value) * (b.gamma - a.gamma)) / (b.pooledG2to6.value - a.pooledG2to6.value)
    }
  }
  return { rows, chosen: ok ? ok.gamma : null, interpolated }
}

export interface BootstrapRow {
  label: string
  c: number
  replicates: number
  trueSd: number
  formulaSd: number
  meanBootstrapSd: number
  /** Median over replicates of the delta-method SE of the vertex. */
  meanDeltaSe: number
  bootstrapOverTrue: number
  formulaOverTrue: number
  deltaOverTrue: number
  /** Share of bootstrapped replicates whose 90% percentile interval covers the known peak. */
  bootstrapPercentileCoverage: Estimate1
}

/** Resample Prey within each visit, refit, return the bootstrap SD and 90% percentile interval of xHat. */
export function bootstrapOverPrey(visits: VisitRecord[], prey: { captures: Uint8Array; times: Float64Array }[], reps: number, seed: number, config: SelectionConfig): { sd: number; lo: number; hi: number } {
  const rng = createRng(seed, 0xb007)
  const xs: number[] = []
  for (let r = 0; r < reps; r++) {
    const vs = visits.map((v, i) => {
      const pv = prey[i] as { captures: Uint8Array; times: Float64Array }
      const n = pv.captures.length
      const c = new Uint8Array(n)
      const t = new Float64Array(n)
      for (let k = 0; k < n; k++) {
        const j = rng.int(n)
        c[k] = pv.captures[j] as number
        t[k] = pv.times[j] as number
      }
      const f = fitnessFromPrey(c, t)
      return { ...v, logF: f.logF, variance: f.variance }
    })
    xs.push(estimate(vs, config).xHat)
  }
  xs.sort((a, b) => a - b)
  return { sd: standardDeviation(xs), lo: xs[Math.floor(0.05 * (reps - 1))] as number, hi: xs[Math.ceil(0.95 * (reps - 1))] as number }
}

export function bootstrapComparison(replicates: number, bootstrapped: number, reps: number, seed: number): BootstrapRow[] {
  const cases: { label: string; c: number; opts: PopulationOptions; sweep: Partial<SweepOptions> }[] = [
    { label: 'benign, centred, fixed window', c: 0.12, opts: { size: 1, seed, fixedC: 0.12, fixedCv1: 0.85, benign: true, centred: true }, sweep: { recentre: false } },
    { label: 'benign, centred, fixed window', c: 0.2, opts: { size: 1, seed, fixedC: 0.2, fixedCv1: 0.85, benign: true, centred: true }, sweep: { recentre: false } },
    { label: 'benign, centred, fixed window', c: 0.3, opts: { size: 1, seed, fixedC: 0.3, fixedCv1: 0.85, benign: true, centred: true }, sweep: { recentre: false } },
    { label: 'all nuisances, Design 3 as specified', c: 0.2, opts: { size: 1, seed, fixedC: 0.2, fixedCv1: 0.85 }, sweep: {} },
  ]
  return cases.map((cs) => {
    const p = drawPlayer(0, cs.opts)
    const errs: number[] = []
    const boots: number[] = []
    const deltas: number[] = []
    const covers: boolean[] = []
    for (let r = 0; r < replicates; r++) {
      const trace = simulateSweep(p, deriveSeed(seed, 0xb5, r), { generations: 4, ...cs.sweep }, r < bootstrapped)
      const g4 = atGeneration(trace.outcome, 4)
      errs.push(g4.error)
      deltas.push(g4.vertexSe)
      if (r < bootstrapped) {
        const b = bootstrapOverPrey(trace.visits, trace.prey, reps, deriveSeed(seed, 0xb6, r), DEFAULT_SELECTION)
        boots.push(b.sd)
        covers.push(b.lo <= p.ideal && p.ideal <= b.hi)
      }
    }
    const trueSd = standardDeviation(errs)
    const f = formulaSd(0.85, cs.c, 1, 216, 4)
    const mb = boots.reduce((s, v) => s + v, 0) / boots.length
    const finiteDeltas = deltas.filter((d) => Number.isFinite(d))
    // Median, not mean: the delta-method SE explodes on replicates whose curvature is near zero.
    const md = median(finiteDeltas)
    return {
      label: cs.label, c: cs.c, replicates, trueSd, formulaSd: f, meanBootstrapSd: mb, meanDeltaSe: md,
      bootstrapOverTrue: mb / trueSd, formulaOverTrue: f / trueSd, deltaOverTrue: md / trueSd,
      bootstrapPercentileCoverage: proportion(covers),
    }
  })
}

// ---------------------------------------------------------------------------
// Request 3: the three designs of memo 1 on one population

export interface DesignRow {
  design: string
  rmse: Estimate1
  medianAbsError: number
  within15All: Estimate1
  within15Peaked: Estimate1
  within25All: Estimate1
  coverageAll: Estimate1
  coveragePeaked: Estimate1
  medianWidth: Estimate1
  fitnessWithin2: Estimate1
}

function designRow(design: string, outs: PlayerOutcome[], g: number): DesignRow {
  return {
    design,
    rmse: rmse(outs, g),
    medianAbsError: median(outs.map((o) => Math.abs(atGeneration(o, g).error))),
    within15All: shareWithin(outs, g, WITHIN_15),
    within15Peaked: shareWithin(outs, g, WITHIN_15, PEAKED),
    within25All: shareWithin(outs, g, WITHIN_25),
    coverageAll: coverage(outs, g),
    coveragePeaked: coverage(outs, g, PEAKED),
    medianWidth: medianWidth(outs, g),
    fitnessWithin2: fitnessWithin(outs, g, 0.02),
  }
}

export function compareDesigns(size: number, seed: number, g = 4): DesignRow[] {
  const players = drawPopulation({ size, seed })
  return [
    designRow('Design 1: replica + tournament', players.map((p) => simulateTournament(p, seed, g)), g),
    designRow('Design 2: Bayesian optimisation (GP + expected improvement)', players.map((p) => simulateBayesOpt(p, seed, g)), g),
    designRow('Design 3: sweep + pooled quadratic + Fieller (memo 3.1)', simulateSweepPopulation(players, seed, { generations: g }), g),
  ]
}

// ---------------------------------------------------------------------------
// Request 4: order and Warm-up against adaptation time constant

export interface OrderWarmupRow {
  tauAdapt: number
  order: 'sweep' | 'random'
  warmup: [number, number]
  bias: Estimate1
  rmse: Estimate1
  within15All: Estimate1
  coverageAll: Estimate1
}

export interface OrderWarmupWinner {
  tauAdapt: number
  best: string
  secondBest: string
  /** Paired difference in mean squared error, second best minus best, with its SE. */
  mseGap: Estimate1
  decisive: boolean
}

export function orderWarmup(size: number, seed: number, taus = [0.2, 0.4, 0.6, 0.8, 1.0], warmups: [number, number][] = [[5, 3], [15, 9], [30, 18]]): { rows: OrderWarmupRow[]; winners: OrderWarmupWinner[] } {
  const rows: OrderWarmupRow[] = []
  const winners: OrderWarmupWinner[] = []
  for (const tau of taus) {
    const players = drawPopulation({ size, seed, fixedTauAdapt: tau })
    const errsBy: { key: string; e2: number[] }[] = []
    for (const order of ['sweep', 'random'] as const) {
      for (const wu of warmups) {
        const config = { ...DEFAULT_SELECTION, warmupOutward: wu[0], warmupReturn: wu[1] }
        const outs = simulateSweepPopulation(players, seed, { generations: 4, order, config })
        rows.push({ tauAdapt: tau, order, warmup: wu, bias: biasTowardHabitual(outs, 4), rmse: rmse(outs, 4), within15All: shareWithin(outs, 4, WITHIN_15), coverageAll: coverage(outs, 4) })
        errsBy.push({ key: `${order} W=${wu[0]}/${wu[1]}`, e2: outs.map((o) => atGeneration(o, 4).error ** 2) })
      }
    }
    const ranked = errsBy.map((e) => ({ ...e, mse: e.e2.reduce((s, v) => s + v, 0) / e.e2.length })).sort((a, b) => a.mse - b.mse)
    const best = ranked[0] as (typeof ranked)[number]
    const second = ranked[1] as (typeof ranked)[number]
    const gap = meanWithSe(second.e2.map((v, i) => v - (best.e2[i] as number)))
    winners.push({ tauAdapt: tau, best: best.key, secondBest: second.key, mseGap: gap, decisive: gap.value > 2 * gap.se })
  }
  return { rows, winners }
}

// ---------------------------------------------------------------------------
// Request 5: Prey stays or leaves after a Miss (Level 0 proxy)

export interface MissRow {
  rule: MissRule
  lockout: number
  dMin: number
  dMedian: number
  dMax: number
  cMedian: number
  cv1Median: number
  captureRatioMedian: number
  peakShiftMedian: number
}

export function missComparison(panelSize: number, seed: number, gridPrey = 4000, measurePrey = 40000): MissRow[] {
  const panel = strikePanel(panelSize, seed)
  const rows: MissRow[] = []
  for (const rule of ['stays', 'leaves'] as const) {
    for (const lockout of [3, 4, 5, 6, 6.5]) {
      const rs = panel.map((m, i) => discriminability(m, rule, lockout, deriveSeed(seed, 0x5f, i), gridPrey, measurePrey))
      const ds = rs.map((r) => r.discriminabilityPerMinute)
      rows.push({
        rule, lockout, dMin: Math.min(...ds), dMedian: median(ds), dMax: Math.max(...ds),
        cMedian: median(rs.map((r) => r.c)), cv1Median: median(rs.map((r) => r.cv1AtPeak)),
        captureRatioMedian: median(rs.map((r) => r.captureRatioAtPeak)), peakShiftMedian: median(rs.map((r) => r.peak)),
      })
    }
  }
  return rows
}

// ---------------------------------------------------------------------------
// Request 6: special strata, lack of fit, CONFIRMED_FLAT

/** Status sequence re-evaluated at another CONFIRMED_FLAT margin (CONFIRMED is unaffected by the margin). */
export function firstFlatAtMargin(o: PlayerOutcome, margin: number, gMax: number, config: SelectionConfig = DEFAULT_SELECTION): GenerationOutcome | null {
  for (const r of o.generations) {
    if (r.generation > gMax) break
    if (r.status === 'CONFIRMED') return null
    if (r.generation >= config.minGenerations && !r.lackOfFitFlag && r.flatLossBound < -Math.log(1 - margin)) return r
  }
  return null
}

export interface StratumRow {
  stratum: string
  n: number
  lofFlagG4: Estimate1
  lofShapeG4: Estimate1
  lofDispersionG4: Estimate1
  lofEverByG8: Estimate1
  confirmedByG6: Estimate1
  /** CONFIRMED by Generation 6 with the confirmed result more than 25% from the known peak. */
  confirmedWrongByG6: Estimate1
  unresolvedAtG8: Estimate1
  flatRate: Record<string, Estimate1>
  falseFlatRate: Record<string, Estimate1>
  /** Among CONFIRMED_FLAT results, the share whose Ideal range was a bounded Fieller set (not the whole explored span). */
  flatBoundedShare: Record<string, Estimate1>
  within15G4: Estimate1
  coverageG4: Estimate1
}

export function strataReport(groups: { name: string; outs: PlayerOutcome[] }[], margins = [0.02, 0.05, 0.1, 0.15, 0.2]): StratumRow[] {
  return groups.map(({ name, outs }) => {
    const flatRate: Record<string, Estimate1> = {}
    const falseFlatRate: Record<string, Estimate1> = {}
    const flatBoundedShare: Record<string, Estimate1> = {}
    for (const m of margins) {
      const firsts = outs.map((o) => firstFlatAtMargin(o, m, 8))
      flatRate[`${m}`] = proportion(firsts.map((r) => r !== null))
      falseFlatRate[`${m}`] = proportion(firsts.map((r) => r !== null && r.trueRangeLoss > -Math.log(1 - m)))
      flatBoundedShare[`${m}`] = proportion(firsts.filter((r): r is GenerationOutcome => r !== null).map((r) => r.bounded))
    }
    const half = DEFAULT_SELECTION.lackOfFitAlpha / 2
    return {
      stratum: name,
      n: outs.length,
      lofFlagG4: proportion(outs.map((o) => atGeneration(o, 4).lackOfFitFlag)),
      lofShapeG4: proportion(outs.map((o) => atGeneration(o, 4).lackOfFitShapeP < half)),
      lofDispersionG4: proportion(outs.map((o) => atGeneration(o, 4).lackOfFitDispersionP < half)),
      lofEverByG8: proportion(outs.map((o) => o.generations.some((r) => r.lackOfFitFlag))),
      confirmedByG6: shareReaching(outs, 'CONFIRMED', 6),
      confirmedWrongByG6: proportion(outs.map((o) => {
        const r = firstStatus(o, 'CONFIRMED', 6)
        return r !== null && !Number.isNaN(r.error) && Math.abs(r.error) > WITHIN_25
      })),
      unresolvedAtG8: proportion(outs.map((o) => firstStatus(o, 'CONFIRMED', 8) === null && firstStatus(o, 'CONFIRMED_FLAT', 8) === null)),
      flatRate,
      falseFlatRate,
      flatBoundedShare,
      within15G4: shareWithin(outs.filter((o) => !Number.isNaN(o.ideal)), 4, WITHIN_15),
      coverageG4: coverage(outs, 4),
    }
  })
}

export function splitByStratum(outs: PlayerOutcome[]): { name: string; outs: PlayerOutcome[] }[] {
  const f = (name: string, filter: StratumFilter) => ({ name, outs: outs.filter(filter) })
  return [f('peaked (c >= 0.12)', PEAKED), f('middle (0.06-0.12)', MIDDLE), f('flat (c < 0.06)', FLAT)]
}

// ---------------------------------------------------------------------------
// Request 7: smallest c at which V1 passes; Prey needed to measure c and CV1

export interface CSweepRow {
  c: number
  within15G4: Estimate1
  pass: boolean
}

export function cSweep(size: number, seed: number, cs = [0.04, 0.06, 0.08, 0.1, 0.12, 0.15, 0.2, 0.25, 0.3]): { rows: CSweepRow[]; smallestPassing: number | null; interpolatedCrossing: number | null } {
  const rows = cs.map((c) => {
    const outs = simulateSweepPopulation(drawPopulation({ size, seed, fixedC: c }), seed, { generations: 4 })
    const w = shareWithin(outs, 4, WITHIN_15)
    return { c, within15G4: w, pass: w.value >= 0.75 }
  })
  const first = rows.findIndex((r) => r.pass)
  let crossing: number | null = null
  if (first > 0) {
    const a = rows[first - 1] as CSweepRow
    const b = rows[first] as CSweepRow
    crossing = a.c + ((0.75 - a.within15G4.value) * (b.c - a.c)) / (b.within15G4.value - a.within15G4.value)
  }
  return { rows, smallestPassing: first >= 0 ? (rows[first] as CSweepRow).c : null, interpolatedCrossing: crossing }
}

export interface Cv1MeasurementRow {
  cv1: number
  prey: number
  within30: Estimate1
}

/** Prey at one Candidate needed to estimate CV1 within +-30% (95% of estimates), Level 0 per-Prey model. */
export function cv1Measurement(reps: number, seed: number, cv1s = [0.58, 0.85, 1.16], ns = [27, 54, 81, 108, 162, 216, 324, 432]): { rows: Cv1MeasurementRow[]; needed: Record<string, number | null> } {
  const rows: Cv1MeasurementRow[] = []
  const needed: Record<string, number | null> = {}
  for (const cv1 of cv1s) {
    needed[`${cv1}`] = null
    const p = 0.875
    const shape = 1 / (cv1 * cv1 - (1 - p) / p)
    for (const n of ns) {
      const rng = createRng(seed, Math.round(cv1 * 100), n)
      const flags: boolean[] = []
      for (let r = 0; r < reps; r++) {
        const c = new Uint8Array(n)
        const t = new Float64Array(n)
        for (let i = 0; i < n; i++) {
          t[i] = (rng.gamma(shape) * 1.255) / shape
          c[i] = rng.uniform() < p ? 1 : 0
        }
        const est = Math.sqrt(fitnessFromPrey(c, t).variance * n)
        flags.push(Math.abs(est / cv1 - 1) <= 0.3)
      }
      const w = proportion(flags)
      rows.push({ cv1, prey: n, within30: w })
      if (needed[`${cv1}`] === null && w.value >= 0.95) needed[`${cv1}`] = n
    }
  }
  return { rows, needed }
}

export interface CMeasurementRow {
  c: number
  variant: string
  generations: number
  relativeSdOfCHat: number
  medianCHat: number
  /** Scored Prey for 95% of estimates within +-30%, extrapolated by 1/sqrt(G). */
  scoredPreyNeeded: number
  /** Same from the memo 3.4 variance of the curvature, SE(a) = CV1 / sqrt(0.1975 N) at w = 1. */
  scoredPreyNeededAnalytic: number
}

export function cMeasurement(size: number, seed: number, cs = [0.06, 0.12, 0.2, 0.3], g = 8): CMeasurementRow[] {
  const rows: CMeasurementRow[] = []
  for (const c of cs) {
    for (const variant of ['benign, centred', 'all nuisances'] as const) {
      const opts: PopulationOptions = variant === 'all nuisances' ? { size, seed, fixedC: c, fixedCv1: 0.85 } : { size, seed, fixedC: c, fixedCv1: 0.85, benign: true, centred: true }
      const players = drawPopulation(opts)
      const chats: number[] = []
      for (const p of players) {
        const trace = simulateSweep(p, seed, { generations: g })
        const est = estimate(trace.visits, DEFAULT_SELECTION)
        chats.push(1 - Math.exp(est.a))
      }
      const rel = chats.map((x) => x / c - 1)
      const sdRel = standardDeviation(rel)
      const gNeeded = g * ((1.96 * sdRel) / 0.3) ** 2
      // SE(a) = CV1 / sqrt(0.1975 N); relative SE of c-hat = (1 - c) SE(a) / c; solve 1.96 x that = 0.3 for N.
      const nAnalytic = (0.85 / (((0.3 / 1.96) * c) / (1 - c))) ** 2 / 0.1975
      rows.push({ c, variant, generations: g, relativeSdOfCHat: sdRel, medianCHat: median(chats), scoredPreyNeeded: 216 * gNeeded, scoredPreyNeededAnalytic: nAnalytic })
    }
  }
  return rows
}

