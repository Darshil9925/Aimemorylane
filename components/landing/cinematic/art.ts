// Every scene is drawn in a square world that runs from -1000 to 1000 on both axes.
// Scene n holds scene n-1 as a picture (see HOLES), which is what makes the pull back endless.

type Ctx = CanvasRenderingContext2D
type Paint = (c: Ctx) => void

export type Hole = { x: number; y: number; s: number; r: number }

const rad = (deg: number) => (deg * Math.PI) / 180

/** Where scene n sits inside scene n + 1: centre, scale, rotation. */
export const HOLES: Hole[] = [
  { x: -96, y: -68, s: 0.11, r: rad(-4) }, // photo -> third frame of the strip
  { x: 0, y: -160, s: 0.27, r: rad(2) }, // strip -> polaroid
  { x: 0, y: -130, s: 0.34, r: rad(-3) }, // polaroid -> disposable print
  { x: 0, y: -140, s: 0.3, r: rad(2.5) }, // print -> scrapbook page
  { x: 0, y: -130, s: 0.36, r: rad(-2) }, // page -> album on the desk
  { x: 0, y: -92, s: 0.059, r: 0 }, // desk -> tile in the camera roll
]

/** Half width and half height of the visible picture of each scene. */
export const CROPS: [number, number][] = [
  [1000, 1000],
  [1000, 1000],
  [1000, 800],
  [1000, 1000],
  [1000, 1000],
  [1000, 1000],
]

export const SCENE_COUNT = 7

const INK = "#22131a"
const PAPER = "#f8efdf"
const SUN = "#ffc93c"
const RED = "#c5202e"

// ---------- helpers ----------

function rect(c: Ctx, x: number, y: number, w: number, h: number, fill: string | CanvasGradient, r = 0) {
  c.fillStyle = fill
  c.beginPath()
  c.roundRect(x, y, w, h, r)
  c.fill()
}

function dot(c: Ctx, x: number, y: number, r: number, fill: string | CanvasGradient) {
  c.fillStyle = fill
  c.beginPath()
  c.arc(x, y, r, 0, Math.PI * 2)
  c.fill()
}

function poly(c: Ctx, pts: number[], fill: string) {
  c.fillStyle = fill
  c.beginPath()
  for (let i = 0; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1])
  c.closePath()
  c.fill()
}

function vertical(c: Ctx, y0: number, y1: number, stops: [number, string][]) {
  const g = c.createLinearGradient(0, y0, 0, y1)
  stops.forEach(([at, colour]) => g.addColorStop(at, colour))
  return g
}

function at(c: Ctx, x: number, y: number, r: number, paint: Paint) {
  c.save()
  c.translate(x, y)
  c.rotate(r)
  paint(c)
  c.restore()
}

/** Layered rects instead of shadowBlur, which ignores the zoom and is slow. */
function shadow(c: Ctx, w: number, h: number, depth = 26) {
  for (let i = 6; i > 0; i--) {
    const g = (depth * i) / 6
    rect(c, -w / 2 - g * 0.6, -h / 2 - g * 0.2, w + g * 1.2, h + g * 1.5, "rgba(20,6,12,.055)", g)
  }
}

function seeded(seed: number) {
  let s = seed
  return () => {
    s = (s * 16807) % 2147483647
    return s / 2147483647
  }
}

/** A print with a paper border. The picture is `pw` by `ph`, centred on 0,0. */
function print(c: Ctx, pw: number, ph: number, border: number, foot: number, picture: Paint, paper = "#fffaf0") {
  c.save()
  c.translate(0, (foot - border) / 2)
  shadow(c, pw + border * 2, ph + border + foot)
  c.restore()
  rect(c, -pw / 2 - border, -ph / 2 - border, pw + border * 2, ph + border + foot, paper, 5)
  c.save()
  c.beginPath()
  c.rect(-pw / 2, -ph / 2, pw, ph)
  c.clip()
  picture(c)
  c.restore()
}

/** Scales a square picture so it covers a pw by ph print. */
function cover(pw: number, ph: number, paint: Paint): Paint {
  return (c) => {
    const s = Math.max(pw, ph) / 2000
    c.scale(s, s)
    paint(c)
  }
}

function tape(c: Ctx, x: number, y: number, w: number, r: number, colour: string) {
  at(c, x, y, r, () => {
    c.globalAlpha = 0.86
    rect(c, -w / 2, -19, w, 38, colour)
    c.globalAlpha = 0.25
    for (let i = -w / 2 + 10; i < w / 2; i += 22) rect(c, i, -19, 9, 38, "#fff")
    c.globalAlpha = 1
  })
}

