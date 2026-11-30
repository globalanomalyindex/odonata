/**
 * Node-only driver: executes the specification's validation experiments and
 * change requests ST-1 to ST-12 at full size and writes
 * results/experiments-seed<seed>.json. Not part of src/ (it uses fs and
 * process). Usage, from packages/analysis:
 *   node scripts/experiments.ts [seed] [part]
 * part is one of: all (default), vtable, coverage, order, miss, measure,
 * st4, st5, st6, st7, st8, st10, st11, st12. A part other than all writes
 * results/experiments-seed<seed>-<part>.json.
 * The printed digest is an FNV-1a hash of the JSON; equal seeds give equal digests.
 */
import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  SPEC_V1_SELECTION, clockSweep, directCMeasurement, equalTimeWarmup, familiarityFollowsUse, flatTopReport, pilotOperatingCharacteristics,
  startOffset, stopCoverage, twoPeakDetection,
} from '../src/changeRequests.ts'
import type { PlayerOutcome } from '../src/experiment.ts'
import { FLAT, MIDDLE, PEAKED, confirmedWithin, coverage, medianWidth, meanWithSe, shareReaching, shareWithin, stoppingGeneration, proportion } from '../src/metrics.ts'
import {
  bootstrapComparison, c36Figures, cMeasurement, compareDesigns, coverageAtStop, coverageReport, cSweep, cv1Measurement, equivarianceCheck,
  fallbackTable, formulaCheck, gammaTuning, missComparison, orderWarmup, pooledCoverage, simulateFixedC, simulateMain, simulateSpecial,
  splitByStratum, strataReport, vTable, type DesignRow,
} from '../src/requests.ts'
import { DEFAULT_SELECTION } from '../src/selection.ts'
import { PEAKED_MIN } from '../src/simulatedPlayer.ts'

const seed = Number(process.argv[2] ?? 1)
const part = process.argv[3] ?? 'all'
const here = dirname(fileURLToPath(import.meta.url))
const outDir = join(here, '..', 'results')
mkdirSync(outDir, { recursive: true })

function fnv1a(s: string): string {
  let h = 0x811c9dc5
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i)
    h = Math.imul(h, 0x01000193) >>> 0
  }
  return h.toString(16).padStart(8, '0')
}

function timed<T>(label: string, f: () => T): T {
  const t0 = performance.now()
  const r = f()
  process.stderr.write(`${label}: ${((performance.now() - t0) / 1000).toFixed(1)} s\n`)
  return r
}

const want = (p: string) => part === 'all' || part === p
const config = DEFAULT_SELECTION
const decisionConfig = SPEC_V1_SELECTION
const adoptedEqualsSpec = JSON.stringify(config) === JSON.stringify(decisionConfig)
const out: Record<string, unknown> = {
  seed, part, script: 'packages/analysis/scripts/experiments.ts',
  selection: config, specV1Selection: decisionConfig, adoptedEqualsSpecV1: adoptedEqualsSpec,
}

const N = 2000
const FIXED_CS = [0.03, 0.06, 0.1, 0.15, 0.2, 0.3]
const memo = new Map<string, PlayerOutcome[]>()
function pop(key: string, f: () => PlayerOutcome[]): PlayerOutcome[] {
  let v = memo.get(key)
  if (v === undefined) {
    v = timed(key, f)
    memo.set(key, v)
  }
  return v
}
// Populations under the adopted constants (V table) and under the spec v1 constants (decision experiments).
const main = () => pop('main', () => simulateMain(N, seed, { config }))
const special = (s: 'exactlyFlat' | 'twoPeak' | 'outlier') => pop(s, () => simulateSpecial(N, seed, s, { config }))
const fixedC = (c: number) => pop(`c=${c}`, () => simulateFixedC(N, seed, c, { config }))
const specPop = (key: string, adopted: () => PlayerOutcome[], spec: () => PlayerOutcome[]) =>
  adoptedEqualsSpec ? adopted() : pop(`spec v1 ${key}`, spec)
const mainV1 = () => specPop('main', main, () => simulateMain(N, seed, { config: decisionConfig }))
const specialV1 = (s: 'exactlyFlat' | 'twoPeak' | 'outlier') => specPop(s, () => special(s), () => simulateSpecial(N, seed, s, { config: decisionConfig }))
const fixedCV1 = (c: number) => specPop(`c=${c}`, () => fixedC(c), () => simulateFixedC(N, seed, c, { config: decisionConfig }))

let designs: DesignRow[] | null = null
const getDesigns = () => (designs ??= timed('designs', () => compareDesigns(1000, seed, 4, config)))

