/**
 * Change requests ST-4 to ST-12 of the algorithm specification (ticket #10)
 * as pure, seeded experiment functions. Each returns plain data, including
 * the branch its pre-declared decision rule selects; the Node-only script
 * scripts/experiments.ts writes it to disk.
 *
 * Decision experiments run on SPEC_V1_SELECTION, the constants as the v1
 * specification states them before any decision rule fired, so the decision
 * analysis stays reproducible after DEFAULT_SELECTION adopts a branch.
 */
import {
  simulateSweep, simulateSweepPopulation, WITHIN_15, WITHIN_25, type GenerationOutcome, type PlayerOutcome,
} from './experiment.ts'
import {
  ALL, FLAT, MIDDLE, PEAKED, atGeneration, biasTowardCurrentSensitivity, coverage, firstStatus, meanWithSe, medianWidth,
  proportion, rmse, shareReaching, shareWithin, statusShares, type Estimate1, type StratumFilter,
} from './metrics.ts'
import { C_MEASUREMENT_VARIANTS, cMeasurementPopulation, coverageAtStop, splitByStratum } from './requests.ts'
import { flatTopHolds, type SelectionConfig, type SelectionStatus } from './selection.ts'
import { drawPopulation } from './simulatedPlayer.ts'
import { median } from './stats.ts'

/** Selection constants exactly as algorithm specification v1 (section 2.2) states them. */
export const SPEC_V1_SELECTION: SelectionConfig = {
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
  lackOfFitBlocking: 'shapeAndDispersion',
  flatTopMaxPeakedness: 0.15,
  flatTopLevel: 0.05,
  flatTopMinGeneration: 4,
  flatTopSlopeCondition: true,
  confirmWidthConsecutive: false,
  rangeAllowance: 0,
  confirmedRangeAllowance: 0,
  confirmedRangeGamma: null,
  coarseFirstGeneration: null,
}

export interface Group {
  name: string
  outs: PlayerOutcome[]
}

/** Fitness spread inside a range above 15%: 1 - min/max > 0.15. */
const SPREAD_15 = -Math.log(0.85)

// ---------------------------------------------------------------------------
// ST-4: Flat top

/** Where Selection ends by gMax if the FLAT_TOP rule used `config` (CONFIRMED does not depend on the FLAT_TOP constants). */
export function endingUnder(o: PlayerOutcome, gMax: number, config: SelectionConfig): GenerationOutcome & { ending: SelectionStatus } | null {
  for (const r of o.generations) {
    if (r.generation > gMax) break
    if (r.status === 'CONFIRMED') return { ...r, ending: 'CONFIRMED' }
    if (r.generation >= config.minGenerations && flatTopHolds(r.generation, { ...r, lackOfFit: { flagged: r.lackOfFitFlag } }, config)) {
      return { ...r, ending: 'FLAT_TOP' }
    }
    if (r.generation >= config.maxGenerations) return { ...r, ending: 'UNRESOLVED' }
  }
  return null
}

export interface FlatTopCell {
  gMax: number
  confirmed: Estimate1
  flatTop: Estimate1
  unresolved: Estimate1
  provisional: Estimate1
  /** Among FLAT_TOP results by gMax: Ideal range contains the known peak (n/a when exactly flat). */
  flatTopCoverage: Estimate1
  /** Among FLAT_TOP results by gMax: true Fitness spread inside the Ideal range above 15%. */
  flatTopSpreadOver15: Estimate1
}

export function flatTopCells(outs: PlayerOutcome[], config: SelectionConfig, gs = [4, 6, 8]): FlatTopCell[] {
  return gs.map((gMax) => {
    const ends = outs.map((o) => endingUnder(o, gMax, config))
    const share = (s: SelectionStatus) => proportion(ends.map((e) => (e === null ? s === 'PROVISIONAL' : e.ending === s)))
    const flats = ends.filter((e): e is NonNullable<typeof e> => e !== null && e.ending === 'FLAT_TOP')
    return {
      gMax,
      confirmed: share('CONFIRMED'),
      flatTop: share('FLAT_TOP'),
      unresolved: share('UNRESOLVED'),
      provisional: share('PROVISIONAL'),
      flatTopCoverage: proportion(flats.map((e) => e.reportedCovered).filter((c): c is boolean => c !== null)),
      flatTopSpreadOver15: proportion(flats.map((e) => e.trueRangeLoss > SPREAD_15)),
    }
  })
}