function hand(c: Ctx, font: string, text: string, x: number, y: number, size: number, colour: string, r = 0) {
  at(c, x, y, r, () => {
    c.font = `700 ${size}px ${font}`
    c.textAlign = "center"
    c.fillStyle = colour
    c.fillText(text, 0, 0)
  })
}

// Seven-segment digits for the date a disposable camera burns into the print.
const SEGMENTS: Record<string, string> = {
  "0": "abcdef", "1": "bc", "2": "abged", "3": "abgcd", "4": "fgbc",
  "5": "afgcd", "6": "afgedc", "7": "abc", "8": "abcdefg", "9": "abcdfg",
}

function dateStamp(c: Ctx, text: string, x: number, y: number, h: number) {
  const w = h * 0.5
  const lines: Record<string, number[]> = {
    a: [0, 0, w, 0], b: [w, 0, w, h / 2], c: [w, h / 2, w, h], d: [0, h, w, h],
    e: [0, h / 2, 0, h], f: [0, 0, 0, h / 2], g: [0, h / 2, w, h / 2],
  }
  for (const [width, colour] of [[h * 0.3, "rgba(255,90,20,.3)"], [h * 0.12, "#ffa04d"]] as const) {
    let cx = x
    c.strokeStyle = colour
    c.lineWidth = width
    c.lineCap = "round"
    for (const ch of text) {
      if (ch === "'") {
        c.beginPath(); c.moveTo(cx + w * 0.4, 0 + y); c.lineTo(cx + w * 0.3, y + h * 0.2); c.stroke()
        cx += w * 0.9
        continue
      }
      for (const seg of SEGMENTS[ch] ?? "") {
        const [a, b, d, e] = lines[seg]
        c.beginPath(); c.moveTo(cx + a, y + b); c.lineTo(cx + d, y + e); c.stroke()
      }
      cx += w * 1.6
    }
  }
}

// ---------- scene 0: the photo ----------

type Hair = "long" | "bun" | "short" | "curly"
type Friend = { x: number; h: number; left: [number, number]; right: [number, number]; hair: Hair; skirt?: boolean; tilt?: number }

const FRIENDS: Friend[] = [
  { x: -292, h: 420, left: [-0.27, -1.12], right: [0.4, -0.8], hair: "long", skirt: true, tilt: -0.05 },
  { x: -100, h: 462, left: [-0.3, -0.84], right: [0.36, -0.8], hair: "short" },
  { x: 92, h: 408, left: [-0.38, -0.86], right: [0.4, -0.88], hair: "bun", skirt: true },
  { x: 286, h: 446, left: [-0.36, -0.76], right: [0.25, -1.14], hair: "curly", tilt: 0.05 },
]

function drawFriend(c: Ctx, f: Friend, base: number, body: string) {
  const { h } = f
  at(c, f.x, base, f.tilt ?? 0, () => {
    c.fillStyle = body
    c.strokeStyle = body
    c.lineCap = "round"
    c.lineJoin = "round"
    // legs
    c.lineWidth = h * 0.066
    c.beginPath()
    c.moveTo(-h * 0.045, -h * 0.46); c.lineTo(-h * 0.055, -h * 0.02); c.lineTo(-h * 0.085, -h * 0.008)
    c.moveTo(h * 0.045, -h * 0.46); c.lineTo(h * 0.06, -h * 0.02); c.lineTo(h * 0.09, -h * 0.008)
    c.stroke()
    // arms: shoulder, elbow, hand
    c.lineWidth = h * 0.046
    for (const [side, [hx, hy]] of [[-1, f.left], [1, f.right]] as const) {
      c.beginPath()
      c.moveTo(side * h * 0.08, -h * 0.775)
      c.quadraticCurveTo(side * h * 0.24, -h * (hy < -1 ? 0.8 : 0.72), hx * h, hy * h)
      c.stroke()
    }
    // torso, then shorts or a skirt
    c.beginPath()
    c.moveTo(-h * 0.105, -h * 0.79)
    c.quadraticCurveTo(0, -h * 0.85, h * 0.105, -h * 0.79)
    c.quadraticCurveTo(h * 0.07, -h * 0.62, h * 0.082, -h * 0.47)
    c.lineTo(-h * 0.082, -h * 0.47)
    c.quadraticCurveTo(-h * 0.07, -h * 0.62, -h * 0.105, -h * 0.79)
    c.fill()
    c.beginPath()
    c.moveTo(-h * 0.075, -h * 0.58)
    c.lineTo(h * 0.075, -h * 0.58)
    if (f.skirt) {
      c.lineTo(h * 0.165, -h * 0.26)
      c.quadraticCurveTo(0, -h * 0.22, -h * 0.15, -h * 0.27)
    } else {
      c.lineTo(h * 0.098, -h * 0.33); c.lineTo(h * 0.012, -h * 0.33); c.lineTo(0, -h * 0.42)
      c.lineTo(-h * 0.012, -h * 0.33); c.lineTo(-h * 0.098, -h * 0.33)
    }
    c.fill()
    // neck, head, hair
    rect(c, -h * 0.027, -h * 0.87, h * 0.054, h * 0.08, body)
    c.beginPath()
    c.ellipse(0, -h * 0.925, h * 0.055, h * 0.066, 0, 0, Math.PI * 2)
    c.fill()
    if (f.hair === "long") {
      c.beginPath()
      c.moveTo(-h * 0.062, -h * 0.94)
      c.quadraticCurveTo(0, -h * 1.04, h * 0.064, -h * 0.94)
      c.quadraticCurveTo(h * 0.09, -h * 0.8, h * 0.075, -h * 0.68)
      c.quadraticCurveTo(0, -h * 0.65, -h * 0.095, -h * 0.7)
      c.quadraticCurveTo(-h * 0.085, -h * 0.82, -h * 0.062, -h * 0.94)
      c.fill()
    } else if (f.hair === "bun") {
      dot(c, h * 0.012, -h * 1.012, h * 0.036, body)
    } else if (f.hair === "curly") {
      for (let i = 0; i < 7; i++) {
        const a = Math.PI * (0.95 + i * 0.185)
        dot(c, Math.cos(a) * h * 0.054, -h * 0.945 + Math.sin(a) * h * 0.052, h * 0.033, body)
      }
    } else {
      c.beginPath()
      c.ellipse(h * 0.004, -h * 0.95, h * 0.062, h * 0.056, 0.1, 0, Math.PI * 2)
      c.fill()
    }
  })
}

