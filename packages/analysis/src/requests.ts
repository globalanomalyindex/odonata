/**
 * The validation experiments behind the algorithm specification's R-keyed
 * claims (spec 2.5 V table, fallback table, formula, coverage, GAMMA tuning,
 * bootstrap, designs, order and Warm-up, Miss proxy, strata, c sweep and the
 * measurement of CV1 and c), as pure, seeded functions. Each returns plain
 * data; the Node-only script scripts/experiments.ts writes it to disk.
 * Population size, seed and Selection constants are parameters so tests can
 * exercise the same code small. The change requests ST-4 to ST-12 are in
 * changeRequests.ts.
 */
import { simulateBayesOpt, simulateTournament } from './alternatives.ts'
import {
  simulateSweep, simulateSweepPopulation, WITHIN_15, WITHIN_25, type GenerationOutcome, type PlayerOutcome, type SweepOptions,
} from './experiment.ts'
import {
  FLAT, MIDDLE, PEAKED, atGeneration, biasTowardCurrentSensitivity, confirmedWithin, coverage, firstStatus, fitnessWithin,
  medianWidth, meanWithSe, proportion, rmse, shareReaching, shareWithin, stoppingGeneration, type Estimate1, type StratumFilter,
} from './metrics.ts'
import { discriminability, strikePanel, type MissRule } from './missProxy.ts'
import { createRng, deriveSeed } from './rng.ts'
import { DEFAULT_SELECTION, estimate, fitnessFromPrey, type SelectionConfig, type VisitRecord } from './selection.ts'
import { drawPlayer, drawPopulation, type Level0Player, type PopulationOptions } from './simulatedPlayer.ts'
import { median, normalCdf, standardDeviation } from './stats.ts'

// ---------------------------------------------------------------------------
// V table and fallback table (spec 2.5)

export interface VRow {
  id: string
  criterion: string
  passMark: string
  /** Spec 2.5 reference value (E4 at GAMMA 1.15 and the old peaked boundary c >= 0.12), as text. */
  reference: string
  value: Estimate1
  /** 'pct' (a share), 'oct' (Octaves) or 'flag' (1 = holds). */
  unit: 'pct' | 'oct' | 'flag'
  pass: boolean | null
}

export function simulateMain(size: number, seed: number, options: Partial<SweepOptions> = {}): PlayerOutcome[] {
  return simulateSweepPopulation(drawPopulation({ size, seed }), seed, { generations: 8, ...options })
}

export function simulateSpecial(size: number, seed: number, special: NonNullable<PopulationOptions['special']>, options: Partial<SweepOptions> = {}): PlayerOutcome[] {
  return simulateSweepPopulation(drawPopulation({ size, seed, special }), seed, { generations: 8, ...options })
}

export function simulateFixedC(size: number, seed: number, c: number, options: Partial<SweepOptions> = {}): PlayerOutcome[] {
  return simulateSweepPopulation(drawPopulation({ size, seed, fixedC: c }), seed, { generations: 8, ...options })
}

/** V9 at Level 0: translate a Player by +1 Octave (double every Counts per 360); the result must translate by exactly 1. */
export function equivarianceCheck(size: number, seed: number, config: SelectionConfig = DEFAULT_SELECTION): { maxDeviation: number; players: number } {
  let worst = 0
  for (let id = 0; id < size; id++) {
    const p = drawPlayer(id, { size, seed })
    const q: Level0Player = {
      ...p, peak: p.peak + 1, currentSensitivity: p.currentSensitivity + 1, familiarityCentre: p.familiarityCentre + 1,
      ideal: p.ideal + 1, idealNoFamiliarity: p.idealNoFamiliarity + 1,
    }
    const a = simulateSweep(p, seed, { generations: 4, config }).outcome
    const b = simulateSweep(q, seed, { generations: 4, config }).outcome
    a.generations.forEach((r, i) => {
      const s = b.generations[i] as GenerationOutcome
      worst = Math.max(worst, Math.abs(s.xHat - r.xHat - 1), Math.abs(s.lo - r.lo - 1), Math.abs(s.hi - r.hi - 1))
    })
  }
  return { maxDeviation: worst, players: size }
}