export interface FlatTopGridRow {
  cFlat: number
  gFlatMin: number
  slopeCondition: boolean
  groups: { name: string; cells: FlatTopCell[] }[]
  /** V11: FLAT_TOP by Generation 8 among Players with c >= 0.15 (main population). */
  v11: Estimate1
  /** V12: FLAT_TOP by Generation 8 on exactly flat Fitness. */
  v12: Estimate1
  /** V7: CONFIRMED on exactly flat Fitness by Generation 6 (Selection ends at its first ending). */
  v7: Estimate1
  pass: { v11: boolean; v12: boolean; v7: boolean }
}

export interface CUpperCoverageRow {
  population: string
  c: number
  generation: number
  /** Share with model c <= c_U (all Players). */
  coverageModelC: Estimate1
  /** Share with the current curve's Peakedness <= c_U (all Players). */
  coverageCurrentC: Estimate1
  /** Same as coverageModelC, among FLAT_TOP results at their ending (default constants), by this Generation. */
  coverageAmongFlatTop: Estimate1
  medianCUpper: number
}

export interface FlatTopReport {
  populations: { name: string; n: number }[]
  grid: FlatTopGridRow[]
  cUpperCoverage: CUpperCoverageRow[]
}

/**
 * ST-4. `groups` are the populations to tabulate; `mainPeaked` is the main
 * population's c >= 0.15 stratum (V11); `exactlyFlat` gives V12 and V7;
 * `fixedC` are the fixed-c populations for the coverage of c_U.
 */
export function flatTopReport(
  groups: Group[], mainPeaked: PlayerOutcome[], exactlyFlat: PlayerOutcome[], fixedC: { c: number; outs: PlayerOutcome[] }[],
  base: SelectionConfig = SPEC_V1_SELECTION, cFlats = [0.1, 0.15, 0.2], gFlatMins = [4, 6, 8],
): FlatTopReport {
  const grid: FlatTopGridRow[] = []
  for (const cFlat of cFlats) {
    for (const gFlatMin of gFlatMins) {
      for (const slopeCondition of [true, false]) {
        const config: SelectionConfig = { ...base, flatTopMaxPeakedness: cFlat, flatTopMinGeneration: gFlatMin, flatTopSlopeCondition: slopeCondition }
        const share = (outs: PlayerOutcome[], s: SelectionStatus, gMax: number) =>
          proportion(outs.map((o) => endingUnder(o, gMax, config)?.ending === s))
        const v11 = share(mainPeaked, 'FLAT_TOP', 8)
        const v12 = share(exactlyFlat, 'FLAT_TOP', 8)
        const v7 = share(exactlyFlat, 'CONFIRMED', 6)
        grid.push({
          cFlat, gFlatMin, slopeCondition,
          groups: groups.map((gr) => ({ name: gr.name, cells: flatTopCells(gr.outs, config) })),
          v11, v12, v7,
          pass: { v11: v11.value <= 0.05, v12: v12.value >= 0.5, v7: v7.value <= 0.05 },
        })
      }
    }
  }
  const cUpperCoverage: CUpperCoverageRow[] = []
  for (const { c, outs } of fixedC) {
    for (const g of [4, 6, 8]) {
      const rs = outs.map((o) => atGeneration(o, g))
      const flats = outs.map((o) => endingUnder(o, g, base)).filter((e): e is NonNullable<typeof e> => e !== null && e.ending === 'FLAT_TOP')
      cUpperCoverage.push({
        population: `c = ${c}`, c, generation: g,
        coverageModelC: proportion(rs.map((r) => c <= r.peakednessUpper)),
        coverageCurrentC: proportion(outs.map((o) => o.cCurrent <= atGeneration(o, g).peakednessUpper)),
        coverageAmongFlatTop: proportion(flats.map((e) => c <= e.peakednessUpper)),
        medianCUpper: median(rs.map((r) => r.peakednessUpper)),
      })
    }
  }
  return { populations: groups.map((g) => ({ name: g.name, n: g.outs.length })), grid, cUpperCoverage }
}

// ---------------------------------------------------------------------------
// ST-5: Stop-coverage

