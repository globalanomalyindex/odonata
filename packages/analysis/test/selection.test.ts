import { describe, expect, it } from 'vitest'
import { vertexSe } from '../src/experiment.ts'
import { createRng } from '../src/rng.ts'
import {
  DEFAULT_SELECTION, candidateLayout, estimate, fitnessFromPrey, flatTopHolds, planSweepGeneration, reportedRange, stopStatus,
  warmupSchedule, type Estimate, type SelectionConfig, type VisitRecord,
} from '../src/selection.ts'
import { chiSquareCdf, fCdf, tQuantile, weightedLeastSquares } from '../src/stats.ts'

/** Visits per Generation at the sweep positions, log F from a known curve plus deterministic noise. */
function syntheticVisits(curve: (x: number) => number, generations: number, noise: number, seed: number, config: SelectionConfig = DEFAULT_SELECTION, order: 'sweep' | 'random' = 'sweep'): VisitRecord[] {
  const rng = createRng(seed)
  const visits: VisitRecord[] = []
  for (let g = 1; g <= generations; g++) {
    const plan = planSweepGeneration(rng.between(-0.3, 0.3), rng.between(0.75, 1), rng, config, order)
    plan.visits.forEach((k, i) => {
      const x = plan.candidates[k] as number
      const v = noise * noise * rng.between(0.5, 2) || 1e-6
      const time = i + rng.uniform()
      // A level per Generation and a linear time trend: both are in the model.
      visits.push({ generation: g, x, time, logF: Math.log(40) + 0.05 * g + 0.02 * time + curve(x) + Math.sqrt(v) * (noise > 0 ? rng.normal() : 0), variance: v })
    })
  }
  return visits
}

/**
 * The dense weighted least squares the estimator replaced: one level and one
 * time slope per Generation, shared (b, a); and the saturated model for lack
 * of fit. Used here as an oracle for the block-wise computation.
 */