if (want('vtable')) {
  const eq = timed('equivariance', () => equivarianceCheck(200, seed, config))
  out.designs = getDesigns()
  out.vTable = vTable({ main: main(), exactlyFlat: special('exactlyFlat'), atC015: fixedC(0.15), equivariance: eq, designs: getDesigns() })
  out.c36 = c36Figures(main())
  out.fallback = timed('fallback', () => fallbackTable(N, seed, main(), config))
  out.strata = strataReport([
    ...splitByStratum(main()),
    { name: 'exactly flat (c = 0)', outs: special('exactlyFlat') },
    { name: 'two peaks 1.5 Octaves apart', outs: special('twoPeak') },
    { name: '5% outlier Visits', outs: special('outlier') },
  ])
  const m = main()
  const stops = m.map((o) => stoppingGeneration(o))
  out.st1 = {
    gamma: config.gamma,
    pooledCoverageG2to6: pooledCoverage(m),
    coverageAtStopAll: coverageAtStop(m),
    coverageAtStopConfirmed: coverageAtStop(m, 'CONFIRMED'),
    meanStoppingGeneration: meanWithSe(stops.map((r) => r.generation)),
    endingShares: {
      CONFIRMED: proportion(stops.map((r) => r.status === 'CONFIRMED')),
      FLAT_TOP: proportion(stops.map((r) => r.status === 'FLAT_TOP')),
      UNRESOLVED: proportion(stops.map((r) => r.status === 'UNRESOLVED')),
    },
  }
  const v4a: Record<string, unknown> = {}
  for (let g = 2; g <= 6; g++) v4a[`g${g}`] = { all: coverage(m, g), peaked: coverage(m, g, PEAKED), middle: coverage(m, g, MIDDLE), flat: coverage(m, g, FLAT) }
  out.st2 = {
    peakedMin: PEAKED_MIN,
    nPeaked: m.filter(PEAKED).length,
    v1: shareWithin(m, 4, Math.log2(1.15), PEAKED),
    v1b: shareWithin(fixedC(0.15), 4, Math.log2(1.15)),
    v4a,
    v5a: medianWidth(m, 4, PEAKED),
    v6Within15: confirmedWithin(m, 5, Math.log2(1.15)),
    v6Within25: confirmedWithin(m, 5, Math.log2(1.25)),
    confirmedByG5Peaked: shareReaching(m, 'CONFIRMED', 5, PEAKED),
  }
}
if (want('coverage')) {
  out.formula = timed('formula', () => formulaCheck(N, seed, undefined, 4, config))
  const control = timed('no-recentre control', () => simulateMain(N, seed, { recentre: false, config }))
  out.coverage = coverageReport(main(), control)
  out.gamma = timed('gamma', () => gammaTuning(N, seed, undefined, config))
  out.bootstrap = timed('bootstrap', () => bootstrapComparison(300, 40, 200, seed, config))
}
if (want('order')) out.orderWarmup = timed('order/Warm-up', () => orderWarmup(1000, seed, undefined, undefined, config))
if (want('miss')) out.miss = timed('miss proxy', () => missComparison(6, seed))
if (want('measure')) {
  out.cSweep = timed('c sweep', () => cSweep(N, seed, undefined, config))
  out.cv1Measurement = timed('cv1 measurement', () => cv1Measurement(2000, seed))
  out.cMeasurement = timed('c measurement', () => cMeasurement(300, seed, undefined, 8, config))
}
if (want('st4')) {
  const groups = [
    { name: 'exactly flat (c = 0)', outs: specialV1('exactlyFlat') },
    ...FIXED_CS.map((c) => ({ name: `c = ${c}`, outs: fixedCV1(c) })),
    { name: 'two peaks 1.5 Octaves apart', outs: specialV1('twoPeak') },
    { name: '5% outlier Visits', outs: specialV1('outlier') },
    { name: 'main population, c >= 0.15', outs: mainV1().filter(PEAKED) },
  ]
  out.st4 = timed('st4 flat top', () => flatTopReport(
    groups, mainV1().filter(PEAKED), specialV1('exactlyFlat'),
    FIXED_CS.map((c) => ({ c, outs: fixedCV1(c) })), decisionConfig,
  ))
}
if (want('st5')) out.st5 = timed('st5 stop-coverage', () => stopCoverage(N, seed, decisionConfig))
if (want('st6')) out.st6 = timed('st6 start offset', () => startOffset(N, seed, decisionConfig))
if (want('st7')) out.st7 = timed('st7 equal-time Warm-up', () => equalTimeWarmup(1000, seed, decisionConfig))
if (want('st8')) out.st8 = timed('st8 clock', () => clockSweep(N, seed, decisionConfig))
if (want('st10')) out.st10 = timed('st10 two peaks', () => twoPeakDetection(N, seed, decisionConfig))
if (want('st11')) {
  out.st11 = {
    operatingCharacteristics: pilotOperatingCharacteristics([
      { c: 0, outs: special('exactlyFlat') },
      ...FIXED_CS.map((c) => ({ c, outs: fixedC(c) })),
    ]),
    directCMeasurement: timed('st11 direct c measurement', () => directCMeasurement(1000, seed, config)),
  }
}
if (want('st12')) out.st12 = timed('st12 Familiarity follows use', () => familiarityFollowsUse(N, seed, decisionConfig))

const json = JSON.stringify(out, null, 2)
const file = join(outDir, `experiments-seed${seed}${part === 'all' ? '' : `-${part}`}.json`)
writeFileSync(file, json)
process.stdout.write(`wrote ${file}\ndigest ${fnv1a(json)}\n`)