export interface StopCoverageOption {
  id: string
  description: string
  config: Partial<SelectionConfig>
  coverageConfirmed: Estimate1
  coverageAllStops: Estimate1
  confirmedByG5: Estimate1
  confirmedByG5Peaked: Estimate1
  confirmedByG8: Estimate1
  /** CONFIRMED by Generation 5, base minus option (positive: confirmations lost). */
  confirmationLoss: number
  reaches85: boolean
}

export interface StopCoverageReport {
  base: StopCoverageOption
  options: StopCoverageOption[]
  /** Id of the adopted option, or null (base already >= 85%, or no option reaches it). */
  adopted: string | null
  rule: string
}

export function stopCoverage(size: number, seed: number, base: SelectionConfig = SPEC_V1_SELECTION): StopCoverageReport {
  const players = drawPopulation({ size, seed })
  const evaluate = (id: string, description: string, patch: Partial<SelectionConfig>, ref: Estimate1 | null): StopCoverageOption => {
    const outs = simulateSweepPopulation(players, seed, { generations: 8, config: { ...base, ...patch } })
    const conf5 = shareReaching(outs, 'CONFIRMED', 5)
    const cov = coverageAtStop(outs, 'CONFIRMED')
    return {
      id, description, config: patch,
      coverageConfirmed: cov,
      coverageAllStops: coverageAtStop(outs),
      confirmedByG5: conf5,
      confirmedByG5Peaked: shareReaching(outs, 'CONFIRMED', 5, PEAKED),
      confirmedByG8: shareReaching(outs, 'CONFIRMED', 8),
      confirmationLoss: ref === null ? 0 : ref.value - conf5.value,
      reaches85: cov.value >= 0.85,
    }
  }
  const b0 = evaluate('base', `GAMMA ${base.gamma}, spec v1`, {}, null)
  const options: StopCoverageOption[] = [evaluate('a', 'width condition at two consecutive Generations', { confirmWidthConsecutive: true }, b0.confirmedByG5)]
  for (const d of [0.03, 0.05, 0.08]) {
    options.push(evaluate(`b-all ${d}`, `+${d} Octave on each end of every bounded Ideal range (enters the width test and the Window)`, { rangeAllowance: d }, b0.confirmedByG5))
  }
  for (const d of [0.03, 0.05, 0.08]) {
    options.push(evaluate(`b-reported ${d}`, `+${d} Octave on each end of a CONFIRMED result's reported range only`, { confirmedRangeAllowance: d }, b0.confirmedByG5))
  }
  for (const g of [1.25, 1.3, 1.35]) {
    options.push(evaluate(`c ${g}`, `GAMMA ${g} for a CONFIRMED result's reported range only`, { confirmedRangeGamma: g }, b0.confirmedByG5))
  }
  let adopted: string | null = null
  if (!b0.reaches85) {
    for (const family of ['a', 'b', 'c']) {
      const ok = options.filter((o) => o.id.startsWith(family) && o.reaches85)
      if (ok.length === 0) continue
      // Smallest loss in confirmations; ties go to the smaller change (options are listed smallest first).
      const best = ok.reduce((p, q) => (q.confirmationLoss < p.confirmationLoss - 1e-12 ? q : p))
      adopted = best.id
      break
    }
  }
  return {
    base: b0, options, adopted,
    rule: 'If coverage among CONFIRMED is below 85%, take (a), then (b), then (c); in the first family with a variant reaching 85%, adopt the variant with the smallest loss in CONFIRMED by Generation 5 (ties: the smaller change).',
  }
}

// ---------------------------------------------------------------------------
// ST-6: Generation 1 and start offset

export interface OffsetRow {
  offset: number
  n: number
  within25G4: Estimate1
  within25G4Peaked: Estimate1
  confirmedByG8: Estimate1
  /** Median confirming Generation among Players CONFIRMED by Generation 8. */
  medianConfirmingGenerationAmongConfirmed: number | null
  /** Median Generation to CONFIRMED with Players not confirmed by 8 counted as later than 8 (null: later than 8). */
  medianConfirmingGenerationAll: number | null
}