/** Points the focus brackets hop between on the first screen: x, y, size, label. */
export const FOCUS: [number, number, number, string][] = [
  [-292, -148, 92, "face"],
  [-100, -188, 96, "face"],
  [92, -138, 90, "face"],
  [286, -182, 96, "face"],
  [190, 28, 250, "golden hour"],
  [-560, 86, 150, "low tide"],
  [0, 30, 640, "four friends"],
  [-556, -122, 170, "gulls"],
]

function beach(c: Ctx, variant = 0) {
  const skies: [number, string][][] = [
    [[0, "#33204f"], [0.35, "#8c2f63"], [0.66, "#ea5d4a"], [0.88, "#ffa24c"], [1, "#ffd27a"]],
    [[0, "#1e3a5f"], [0.4, "#4f7f9b"], [0.75, "#f0a883"], [1, "#ffe0b0"]],
    [[0, "#5b1f4a"], [0.5, "#d2454f"], [1, "#ffb45e"]],
    [[0, "#1b1840"], [0.5, "#5a2a6b"], [1, "#f27a5e"]],
  ]
  rect(c, -1010, -1010, 2020, 1170, vertical(c, -760, 110, skies[variant % 4]))
  const sx = [190, -240, 40, 330][variant % 4]
  const glow = c.createRadialGradient(sx, 30, 60, sx, 30, 640)
  glow.addColorStop(0, "rgba(255,226,150,.85)")
  glow.addColorStop(1, "rgba(255,190,110,0)")
  rect(c, -1010, -700, 2020, 830, glow)
  dot(c, sx, 28, 128, "#fff0c2")
  // long thin clouds
  const clouds = [[560, -330, 480, 26], [720, -296, 300, 16], [430, -120, 260, 12]]
  c.globalAlpha = 0.5
  clouds.forEach(([x, y, w, h]) => rect(c, x - w / 2, y, w, h, "#ffc08a", h / 2))
  c.globalAlpha = 1
  // headland and sea
  poly(c, [-1010, 110, -1010, -40, -900, -66, -770, -20, -640, 8, -520, 64, -430, 110], "#6b2a55")
  rect(c, -1010, 108, 2020, 190, vertical(c, 108, 290, [[0, "#ff9c5b"], [0.3, "#c04a5e"], [1, "#5a2553"]]))
  const rnd = seeded(7 + variant)
  for (let i = 0; i < 54; i++) {
    const y = 112 + rnd() * 122
    const spread = 60 + (y - 108) * 2.6
    rect(c, sx + (rnd() - 0.5) * spread * 2 - 40, y, 30 + rnd() * 90, 4 + (y - 108) * 0.03, "rgba(255,232,170,.72)", 3)
  }
  // wet sand, then dry sand that stays quiet for the title
  c.fillStyle = "#803a55"
  c.beginPath()
  c.moveTo(-1010, 236)
  c.bezierCurveTo(-600, 200, -260, 262, 120, 222)
  c.bezierCurveTo(480, 190, 760, 252, 1010, 214)
  c.lineTo(1010, 1010); c.lineTo(-1010, 1010)
  c.fill()
  c.strokeStyle = "rgba(255,226,190,.7)"
  c.lineWidth = 6
  c.beginPath()
  c.moveTo(-1010, 236)
  c.bezierCurveTo(-600, 200, -260, 262, 120, 222)
  c.bezierCurveTo(480, 190, 760, 252, 1010, 214)
  c.stroke()
  c.fillStyle = vertical(c, 270, 760, [[0, "#5a2645"], [1, "#2c1430"]])
  c.beginPath()
  c.moveTo(-1010, 310)
  c.bezierCurveTo(-500, 262, 100, 330, 1010, 276)
  c.lineTo(1010, 1010); c.lineTo(-1010, 1010)
  c.fill()
  // gulls
  c.strokeStyle = "#3a1a3c"
  c.lineWidth = 7
  c.lineCap = "round"
  ;[[-560, -120, 30], [-500, -158, 22], [-612, -82, 20]].forEach(([x, y, s]) => {
    c.beginPath()
    c.moveTo(x - s, y - s * 0.3)
    c.quadraticCurveTo(x - s * 0.4, y - s * 0.6, x, y)
    c.quadraticCurveTo(x + s * 0.4, y - s * 0.6, x + s, y - s * 0.3)
    c.stroke()
  })
  // friends: reflections, a warm rim from the sun, then the figures
  const cast = FRIENDS.map((f, i): Friend => {
    if (variant === 0) return f
    const up = (i + variant) % 2 === 0
    return {
      ...f,
      left: up ? [-0.2 - 0.04 * i, -1.13] : f.left,
      right: (i + variant) % 3 === 0 ? [0.22, -1.15] : f.right,
      tilt: ((i + variant) % 3 - 1) * 0.09,
    }
  })
  const lift = (i: number) => (variant === 2 ? 40 + (i % 2) * 34 : 0)
  c.save()
  c.globalAlpha = 0.26
  c.translate(0, 262)
  c.scale(1, -0.32)
  cast.forEach((f) => drawFriend(c, f, 0, "#1c0b20"))
  c.restore()
  cast.forEach((f, i) => drawFriend(c, { ...f, x: f.x + (sx > f.x ? 5 : -5) }, 257 - lift(i), "#ff9a56"))
  cast.forEach((f, i) => drawFriend(c, f, 260 - lift(i), ["#2b1230", "#33142f", "#26102c", "#30132c"][i]))
}