/** Coverage of the reported range at the stopping Generation, overall or for one ending. */
export function coverageAtStop(outs: PlayerOutcome[], status?: GenerationOutcome['status']): Estimate1 {
  const stops = outs.map((o) => stoppingGeneration(o)).filter((r) => status === undefined || r.status === status)
  return proportion(stops.map((r) => r.reportedCovered).filter((c): c is boolean => c !== null))
}

export interface VTableInputs {
  main: PlayerOutcome[]
  exactlyFlat: PlayerOutcome[]
  /** Every Player at c = 0.15 (V1b). */
  atC015: PlayerOutcome[]
  equivariance: { maxDeviation: number }
  /** Design comparison at Generation 4 (V13): RMSE of Selection and of our two baselines. */
  designs: DesignRow[] | null
}

export function vTable(inp: VTableInputs): VRow[] {
  const { main, exactlyFlat, atC015, equivariance, designs } = inp
  const rows: VRow[] = []
  const v1 = shareWithin(main, 4, WITHIN_15, PEAKED)
  rows.push({ id: 'V1', criterion: 'Within 15% of the known peak, peaked stratum (c >= 0.15), after 4 Generations', passMark: '>= 75%', reference: '81.3 ± 1.4% (c >= 0.12)', value: v1, unit: 'pct', pass: v1.value >= 0.75 })
  const v1b = shareWithin(atC015, 4, WITHIN_15)
  rows.push({ id: 'V1b', criterion: 'Within 15%, every Player at c = 0.15, after 4 Generations', passMark: '>= 75%', reference: '76.2 ± 1.3%', value: v1b, unit: 'pct', pass: v1b.value >= 0.75 })
  const v2 = shareWithin(main, 4, WITHIN_25)
  rows.push({ id: 'V2', criterion: 'Within 25%, whole population, after 4 Generations', passMark: '>= 75%', reference: '78.3 ± 0.9%', value: v2, unit: 'pct', pass: v2.value >= 0.75 })
  const v3 = fitnessWithin(main, 4, 0.02)
  rows.push({ id: 'V3', criterion: 'Fitness at the result within 2% of peak Fitness, whole population, after 4 Generations', passMark: '>= 85%', reference: '87.7 ± 0.7%', value: v3, unit: 'pct', pass: v3.value >= 0.85 })
  const refV4 = ['91.1%', '89.5%', '88.1%', '87.0%', '87.0%']
  for (let g = 2; g <= 6; g++) {
    const all = coverage(main, g)
    rows.push({ id: `V4a g${g} overall`, criterion: `Coverage of the Ideal range, Generation ${g}, overall`, passMark: '85-95%', reference: refV4[g - 2] as string, value: all, unit: 'pct', pass: all.value >= 0.85 && all.value <= 0.95 })
    for (const [name, f] of [['peaked', PEAKED], ['middle', MIDDLE], ['flat', FLAT]] as const) {
      const s = coverage(main, g, f)
      rows.push({ id: `V4a g${g} ${name}`, criterion: `Coverage, Generation ${g}, ${name} stratum`, passMark: '>= 80%', reference: name === 'peaked' && g === 6 ? '81.0 ± 1.4% (c >= 0.12)' : '-', value: s, unit: 'pct', pass: s.value >= 0.8 })
    }
  }
  const v4bAll = coverageAtStop(main)
  rows.push({ id: 'V4b overall', criterion: 'Coverage of the reported range at the stopping Generation, overall', passMark: '85-95%', reference: '87.2 ± 0.7%', value: v4bAll, unit: 'pct', pass: v4bAll.value >= 0.85 && v4bAll.value <= 0.95 })
  const v4bConf = coverageAtStop(main, 'CONFIRMED')
  rows.push({ id: 'V4b CONFIRMED', criterion: 'Coverage of the reported range at the stopping Generation, among CONFIRMED', passMark: '>= 85%', reference: '80.5 ± 1.3% (fails)', value: v4bConf, unit: 'pct', pass: v4bConf.value >= 0.85 })
  const v5a = medianWidth(main, 4, PEAKED)
  rows.push({ id: 'V5a', criterion: 'Median Ideal range width, peaked stratum, after 4 Generations (Octaves)', passMark: '<= 0.6', reference: '0.477 ± 0.015 (c >= 0.12)', value: v5a, unit: 'oct', pass: v5a.value <= 0.6 })
  const v5b = medianWidth(main, 4, FLAT)
  rows.push({ id: 'V5b', criterion: 'Median width, flat stratum, after 4 Generations (Octaves)', passMark: '>= 1.5', reference: '2.359 ± 0.048', value: v5b, unit: 'oct', pass: v5b.value >= 1.5 })
  const widths = [1, 2, 3, 4, 5, 6, 7, 8].map((g) => medianWidth(main, g).value)
  const fromG2 = widths.slice(1)
  const nonIncreasing = fromG2.every((w, i) => i === 0 || w <= (fromG2[i - 1] as number) + 1e-12)
  rows.push({ id: 'V5c', criterion: `Overall median width from Generation 2 on never increases (G1..G8: ${widths.map((w) => w.toFixed(3)).join(', ')})`, passMark: 'never increases', reference: 'held', value: { value: nonIncreasing ? 1 : 0, se: 0, n: main.length }, unit: 'flag', pass: nonIncreasing })
  const v6a = confirmedWithin(main, 5, WITHIN_15)
  rows.push({ id: 'V6 (15%)', criterion: 'Among results CONFIRMED by Generation 5, within 15%', passMark: '>= 75%', reference: '80.1 ± 1.4%', value: v6a, unit: 'pct', pass: v6a.value >= 0.75 })
  const v6b = confirmedWithin(main, 5, WITHIN_25)
  rows.push({ id: 'V6 (25%)', criterion: 'Among results CONFIRMED by Generation 5, within 25%', passMark: '>= 90%', reference: '94.5 ± 0.8%', value: v6b, unit: 'pct', pass: v6b.value >= 0.9 })
  const v7 = shareReaching(exactlyFlat, 'CONFIRMED', 6)
  rows.push({ id: 'V7', criterion: 'CONFIRMED on exactly flat Fitness by Generation 6', passMark: '<= 5%', reference: '2.0 ± 0.3%', value: v7, unit: 'pct', pass: v7.value <= 0.05 })
  const v8 = biasTowardCurrentSensitivity(main, 4, (o) => o.tauAdapt <= 0.5)
  rows.push({ id: 'V8', criterion: 'Mean signed error along the direction of the Current sensitivity, time constant <= 0.5 min, after 4 Generations (Octaves)', passMark: '|.| <= 0.05', reference: '-0.044 ± 0.011', value: v8, unit: 'oct', pass: Math.abs(v8.value) <= 0.05 })
  rows.push({ id: 'V9 (Level 0 proxy)', criterion: 'Doubling every Counts per 360 of the Simulated player (+1 Octave) moves the result by exactly +1 Octave, same seed (max deviation, Octaves)', passMark: 'exact', reference: 'deviation 0', value: { value: equivariance.maxDeviation, se: 0, n: 0 }, unit: 'oct', pass: equivariance.maxDeviation < 1e-9 })
  rows.push({ id: 'V10', criterion: 'V1-V4 on the mechanistic model', passMark: 'marks lowered by 5 points', reference: 'not executed', value: { value: NaN, se: NaN, n: 0 }, unit: 'pct', pass: null })
  const v11 = shareReaching(main, 'FLAT_TOP', 8, PEAKED)
  rows.push({ id: 'V11', criterion: 'FLAT_TOP by Generation 8 among Players with c >= 0.15', passMark: '<= 5%', reference: 'not measured', value: v11, unit: 'pct', pass: v11.value <= 0.05 })
  const v12 = shareReaching(exactlyFlat, 'FLAT_TOP', 8)
  rows.push({ id: 'V12', criterion: 'FLAT_TOP by Generation 8 on exactly flat Fitness', passMark: '>= 50%', reference: 'not measured', value: v12, unit: 'pct', pass: v12.value >= 0.5 })
  if (designs !== null) {
    const [d1, d2, d3] = designs as [DesignRow, DesignRow, DesignRow]
    const pass = d3.rmse.value < d1.rmse.value && d3.rmse.value < d2.rmse.value
    rows.push({ id: 'V13', criterion: `RMSE at Generation 4 below our baseline implementations (tournament ${d1.rmse.value.toFixed(3)}, GP + expected improvement ${d2.rmse.value.toFixed(3)} Octaves; ${d3.rmse.n} Players)`, passMark: 'lower than both', reference: '0.342 against 0.652 and 0.927', value: d3.rmse, unit: 'oct', pass })
  }
  return rows
}

