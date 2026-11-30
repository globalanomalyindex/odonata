/**
 * Special functions and small dense linear algebra for Selection's estimator.
 * Pure functions, no dependencies, browser- and Node-safe.
 */

const LANCZOS = [
  676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61502916214059,
  12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7,
]

/** ln Gamma(x) for x > 0 (Lanczos, g = 7). */
export function lnGamma(x: number): number {
  if (x < 0.5) return Math.log(Math.PI / Math.abs(Math.sin(Math.PI * x))) - lnGamma(1 - x)
  const xx = x - 1
  let a = 0.99999999999980993
  const t = xx + 7.5
  for (let i = 0; i < LANCZOS.length; i++) a += (LANCZOS[i] as number) / (xx + i + 1)
  return 0.5 * Math.log(2 * Math.PI) + (xx + 0.5) * Math.log(t) - t + Math.log(a)
}

/** Continued fraction for the incomplete beta function (modified Lentz). */
function betaContinuedFraction(a: number, b: number, x: number): number {
  const FPMIN = 1e-300
  const qab = a + b
  const qap = a + 1
  const qam = a - 1
  let c = 1
  let d = 1 - (qab * x) / qap
  if (Math.abs(d) < FPMIN) d = FPMIN
  d = 1 / d
  let h = d
  for (let m = 1; m <= 500; m++) {
    const m2 = 2 * m
    let aa = (m * (b - m) * x) / ((qam + m2) * (a + m2))
    d = 1 + aa * d
    if (Math.abs(d) < FPMIN) d = FPMIN
    c = 1 + aa / c
    if (Math.abs(c) < FPMIN) c = FPMIN
    d = 1 / d
    h *= d * c
    aa = (-(a + m) * (qab + m) * x) / ((a + m2) * (qap + m2))
    d = 1 + aa * d
    if (Math.abs(d) < FPMIN) d = FPMIN
    c = 1 + aa / c
    if (Math.abs(c) < FPMIN) c = FPMIN
    d = 1 / d
    const del = d * c
    h *= del
    if (Math.abs(del - 1) < 1e-15) break
  }
  return h
}

/** Regularised incomplete beta I_x(a, b). */
export function incompleteBeta(x: number, a: number, b: number): number {
  if (x <= 0) return 0
  if (x >= 1) return 1
  const lnFront = lnGamma(a + b) - lnGamma(a) - lnGamma(b) + a * Math.log(x) + b * Math.log(1 - x)
  const front = Math.exp(lnFront)
  if (x < (a + 1) / (a + b + 2)) return (front * betaContinuedFraction(a, b, x)) / a
  return 1 - (front * betaContinuedFraction(b, a, 1 - x)) / b
}

/** Regularised lower incomplete gamma P(a, x). */
export function incompleteGammaP(a: number, x: number): number {
  if (x <= 0) return 0
  if (x < a + 1) {
    let sum = 1 / a
    let term = sum
    for (let n = 1; n < 1000; n++) {
      term *= x / (a + n)
      sum += term
      if (Math.abs(term) < Math.abs(sum) * 1e-15) break
    }
    return sum * Math.exp(-x + a * Math.log(x) - lnGamma(a))
  }
  const FPMIN = 1e-300
  let b = x + 1 - a
  let c = 1 / FPMIN
  let d = 1 / b
  let h = d
  for (let i = 1; i < 1000; i++) {
    const an = -i * (i - a)
    b += 2
    d = an * d + b
    if (Math.abs(d) < FPMIN) d = FPMIN
    c = b + an / c
    if (Math.abs(c) < FPMIN) c = FPMIN
    d = 1 / d
    const del = d * c
    h *= del
    if (Math.abs(del - 1) < 1e-15) break
  }
  return 1 - Math.exp(-x + a * Math.log(x) - lnGamma(a)) * h
}

export function normalCdf(z: number): number {
  return z >= 0 ? 0.5 + 0.5 * incompleteGammaP(0.5, (z * z) / 2) : 0.5 - 0.5 * incompleteGammaP(0.5, (z * z) / 2)
}