// ---------- the other photos in the roll ----------

const MINIS: Paint[] = [
  // city at night
  (c) => {
    rect(c, -1000, -1000, 2000, 2000, vertical(c, -1000, 700, [[0, "#141b3c"], [1, "#7a3b7c"]]))
    dot(c, 480, -560, 150, "#fff1c9")
    const r = seeded(11)
    for (let i = 0; i < 9; i++) {
      const x = -1000 + i * 225, top = -350 + r() * 600
      rect(c, x, top, 212, 1400, i % 2 ? "#1a1233" : "#251942")
      for (let y = top + 50; y < 900; y += 110) for (let k = 0; k < 3; k++) if (r() > 0.42) rect(c, x + 26 + k * 60, y, 36, 54, "#ffce6b")
    }
  },
  // mountains
  (c) => {
    rect(c, -1000, -1000, 2000, 2000, vertical(c, -1000, 500, [[0, "#78b8c9"], [1, "#fbe6c4"]]))
    dot(c, -420, -430, 160, "#fff6d8")
    poly(c, [-1000, 420, -420, -330, 60, 420], "#4f7f8c")
    poly(c, [-420, -330, -560, -148, -440, -190, -350, -110, -290, -166], "#fff")
    poly(c, [-300, 460, 380, -560, 1000, 380, 1000, 460], "#2f5b6b")
    poly(c, [380, -560, 208, -300, 320, -350, 400, -250, 470, -330, 560, -290], "#fff")
    rect(c, -1000, 400, 2000, 600, "#d99b3d")
    for (let i = 0; i < 9; i++) poly(c, [-1000 + i * 250, 620, -900 + i * 250, 260, -800 + i * 250, 620], "#1f4a45")
  },
  // birthday cake
  (c) => {
    rect(c, -1000, -1000, 2000, 2000, "#f3a7a0")
    rect(c, -1000, 480, 2000, 520, "#b83b4a")
    rect(c, -560, 60, 1120, 460, "#fff3df", 40)
    rect(c, -560, 60, 1120, 130, "#7a2f3d", 40)
    for (let i = 0; i < 7; i++) dot(c, -480 + i * 160, 190, 62, "#7a2f3d")
    for (let i = 0; i < 5; i++) {
      rect(c, -390 + i * 180, -220, 44, 290, ["#ffc93c", "#2f8f86", "#fff"][i % 3], 10)
      dot(c, -368 + i * 180, -290, 48, "#ffdf7e")
      dot(c, -368 + i * 180, -278, 24, "#ff8c3b")
    }
  },
  // concert
  (c) => {
    rect(c, -1000, -1000, 2000, 2000, vertical(c, -1000, 600, [[0, "#1c0b33"], [1, "#a1246b"]]))
    c.globalAlpha = 0.4
    ;["#ffc93c", "#ff6f61", "#55d0c6", "#ffc93c"].forEach((k, i) => poly(c, [-600 + i * 400, -1000, -1000 + i * 520, 600, -600 + i * 520, 600], k))
    c.globalAlpha = 1
    c.strokeStyle = "#0e0617"
    c.lineCap = "round"
    c.lineWidth = 78
    for (let i = 0; i < 9; i++) {
      const x = -940 + i * 235
      dot(c, x, 520 + (i % 2) * 70, 135, "#0e0617")
      if (i % 2) { c.beginPath(); c.moveTo(x + 90, 640); c.lineTo(x + 130, 160 + (i % 3) * 70); c.stroke() }
    }
    rect(c, -1000, 640, 2000, 400, "#0e0617")
  },
  // ferris wheel
  (c) => {
    rect(c, -1000, -1000, 2000, 2000, vertical(c, -1000, 900, [[0, "#ff8f6b"], [1, "#ffdf9e"]]))
    c.strokeStyle = "#8b2546"
    c.lineWidth = 30
    c.beginPath(); c.arc(0, -120, 620, 0, 7); c.stroke()
    c.lineWidth = 14
    for (let i = 0; i < 10; i++) { const a = i * 0.628; c.beginPath(); c.moveTo(0, -120); c.lineTo(Math.cos(a) * 620, -120 + Math.sin(a) * 620); c.stroke() }
    c.lineWidth = 46
    c.beginPath(); c.moveTo(-360, 900); c.lineTo(0, -120); c.lineTo(360, 900); c.stroke()
    for (let i = 0; i < 10; i++) { const a = i * 0.628; rect(c, Math.cos(a) * 620 - 75, -120 + Math.sin(a) * 620, 150, 130, ["#1f6f6b", "#fff3df", "#c5202e"][i % 3], 40) }
  },
  // cat on a sill
  (c) => {
    rect(c, -1000, -1000, 2000, 2000, "#e9c489")
    rect(c, -700, -800, 1400, 1300, "#9ed3d6")
    rect(c, -30, -800, 60, 1300, "#fff3df")
    rect(c, -1000, 480, 2000, 160, "#fff3df")
    rect(c, -1000, 640, 2000, 400, "#c77f4a")
    c.fillStyle = "#2a1a22"
    c.beginPath(); c.ellipse(60, 230, 270, 330, 0, 0, 7); c.fill()
    dot(c, 60, -190, 200, "#2a1a22")
    poly(c, [-130, -240, -110, -480, 40, -360], "#2a1a22")
    poly(c, [250, -240, 230, -480, 80, -360], "#2a1a22")
    dot(c, -10, -200, 30, "#ffc93c"); dot(c, 130, -200, 30, "#ffc93c")
    c.strokeStyle = "#2a1a22"; c.lineWidth = 80; c.lineCap = "round"
    c.beginPath(); c.moveTo(260, 440); c.quadraticCurveTo(660, 500, 560, 180); c.stroke()
  },
  // road trip
  (c) => {
    rect(c, -1000, -1000, 2000, 2000, vertical(c, -1000, 200, [[0, "#3c8d99"], [1, "#ffe3b0"]]))
    poly(c, [-1000, 120, -600, -160, -250, 40, 200, -220, 1000, 120], "#a9573f")
    rect(c, -1000, 100, 2000, 900, "#d98a4b")
    poly(c, [-60, 100, 60, 100, 700, 1000, -700, 1000], "#3a2a35")
    ;[[190, 14], [320, 26], [520, 42], [800, 60]].forEach(([y, w]) => rect(c, -w / 2, y, w, w * 2.4, "#ffc93c"))
  },
  // flowers
  (c) => {
    rect(c, -1000, -1000, 2000, 2000, "#1f5a55")
    const r = seeded(5)
    for (let i = 0; i < 11; i++) {
      const x = -850 + (i % 4) * 560 + r() * 120, y = -760 + Math.floor(i / 4) * 660 + r() * 120
      const k = ["#ff8a7a", "#fff3df", "#ffc93c"][i % 3]
      for (let p = 0; p < 6; p++) dot(c, x + Math.cos(p * 1.047) * 130, y + Math.sin(p * 1.047) * 130, 98, k)
      dot(c, x, y, 82, "#b5482e")
    }
  },
]