export interface StartOffsetBlock {
  /** Generation 1 Ideal range of the main population: median width (Octaves) and share bounded, overall and per stratum. */
  generation1: Record<string, { medianWidth: Estimate1; shareBounded: Estimate1 }>
  offsets: OffsetRow[]
  /** Both signs pooled. */
  pooled: { offset: number; within25G4: Estimate1 }[]
  /** Headline V-table marks of this design on the specified population (Current sensitivity N(0, 0.5) Octave from the peak). */
  vMarks: { v1: Estimate1; v1b: Estimate1; v2: Estimate1; v3: Estimate1; v4bConfirmed: Estimate1; v8: Estimate1; medianWidthG1: Estimate1 }
}

export interface StartOffsetReport {
  /** Selection as v1 specifies it (no coarse first Generation). */
  asSpecified: StartOffsetBlock
  /** True when the share within 25% at Generation 4 is below 75% at +-2 Octaves (both signs pooled), as specified. */
  coarseFirstGenerationNeeded: boolean
  /** The same experiment with the coarse first Generation the rule selects (null when it does not fire). */
  withCoarseFirstGeneration: StartOffsetBlock | null
  /** The same with the coarse Generation's Visits pooled into the fit. */
  withPooledCoarseFirstGeneration: StartOffsetBlock | null
  coarseDesign: SelectionConfig['coarseFirstGeneration']
}

function offsetRow(offset: number, outs: PlayerOutcome[]): OffsetRow {
  const gens = outs.map((o) => firstStatus(o, 'CONFIRMED', 8)?.generation ?? Infinity)
  const confirmed = gens.filter((g) => Number.isFinite(g))
  const all = median(gens)
  return {
    offset, n: outs.length,
    within25G4: shareWithin(outs, 4, WITHIN_25),
    within25G4Peaked: shareWithin(outs, 4, WITHIN_25, PEAKED),
    confirmedByG8: proportion(gens.map((g) => Number.isFinite(g))),
    medianConfirmingGenerationAmongConfirmed: confirmed.length > 0 ? median(confirmed) : null,
    medianConfirmingGenerationAll: Number.isFinite(all) ? all : null,
  }
}

/** Coarse first Generation used when the ST-6 rule fires: the algorithm memo's 5 Candidates one Octave apart, with the usual Sweep, Warm-up and full Deck. */
export const COARSE_FIRST_GENERATION = { candidates: 5, halfWidth: 2, pooled: false }
/** The variant that pools the coarse Generation's Visits into the fit (reported for comparison). */
export const COARSE_FIRST_GENERATION_POOLED = { candidates: 5, halfWidth: 2, pooled: true }

export function startOffset(size: number, seed: number, base: SelectionConfig = SPEC_V1_SELECTION, offsets = [-3, -2, -1, 0, 1, 2, 3]): StartOffsetReport {
  const asSpecified = startOffsetBlock(size, seed, { ...base, coarseFirstGeneration: null }, offsets)
  const at2 = asSpecified.pooled.find((p) => p.offset === 2)
  const needed = at2 !== undefined && at2.within25G4.value < 0.75
  return {
    asSpecified,
    coarseFirstGenerationNeeded: needed,
    withCoarseFirstGeneration: needed ? startOffsetBlock(size, seed, { ...base, coarseFirstGeneration: COARSE_FIRST_GENERATION }, offsets) : null,
    withPooledCoarseFirstGeneration: needed ? startOffsetBlock(size, seed, { ...base, coarseFirstGeneration: COARSE_FIRST_GENERATION_POOLED }, offsets) : null,
    coarseDesign: COARSE_FIRST_GENERATION,
  }
}

