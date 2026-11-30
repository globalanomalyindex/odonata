/**
 * Level 0 proxy for what happens after a Miss (R9; ST-9).
 *
 * This is NOT Level 1. There is no Niche and no mechanistic aiming. Each Prey
 * is an encounter with a Strike-level model whose two Candidate-dependent
 * quantities are assumed, not derived:
 *   - time to the first Strike, Gamma(shape 4) with mean a0 * 2^(beta * d),
 *     d = x - x_ref octaves (more Counts per 360: slower);
 *   - probability that a Strike is a Capture, logistic in d with slope gamma
 *     (more Counts per 360: more precise).
 * Prey life is the Cycle number K = 14.7 latencies (spec 2.1); gaps between
 * Prey are 2-4 latencies on the session clock only.
 *
 * Miss rules compared (spec section 5 chooses 'staysFull'):
 *   - 'stays': the Prey stays, the Strike is locked for P latencies while the
 *     Prey's clock continues; the next Strike comes after the later of the Lockout
 *     and a re-aim time (Gamma(4), mean a0 * 2^(beta d) / 2); the Prey leaves
 *     uncaptured at its life, and Lockout still unserved then is not charged.
 *   - 'staysFull': as 'stays', but the Lockout is always served in full: Lockout
 *     still unserved when the Prey leaves is added to the Fitness clock (spec 2.1
 *     generator rule 7).
 *   - 'leaves': the Prey leaves at the Miss; the Fitness clock is charged the
 *     time to the Miss plus a fixed P latencies (ADR-0005's fixed penalty).
 *
 * Discriminability per minute: for the Candidate at the emergent Fitness peak
 * and the two Candidates one octave either side, the squared standardised
 * difference of log Fitness that one minute of session time buys,
 *   D = (mu_peak - mu_side)^2 * n_per_minute / (CV1_peak^2 + CV1_side^2),
 * averaged over the two sides, where n_per_minute is Prey per session minute.
 */
import { createRng, type Rng } from './rng.ts'
import { TIMING } from './simulatedPlayer.ts'

export type MissRule = 'stays' | 'staysFull' | 'leaves'

export interface StrikeModel {
  /** Mean time to the first Strike at d = 0, seconds. */
  a0: number
  /** Octaves of Counts per 360 per doubling of Strike time. */
  beta: number
  /** Capture probability per Strike at d = 0. */
  q0: number
  /** Logistic slope of Capture probability per octave. */
  gamma: number
}

/** Cycle number K (spec 2.1): Prey lifetime in latencies. */
export const LIFE_LATENCIES = 14.7

export interface EncounterResult {
  capture: 0 | 1
  /** Fitness-clock seconds. */
  clock: number
  /** Session seconds, gap included. */
  session: number
  misses: number
}

function strikeProb(m: StrikeModel, d: number): number {
  const logit0 = Math.log(m.q0 / (1 - m.q0))
  return 1 / (1 + Math.exp(-(logit0 + m.gamma * d)))
}

export function encounter(m: StrikeModel, d: number, rule: MissRule, lockout: number, rng: Rng): EncounterResult {
  const life = LIFE_LATENCIES * TIMING.latency
  const meanA = m.a0 * 2 ** (m.beta * d)
  const q = strikeProb(m, d)
  const gap = TIMING.latency * rng.between(2, 4)
  let t = (rng.gamma(4) * meanA) / 4
  let misses = 0
  // End of the Lockout from the latest Miss (0: none yet).
  let lockoutEnd = 0
  for (;;) {
    if (t > life) {
      const clock = rule === 'staysFull' ? Math.max(life, lockoutEnd) : life
      return { capture: 0, clock, session: clock + gap, misses }
    }
    if (rng.uniform() < q) return { capture: 1, clock: t, session: t + gap, misses }
    misses++
    const lock = lockout * TIMING.latency
    if (rule === 'leaves') return { capture: 0, clock: t + lock, session: t + lock + gap, misses }
    const reaim = (rng.gamma(4) * meanA * 0.5) / 4
    lockoutEnd = t + lock
    t += Math.max(lock, reaim)
  }
}

export interface CandidateStats {
  d: number
  logF: number
  cv1: number
  captureRatio: number
  sessionSecondsPerPrey: number
}