export function createArt(handFont: string) {
  const bitmap = (size: number, paint: Paint) => {
    const el = document.createElement("canvas")
    el.width = el.height = size
    const c = el.getContext("2d")!
    c.setTransform(size / 2000, 0, 0, size / 2000, size / 2, size / 2)
    paint(c)
    return el
  }
  const minis = MINIS.map((m) => bitmap(640, m))
  const mini = (i: number): Paint => (c) => c.drawImage(minis[i % minis.length], -1000, -1000, 2000, 2000)
  const beachMini = [1, 2, 3].map((v) => bitmap(640, (c) => beach(c, v)))

  const strip = (c: Ctx, frame: (i: number) => Paint, paper: string) => {
    at(c, 0, -118, 0, () => shadow(c, 256, 970, 34))
    rect(c, -128, -603, 256, 970, paper, 4)
    for (let i = 0; i < 4; i++) {
      c.save()
      c.translate(0, -472 + i * 236)
      c.beginPath()
      c.rect(-110, -110, 220, 220)
      c.clip()
      c.scale(0.11, 0.11)
      frame(i)(c)
      c.restore()
    }
  }

  // Scenes 1 to 6. `child` paints the scene before this one into its hole.
  const scenes: ((c: Ctx, child: Paint) => void)[] = [
    (c) => beach(c),

    // 1. photobooth strip on the booth curtain
    (c, child) => {
      rect(c, -1010, -1010, 2020, 2020, RED)
      for (let i = 0; i < 17; i++) {
        const x = -1020 + i * 122
        const g = c.createLinearGradient(x, 0, x + 122, 0)
        g.addColorStop(0, "rgba(70,0,22,.62)")
        g.addColorStop(0.42, "rgba(255,110,90,.26)")
        g.addColorStop(1, "rgba(70,0,22,.55)")
        rect(c, x, -1010, 123, 2020, g)
      }
      at(c, 214, -96, rad(6), () => {
        c.filter = "grayscale(1) contrast(1.1)"
        strip(c, (i) => (k) => k.drawImage(i === 3 ? minis[5] : beachMini[i % 3], -1000, -1000, 2000, 2000), "#f1ece2")
        c.filter = "none"
      })
      const hole = HOLES[0]
      at(c, hole.x, hole.y, hole.r, () => {
        // the strip's third frame sits on the hole
        strip(c, (i) => (i === 2 ? child : (k) => beach(k, i === 3 ? 3 : i + 1)), "#fffaf0")
      })
    },

    // 2. polaroid on a string
    (c, child) => {
      rect(c, -1010, -1010, 2020, 2020, "#175653")
      const lamp = c.createRadialGradient(0, -200, 100, 0, -200, 1100)
      lamp.addColorStop(0, "rgba(255,220,150,.3)")
      lamp.addColorStop(1, "rgba(6,30,34,.55)")
      rect(c, -1010, -1010, 2020, 2020, lamp)
      const sag = (x: number) => -500 + 34 * (1 - (x / 1000) ** 2)
      c.strokeStyle = "#f0dcb4"
      c.lineWidth = 6
      c.beginPath()
      for (let x = -1010; x <= 1010; x += 40) c.lineTo(x, sag(x))
      c.stroke()
      for (let x = -930; x < 1000; x += 155) {
        if (Math.abs(x) < 60) continue
        dot(c, x, sag(x) + 20, 34, "rgba(255,214,120,.22)")
        dot(c, x, sag(x) + 18, 12, "#ffe5a3")
      }
      const peg = (x: number) => rect(c, x - 11, sag(x) - 26, 22, 76, "#d79f58", 5)
      at(c, 690, -226, rad(-5), () => {
        print(c, 380, 380, 28, 96, cover(380, 380, mini(4)))
        hand(c, handFont, "one more ride", 0, 262, 58, "#2b2a4a")
      })
      peg(672)
      at(c, HOLES[1].x, HOLES[1].y, HOLES[1].r, () => {
        print(c, 540, 540, 34, 128, (k) => { k.scale(0.27, 0.27); child(k) })
        hand(c, handFont, "booth night, all four of us", 0, 355, 62, "#2b2a4a", rad(-1.5))
      })
      peg(8)
    },

    // 3. disposable prints on a yellow table
    (c, child) => {
      rect(c, -1010, -1010, 2020, 2020, "#eeb02e")
      for (let i = -1000; i < 1000; i += 100) {
        rect(c, i, -1010, 50, 2020, "rgba(214,120,20,.22)")
        rect(c, -1010, i, 2020, 50, "rgba(214,120,20,.22)")
      }
      at(c, -420, 60, rad(-14), () => print(c, 420, 336, 20, 20, cover(420, 336, mini(3))))
      at(c, 420, -330, rad(11), () => print(c, 420, 336, 20, 20, cover(420, 336, mini(6))))
      // the camera
      at(c, 700, 60, rad(-8), () => {
        shadow(c, 470, 300, 46)
        rect(c, -235, -150, 470, 300, "#1b6e66", 34)
        rect(c, -235, -62, 470, 124, "#fff3df")
        rect(c, 88, -190, 84, 50, "#22131a", 10)
        rect(c, -206, -132, 128, 62, "#fdfbe8", 10)
        rect(c, 104, -128, 88, 50, "#22131a", 8)
        dot(c, 0, 4, 106, "#22131a"); dot(c, 0, 4, 74, "#42303c"); dot(c, 0, 4, 44, "#0d070c"); dot(c, -16, -12, 13, "#a9d5dc")
        c.font = `700 62px ${handFont}`
        c.textAlign = "center"
        c.fillStyle = RED
        c.fillText("27", -168, 20)
        c.fillText("flash", 170, 20)
      })
      at(c, HOLES[2].x, HOLES[2].y, HOLES[2].r, () => {
        print(c, 680, 544, 26, 26, (k) => {
          k.save(); k.scale(0.34, 0.34); child(k); k.restore()
          dateStamp(k, "'26 8 14", 158, 218, 28)
        })
      })
    },

    // 4. scrapbook page
    (c, child) => {
      rect(c, -1010, -1010, 2020, 2020, PAPER)
      c.fillStyle = "rgba(120,80,60,.2)"
      for (let x = -975; x < 1000; x += 50) for (let y = -975; y < 1000; y += 50) c.fillRect(x - 2.5, y - 2.5, 5, 5)
      // torn paper behind the photo
      const r = seeded(21)
      const torn: number[] = []
      for (let i = 0; i <= 26; i++) torn.push(-455 + i * 35, -500 + r() * 20)
      for (let i = 0; i <= 20; i++) torn.push(448 + r() * 18, -480 + i * 36)
      for (let i = 0; i <= 26; i++) torn.push(455 - i * 35, 240 + r() * 20)
      for (let i = 0; i <= 20; i++) torn.push(-462 + r() * 18, 240 - i * 36)
      at(c, 0, 0, rad(-3), () => poly(c, torn, "#ef9d92"))
      at(c, 660, -350, rad(7), () => {
        print(c, 340, 340, 20, 20, cover(340, 340, mini(0)))
        tape(c, 0, -190, 130, rad(-4), "#2f8f86")
      })
      at(c, 700, 90, rad(-6), () => print(c, 300, 300, 20, 20, cover(300, 300, mini(7))))
      // ticket stub
      at(c, -690, 60, rad(-9), () => {
        shadow(c, 380, 170, 16)
        rect(c, -190, -85, 380, 170, "#2f8f86", 12)
        for (let y = -70; y < 80; y += 24) dot(c, 92, y, 5, PAPER)
        hand(c, handFont, "admit four", -48, 22, 72, PAPER)
        hand(c, handFont, "14", 142, 22, 72, SUN)
      })
      at(c, HOLES[3].x, HOLES[3].y, HOLES[3].r, () => {
        print(c, 600, 600, 26, 26, (k) => { k.scale(0.3, 0.3); child(k) })
        tape(c, -300, -300, 180, rad(-42), SUN)
        tape(c, 300, -300, 180, rad(40), SUN)
      })
      hand(c, handFont, "best night of august", 610, -90, 66, RED, rad(-5))
      const star = (x: number, y: number, s: number, k: string) => {
        const p: number[] = []
        for (let i = 0; i < 10; i++) { const a = i * 0.6283 - 1.57, q = i % 2 ? s * 0.45 : s; p.push(x + Math.cos(a) * q, y + Math.sin(a) * q) }
        poly(c, p, k)
      }
      star(-470, 226, 48, SUN); star(-560, 280, 26, RED); star(432, 232, 40, "#2f8f86"); star(-430, -540, 34, RED)
    },

    // 5. the memory pack on a desk
    (c, child) => {
      rect(c, -1010, -1010, 2020, 2020, "#3a1840")
      const pool = c.createRadialGradient(0, -160, 100, 0, -160, 1150)
      pool.addColorStop(0, "rgba(255,170,120,.3)")
      pool.addColorStop(1, "rgba(20,4,26,.5)")
      rect(c, -1010, -1010, 2020, 2020, pool)
      at(c, HOLES[4].x, HOLES[4].y, HOLES[4].r, () => {
        // open album: this page is the left one
        at(c, 370, 0, 0, () => { shadow(c, 1560, 790, 60); rect(c, -780, -395, 1560, 790, RED, 22) })
        rect(c, 372, -360, 736, 720, PAPER, 6)
        at(c, 610, -120, rad(-4), () => print(c, 300, 300, 18, 18, cover(300, 300, mini(1))))
        at(c, 900, 90, rad(5), () => print(c, 300, 300, 18, 60, cover(300, 300, mini(2))))
        hand(c, handFont, "make a wish", 620, 160, 66, "#2b2a4a", rad(-4))
        c.save()
        c.beginPath(); c.rect(-360, -360, 720, 720); c.clip()
        c.scale(0.36, 0.36)
        child(c)
        c.restore()
        const fold = c.createLinearGradient(290, 0, 440, 0)
        fold.addColorStop(0, "rgba(60,20,20,0)"); fold.addColorStop(0.5, "rgba(60,20,20,.42)"); fold.addColorStop(1, "rgba(60,20,20,0)")
        rect(c, 290, -360, 150, 720, fold)
      })
      // kraft envelope with prints sliding out
      at(c, -680, 70, rad(-12), () => {
        at(c, -40, -130, rad(-7), () => print(c, 250, 250, 16, 16, cover(250, 250, (k) => k.drawImage(beachMini[0], -1000, -1000, 2000, 2000))))
        at(c, 90, -110, rad(9), () => print(c, 220, 220, 16, 50, cover(220, 220, mini(3))))
        shadow(c, 470, 300, 30)
        rect(c, -235, -110, 470, 270, "#c98f52", 8)
        poly(c, [-235, -110, 235, -110, 0, 50], "#b27a40")
        dot(c, 0, 34, 34, RED)
      })
    },

    // 6. the camera roll
    (c, child) => {
      rect(c, -6000, -3000, 12000, 6000, RED)
      const g = c.createRadialGradient(0, -100, 100, 0, -100, 1300)
      g.addColorStop(0, "rgba(255,120,90,.42)")
      g.addColorStop(1, "rgba(90,0,26,.5)")
      rect(c, -6000, -3000, 12000, 6000, g)
      at(c, 0, -95, 0, () => shadow(c, 408, 790, 60))
      rect(c, -204, -490, 408, 790, "#160c12", 58)
      c.save()
      c.beginPath()
      c.roundRect(-188, -474, 376, 758, 44)
      c.clip()
      rect(c, -188, -474, 376, 758, "#fffaf0")
      const order = [3, 7, 1, 5, 0, 6, 2, -1, 4, 6, 3, 0, 1, 2, 5, 7, 4, 3]
      order.forEach((k, i) => {
        c.save()
        c.translate(-124 + (i % 3) * 124, -340 + Math.floor(i / 3) * 124)
        c.beginPath()
        c.rect(-59, -59, 118, 118)
        c.clip()
        c.scale(0.059, 0.059)
        if (k < 0) child(c)
        else mini(k)(c)
        c.restore()
      })
      // the photo we came from
      c.strokeStyle = SUN
      c.lineWidth = 7
      c.strokeRect(-59, -151, 118, 118)
      c.fillStyle = INK
      c.textAlign = "left"
      c.font = `700 32px ${handFont}`
      c.fillText("Camera roll", -174, -412)
      c.restore()
      rect(c, -48, -464, 96, 22, "#160c12", 11)
    },
  ]

  // Whole scenes, children included, for when they are small on screen.
  const small: HTMLCanvasElement[] = []
  const SMALL = 1024

  /** Paints scene n in its own coordinates. `px` is its width on screen in device pixels. */
  function scene(c: Ctx, n: number, px: number) {
    if (small[n] && px <= SMALL) {
      c.drawImage(small[n], -1000, -1000, 2000, 2000)
      return
    }
    scenes[n](c, (k) => { if (n > 0) scene(k, n - 1, px * HOLES[n - 1].s) })
  }
  for (let n = 0; n < SCENE_COUNT - 1; n++) small[n] = bitmap(SMALL, (c) => scene(c, n, SMALL))

  /** A bank of loose prints that rolls up over the end of the story. */
  function pile(canvas: HTMLCanvasElement, seed: number) {
    const w = (canvas.width = 2400), h = (canvas.height = 620)
    const c = canvas.getContext("2d")!
    const r = seeded(seed)
    for (let row = 0; row < 2; row++) {
      for (let i = 0; i < 10; i++) {
        const size = 250 + r() * 50
        at(c, (i + (row ? 0.5 : 0)) * (w / 9.5), h * (row ? 0.62 : 0.42) + (r() - 0.5) * 90, (r() - 0.5) * 0.7, () =>
          print(c, size, size, 18, 62, cover(size, size, mini(Math.floor(r() * 8)))))
      }
    }
  }

  return { scene, pile }
}