function denseReference(visits: VisitRecord[], gamma: number, confidence: number) {
  const gens = [...new Set(visits.map((v) => v.generation))].sort((p, q) => p - q)
  const index = new Map(gens.map((g, i) => [g, i]))
  const G = gens.length
  const tbar = gens.map((g) => {
    const vs = visits.filter((v) => v.generation === g)
    return vs.reduce((s, v) => s + v.time, 0) / vs.length
  })
  const xbar = visits.reduce((s, v) => s + v.x, 0) / visits.length
  const rows = visits.map((v) => {
    const k = index.get(v.generation) as number
    const row = new Array<number>(2 * G + 2).fill(0)
    row[k] = 1
    row[G + k] = v.time - (tbar[k] as number)
    row[2 * G] = v.x - xbar
    row[2 * G + 1] = (v.x - xbar) ** 2
    return row
  })
  const y = visits.map((v) => v.logF)
  const w = visits.map((v) => 1 / v.variance)
  const fit = weightedLeastSquares(rows, y, w)!
  const cells = new Map<string, number>()
  for (const v of visits) if (!cells.has(`${v.generation}:${v.x}`)) cells.set(`${v.generation}:${v.x}`, cells.size)
  const satRows = visits.map((v) => {
    const row = new Array<number>(cells.size + G).fill(0)
    row[cells.get(`${v.generation}:${v.x}`) as number] = 1
    const k = index.get(v.generation) as number
    row[cells.size + k] = v.time - (tbar[k] as number)
    return row
  })
  const sat = weightedLeastSquares(satRows, y, w)!
  const s2 = fit.rss / fit.df
  const g2 = gamma * gamma
  const ib = 2 * G
  const ia = 2 * G + 1
  const dfLof = sat.p - fit.p
  const fStat = (Math.max(fit.rss - sat.rss, 0) / dfLof) / (sat.rss / sat.df)
  return {
    b: fit.coef[ib]!, a: fit.coef[ia]!, df: fit.df, rss: fit.rss,
    vbb: g2 * s2 * fit.xtwxInverse[ib]![ib]!, vaa: g2 * s2 * fit.xtwxInverse[ia]![ia]!, vab: g2 * s2 * fit.xtwxInverse[ia]![ib]!,
    tCrit: tQuantile(1 - (1 - confidence) / 2, fit.df),
    pShape: 1 - fCdf(fStat, dfLof, sat.df), pDispersion: 1 - chiSquareCdf(sat.rss, sat.df),
  }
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

describe('Sweep plan', () => {
  it('places four Candidates at the Window edges and near +-w/3 and visits each twice, there and back', () => {
    const plan = planSweepGeneration(10, 1, createRng(3), DEFAULT_SELECTION)
    expect(plan.candidates[0]).toBe(9)
    expect(plan.candidates[3]).toBe(11)
    expect(Math.abs((plan.candidates[1] as number) - (10 - 1 / 3))).toBeLessThanOrEqual(1 / 9)
    expect(Math.abs((plan.candidates[2] as number) - (10 + 1 / 3))).toBeLessThanOrEqual(1 / 9)
    expect(plan.visits.slice(4)).toEqual([...plan.visits.slice(0, 4)].reverse())
    expect(plan.warmups).toEqual([18 + 15, 15, 15, 15, 9, 9, 9, 9])
  })

  it('lays out five Candidates evenly with jitter of a sixth of the spacing (ST-10)', () => {
    const xs = candidateLayout(0, 1, createRng(4), 5)
    expect(xs[0]).toBe(-1)
    expect(xs[4]).toBe(1)
    ;[-0.5, 0, 0.5].forEach((c, i) => expect(Math.abs((xs[i + 1] as number) - c)).toBeLessThanOrEqual(0.5 / 6 + 1e-12))
    const plan = planSweepGeneration(0, 1, createRng(4), { ...DEFAULT_SELECTION, candidatesPerGeneration: 5, scoredPrey: 19 })
    expect(plan.visits.length).toBe(10)
    // 18 + 5 x 15 + 5 x 9 Warm-up and 10 x 19 scored: 328 Prey, about the 330 of a four-Candidate Generation.
    expect(plan.warmups.reduce((s, v) => s + v, 0) + 10 * 19).toBe(328)
  })

  it('applies the Warm-up rule to any Visit order', () => {
    expect(warmupSchedule([2, 0, 2, 1], DEFAULT_SELECTION)).toEqual([33, 15, 9, 15])
  })
})

describe('estimate', () => {
  it('equals the dense weighted least squares fit, covariance and lack-of-fit p-values (block-wise computation)', () => {
    let compared = 0
    for (let s = 0; s < 30; s++) {
      const config = s % 3 === 2 ? { ...DEFAULT_SELECTION, candidatesPerGeneration: 5 } : DEFAULT_SELECTION
      const curve = (x: number) => -0.25 * (x - 0.2) ** 2 + (s % 2 === 0 ? 0.1 * Math.sin(3 * x) : 0)
      const visits = syntheticVisits(curve, 1 + (s % 6), 0.1, 500 + s, config, s % 4 === 3 ? 'random' : 'sweep')
      const est = estimate(visits, config)
      const ref = denseReference(visits, config.gamma, config.confidence)
      const close = (p: number, q: number) => expect(Math.abs(p - q)).toBeLessThan(1e-8 * Math.max(1, Math.abs(q)))
      close(est.b, ref.b)
      close(est.a, ref.a)
      close(est.vaa, ref.vaa)
      close(est.vab, ref.vab)
      close(est.vbb, ref.vbb)
      expect(est.df).toBe(ref.df)
      close(est.tCrit, ref.tCrit)
      close(est.lackOfFit.pShape, ref.pShape)
      close(est.lackOfFit.pDispersion, ref.pDispersion)
      compared++
    }
    expect(compared).toBe(30)
  })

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

  it('reports c_U = 1 - exp(-(-a + t1 sqrt(V_aa))) with t1 = t(0.95, df)', () => {
    const est = estimate(syntheticVisits((x) => -0.2 * x * x, 4, 0.1, 11))
    const t1 = tQuantile(0.95, est.df)
    expect(est.tFlat).toBeCloseTo(t1, 12)
    expect(est.peakednessUpper).toBeCloseTo(1 - Math.exp(-(-est.a + t1 * Math.sqrt(est.vaa))), 12)
  })

  it('computes the delta-method vertex SE as in a hand-worked case', () => {
    // x = xbar - b/(2a); dx/db = -1/(2a) = 1, dx/da = b/(2a^2) = 0.4 at a = -0.5, b = 0.2.
    // Var = 1^2 * 0.04 + 2 * 1 * 0.4 * 0.002 + 0.4^2 * 0.01 = 0.0432, SE = 0.207846...
    expect(vertexSe({ a: -0.5, b: 0.2, vaa: 0.01, vab: 0.002, vbb: 0.04 }, 1)).toBeCloseTo(Math.sqrt(0.0432), 12)
    // The stored covariance is GAMMA^2-inflated; vertexSe removes the inflation.
    expect(vertexSe({ a: -0.5, b: 0.2, vaa: 0.04, vab: 0.008, vbb: 0.16 }, 2)).toBeCloseTo(Math.sqrt(0.0432), 12)
    expect(Number.isNaN(vertexSe({ a: 0.1, b: 0.2, vaa: 0.01, vab: 0, vbb: 0.04 }, 1))).toBe(true)
  })

  it('returns the explored span when Fitness is flat', () => {
    const est = estimate(syntheticVisits(() => 0, 3, 0.15, 2))
    expect(est.lo).toBe(est.spanLo)
    expect(est.hi).toBe(est.spanHi)
    expect(est.bounded).toBe(false)
  })

  it('widens a bounded range by the ST-5 (b) allowance, clipped to the explored span', () => {
    const visits = syntheticVisits((x) => -0.4 * (x - 0.1) ** 2, 4, 0.05, 6)
    const plain = estimate(visits)
    const wide = estimate(visits, { ...DEFAULT_SELECTION, rangeAllowance: 0.05 })
    expect(plain.bounded).toBe(true)
    expect(wide.lo).toBeCloseTo(Math.max(plain.lo - 0.05, plain.spanLo), 12)
    expect(wide.hi).toBeCloseTo(Math.min(plain.hi + 0.05, plain.spanHi), 12)
  })

  it('flags lack of fit on two peaks and not on a quadratic with the same noise', () => {
    // Peaks 1.5 Octaves apart, off-centre in the Window. (Two peaks placed symmetrically about the
    // Window centre give Candidate means a quadratic fits exactly at 4 points.)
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

  it('blocks only on dispersion when the shape component is dropped (ST-10 (b))', () => {
    const twoPeaks = (x: number) => Math.max(-0.8 * (x + 0.9) ** 2, -0.8 * (x - 0.6) ** 2)
    const est = estimate(syntheticVisits(twoPeaks, 4, 0.03, 101), { ...DEFAULT_SELECTION, lackOfFitBlocking: 'dispersion' })
    expect(est.lackOfFit.shapeRejects).toBe(true)
    expect(est.lackOfFit.flagged).toBe(est.lackOfFit.dispersionRejects)
  })
})

describe('stop rule', () => {
  it('gives FLAT_TOP on precisely measured flat Fitness and CONFIRMED on a sharp peak', () => {
    const flatVisits = syntheticVisits(() => 0, 4, 0.002, 5)
    const flat = estimate(flatVisits)
    const flatPrev = estimate(flatVisits.filter((v) => v.generation <= 3))
    expect(stopStatus(4, flat, flatPrev)).toBe('FLAT_TOP')
    expect(stopStatus(3, flatPrev, flatPrev)).toBe('PROVISIONAL') // before G_FLAT_MIN
    const peaked = syntheticVisits((x) => -0.4 * (x - 0.1) ** 2, 4, 0.02, 6)
    const prev = estimate(peaked.filter((v) => v.generation <= 3))
    const cur = estimate(peaked)
    expect(stopStatus(4, cur, prev)).toBe('CONFIRMED')
  })

  it('applies each FLAT_TOP condition of spec section 3', () => {
    const base: Estimate = {
      xHat: 0, lo: -1, hi: 1, bounded: false, a: -0.01, b: 0.01, vaa: 0.0004, vab: 0, vbb: 0.0004, df: 30, tCrit: 1.7, tFlat: 1.7,
      peakednessUpper: 0.05, xbar: 0, spanLo: -1, spanHi: 1,
      lackOfFit: { pShape: 0.5, pDispersion: 0.5, flagged: false, shapeRejects: false, dispersionRejects: false },
    }
    expect(flatTopHolds(4, base)).toBe(true)
    expect(flatTopHolds(3, base)).toBe(false) // G_FLAT_MIN
    expect(flatTopHolds(4, { ...base, lackOfFit: { ...base.lackOfFit, flagged: true } })).toBe(false)
    expect(flatTopHolds(4, { ...base, lo: -0.25, hi: 0.25 })).toBe(false) // located: width <= WIDTH_CONF
    expect(flatTopHolds(4, { ...base, peakednessUpper: 0.15 })).toBe(false) // c_U not below C_FLAT
    expect(flatTopHolds(4, { ...base, b: 0.1 })).toBe(false) // slope credibly non-zero
    expect(flatTopHolds(4, { ...base, b: 0.1 }, { ...DEFAULT_SELECTION, flatTopSlopeCondition: false })).toBe(true)
    expect(flatTopHolds(4, { ...base, a: 0.05 })).toBe(false) // curvature credibly that of a minimum
  })

  it('needs the width condition at two consecutive Generations under ST-5 (a)', () => {
    const peaked = syntheticVisits((x) => -0.4 * (x - 0.1) ** 2, 4, 0.02, 6)
    const cur = estimate(peaked)
    const wide = { ...cur, lo: cur.lo - 1, hi: cur.hi + 1 }
    expect(stopStatus(4, cur, wide)).toBe('CONFIRMED')
    expect(stopStatus(4, cur, wide, { ...DEFAULT_SELECTION, confirmWidthConsecutive: true })).toBe('PROVISIONAL')
  })

  it('widens only a CONFIRMED result\'s reported range under ST-5 (b, reported) and (c)', () => {
    const cur = estimate(syntheticVisits((x) => -0.4 * (x - 0.1) ** 2, 4, 0.05, 6))
    expect(reportedRange(cur, 'PROVISIONAL', { ...DEFAULT_SELECTION, confirmedRangeAllowance: 0.05 })).toEqual({ lo: cur.lo, hi: cur.hi })
    const b = reportedRange(cur, 'CONFIRMED', { ...DEFAULT_SELECTION, confirmedRangeAllowance: 0.05 })
    expect(b.lo).toBeCloseTo(Math.max(cur.lo - 0.05, cur.spanLo), 12)
    const c = reportedRange(cur, 'CONFIRMED', { ...DEFAULT_SELECTION, confirmedRangeGamma: 1.3 })
    expect(c.lo).toBeLessThan(cur.lo)
    expect(c.hi).toBeGreaterThan(cur.hi)
  })

  it('never ends before G_MIN and ends UNRESOLVED at G_MAX', () => {
    const noisy = syntheticVisits(() => 0, 2, 1.0, 9)
    const est = estimate(noisy)
    expect(stopStatus(2, est, est)).toBe('PROVISIONAL')
    const late = estimate(syntheticVisits(() => 0, 8, 1.0, 9))
    expect(stopStatus(8, late, late)).toBe('UNRESOLVED')
  })
})
