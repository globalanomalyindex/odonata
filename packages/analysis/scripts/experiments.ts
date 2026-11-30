/**
 * Node-only driver: executes memo 10 helper-2 requests 1-7 at full size and
 * writes results/experiments-seed<seed>.json. Not part of src/ (it uses fs and
 * process). Usage, from packages/analysis:
 *   node scripts/experiments.ts [seed] [part]
 * part is one of: all (default), main, request2, request3, request4, request5, request6, request7.
 * The printed digest is an FNV-1a hash of the JSON; equal seeds give equal digests.
 */
import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  bootstrapComparison, c36Figures, compareDesigns, coverageReport, cMeasurement, cSweep, cv1Measurement, equivarianceCheck,
  fallbackTable, formulaCheck, gammaCalibration, missComparison, orderWarmup, simulateMain, simulateSpecial, splitByStratum,
  strataReport, vTable,
} from '../src/requests.ts'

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
const out: Record<string, unknown> = { seed, part, script: 'packages/analysis/scripts/experiments.ts' }

const N = 2000
let main: ReturnType<typeof simulateMain> | null = null
const getMain = () => (main ??= timed('main population', () => simulateMain(N, seed)))

if (want('main') || want('request2') || want('request6')) getMain()

if (want('main')) {
  const exactlyFlat = timed('exactly flat', () => simulateSpecial(N, seed, 'exactlyFlat'))
  const eq = timed('equivariance', () => equivarianceCheck(200, seed))
  out.vTable = vTable(getMain(), exactlyFlat, eq)
  out.c36 = c36Figures(getMain())
  out.fallback = timed('fallback', () => fallbackTable(N, seed, getMain()))
}
if (want('request2')) {
  out.formula = timed('formula', () => formulaCheck(N, seed))
  const control = timed('no-recentre control', () => simulateMain(N, seed, { recentre: false }))
  out.coverage = coverageReport(getMain(), control)
  out.gamma = timed('gamma', () => gammaCalibration(N, seed))
  out.bootstrap = timed('bootstrap', () => bootstrapComparison(300, 40, 200, seed))
}
if (want('request3')) out.designs = timed('designs', () => compareDesigns(1000, seed))
if (want('request4')) out.orderWarmup = timed('order/warm-up', () => orderWarmup(1000, seed))
if (want('request5')) out.miss = timed('miss proxy', () => missComparison(6, seed))
if (want('request6')) {
  const groups = [
    ...splitByStratum(getMain()),
    { name: 'exactly flat (c = 0)', outs: timed('exactly flat', () => simulateSpecial(N, seed, 'exactlyFlat')) },
    { name: 'two peaks 1.5 octaves apart', outs: timed('two peaks', () => simulateSpecial(N, seed, 'twoPeak')) },
    { name: '5% outlier visits', outs: timed('outliers', () => simulateSpecial(N, seed, 'outlier')) },
  ]
  out.strata = strataReport(groups)
}
if (want('request7')) {
  out.cSweep = timed('c sweep', () => cSweep(1000, seed))
  out.cv1Measurement = timed('cv1 measurement', () => cv1Measurement(2000, seed))
  out.cMeasurement = timed('c measurement', () => cMeasurement(300, seed))
}

const json = JSON.stringify(out, null, 2)
const file = join(outDir, `experiments-seed${seed}${part === 'all' ? '' : `-${part}`}.json`)
writeFileSync(file, json)
process.stdout.write(`wrote ${file}\ndigest ${fnv1a(json)}\n`)
