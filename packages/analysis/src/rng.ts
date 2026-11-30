/**
 * Seeded pseudo-random numbers for Selection and the Simulated player.
 *
 * Every stochastic routine in this package takes an `Rng` built from an explicit
 * seed. Nothing here reads a clock or a platform random source, so the same seed
 * gives the same stream in a browser and in Node (ADR-0007, ADR-0009).
 *
 * Generator: xoshiro128** (Blackman and Vigna), seeded through splitmix32.
 * Uniforms carry 53 bits (two 32-bit outputs).
 */

/** splitmix32 step: a well-mixed 32-bit hash of a 32-bit state. */
function splitmix32(state: number): number {
  let z = (state + 0x9e3779b9) | 0
  z = Math.imul(z ^ (z >>> 16), 0x85ebca6b)
  z = Math.imul(z ^ (z >>> 13), 0xc2b2ae35)
  return (z ^ (z >>> 16)) >>> 0
}

/**
 * Derive a child seed from a parent seed and a list of integer keys, so each
 * Simulated player, Generation or stream gets its own independent sequence and
 * results do not depend on the order in which Players are simulated.
 */
export function deriveSeed(seed: number, ...keys: number[]): number {
  let h = splitmix32(seed >>> 0)
  for (const k of keys) {
    h = splitmix32((h ^ splitmix32((k | 0) >>> 0)) >>> 0)
  }
  return h >>> 0
}

export class Rng {
  private s0: number
  private s1: number
  private s2: number
  private s3: number
  private spareNormal: number | null = null

  constructor(seed: number) {
    let x = seed >>> 0
    x = splitmix32(x)
    this.s0 = x
    x = splitmix32(x)
    this.s1 = x
    x = splitmix32(x)
    this.s2 = x
    x = splitmix32(x)
    this.s3 = x
    if ((this.s0 | this.s1 | this.s2 | this.s3) === 0) this.s0 = 1
  }

  /** A generator with its raw xoshiro128** state set directly (for reference-vector tests). */
  static fromState(s0: number, s1: number, s2: number, s3: number): Rng {
    const r = new Rng(0)
    r.s0 = s0 >>> 0
    r.s1 = s1 >>> 0
    r.s2 = s2 >>> 0
    r.s3 = s3 >>> 0
    return r
  }

  /** Next raw 32-bit output of xoshiro128**. */
  nextUint32(): number {
    const result = Math.imul(rotl(Math.imul(this.s1, 5), 7), 9) >>> 0
    const t = this.s1 << 9
    this.s2 ^= this.s0
    this.s3 ^= this.s1
    this.s1 ^= this.s2
    this.s0 ^= this.s3
    this.s2 ^= t
    this.s3 = rotl(this.s3, 11)
    return result
  }

  /** Uniform on [0, 1) with 53 random bits. */
  uniform(): number {
    const a = this.nextUint32() >>> 5
    const b = this.nextUint32() >>> 6
    return (a * 67108864 + b) / 9007199254740992
  }

  /** Uniform on (0, 1): never exactly zero, safe for logarithms. */
  uniformOpen(): number {
    let u = this.uniform()
    while (u === 0) u = this.uniform()
    return u
  }

  between(lo: number, hi: number): number {
    return lo + (hi - lo) * this.uniform()
  }

  logUniform(lo: number, hi: number): number {
    return Math.exp(this.between(Math.log(lo), Math.log(hi)))
  }

  bernoulli(p: number): boolean {
    return this.uniform() < p
  }

  /** Integer uniform on [0, n). */
  int(n: number): number {
    return Math.floor(this.uniform() * n)
  }

  /** Standard normal by the Box-Muller transform. */
  normal(): number {
    if (this.spareNormal !== null) {
      const z = this.spareNormal
      this.spareNormal = null
      return z
    }
    const u1 = this.uniformOpen()
    const u2 = this.uniform()
    const r = Math.sqrt(-2 * Math.log(u1))
    this.spareNormal = r * Math.sin(2 * Math.PI * u2)
    return r * Math.cos(2 * Math.PI * u2)
  }

  /** Gamma(shape, scale = 1) by Marsaglia and Tsang (2000); shape < 1 by boosting. */
  gamma(shape: number): number {
    if (shape < 1) {
      const g = this.gamma(shape + 1)
      return g * Math.pow(this.uniformOpen(), 1 / shape)
    }
    const d = shape - 1 / 3
    const c = 1 / Math.sqrt(9 * d)
    for (;;) {
      let x: number
      let v: number
      do {
        x = this.normal()
        v = 1 + c * x
      } while (v <= 0)
      v = v * v * v
      const u = this.uniformOpen()
      if (u < 1 - 0.0331 * x * x * x * x) return d * v
      if (Math.log(u) < 0.5 * x * x + d * (1 - v + Math.log(v))) return d * v
    }
  }

  /** In-place Fisher-Yates shuffle. */
  shuffle<T>(items: T[]): T[] {
    for (let i = items.length - 1; i > 0; i--) {
      const j = this.int(i + 1)
      const tmp = items[i] as T
      items[i] = items[j] as T
      items[j] = tmp
    }
    return items
  }
}

function rotl(x: number, k: number): number {
  return ((x << k) | (x >>> (32 - k))) >>> 0
}

export function createRng(seed: number, ...keys: number[]): Rng {
  return new Rng(keys.length === 0 ? seed >>> 0 : deriveSeed(seed, ...keys))
}