/** Figures that sit beside the V table (key `c36` kept for continuity with the archived claims). */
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
  reference: [string, string, string]
  value: [Estimate1, Estimate1, Estimate1]
}

export function fallbackTable(size: number, seed: number, main: PlayerOutcome[], config: SelectionConfig = DEFAULT_SELECTION): FallbackRow[] {
  const triple = (outs: PlayerOutcome[], g: number): [Estimate1, Estimate1, Estimate1] => [
    shareWithin(outs, g, WITHIN_15, PEAKED), shareWithin(outs, g, WITHIN_15), shareWithin(outs, g, WITHIN_25),
  ]
  // 15-minute Generations: 330 Prey is about 10.2 min, so about 485 Prey; Warm-ups unchanged (114), scored (485 - 114) / 8 = 46 per Visit.
  const f1 = simulateMain(size, seed, { generations: 4, config: { ...config, scoredPrey: 46 } })
  const f3 = simulateMain(size, seed, { generations: 4, config, provisionalBetweenGenerations: true })
  const flatOnly = main.filter(FLAT)
  return [
    { id: 'F1', label: '46 scored Prey per Visit, 4 Generations', reference: ['89.6%', '70.1%', '84.3%'], value: triple(f1, 4) },
    { id: 'F2', label: '8 Generations', reference: ['88.0%', '70.3%', '84.5%'], value: triple(main, 8) },
    { id: 'F3', label: '4 Generations, Player uses the provisional result between Generations', reference: ['81.3%', '61.7%', '78.3%'], value: triple(f3, 4) },
    { id: 'F4', label: 'c below 0.06 (flat stratum), after 8 Generations', reference: ['47.8% (within 15%)', '-', '-'], value: [shareWithin(flatOnly, 8, WITHIN_15), shareWithin(flatOnly, 8, WITHIN_15), shareWithin(flatOnly, 8, WITHIN_25)] },
  ]
}

