import { readdirSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { simulateBayesOpt, simulateTournament } from '../src/alternatives.ts'
import { simulateSweep, simulateSweepPopulation, WITHIN_15 } from '../src/experiment.ts'
import { coverage, shareWithin } from '../src/metrics.ts'
import { discriminability, strikePanel } from '../src/missProxy.ts'
import { equivarianceCheck, missComparison, simulateMain, simulateSpecial, strataReport, vTable, cSweep } from '../src/requests.ts'
import { drawPlayer, drawPopulation, logCurve } from '../src/simulatedPlayer.ts'

const here = dirname(fileURLToPath(import.meta.url))

describe('determinism (acceptance 2)', () => {
  it('gives identical output for the same seed and different output for another seed', () => {
    const a = JSON.stringify(simulateMain(60, 11))
    const b = JSON.stringify(simulateMain(60, 11))
    const c = JSON.stringify(simulateMain(60, 12))
    expect(a).toBe(b)
    expect(a).not.toBe(c)
  })

  it('is deterministic for the alternative designs and the Miss proxy too', () => {
    const p = drawPlayer(3, { size: 4, seed: 5 })
    expect(JSON.stringify(simulateTournament(p, 5, 4))).toBe(JSON.stringify(simulateTournament(p, 5, 4)))
    expect(JSON.stringify(simulateBayesOpt(p, 5, 2))).toBe(JSON.stringify(simulateBayesOpt(p, 5, 2)))
    const m = strikePanel(1, 5)[0]!
    expect(discriminability(m, 'stays', 3, 5, 500, 2000)).toEqual(discriminability(m, 'stays', 3, 5, 500, 2000))
    expect(missComparison(1, 5, 300, 1000)).toEqual(missComparison(1, 5, 300, 1000))
  })
})

describe('source guardrails (acceptance 3)', () => {
  it('src/ uses no platform randomness, clocks, Node modules, require, fetch or process', () => {
    const dir = join(here, '..', 'src')
    for (const f of readdirSync(dir)) {
      const text = readFileSync(join(dir, f), 'utf8')
      for (const banned of ['Math.random', 'Date.now', 'from "node:', "from 'node:", 'require(', 'fetch(', 'process.']) {
        expect(text.includes(banned), `${f} contains ${banned}`).toBe(false)
      }
    }
  })

  it('declares no runtime dependencies', () => {
    const pkg = JSON.parse(readFileSync(join(here, '..', 'package.json'), 'utf8')) as Record<string, unknown>
    expect(pkg.dependencies === undefined || Object.keys(pkg.dependencies as object).length === 0).toBe(true)
  })
})

describe('Level 0 Simulated player', () => {
  it('has its known Ideal sensitivity at the maximum of its current curve', () => {
    for (const p of drawPopulation({ size: 50, seed: 2 })) {
      const at = logCurve(p, p.ideal)
      expect(logCurve(p, p.ideal + 0.01)).toBeLessThanOrEqual(at + 1e-12)
      expect(logCurve(p, p.ideal - 0.01)).toBeLessThanOrEqual(at + 1e-12)
    }
  })

  it('draws the memo 6 strata in about the memo 7 proportions', () => {
    const pop = drawPopulation({ size: 2000, seed: 1 })
    const share = (s: string) => pop.filter((p) => p.stratum === s).length / pop.length
    expect(share('peaked')).toBeGreaterThan(0.36)
    expect(share('peaked')).toBeLessThan(0.44)
    expect(share('flat')).toBeGreaterThan(0.26)
    expect(share('flat')).toBeLessThan(0.34)
  })

  it('builds the two-peak and outlier strata', () => {
    const two = drawPopulation({ size: 20, seed: 3, special: 'twoPeak' })
    for (const p of two) {
      expect(p.secondPeak).not.toBeNull()
      expect(Math.abs(p.secondPeak!.offset)).toBe(1.5)
    }
    expect(drawPopulation({ size: 5, seed: 3, special: 'outlier' }).every((p) => p.outlierRate === 0.05)).toBe(true)
    expect(drawPopulation({ size: 5, seed: 3, special: 'exactlyFlat' }).every((p) => p.c === 0 && Number.isNaN(p.ideal))).toBe(true)
  })
})

describe('Selection on Level 0 (small populations)', () => {
  it('recovers a sharply peaked Ideal sensitivity', () => {
    const outs = simulateSweepPopulation(drawPopulation({ size: 150, seed: 4, fixedC: 0.3 }), 4, { generations: 4 })
    expect(shareWithin(outs, 4, WITHIN_15).value).toBeGreaterThan(0.85)
    expect(coverage(outs, 4).value).toBeGreaterThan(0.8)
  })

  it('translates exactly when every Counts per 360 doubles (V9, Level 0 proxy)', () => {
    expect(equivarianceCheck(20, 8).maxDeviation).toBeLessThan(1e-9)
  })

  it('implements CONFIRMED_FLAT: rare on peaked Players, reported per stratum', () => {
    const main = simulateMain(150, 6)
    const flat = simulateSpecial(150, 6, 'exactlyFlat')
    const rows = strataReport([{ name: 'main', outs: main }, { name: 'exactly flat', outs: flat }])
    const mainRow = rows[0]!
    expect(mainRow.falseFlatRate['0.02']!.value).toBeLessThan(0.05)
    expect(rows[1]!.confirmedByG6.value).toBeLessThan(0.1)
    const table = vTable(main, flat, { maxDeviation: 0 })
    expect(table.find((r) => r.id === 'V7')).toBeDefined()
  })

  it('records per-Prey data for the bootstrap when asked', () => {
    const p = drawPlayer(0, { size: 1, seed: 9 })
    const t = simulateSweep(p, 9, { generations: 2 }, true)
    expect(t.prey.length).toBe(t.visits.length)
    expect(t.prey[0]!.captures.length).toBe(27)
  })

  it('finds V1 failing at c = 0.04 and passing at c = 0.3', () => {
    const r = cSweep(150, 10, [0.04, 0.3])
    expect(r.rows[0]!.pass).toBe(false)
    expect(r.rows[1]!.pass).toBe(true)
  })
})