function startOffsetBlock(size: number, seed: number, base: SelectionConfig, offsets: number[]): StartOffsetBlock {
  const main = simulateSweepPopulation(drawPopulation({ size, seed }), seed, { generations: 8, config: base })
  const generation1: StartOffsetBlock['generation1'] = {}
  for (const [name, f] of [['all', ALL], ['peaked', PEAKED], ['middle', MIDDLE], ['flat', FLAT]] as [string, StratumFilter][]) {
    generation1[name] = {
      medianWidth: medianWidth(main, 1, f),
      shareBounded: proportion(main.filter(f).map((o) => atGeneration(o, 1).bounded)),
    }
  }
  const byOffset = new Map<number, PlayerOutcome[]>()
  for (const off of offsets) {
    byOffset.set(off, simulateSweepPopulation(drawPopulation({ size, seed, fixedCurrentOffset: off }), seed, { generations: 8, config: base }))
  }
  const rows = offsets.map((off) => offsetRow(off, byOffset.get(off) as PlayerOutcome[]))
  const pooled = [...new Set(offsets.map((o) => Math.abs(o)))].sort((p, q) => p - q).map((k) => ({
    offset: k,
    within25G4: shareWithin([...(byOffset.get(k) ?? []), ...(k === 0 ? [] : byOffset.get(-k) ?? [])], 4, WITHIN_25),
  }))
  const atC015 = simulateSweepPopulation(drawPopulation({ size, seed, fixedC: 0.15 }), seed, { generations: 4, config: base })
  const vMarks = {
    v1: shareWithin(main, 4, WITHIN_15, PEAKED),
    v1b: shareWithin(atC015, 4, WITHIN_15),
    v2: shareWithin(main, 4, WITHIN_25),
    v3: proportion(main.map((o) => atGeneration(o, 4).fitnessRatio >= 0.98)),
    v4bConfirmed: coverageAtStop(main, 'CONFIRMED'),
    v8: biasTowardCurrentSensitivity(main, 4, (o) => o.tauAdapt <= 0.5),
    medianWidthG1: medianWidth(main, 1),
  }
  return { generation1, offsets: rows, pooled, vMarks }
}

// ---------------------------------------------------------------------------
// ST-7: Equal-time Warm-up

export interface WarmupDesign {
  label: string
  warmupOutward: number
  warmupReturn: number
  scoredPrey: number
}

export const EQUAL_TIME_WARMUPS: WarmupDesign[] = [
  { label: '5/3 with 35 scored', warmupOutward: 5, warmupReturn: 3, scoredPrey: 35 },
  { label: '15/9 with 27 scored', warmupOutward: 15, warmupReturn: 9, scoredPrey: 27 },
  { label: '30/18 with 15 scored', warmupOutward: 30, warmupReturn: 18, scoredPrey: 15 },
]

export interface WarmupRow {
  tauAdapt: number
  design: string
  preyPerGeneration: number
  rmse: Estimate1
  within15All: Estimate1
  bias: Estimate1
  coverageAll: Estimate1
  /** Paired MSE gap at Generation 4, baseline (15/9) minus this design: positive means this design has the lower error. */
  mseGapVsBaseline: Estimate1
  winsBy2Se: boolean
}

export interface WarmupReport {
  rows: WarmupRow[]
  wins: Record<string, number>
  /** Label of the design the rule selects, or null (15/9 stays). */
  adopted: string | null
  rule: string
}

export function equalTimeWarmup(size: number, seed: number, base: SelectionConfig = SPEC_V1_SELECTION, taus = [0.2, 0.4, 0.6, 0.8, 1.0], designs = EQUAL_TIME_WARMUPS): WarmupReport {
  const baseline = designs.find((d) => d.warmupOutward === base.warmupOutward && d.warmupReturn === base.warmupReturn) as WarmupDesign
  const rows: WarmupRow[] = []
  const wins: Record<string, number> = {}
  for (const d of designs) wins[d.label] = 0
  for (const tau of taus) {
    const players = drawPopulation({ size, seed, fixedTauAdapt: tau })
    const runs = designs.map((d) => {
      const config: SelectionConfig = { ...base, warmupOutward: d.warmupOutward, warmupReturn: d.warmupReturn, scoredPrey: d.scoredPrey }
      return { d, config, outs: simulateSweepPopulation(players, seed, { generations: 4, config }) }
    })
    const ref = runs.find((r) => r.d === baseline) as (typeof runs)[number]
    const refE2 = ref.outs.map((o) => atGeneration(o, 4).error ** 2)
    for (const r of runs) {
      const e2 = r.outs.map((o) => atGeneration(o, 4).error ** 2)
      const gap = meanWithSe(refE2.map((v, i) => v - (e2[i] as number)))
      const m = r.config.candidatesPerGeneration
      const win = r.d !== baseline && gap.value > 2 * gap.se
      if (win) wins[r.d.label] = (wins[r.d.label] as number) + 1
      rows.push({
        tauAdapt: tau, design: r.d.label,
        preyPerGeneration: r.config.warmupFirstVisitExtra + m * (r.d.warmupOutward + r.d.warmupReturn) + 2 * m * r.d.scoredPrey,
        rmse: rmse(r.outs, 4), within15All: shareWithin(r.outs, 4, WITHIN_15), bias: biasTowardCurrentSensitivity(r.outs, 4),
        coverageAll: coverage(r.outs, 4), mseGapVsBaseline: gap, winsBy2Se: win,
      })
    }
  }
  const winner = Object.entries(wins).find(([, n]) => n >= 3)
  return {
    rows, wins, adopted: winner === undefined ? null : winner[0],
    rule: 'Change the Warm-up only if an alternative wins by more than 2 SE (paired MSE gap at Generation 4) at three or more of the five time constants.',
  }
}