/** Inverse standard normal CDF (Acklam's rational approximation plus one Halley step). */
export function normalQuantile(p: number): number {
  if (p <= 0) return -Infinity
  if (p >= 1) return Infinity
  const a = [-39.69683028665376, 220.9460984245205, -275.9285104469687, 138.357751867269, -30.66479806614716, 2.506628277459239]
  const b = [-54.47609879822406, 161.5858368580409, -155.6989798598866, 66.80131188771972, -13.28068155288572]
  const c = [-0.007784894002430293, -0.3223964580411365, -2.400758277161838, -2.549732539343734, 4.374664141464968, 2.938163982698783]
  const d = [0.007784695709041462, 0.3224671290700398, 2.445134137142996, 3.754408661907416]
  const plow = 0.02425
  let x: number
  if (p < plow) {
    const q = Math.sqrt(-2 * Math.log(p))
    x = (((((c[0]! * q + c[1]!) * q + c[2]!) * q + c[3]!) * q + c[4]!) * q + c[5]!) / ((((d[0]! * q + d[1]!) * q + d[2]!) * q + d[3]!) * q + 1)
  } else if (p <= 1 - plow) {
    const q = p - 0.5
    const r = q * q
    x = ((((((a[0]! * r + a[1]!) * r + a[2]!) * r + a[3]!) * r + a[4]!) * r + a[5]!) * q) / (((((b[0]! * r + b[1]!) * r + b[2]!) * r + b[3]!) * r + b[4]!) * r + 1)
  } else {
    const q = Math.sqrt(-2 * Math.log(1 - p))
    x = -(((((c[0]! * q + c[1]!) * q + c[2]!) * q + c[3]!) * q + c[4]!) * q + c[5]!) / ((((d[0]! * q + d[1]!) * q + d[2]!) * q + d[3]!) * q + 1)
  }
  const e = normalCdf(x) - p
  const u = e * Math.sqrt(2 * Math.PI) * Math.exp((x * x) / 2)
  return x - u / (1 + (x * u) / 2)
}

/** Student t CDF with df degrees of freedom. */
export function tCdf(t: number, df: number): number {
  const x = df / (df + t * t)
  const tail = 0.5 * incompleteBeta(x, df / 2, 0.5)
  return t >= 0 ? 1 - tail : tail
}

/** Student t quantile by bisection on the CDF (monotone, robust for df >= 1). */
export function tQuantile(p: number, df: number): number {
  if (!(df > 0)) return NaN
  if (p === 0.5) return 0
  if (p < 0.5) return -tQuantile(1 - p, df)
  let lo = 0
  let hi = 1
  while (tCdf(hi, df) < p) hi *= 2
  for (let i = 0; i < 200; i++) {
    const mid = 0.5 * (lo + hi)
    if (tCdf(mid, df) < p) lo = mid
    else hi = mid
    if (hi - lo < 1e-12 * Math.max(1, hi)) break
  }
  return 0.5 * (lo + hi)
}

/** F(d1, d2) CDF. */
export function fCdf(f: number, d1: number, d2: number): number {
  if (f <= 0) return 0
  return incompleteBeta((d1 * f) / (d1 * f + d2), d1 / 2, d2 / 2)
}

/** F(d1, d2) quantile by bisection. */
export function fQuantile(p: number, d1: number, d2: number): number {
  let lo = 0
  let hi = 1
  while (fCdf(hi, d1, d2) < p) hi *= 2
  for (let i = 0; i < 200; i++) {
    const mid = 0.5 * (lo + hi)
    if (fCdf(mid, d1, d2) < p) lo = mid
    else hi = mid
    if (hi - lo < 1e-12 * Math.max(1, hi)) break
  }
  return 0.5 * (lo + hi)
}

/** Chi-square CDF. */
export function chiSquareCdf(x: number, df: number): number {
  return incompleteGammaP(df / 2, x / 2)
}

// ---------------------------------------------------------------------------
// Dense linear algebra (row-major number[][]; sizes are at most a few dozen).

/** Cholesky factor L (lower) of a symmetric positive-definite matrix, or null. */
export function cholesky(a: number[][]): number[][] | null {
  const n = a.length
  const l: number[][] = Array.from({ length: n }, () => new Array<number>(n).fill(0))
  for (let i = 0; i < n; i++) {
    const li = l[i] as number[]
    const ai = a[i] as number[]
    for (let j = 0; j <= i; j++) {
      const lj = l[j] as number[]
      let s = ai[j] as number
      for (let k = 0; k < j; k++) s -= (li[k] as number) * (lj[k] as number)
      if (i === j) {
        if (!(s > 0)) return null
        li[i] = Math.sqrt(s)
      } else {
        li[j] = s / (lj[j] as number)
      }
    }
  }
  return l
}

