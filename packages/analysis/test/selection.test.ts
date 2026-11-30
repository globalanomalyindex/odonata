import { describe, expect, it } from 'vitest'
import { vertexSe } from '../src/experiment.ts'
import { createRng } from '../src/rng.ts'
import {
  DEFAULT_SELECTION, estimate, fitnessFromPrey, planSweepGeneration, stopStatus, warmupSchedule, type VisitRecord,
} from '../src/selection.ts'

/** Eight visits per Generation at the sweep positions, log F from a known curve plus deterministic noise. */
function syntheticVisits(curve: (x: number) => number, generations: number, noise: number, seed: number): VisitRecord[] {
  const rng = createRng(seed)
  const visits: VisitRecord[] = []
  for (let g = 1; g <= generations; g++) {
    const plan = planSweepGeneration(0, 1, rng, DEFAULT_SELECTION)
    plan.visits.forEach((k, i) => {
      const x = plan.candidates[k] as number
      visits.push({ generation: g, x, time: i, logF: Math.log(40) + 0.05 * g + curve(x) + noise * rng.normal(), variance: noise * noise || 1e-6 })
    })
  }
  return visits
}

describe('fitnessFromPrey', () => {
  it('computes Captures per minute and a delta-method variance', () => {
    const captures = [1, 1, 0, 1, 1, 1, 0, 1, 1, 1]
    const times = [1.2, 0.8, 2.6, 1.0, 1.5, 0.9, 2.6, 1.1, 1.3, 0.7]
    const f = fitnessFromPrey(captures, times)
    expect(f.logF).toBeCloseTo(Math.log((60 * 8) / 13.7), 12)
    expect(f.variance).toBeGreaterThan(0)
    expect(f.variance).toBeLessThan(0.2)
  })
})

describe('sweep plan', () => {
  it('places four Candidates at the window edges and near +-w/3 and visits each twice, there and back', () => {
    const plan = planSweepGeneration(10, 1, createRng(3), DEFAULT_SELECTION)
    expect(plan.candidates[0]).toBe(9)
    expect(plan.candidates[3]).toBe(11)
    expect(Math.abs((plan.candidates[1] as number) - (10 - 1 / 3))).toBeLessThanOrEqual(1 / 9)
    expect(Math.abs((plan.candidates[2] as number) - (10 + 1 / 3))).toBeLessThanOrEqual(1 / 9)
    expect(plan.visits.slice(4)).toEqual([...plan.visits.slice(0, 4)].reverse())
    expect(plan.warmups).toEqual([18 + 15, 15, 15, 15, 9, 9, 9, 9])
  })

  it('applies the Warm-up rule to any visit order', () => {
    expect(warmupSchedule([2, 0, 2, 1], DEFAULT_SELECTION)).toEqual([33, 15, 9, 15])
  })
})