export function candidateStats(m: StrikeModel, d: number, rule: MissRule, lockout: number, prey: number, rng: Rng): CandidateStats {
  let sc = 0
  let st = 0
  let ss = 0
  const cs = new Float64Array(prey)
  const ts = new Float64Array(prey)
  for (let i = 0; i < prey; i++) {
    const e = encounter(m, d, rule, lockout, rng)
    cs[i] = e.capture
    ts[i] = e.clock
    sc += e.capture
    st += e.clock
    ss += e.session
  }
  const cbar = sc / prey
  const tbar = st / prey
  let vcc = 0
  let vtt = 0
  let vct = 0
  for (let i = 0; i < prey; i++) {
    const dc = (cs[i] as number) - cbar
    const dt = (ts[i] as number) - tbar
    vcc += dc * dc
    vtt += dt * dt
    vct += dc * dt
  }
  const n1 = prey - 1
  const cv2 = vcc / n1 / (cbar * cbar) + vtt / n1 / (tbar * tbar) - (2 * vct) / n1 / (cbar * tbar)
  return { d, logF: Math.log((60 * sc) / st), cv1: Math.sqrt(cv2), captureRatio: cbar, sessionSecondsPerPrey: ss / prey }
}

export interface DiscriminabilityResult {
  rule: MissRule
  lockout: number
  /** Emergent peak, octaves from x_ref. */
  peak: number
  /** Peakedness: mean fraction of Fitness lost one octave either side of the peak. */
  c: number
  cv1AtPeak: number
  captureRatioAtPeak: number
  preyPerMinute: number
  discriminabilityPerMinute: number
}

/**
 * Locate the emergent peak on a 0.1-octave grid over [-2, 2] (`gridPrey` Prey
 * per point, quadratic through the best point and its neighbours), then
 * measure the peak and +-1 octave with `measurePrey` Prey each.
 */
export function discriminability(m: StrikeModel, rule: MissRule, lockout: number, seed: number, gridPrey = 4000, measurePrey = 40000): DiscriminabilityResult {
  // 'stays' and 'staysFull' draw identically, so they share a stream (a paired comparison).
  const rng = createRng(seed, lockout * 10, rule === 'leaves' ? 2 : 1)
  const ds: number[] = []
  for (let i = -20; i <= 20; i++) ds.push(i / 10)
  const ys = ds.map((d) => candidateStats(m, d, rule, lockout, gridPrey, rng).logF)
  let k = 0
  for (let i = 1; i < ys.length; i++) if ((ys[i] as number) > (ys[k] as number)) k = i
  k = Math.min(Math.max(k, 1), ys.length - 2)
  const y0 = ys[k - 1] as number
  const y1 = ys[k] as number
  const y2 = ys[k + 1] as number
  const denom = y0 - 2 * y1 + y2
  const shift = denom < 0 ? Math.max(-1, Math.min(1, (0.5 * (y0 - y2)) / denom)) : 0
  const peak = (ds[k] as number) + 0.1 * shift
  const atPeak = candidateStats(m, peak, rule, lockout, measurePrey, rng)
  const lo = candidateStats(m, peak - 1, rule, lockout, measurePrey, rng)
  const hi = candidateStats(m, peak + 1, rule, lockout, measurePrey, rng)
  const preyPerMinute = 60 / ((atPeak.sessionSecondsPerPrey + lo.sessionSecondsPerPrey + hi.sessionSecondsPerPrey) / 3)
  const side = (s: CandidateStats) => ((atPeak.logF - s.logF) ** 2 * preyPerMinute) / (atPeak.cv1 ** 2 + s.cv1 ** 2)
  return {
    rule, lockout, peak,
    c: 1 - 0.5 * (Math.exp(lo.logF - atPeak.logF) + Math.exp(hi.logF - atPeak.logF)),
    cv1AtPeak: atPeak.cv1,
    captureRatioAtPeak: atPeak.captureRatio,
    preyPerMinute,
    discriminabilityPerMinute: 0.5 * (side(lo) + side(hi)),
  }
}

/** A panel of Strike models drawn from fixed ranges (E5 choices), for request 5. */
export function strikePanel(size: number, seed: number): StrikeModel[] {
  const out: StrikeModel[] = []
  for (let i = 0; i < size; i++) {
    const rng = createRng(seed, i, 0x5e)
    out.push({ a0: rng.between(0.6, 1.2), beta: rng.between(0.3, 0.8), q0: rng.between(0.6, 0.85), gamma: rng.between(0.8, 1.6) })
  }
  return out
}