// ---------------------------------------------------------------------------
// Planning formula, coverage, GAMMA tuning, bootstrap (R3-R6; ST-3)

/**
 * Planning formula of spec 2.2 (ST-3): SD(xHat) ~= CV1 / (2 k w sqrt(0.556 N G)),
 * with the log curvature k = -ln(1 - c) and N scored Prey per Generation.
 * Planning only, not a bound: the full design's SD is larger.
 */
export function formulaSd(cv1: number, c: number, w: number, scoredPerGeneration: number, g: number): number {
  const k = -Math.log(1 - c)
  return cv1 / (2 * k * w * Math.sqrt(0.556 * scoredPerGeneration * g))
}

export interface FormulaRow {
  c: number
  formulaSd: number
  simulatedSd: Estimate1
  simulatedRobustSd: number
  /** (robust SD - formula SD) / formula SD: the ST-3 return. */
  relativeErrorRobust: number
  /** (plain SD - formula SD) / formula SD. */
  relativeErrorPlain: number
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

export function formulaCheck(size: number, seed: number, cs = [0.05, 0.08, 0.1, 0.12, 0.15, 0.2, 0.3], g = 4, config: SelectionConfig = DEFAULT_SELECTION): FormulaRow[] {
  return cs.map((c) => {
    const benign = drawPopulation({ size, seed, fixedC: c, fixedCv1: 0.85, benign: true, fixedCurrentOffset: 0 })
    const outs = simulateSweepPopulation(benign, seed, { generations: g, recentre: false, config })
    const errs = outs.map((o) => atGeneration(o, g).error)
    const full = simulateSweepPopulation(drawPopulation({ size, seed, fixedC: c, fixedCv1: 0.85 }), seed, { generations: g, config })
    const fullErrs = full.map((o) => atGeneration(o, g).error)
    const f = formulaSd(0.85, c, 1, 216, g)
    const sim = sdWithSe(errs)
    const rob = robustSd(errs)
    return {
      c, formulaSd: f, simulatedSd: sim, simulatedRobustSd: rob,
      relativeErrorRobust: (rob - f) / f, relativeErrorPlain: (sim.value - f) / f,
      within15Simulated: proportion(errs.map((e) => Math.abs(e) <= WITHIN_15)),
      within15Formula: 2 * normalCdf(WITHIN_15 / f) - 1,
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
    r['pooled g2-6 all'] = pooledCoverage(outs)
    return r
  }
  const stops = main.map((o) => stoppingGeneration(o))
  return {
    recentred: per(main),
    notRecentred: per(control),
    atStop: {
      'all stops': coverageAtStop(main),
      CONFIRMED: coverageAtStop(main, 'CONFIRMED'),
      FLAT_TOP: coverageAtStop(main, 'FLAT_TOP'),
      UNRESOLVED: coverageAtStop(main, 'UNRESOLVED'),
      'share CONFIRMED': proportion(stops.map((r) => r.status === 'CONFIRMED')),
      'share FLAT_TOP': proportion(stops.map((r) => r.status === 'FLAT_TOP')),
      'share UNRESOLVED': proportion(stops.map((r) => r.status === 'UNRESOLVED')),
      'mean stopping Generation': meanWithSe(stops.map((r) => r.generation)),
    },
  }
}

/** Coverage pooled over Generations 2-6 (the GAMMA tuning target). */
export function pooledCoverage(outs: PlayerOutcome[]): Estimate1 {
  return proportion(outs.flatMap((o) => o.generations.slice(1, 6).map((x) => x.covered)).filter((c): c is boolean => c !== null))
}

export interface GammaRow {
  gamma: number
  pooledG2to6: Estimate1
  minPerGenerationOverall: number
  maxPerGenerationOverall: number
  minPerStratum: number
  atStop: Estimate1
  atStopConfirmed: Estimate1
}

export function gammaTuning(size: number, seed: number, gammas = [1.0, 1.05, 1.1, 1.15, 1.2, 1.21, 1.25, 1.3], config: SelectionConfig = DEFAULT_SELECTION): { rows: GammaRow[]; interpolated: number | null } {
  const players = drawPopulation({ size, seed })
  const rows = gammas.map((gamma) => {
    const outs = simulateSweepPopulation(players, seed, { generations: 8, config: { ...config, gamma } })
    const perG = [2, 3, 4, 5, 6].map((g) => coverage(outs, g).value)
    const perStratum = [2, 3, 4, 5, 6].flatMap((g) => [PEAKED, MIDDLE, FLAT].map((f) => coverage(outs, g, f).value))
    return {
      gamma,
      pooledG2to6: pooledCoverage(outs),
      minPerGenerationOverall: Math.min(...perG),
      maxPerGenerationOverall: Math.max(...perG),
      minPerStratum: Math.min(...perStratum),
      atStop: coverageAtStop(outs),
      atStopConfirmed: coverageAtStop(outs, 'CONFIRMED'),
    }
  })
  // Linear interpolation of the pooled coverage between the grid points that bracket 90%.
  let interpolated: number | null = null
  for (let i = 1; i < rows.length; i++) {
    const a = rows[i - 1] as GammaRow
    const b = rows[i] as GammaRow
    if (interpolated === null && a.pooledG2to6.value < 0.9 && b.pooledG2to6.value >= 0.9) {
      interpolated = a.gamma + ((0.9 - a.pooledG2to6.value) * (b.gamma - a.gamma)) / (b.pooledG2to6.value - a.pooledG2to6.value)
    }
  }
  return { rows, interpolated }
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

/** Resample Prey within each Visit, refit, return the bootstrap SD and 90% percentile interval of xHat. */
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

export function bootstrapComparison(replicates: number, bootstrapped: number, reps: number, seed: number, config: SelectionConfig = DEFAULT_SELECTION): BootstrapRow[] {
  const cases: { label: string; c: number; opts: PopulationOptions; sweep: Partial<SweepOptions> }[] = [
    { label: 'benign, centred, fixed Window', c: 0.12, opts: { size: 1, seed, fixedC: 0.12, fixedCv1: 0.85, benign: true, fixedCurrentOffset: 0 }, sweep: { recentre: false } },
    { label: 'benign, centred, fixed Window', c: 0.2, opts: { size: 1, seed, fixedC: 0.2, fixedCv1: 0.85, benign: true, fixedCurrentOffset: 0 }, sweep: { recentre: false } },
    { label: 'benign, centred, fixed Window', c: 0.3, opts: { size: 1, seed, fixedC: 0.3, fixedCv1: 0.85, benign: true, fixedCurrentOffset: 0 }, sweep: { recentre: false } },
    { label: 'all nuisances, Selection as specified', c: 0.2, opts: { size: 1, seed, fixedC: 0.2, fixedCv1: 0.85 }, sweep: {} },
  ]
  return cases.map((cs) => {
    const p = drawPlayer(0, cs.opts)
    const errs: number[] = []
    const boots: number[] = []
    const deltas: number[] = []
    const covers: boolean[] = []
    for (let r = 0; r < replicates; r++) {
      const trace = simulateSweep(p, deriveSeed(seed, 0xb5, r), { generations: 4, config, ...cs.sweep }, r < bootstrapped)
      const g4 = atGeneration(trace.outcome, 4)
      errs.push(g4.error)
      deltas.push(g4.vertexSe)
      if (r < bootstrapped) {
        const b = bootstrapOverPrey(trace.visits, trace.prey, reps, deriveSeed(seed, 0xb6, r), config)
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
// Three designs on one population (R7, V13)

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

export function compareDesigns(size: number, seed: number, g = 4, config: SelectionConfig = DEFAULT_SELECTION): DesignRow[] {
  const players = drawPopulation({ size, seed })
  return [
    designRow('Design 1: our tournament baseline', players.map((p) => simulateTournament(p, seed, g, config)), g),
    designRow('Design 2: our GP + expected-improvement baseline', players.map((p) => simulateBayesOpt(p, seed, g, config)), g),
    designRow('Design 3: Selection (Sweep + pooled quadratic + Fieller set)', simulateSweepPopulation(players, seed, { generations: g, config }), g),
  ]
}

// ---------------------------------------------------------------------------
// Order and Warm-up against adaptation time constant (R8)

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

export function orderWarmup(size: number, seed: number, taus = [0.2, 0.4, 0.6, 0.8, 1.0], warmups: [number, number][] = [[5, 3], [15, 9], [30, 18]], base: SelectionConfig = DEFAULT_SELECTION): { rows: OrderWarmupRow[]; winners: OrderWarmupWinner[] } {
  const rows: OrderWarmupRow[] = []
  const winners: OrderWarmupWinner[] = []
  for (const tau of taus) {
    const players = drawPopulation({ size, seed, fixedTauAdapt: tau })
    const errsBy: { key: string; e2: number[] }[] = []
    for (const order of ['sweep', 'random'] as const) {
      for (const wu of warmups) {
        const config = { ...base, warmupOutward: wu[0], warmupReturn: wu[1] }
        const outs = simulateSweepPopulation(players, seed, { generations: 4, order, config })
        rows.push({ tauAdapt: tau, order, warmup: wu, bias: biasTowardCurrentSensitivity(outs, 4), rmse: rmse(outs, 4), within15All: shareWithin(outs, 4, WITHIN_15), coverageAll: coverage(outs, 4) })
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
// Miss rule (R9; ST-9): Level 0 proxy

export interface MissRow {
  rule: MissRule
  lockout: number
  dMin: number
  dMedian: number
  dMax: number
  cMedian: number
  cv1Median: number
  captureRatioMedian: number
  /** Emergent peak over the panel of Strike models, Octaves from x_ref. */
  peakMin: number
  peakMedian: number
  peakMax: number
}

export interface MissModelRow {
  model: number
  /** Range of this Strike model's emergent peak over every rule and Lockout, Octaves. */
  peakMin: number
  peakMax: number
  peakRange: number
}

export function missComparison(panelSize: number, seed: number, gridPrey = 4000, measurePrey = 40000): { rows: MissRow[]; perModel: MissModelRow[] } {
  const panel = strikePanel(panelSize, seed)
  const rows: MissRow[] = []
  const peaks: number[][] = panel.map(() => [])
  for (const rule of ['stays', 'staysFull', 'leaves'] as const) {
    for (const lockout of [3, 4, 5, 6, 6.5]) {
      const rs = panel.map((m, i) => discriminability(m, rule, lockout, deriveSeed(seed, 0x5f, i), gridPrey, measurePrey))
      const ds = rs.map((r) => r.discriminabilityPerMinute)
      const ps = rs.map((r) => r.peak)
      ps.forEach((pk, i) => (peaks[i] as number[]).push(pk))
      rows.push({
        rule, lockout, dMin: Math.min(...ds), dMedian: median(ds), dMax: Math.max(...ds),
        cMedian: median(rs.map((r) => r.c)), cv1Median: median(rs.map((r) => r.cv1AtPeak)),
        captureRatioMedian: median(rs.map((r) => r.captureRatioAtPeak)),
        peakMin: Math.min(...ps), peakMedian: median(ps), peakMax: Math.max(...ps),
      })
    }
  }
  const perModel = peaks.map((ps, model) => ({ model, peakMin: Math.min(...ps), peakMax: Math.max(...ps), peakRange: Math.max(...ps) - Math.min(...ps) }))
  return { rows, perModel }
}

// ---------------------------------------------------------------------------
// Strata, lack of fit and endings (R10)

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
  flatTopByG8: Estimate1
  unresolvedAtG8: Estimate1
  within15G4: Estimate1
  coverageG4: Estimate1
}

export function strataReport(groups: { name: string; outs: PlayerOutcome[] }[]): StratumRow[] {
  return groups.map(({ name, outs }) => ({
    stratum: name,
    n: outs.length,
    lofFlagG4: proportion(outs.map((o) => atGeneration(o, 4).lackOfFitFlag)),
    lofShapeG4: proportion(outs.map((o) => atGeneration(o, 4).lackOfFitShapeRejects)),
    lofDispersionG4: proportion(outs.map((o) => atGeneration(o, 4).lackOfFitDispersionRejects)),
    lofEverByG8: proportion(outs.map((o) => o.generations.some((r) => r.lackOfFitFlag))),
    confirmedByG6: shareReaching(outs, 'CONFIRMED', 6),
    confirmedWrongByG6: proportion(outs.map((o) => {
      const r = firstStatus(o, 'CONFIRMED', 6)
      return r !== null && !Number.isNaN(r.error) && Math.abs(r.error) > WITHIN_25
    })),
    flatTopByG8: shareReaching(outs, 'FLAT_TOP', 8),
    unresolvedAtG8: shareReaching(outs, 'UNRESOLVED', 8),
    within15G4: shareWithin(outs.filter((o) => !Number.isNaN(o.ideal)), 4, WITHIN_15),
    coverageG4: coverage(outs, 4),
  }))
}

export function splitByStratum(outs: PlayerOutcome[]): { name: string; outs: PlayerOutcome[] }[] {
  const f = (name: string, filter: StratumFilter) => ({ name, outs: outs.filter(filter) })
  return [f('peaked (c >= 0.15)', PEAKED), f('middle (0.06-0.15)', MIDDLE), f('flat (c < 0.06)', FLAT)]
}

// ---------------------------------------------------------------------------
// Smallest c at which V1 passes; Prey needed to measure c and CV1 (R11, R12)

export interface CSweepRow {
  c: number
  within15G4: Estimate1
  pass: boolean
}

export function cSweep(size: number, seed: number, cs = [0.04, 0.06, 0.08, 0.1, 0.12, 0.14, 0.15, 0.16, 0.2, 0.25, 0.3], config: SelectionConfig = DEFAULT_SELECTION): { rows: CSweepRow[]; smallestPassing: number | null; interpolatedCrossing: number | null } {
  const rows = cs.map((c) => {
    const outs = simulateSweepPopulation(drawPopulation({ size, seed, fixedC: c }), seed, { generations: 4, config })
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
  /** Same from the variance of the curvature, SE(a) = CV1 / sqrt(0.1975 N) at w = 1. */
  scoredPreyNeededAnalytic: number
}

export const C_MEASUREMENT_VARIANTS = ['benign, centred', 'all nuisances'] as const

export function cMeasurementPopulation(size: number, seed: number, c: number, variant: (typeof C_MEASUREMENT_VARIANTS)[number]): Level0Player[] {
  const opts: PopulationOptions = variant === 'all nuisances'
    ? { size, seed, fixedC: c, fixedCv1: 0.85 }
    : { size, seed, fixedC: c, fixedCv1: 0.85, benign: true, fixedCurrentOffset: 0 }
  return drawPopulation(opts)
}

export function cMeasurement(size: number, seed: number, cs = [0.06, 0.12, 0.2, 0.3], g = 8, config: SelectionConfig = DEFAULT_SELECTION): CMeasurementRow[] {
  const rows: CMeasurementRow[] = []
  for (const c of cs) {
    for (const variant of C_MEASUREMENT_VARIANTS) {
      const chats = cMeasurementPopulation(size, seed, c, variant).map((p) => 1 - Math.exp(atGeneration(simulateSweep(p, seed, { generations: g, config }).outcome, g).a))
      const sdRel = standardDeviation(chats.map((x) => x / c - 1))
      const gNeeded = g * ((1.96 * sdRel) / 0.3) ** 2
      // SE(a) = CV1 / sqrt(0.1975 N); relative SE of c-hat = (1 - c) SE(a) / c; solve 1.96 x that = 0.3 for N.
      const nAnalytic = (0.85 / (((0.3 / 1.96) * c) / (1 - c))) ** 2 / 0.1975
      rows.push({ c, variant, generations: g, relativeSdOfCHat: sdRel, medianCHat: median(chats), scoredPreyNeeded: 216 * gNeeded, scoredPreyNeededAnalytic: nAnalytic })
    }
  }
  return rows
}