// ---------------------------------------------------------------------------
// ST-8: Clock sweep

export interface ClockRow {
  clockMs: number
  preyTime: 'scaled with the clock' | 'held at 1.255 s'
  tauAdapt: number
  /** Median minutes per Generation over Players and Generations 1-4. */
  medianMinutes: number
  v1: Estimate1
  /** V8's quantity at this time constant: mean signed error toward the Current sensitivity, Generation 4. */
  biasTowardCurrent: Estimate1
  rmse: Estimate1
}

export function clockSweep(size: number, seed: number, base: SelectionConfig = SPEC_V1_SELECTION, clocks = [0.1, 0.15, 0.2, 0.4], taus = [0.2, 0.6, 1.0]): ClockRow[] {
  const rows: ClockRow[] = []
  for (const scale of [true, false]) {
    for (const clock of clocks) {
      for (const tau of taus) {
        const players = drawPopulation({ size, seed, fixedTauAdapt: tau, clock, scalePreyTimeWithClock: scale })
        const outs = simulateSweepPopulation(players, seed, { generations: 4, config: base })
        rows.push({
          clockMs: Math.round(clock * 1000), preyTime: scale ? 'scaled with the clock' : 'held at 1.255 s', tauAdapt: tau,
          medianMinutes: median(outs.flatMap((o) => o.generations.map((r) => r.minutes))),
          v1: shareWithin(outs, 4, WITHIN_15, PEAKED),
          biasTowardCurrent: biasTowardCurrentSensitivity(outs, 4),
          rmse: rmse(outs, 4),
        })
      }
    }
  }
  return rows
}

// ---------------------------------------------------------------------------
// ST-10: Two-peak detection

export interface TwoPeakVariant {
  id: 'a' | 'b' | 'c'
  description: string
  config: Partial<SelectionConfig>
  strata: {
    stratum: string
    n: number
    confirmedByG6: Estimate1
    confirmedWrongByG6: Estimate1
    lofFlagG4: Estimate1
    lofShapeG4: Estimate1
  }[]
  v1: Estimate1
}

export interface TwoPeakReport {
  variants: TwoPeakVariant[]
  /** Two-peak stratum: confirmed-wrong under (b) minus under (a), paired, with SE. */
  confirmedWrongDropFromShape: Estimate1
  /** True when the shape component is dropped from blocking (it lowered two-peak confirmed-wrong by less than 1 point). */
  dropShape: boolean
  /** Two-peak lack-of-fit flag rate at Generation 4 under (c). */
  fiveCandidateTwoPeakFlagG4: Estimate1
  /** True when five Candidates are adopted (flag rate >= 50% and V1 >= 75% under (c)). */
  adoptFiveCandidates: boolean
}