describe('estimate', () => {
  it('recovers the vertex of noise-free log-quadratic Fitness and gives a narrow bounded range', () => {
    const peak = 0.23
    const visits = syntheticVisits((x) => -0.2 * (x - peak) ** 2, 2, 0, 1)
    const est = estimate(visits)
    expect(est.xHat).toBeCloseTo(peak, 6)
    expect(est.bounded).toBe(true)
    expect(est.hi - est.lo).toBeLessThan(0.01)
  })

  it('puts the Fieller endpoints where (b + 2au)^2 = t^2 Var(b + 2au)', () => {
    let checked = 0
    for (let s = 0; s < 20; s++) {
      const est = estimate(syntheticVisits((x) => -0.3 * (x - 0.1) ** 2, 3, 0.08, 300 + s))
      if (!est.bounded || est.lo <= est.spanLo || est.hi >= est.spanHi) continue
      for (const end of [est.lo, est.hi]) {
        const u = end - est.xbar
        const lhs = (est.b + 2 * est.a * u) ** 2
        const rhs = est.tCrit ** 2 * (est.vbb + 4 * u * est.vab + 4 * u * u * est.vaa)
        expect(Math.abs(lhs - rhs)).toBeLessThan(1e-9 * Math.max(1, rhs))
      }
      checked++
    }
    expect(checked).toBeGreaterThan(10)
  })

  it('computes the delta-method vertex SE as in a hand-worked case', () => {
    // x = xbar - b/(2a); dx/db = -1/(2a) = 1, dx/da = b/(2a^2) = 0.4 at a = -0.5, b = 0.2.
    // Var = 1^2 * 0.04 + 2 * 1 * 0.4 * 0.002 + 0.4^2 * 0.01 = 0.0432, SE = 0.207846...
    const base = { xHat: 0, lo: 0, hi: 0, bounded: true, a: -0.5, b: 0.2, df: 10, tCrit: 1.8, xbar: 0, spanLo: -1, spanHi: 1,
      lackOfFit: { pShape: 1, pDispersion: 1, flagged: false }, flatLossBound: 0 }
    expect(vertexSe({ ...base, vaa: 0.01, vab: 0.002, vbb: 0.04 }, 1)).toBeCloseTo(Math.sqrt(0.0432), 12)
    // The stored covariance is GAMMA^2-inflated; vertexSe removes the inflation.
    expect(vertexSe({ ...base, vaa: 0.04, vab: 0.008, vbb: 0.16 }, 2)).toBeCloseTo(Math.sqrt(0.0432), 12)
    expect(Number.isNaN(vertexSe({ ...base, a: 0.1, vaa: 0.01, vab: 0, vbb: 0.04 }, 1))).toBe(true)
  })

  it('returns the explored span when Fitness is flat', () => {
    const visits = syntheticVisits(() => 0, 3, 0.15, 2)
    const est = estimate(visits)
    expect(est.lo).toBe(est.spanLo)
    expect(est.hi).toBe(est.spanHi)
    expect(est.bounded).toBe(false)
  })

  it('flags lack of fit on two peaks and not on a quadratic with the same noise', () => {
    // Peaks 1.5 octaves apart, off-centre in the window. (Two peaks placed symmetrically about the
    // window centre give Candidate means a quadratic fits exactly at 4 points; see the report.)
    const twoPeaks = (x: number) => Math.max(-0.8 * (x + 0.9) ** 2, -0.8 * (x - 0.6) ** 2)
    let flaggedTwo = 0
    let flaggedQuad = 0
    for (let s = 0; s < 40; s++) {
      if (estimate(syntheticVisits(twoPeaks, 4, 0.03, 100 + s)).lackOfFit.flagged) flaggedTwo++
      if (estimate(syntheticVisits((x) => -0.3 * x * x, 4, 0.03, 100 + s)).lackOfFit.flagged) flaggedQuad++
    }
    expect(flaggedTwo).toBeGreaterThan(30)
    expect(flaggedQuad).toBeLessThan(8)
  })
})

describe('stop rule', () => {
  it('gives CONFIRMED_FLAT on precisely measured flat Fitness and CONFIRMED on a sharp peak', () => {
    const flat = estimate(syntheticVisits(() => 0, 4, 0.002, 5))
    expect(stopStatus(4, flat, flat)).toBe('CONFIRMED_FLAT')
    const peaked = syntheticVisits((x) => -0.4 * (x - 0.1) ** 2, 4, 0.02, 6)
    const prev = estimate(peaked.filter((v) => v.generation <= 3))
    const cur = estimate(peaked)
    expect(stopStatus(4, cur, prev)).toBe('CONFIRMED')
  })

  it('never stops before G_MIN and ends UNRESOLVED at G_MAX', () => {
    const noisy = syntheticVisits(() => 0, 2, 0.3, 9)
    const est = estimate(noisy)
    expect(stopStatus(2, est, est)).toBe('CONTINUE')
    const late = estimate(syntheticVisits(() => 0, 8, 0.3, 9))
    expect(stopStatus(8, late, late)).toBe('UNRESOLVED')
  })
})
