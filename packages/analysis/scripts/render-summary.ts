/**
 * Node-only: render results/experiments-seed<seed>.json as Markdown tables
 * (results/summary-seed<seed>.md). Usage: node scripts/render-summary.ts [seed]
 */
import { readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

type E = { value: number; se: number; n: number }
const seed = Number(process.argv[2] ?? 1)
const dir = join(dirname(fileURLToPath(import.meta.url)), '..', 'results')
const r = JSON.parse(readFileSync(join(dir, `experiments-seed${seed}.json`), 'utf8'))
const L: string[] = []
const pct = (e: E) => `${(100 * e.value).toFixed(1)}% ± ${(100 * e.se).toFixed(1)} (n=${e.n})`
const num = (e: E, d = 3) => `${e.value.toFixed(d)} ± ${Number.isFinite(e.se) ? e.se.toFixed(d) : '-'} (n=${e.n})`
const f = (x: number, d = 3) => (Number.isFinite(x) ? x.toFixed(d) : String(x))

L.push(`# Level 0 results, seed ${seed}`, '', 'Script: packages/analysis/scripts/experiments.ts; rendered by scripts/render-summary.ts.', '')
L.push('## Request 1: V table', '', '| # | Criterion | Pass mark | Memo | Reproduced | Pass |', '| - | - | - | - | - | - |')
for (const v of r.vTable) {
  const isPct = v.memoValue !== null ? v.memoValue <= 1 && !String(v.id).startsWith('V5') && v.id !== 'V8' : !String(v.id).startsWith('V5') && !String(v.id).startsWith('V9')
  L.push(`| ${v.id} | ${v.criterion} | ${v.passMark} | ${v.memo} | ${isPct ? pct(v.reproduced) : num(v.reproduced, 4)} | ${v.pass} |`)
}
L.push('', '### C36 figures', '', '| Figure | Reproduced |', '| - | - |')
for (const [k, v] of Object.entries(r.c36 as Record<string, E>)) L.push(`| ${k} | ${k.startsWith('median') ? num(v) : pct(v)} |`)
L.push('', '## Request 1: fallback table', '', '| # | Fallback | Memo (15% peaked / 15% all / 25% all) | Reproduced 15% peaked | 15% all | 25% all |', '| - | - | - | - | - | - |')
for (const fb of r.fallback) L.push(`| ${fb.id} | ${fb.label} | ${fb.memo.join(' / ')} | ${pct(fb.reproduced[0])} | ${pct(fb.reproduced[1])} | ${pct(fb.reproduced[2])} |`)

L.push('', '## Request 2a: memo 3.4 SD formula', '', '| c | Formula SD | Formula SD with k=-ln(1-c) | Simulated SD (benign, centred, fixed window) | Robust SD | Rel. error vs formula | Rel. error vs k-formula | Within 15% sim | Within 15% formula | Full Design 3 SD | Full Design 3 within 15% |', '| - | - | - | - | - | - | - | - | - | - | - |')
for (const x of r.formula) L.push(`| ${x.c} | ${f(x.formulaSd)} | ${f(x.formulaSdLogCurvature)} | ${num(x.simulatedSd)} | ${f(x.simulatedRobustSd)} | ${f(x.relativeError)} | ${f(x.relativeErrorLogCurvature)} | ${pct(x.within15Simulated)} | ${(100 * x.within15Formula).toFixed(1)}% | ${f(x.fullDesignSd)} | ${pct(x.fullDesignWithin15)} |`)
L.push('', '## Request 2b: coverage', '', '| Key | Re-centred (Design 3) | Not re-centred (control) |', '| - | - | - |')
for (const k of Object.keys(r.coverage.recentred)) L.push(`| ${k} | ${pct(r.coverage.recentred[k])} | ${pct(r.coverage.notRecentred[k])} |`)
L.push('', '| At the stopping Generation | Value |', '| - | - |')
for (const [k, v] of Object.entries(r.coverage.atStop as Record<string, E>)) L.push(`| ${k} | ${k.startsWith('mean') ? num(v) : pct(v)} |`)
L.push('', '## Request 2c: GAMMA calibration', '', `Chosen GAMMA (smallest grid value with pooled G2-6 coverage >= 90%): ${r.gamma.chosen}; linear interpolation of the 90% crossing: ${f(r.gamma.interpolated)}`, '', '| GAMMA | Pooled G2-6 | Min per-G overall | Max per-G overall | Min per stratum per G | At stop |', '| - | - | - | - | - | - |')
for (const g of r.gamma.rows) L.push(`| ${g.gamma} | ${pct(g.pooledG2to6)} | ${f(g.minPerGenerationOverall)} | ${f(g.maxPerGenerationOverall)} | ${f(g.minPerStratum)} | ${pct(g.atStop)} |`)
L.push('', '## Request 2d: bootstrap over Prey', '', '| Case | c | True SD (300 replicates) | Formula SD | Mean bootstrap SD | Mean delta-method SE | Boot/true | Formula/true | Delta/true | Bootstrap 90% percentile coverage |', '| - | - | - | - | - | - | - | - | - | - |')
for (const b of r.bootstrap) L.push(`| ${b.label} | ${b.c} | ${f(b.trueSd)} | ${f(b.formulaSd)} | ${f(b.meanBootstrapSd)} | ${f(b.meanDeltaSe)} | ${f(b.bootstrapOverTrue)} | ${f(b.formulaOverTrue)} | ${f(b.deltaOverTrue)} | ${pct(b.bootstrapPercentileCoverage)} |`)

L.push('', '## Request 3: three designs, Generation 4', '', '| Design | RMSE (oct) | Median abs error | Within 15% all | Within 15% peaked | Within 25% all | Coverage all | Coverage peaked | Median width | Fitness within 2% |', '| - | - | - | - | - | - | - | - | - | - |')
for (const d of r.designs) L.push(`| ${d.design} | ${num(d.rmse)} | ${f(d.medianAbsError)} | ${pct(d.within15All)} | ${pct(d.within15Peaked)} | ${pct(d.within25All)} | ${pct(d.coverageAll)} | ${pct(d.coveragePeaked)} | ${num(d.medianWidth)} | ${pct(d.fitnessWithin2)} |`)

L.push('', '## Request 4: order and Warm-up, Generation 4', '', '| tau (min) | Order | Warm-up out/return | Bias toward habitual (oct) | RMSE (oct) | Within 15% | Coverage |', '| - | - | - | - | - | - | - |')
for (const o of r.orderWarmup.rows) L.push(`| ${o.tauAdapt} | ${o.order} | ${o.warmup.join('/')} | ${num(o.bias)} | ${num(o.rmse)} | ${pct(o.within15All)} | ${pct(o.coverageAll)} |`)
L.push('', '| tau | Best (lowest RMSE) | Second best | Paired MSE gap | Decisive (> 2 SE) |', '| - | - | - | - | - |')
for (const w of r.orderWarmup.winners) L.push(`| ${w.tauAdapt} | ${w.best} | ${w.secondBest} | ${w.mseGap.value.toExponential(2)} ± ${w.mseGap.se.toExponential(2)} | ${w.decisive} |`)

L.push('', '## Request 5: Miss rule (Level 0 proxy)', '', '| Rule | Lockout (latencies) | D/min min | median | max | c median | CV1 median | Capture ratio median | Peak shift median (oct) |', '| - | - | - | - | - | - | - | - | - |')
for (const m of r.miss) L.push(`| ${m.rule} | ${m.lockout} | ${f(m.dMin)} | ${f(m.dMedian)} | ${f(m.dMax)} | ${f(m.cMedian)} | ${f(m.cv1Median)} | ${f(m.captureRatioMedian)} | ${f(m.peakShiftMedian)} |`)

L.push('', '## Request 6: strata', '', '| Stratum | n | LOF flag G4 | LOF shape G4 | LOF dispersion G4 | LOF ever by G8 | CONFIRMED by G6 | CONFIRMED wrong (>25%) by G6 | Neither confirm by G8 | Within 15% G4 | Coverage G4 |', '| - | - | - | - | - | - | - | - | - | - | - |')
for (const s of r.strata) L.push(`| ${s.stratum} | ${s.n} | ${pct(s.lofFlagG4)} | ${pct(s.lofShapeG4)} | ${pct(s.lofDispersionG4)} | ${pct(s.lofEverByG8)} | ${pct(s.confirmedByG6)} | ${pct(s.confirmedWrongByG6)} | ${pct(s.unresolvedAtG8)} | ${pct(s.within15G4)} | ${pct(s.coverageG4)} |`)
const margins = Object.keys(r.strata[0].flatRate)
L.push('', 'CONFIRMED_FLAT by Generation 8: rate (false-flat rate) at each margin', '', `| Stratum | ${margins.map((m: string) => `margin ${m}`).join(' | ')} |`, `| - | ${margins.map(() => '-').join(' | ')} |`)
for (const s of r.strata) L.push(`| ${s.stratum} | ${margins.map((m: string) => `${pct(s.flatRate[m])} (${(100 * s.falseFlatRate[m].value).toFixed(1)}%)`).join(' | ')} |`)

L.push('', '## Request 7: smallest c for V1', '', `Smallest passing c on the grid: ${r.cSweep.smallestPassing}; interpolated crossing of 75%: ${f(r.cSweep.interpolatedCrossing)}`, '', '| c | Within 15% after 4 Generations | V1 pass |', '| - | - | - |')
for (const c of r.cSweep.rows) L.push(`| ${c.c} | ${pct(c.within15G4)} | ${c.pass} |`)
L.push('', '### CV1 measurement (95% of estimates within ±30%)', '', `Needed Prey: ${JSON.stringify(r.cv1Measurement.needed)}`, '', '| CV1 | Prey | Share within ±30% |', '| - | - | - |')
for (const c of r.cv1Measurement.rows) L.push(`| ${c.cv1} | ${c.prey} | ${pct(c.within30)} |`)
L.push('', '### c measurement (95% of estimates within ±30%)', '', '| c | Variant | Generations simulated | Relative SD of c-hat | Median c-hat | Scored Prey needed (simulated, 1/sqrt(G) extrapolation) | Scored Prey needed (analytic) |', '| - | - | - | - | - | - | - |')
for (const c of r.cMeasurement) L.push(`| ${c.c} | ${c.variant} | ${c.generations} | ${f(c.relativeSdOfCHat)} | ${f(c.medianCHat)} | ${Math.round(c.scoredPreyNeeded)} | ${Math.round(c.scoredPreyNeededAnalytic)} |`)

writeFileSync(join(dir, `summary-seed${seed}.md`), L.join('\n') + '\n')
process.stdout.write(L.join('\n') + '\n')