/** Solve L L^T x = b given the Cholesky factor L. */
export function choleskySolve(l: number[][], b: number[]): number[] {
  const n = l.length
  const y = new Array<number>(n).fill(0)
  for (let i = 0; i < n; i++) {
    const li = l[i] as number[]
    let s = b[i] as number
    for (let k = 0; k < i; k++) s -= (li[k] as number) * (y[k] as number)
    y[i] = s / (li[i] as number)
  }
  const x = new Array<number>(n).fill(0)
  for (let i = n - 1; i >= 0; i--) {
    let s = y[i] as number
    for (let k = i + 1; k < n; k++) s -= ((l[k] as number[])[i] as number) * (x[k] as number)
    x[i] = s / ((l[i] as number[])[i] as number)
  }
  return x
}

/** Inverse of a symmetric positive-definite matrix through its Cholesky factor. */
export function choleskyInverse(l: number[][]): number[][] {
  const n = l.length
  const inv: number[][] = []
  for (let j = 0; j < n; j++) {
    const e = new Array<number>(n).fill(0)
    e[j] = 1
    inv.push(choleskySolve(l, e))
  }
  return inv
}

export interface WlsResult {
  /** Coefficients, in the order of the design matrix columns. */
  coef: number[]
  /** (X'WX)^-1, unscaled. */
  xtwxInverse: number[][]
  /** Weighted residual sum of squares. */
  rss: number
  n: number
  p: number
  df: number
}

/**
 * Weighted least squares: minimise sum w_i (y_i - x_i . beta)^2.
 * Returns null when X'WX is singular.
 */
export function weightedLeastSquares(x: number[][], y: number[], w: number[]): WlsResult | null {
  const n = x.length
  const p = (x[0] as number[]).length
  const xtwx: number[][] = Array.from({ length: p }, () => new Array<number>(p).fill(0))
  const xtwy = new Array<number>(p).fill(0)
  for (let i = 0; i < n; i++) {
    const xi = x[i] as number[]
    const wi = w[i] as number
    const yi = y[i] as number
    for (let r = 0; r < p; r++) {
      const v = wi * (xi[r] as number)
      if (v === 0) continue
      xtwy[r] = (xtwy[r] as number) + v * yi
      const row = xtwx[r] as number[]
      for (let c = 0; c < p; c++) row[c] = (row[c] as number) + v * (xi[c] as number)
    }
  }
  const l = cholesky(xtwx)
  if (l === null) return null
  const coef = choleskySolve(l, xtwy)
  let rss = 0
  for (let i = 0; i < n; i++) {
    const xi = x[i] as number[]
    let fit = 0
    for (let r = 0; r < p; r++) fit += (xi[r] as number) * (coef[r] as number)
    const e = (y[i] as number) - fit
    rss += (w[i] as number) * e * e
  }
  return { coef, xtwxInverse: choleskyInverse(l), rss, n, p, df: n - p }
}

export function mean(xs: ArrayLike<number>): number {
  let s = 0
  for (let i = 0; i < xs.length; i++) s += xs[i] as number
  return s / xs.length
}

export function quantile(sorted: ArrayLike<number>, q: number): number {
  const n = sorted.length
  if (n === 0) return NaN
  const pos = (n - 1) * q
  const lo = Math.floor(pos)
  const hi = Math.ceil(pos)
  const frac = pos - lo
  return (sorted[lo] as number) * (1 - frac) + (sorted[hi] as number) * frac
}

export function median(xs: ArrayLike<number>): number {
  const s = Array.from(xs).sort((a, b) => a - b)
  return quantile(s, 0.5)
}

export function standardDeviation(xs: ArrayLike<number>): number {
  const m = mean(xs)
  let s = 0
  for (let i = 0; i < xs.length; i++) s += ((xs[i] as number) - m) ** 2
  return Math.sqrt(s / (xs.length - 1))
}