export function twoPeakDetection(size: number, seed: number, base: SelectionConfig = SPEC_V1_SELECTION): TwoPeakReport {
  const defs: Omit<TwoPeakVariant, 'strata' | 'v1'>[] = [
    { id: 'a', description: 'lack-of-fit check as built (shape and dispersion block)', config: {} },
    { id: 'b', description: 'dispersion component only blocks', config: { lackOfFitBlocking: 'dispersion' } },
    { id: 'c', description: 'as built, five Candidates, 19 scored Prey per Visit', config: { candidatesPerGeneration: 5, scoredPrey: 19 } },
  ]
  const pops = {
    main: drawPopulation({ size, seed }),
    exactlyFlat: drawPopulation({ size, seed, special: 'exactlyFlat' }),
    twoPeak: drawPopulation({ size, seed, special: 'twoPeak' }),
    outlier: drawPopulation({ size, seed, special: 'outlier' }),
  }
  const twoPeakOuts: Record<string, PlayerOutcome[]> = {}
  const variants = defs.map((d) => {
    const opts = { generations: 6, config: { ...base, ...d.config } }
    const main = simulateSweepPopulation(pops.main, seed, opts)
    const groups: Group[] = [
      ...splitByStratum(main),
      { name: 'exactly flat (c = 0)', outs: simulateSweepPopulation(pops.exactlyFlat, seed, opts) },
      { name: 'two peaks 1.5 Octaves apart', outs: simulateSweepPopulation(pops.twoPeak, seed, opts) },
      { name: '5% outlier Visits', outs: simulateSweepPopulation(pops.outlier, seed, opts) },
    ]
    twoPeakOuts[d.id] = (groups[4] as Group).outs
    return {
      ...d,
      strata: groups.map((gr) => ({
        stratum: gr.name, n: gr.outs.length,
        confirmedByG6: shareReaching(gr.outs, 'CONFIRMED', 6),
        confirmedWrongByG6: proportion(gr.outs.map((o) => confirmedWrong(o, 6))),
        lofFlagG4: proportion(gr.outs.map((o) => atGeneration(o, 4).lackOfFitFlag)),
        lofShapeG4: proportion(gr.outs.map((o) => atGeneration(o, 4).lackOfFitShapeRejects)),
      })),
      v1: shareWithin(main, 4, WITHIN_15, PEAKED),
    }
  })
  const wa = (twoPeakOuts.a as PlayerOutcome[]).map((o) => (confirmedWrong(o, 6) ? 1 : 0))
  const wb = (twoPeakOuts.b as PlayerOutcome[]).map((o) => (confirmedWrong(o, 6) ? 1 : 0))
  const drop = meanWithSe(wb.map((v, i) => v - (wa[i] as number)))
  const vc = variants[2] as TwoPeakVariant
  const flagC = (vc.strata[4] as TwoPeakVariant['strata'][number]).lofFlagG4
  return {
    variants,
    confirmedWrongDropFromShape: drop,
    dropShape: drop.value < 0.01,
    fiveCandidateTwoPeakFlagG4: flagC,
    adoptFiveCandidates: flagC.value >= 0.5 && vc.v1.value >= 0.75,
  }
}

function confirmedWrong(o: PlayerOutcome, gMax: number): boolean {
  const r = firstStatus(o, 'CONFIRMED', gMax)
  return r !== null && !Number.isNaN(r.error) && Math.abs(r.error) > WITHIN_25
}

// ---------------------------------------------------------------------------
// ST-11: PI-pilot operating characteristics

export interface PilotRow {
  c: number
  n: number
  statusAfter: Record<string, Record<SelectionStatus, Estimate1>>
  widthAtMost06G4: Estimate1
  widthAtLeast15G4: Estimate1
}

export function pilotOperatingCharacteristics(groups: { c: number; outs: PlayerOutcome[] }[]): PilotRow[] {
  return groups.map(({ c, outs }) => ({
    c, n: outs.length,
    statusAfter: { 4: statusShares(outs, 4), 6: statusShares(outs, 6), 8: statusShares(outs, 8) },
    widthAtMost06G4: proportion(outs.map((o) => atGeneration(o, 4).hi - atGeneration(o, 4).lo <= 0.6)),
    widthAtLeast15G4: proportion(outs.map((o) => atGeneration(o, 4).hi - atGeneration(o, 4).lo >= 1.5)),
  }))
}

/** Archived R12 extrapolations (results at commit 90a59c4, key cMeasurement, GAMMA 1.15): scored Prey for 95% of c-hat within +-30%. */
export const R12_SCORED_PREY: { c: number; variant: (typeof C_MEASUREMENT_VARIANTS)[number]; prey: number }[] = [
  { c: 0.06, variant: 'benign, centred', prey: 34673 },
  { c: 0.06, variant: 'all nuisances', prey: 36153 },
  { c: 0.12, variant: 'benign, centred', prey: 9967 },
  { c: 0.12, variant: 'all nuisances', prey: 10189 },
  { c: 0.2, variant: 'benign, centred', prey: 4058 },
  { c: 0.2, variant: 'all nuisances', prey: 4030 },
  { c: 0.3, variant: 'benign, centred', prey: 1774 },
  { c: 0.3, variant: 'all nuisances', prey: 1828 },
]

