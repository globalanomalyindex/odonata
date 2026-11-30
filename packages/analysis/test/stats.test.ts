import { describe, expect, it } from 'vitest'
import { createRng, deriveSeed, Rng } from '../src/rng.ts'
import { fCdf, fQuantile, normalQuantile, tQuantile, weightedLeastSquares, chiSquareCdf } from '../src/stats.ts'

describe('seeded PRNG', () => {
  it('gives the same stream for the same seed and a different one for another seed', () => {
    const a = createRng(42)
    const b = createRng(42)
    const c = createRng(43)
    const xa = Array.from({ length: 5 }, () => a.uniform())
    const xb = Array.from({ length: 5 }, () => b.uniform())
    const xc = Array.from({ length: 5 }, () => c.uniform())
    expect(xa).toEqual(xb)
    expect(xa).not.toEqual(xc)
  })

  it('matches xoshiro128** reference output for state [1, 2, 3, 4]', () => {
    // All ten values checked against the published reference vector: rand_xoshiro,
    // src/xoshiro128starstar.rs, test `reference` (seed bytes [1,0,0,0, 2,0,0,0, 3,0,0,0, 4,0,0,0],
    // i.e. state [1, 2, 3, 4]; values "produced with the reference implementation (v1.1)"),
    // github.com/rust-random/rngs at commit aeaa3f312f915fdf72f0d43af6a84197b079bf81, read 2026-11-30.
    // The first three also follow by hand from result = rotl(s1 * 5, 7) * 9: 11520, 0, 5927040.
    const r = Rng.fromState(1, 2, 3, 4)
    const out = Array.from({ length: 10 }, () => r.nextUint32())
    expect(out).toEqual([11520, 0, 5927040, 70819200, 2031721883, 1637235492, 1287239034, 3734860849, 3729100597, 4258142804])
  })

  it('derives independent child seeds from keys', () => {
    expect(deriveSeed(1, 2, 3)).toBe(deriveSeed(1, 2, 3))
    expect(deriveSeed(1, 2, 3)).not.toBe(deriveSeed(1, 3, 2))
  })

  it('has the right first two moments for uniform, normal and gamma', () => {
    const r = createRng(7)
    const n = 200_000
    let su = 0
    let sn = 0
    let sn2 = 0
    let sg = 0
    let sg2 = 0
    for (let i = 0; i < n; i++) {
      su += r.uniform()
      const z = r.normal()
      sn += z
      sn2 += z * z
      const g = r.gamma(2.5)
      sg += g
      sg2 += g * g
    }
    expect(su / n).toBeCloseTo(0.5, 2)
    expect(sn / n).toBeCloseTo(0, 2)
    expect(sn2 / n).toBeCloseTo(1, 1)
    expect(sg / n).toBeCloseTo(2.5, 1)
    expect(sg2 / n - (sg / n) ** 2).toBeCloseTo(2.5, 1)
  })
})

describe('special functions', () => {
  it('matches tabulated t quantiles', () => {
    expect(tQuantile(0.95, 4)).toBeCloseTo(2.131847, 5)
    expect(tQuantile(0.95, 22)).toBeCloseTo(1.717144, 5)
    expect(tQuantile(0.975, 10)).toBeCloseTo(2.228139, 5)
    expect(tQuantile(0.05, 4)).toBeCloseTo(-2.131847, 5)
  })

  it('matches tabulated normal, F and chi-square values', () => {
    expect(normalQuantile(0.95)).toBeCloseTo(1.644854, 5)
    expect(fQuantile(0.95, 2, 10)).toBeCloseTo(4.102821, 4)
    expect(fCdf(4.102821, 2, 10)).toBeCloseTo(0.95, 5)
    expect(chiSquareCdf(3.841459, 1)).toBeCloseTo(0.95, 5)
  })
})

describe('weighted least squares', () => {
  it('recovers an exact quadratic and reports zero residual', () => {
    const xs = [-1, -0.5, 0, 0.5, 1, 1.5]
    const X = xs.map((x) => [1, x, x * x])
    const y = xs.map((x) => 2 - 0.3 * x - 0.7 * x * x)
    const fit = weightedLeastSquares(X, y, xs.map(() => 1))
    expect(fit).not.toBeNull()
    expect(fit!.coef[0]).toBeCloseTo(2, 10)
    expect(fit!.coef[1]).toBeCloseTo(-0.3, 10)
    expect(fit!.coef[2]).toBeCloseTo(-0.7, 10)
    expect(fit!.rss).toBeLessThan(1e-20)
  })
})
