import { CROPS, HOLES, SCENE_COUNT } from "./art"

// Scroll is measured in screens. Each scene gets a move, then a hold to read in.
export const START = 0.35
export const MOVE = 1.05
export const HOLD = 0.6
const STEP = MOVE + HOLD
export const LAST = SCENE_COUNT - 1
/** Height of the track in screens, including the one the stage itself takes up. */
export const TRACK = START + LAST * STEP + 0.7 + 1

/** Scroll position at which scene n has settled. */
export const settled = (n: number) => (n === 0 ? 0 : START + (n - 1) * STEP + MOVE)
/** Scroll position at which the camera leaves scene n. */
export const leaves = (n: number) => START + n * STEP

export const clamp = (v: number) => Math.min(1, Math.max(0, v))
export const smooth = (v: number) => { const t = clamp(v); return t * t * (3 - 2 * t) }

/** Scroll to scene number: steep during a move, almost flat during a hold. */
export function depth(s: number) {
  const n = Math.floor((s - START) / STEP)
  if (n < 0) return 0
  if (n >= LAST) return LAST
  const u = s - START - n * STEP
  return n + 0.97 * smooth(u / MOVE) + 0.03 * clamp((u - MOVE) / HOLD)
}

/** Pixels per world unit when scene n is at rest. */
function rest(n: number, w: number, h: number) {
  if (n === LAST) return h / (w < h ? 1500 : 1125)
  const [hw, hh] = CROPS[n]
  return Math.max(w / (2 * hw), h / (2 * hh)) * 1.015
}

/** The view for a scene number, in the coordinates of the outer scene of the pair. */
export function view(p: number, w: number, h: number) {
  const outer = Math.ceil(p)
  const k1 = rest(outer, w, h)
  if (outer === 0) return { outer, x: 0, y: 0, k: k1, r: 0 }
  const e = p - (outer - 1)
  const hole = HOLES[outer - 1]
  const k0 = rest(outer - 1, w, h) / hole.s
  const k = Math.exp(Math.log(k0) + (Math.log(k1) - Math.log(k0)) * e)
  // Move the centre in step with the size of the view, so the zoom turns around one fixed point.
  const f = (1 / k - 1 / k0) / (1 / k1 - 1 / k0)
  return { outer, x: hole.x * (1 - f), y: hole.y * (1 - f), k, r: hole.r * (1 - smooth(e)) }
}