export interface DirectCMeasurementRow {
  c: number
  variant: string
  r12ScoredPrey: number
  /** Generations simulated directly: R12 scored Prey / 216, rounded. */
  generations: number
  scoredPrey: number
  within30: Estimate1
  medianCHat: number
  /** 95 +- 2%: the R12 count is confirmed. */
  pass: boolean
  /** Smallest Generation count (up to the simulated horizon) whose share within +-30% reaches 95%, or null. */
  correctedGenerations: number | null
  correctedScoredPrey: number | null
  horizon: number
  /** Share within +-30% at selected Generation counts. */
  curve: { generations: number; within30: Estimate1 }[]
}

/**
 * ST-11: simulate the c measurement directly at the R12 Prey counts. c-hat is
 * 1 - exp(a) from Selection's own pooled fit after G Generations of the
 * shipped design. One run to the horizon gives c-hat at every G.
 */
export function directCMeasurement(size: number, seed: number, base: SelectionConfig = SPEC_V1_SELECTION, targets = R12_SCORED_PREY, horizonFactor = 1.5): DirectCMeasurementRow[] {
  const scoredPerGeneration = 2 * base.candidatesPerGeneration * base.scoredPrey
  return targets.map(({ c, variant, prey }) => {
    const gTarget = Math.max(1, Math.round(prey / scoredPerGeneration))
    const horizon = Math.ceil(horizonFactor * gTarget) + 2
    const traces = cMeasurementPopulation(size, seed, c, variant).map((p) => simulateSweep(p, seed, { generations: horizon, config: base }).outcome)
    const within = (g: number) => proportion(traces.map((o) => Math.abs((1 - Math.exp(atGeneration(o, g).a)) / c - 1) <= 0.3))
    const at = within(gTarget)
    let corrected: number | null = null
    for (let g = 1; g <= horizon; g++) {
      if (within(g).value >= 0.95) {
        corrected = g
        break
      }
    }
    const marks = [...new Set([Math.max(1, Math.round(gTarget / 2)), gTarget, Math.round(1.25 * gTarget), horizon, ...(corrected === null ? [] : [corrected])])].filter((g) => g <= horizon).sort((p, q) => p - q)
    return {
      c, variant, r12ScoredPrey: prey, generations: gTarget, scoredPrey: gTarget * scoredPerGeneration,
      within30: at, medianCHat: median(traces.map((o) => 1 - Math.exp(atGeneration(o, gTarget).a))),
      pass: at.value >= 0.93 && at.value <= 0.97,
      correctedGenerations: corrected, correctedScoredPrey: corrected === null ? null : corrected * scoredPerGeneration,
      horizon,
      curve: marks.map((g) => ({ generations: g, within30: within(g) })),
    }
  })
}

// ---------------------------------------------------------------------------
// ST-12: Familiarity follows use

export interface FamiliarityRow {
  label: string
  v1: Estimate1
  v2: Estimate1
  v8: Estimate1
  within15All: Estimate1
  /** Mean absolute move of the known current peak by Generation 4, Octaves. */
  meanPeakMoveG4: Estimate1
}

export function familiarityFollowsUse(size: number, seed: number, base: SelectionConfig = SPEC_V1_SELECTION): FamiliarityRow[] {
  const players = drawPopulation({ size, seed })
  const cases: { label: string; provisional: boolean; follow: number }[] = [
    { label: 'baseline: Current sensitivity kept between Generations', provisional: false, follow: 0 },
    { label: 'F3: provisional result used between Generations, Familiarity fixed', provisional: true, follow: 0 },
    { label: 'F3, Familiarity follows use fully', provisional: true, follow: 1 },
    { label: 'F3, Familiarity follows use by half', provisional: true, follow: 0.5 },
  ]
  return cases.map(({ label, provisional, follow }) => {
    const outs = simulateSweepPopulation(players, seed, { generations: 4, config: base, provisionalBetweenGenerations: provisional, familiarityFollowsUse: follow })
    return {
      label,
      v1: shareWithin(outs, 4, WITHIN_15, PEAKED),
      v2: shareWithin(outs, 4, WITHIN_25),
      v8: biasTowardCurrentSensitivity(outs, 4, (o) => o.tauAdapt <= 0.5),
      within15All: shareWithin(outs, 4, WITHIN_15),
      meanPeakMoveG4: meanWithSe(outs.filter((o) => !Number.isNaN(o.ideal)).map((o) => Math.abs(atGeneration(o, 4).ideal - o.ideal))),
    }
  })
}
