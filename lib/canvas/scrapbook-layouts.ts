/**
 * Scrapbook layout templates — fixed, tested positions that look good.
 * No random overlap. Each template is designed for a specific photo count range.
 */

export interface LayoutSlot {
  x: number
  y: number
  w: number
  h: number
  rotation: number
}

export interface LayoutTemplate {
  id: string
  name: string
  emoji: string
  description: string
  /** Min photos this layout supports */
  minPhotos: number
  /** Max photos per page */
  maxPhotos: number
  /** Generates slot positions for a given canvas size */
  getSlots: (W: number, H: number, count: number) => LayoutSlot[]
}

// ── Layout: Grid Clean ───────────────────────────────────────────────────────
// Equal-sized photos in a tidy grid with subtle tilts

const gridClean: LayoutTemplate = {
  id: "grid-clean",
  name: "Clean Grid",
  emoji: "▦",
  description: "Tidy rows and columns, minimal tilt",
  minPhotos: 1,
  maxPhotos: 6,
  getSlots(W, H, count) {
    const margin = 80
    const startY = 160
    const usableW = W - margin * 2
    const gap = 20

    if (count === 1) {
      const w = usableW * 0.7
      const h = w * 0.75
      return [{ x: (W - w) / 2, y: startY + 100, w, h, rotation: -1.5 }]
    }
    if (count === 2) {
      const w = usableW * 0.44
      const h = w * 0.75
      return [
        { x: margin, y: startY + 60, w, h, rotation: -2 },
        { x: margin + w + gap, y: startY + 90, w, h, rotation: 1.5 },
      ]
    }
    if (count <= 4) {
      const cols = 2
      const cellW = (usableW - gap) / cols
      const cellH = cellW * 0.72
      return Array.from({ length: count }, (_, i) => ({
        x: margin + (i % cols) * (cellW + gap),
        y: startY + Math.floor(i / cols) * (cellH + gap + 10),
        w: cellW,
        h: cellH,
        rotation: [-2, 1.5, 1, -1.5][i],
      }))
    }
    // 5-6 photos: 2 columns, 3 rows; a leftover photo sits in the middle
    const cellW = (usableW - gap) / 2
    const cellH = cellW * 0.72
    return Array.from({ length: count }, (_, i) => ({
      x: i === count - 1 && count % 2 === 1 ? (W - cellW) / 2 : margin + (i % 2) * (cellW + gap),
      y: startY + Math.floor(i / 2) * (cellH + gap + 10),
      w: cellW,
      h: cellH,
      rotation: [-1, 1.5, -0.5, 1, -1.5, 0.5][i],
    }))
  },
}

// ── Layout: Feature + Small ──────────────────────────────────────────────────
// One big hero photo on top, smaller ones below

const featureSmall: LayoutTemplate = {
  id: "feature",
  name: "Feature Photo",
  emoji: "🖼️",
  description: "One large hero photo with smaller ones below",
  minPhotos: 1,
  maxPhotos: 6,
  getSlots(W, H, count) {
    const margin = 80
    const startY = 160
    const usableW = W - margin * 2
    const gap = 18

    // Hero photo
    const heroW = usableW * 0.85
    const heroH = heroW * 0.62
    const slots: LayoutSlot[] = [
      { x: (W - heroW) / 2, y: startY, w: heroW, h: heroH, rotation: -1 },
    ]

    if (count === 1) return slots

    // Remaining photos below the hero
    const remaining = count - 1
    const bottomY = startY + heroH + gap + 20
    // Up to 3 fit in one row; 4 or 5 split into two rows so they stay a readable size
    const firstRow = remaining > 3 ? Math.ceil(remaining / 2) : remaining
    const smallW = (usableW - gap * (firstRow - 1)) / firstRow
    const smallH = Math.min(smallW * 0.72, 285)

    for (let i = 0; i < remaining; i++) {
      const row = i < firstRow ? 0 : 1
      const col = row === 0 ? i : i - firstRow
      const inRow = row === 0 ? firstRow : remaining - firstRow
      const rowW = inRow * smallW + (inRow - 1) * gap
      slots.push({
        x: (W - rowW) / 2 + col * (smallW + gap),
        y: bottomY + row * (smallH + gap + 14) + (col % 2 === 0 ? 0 : 12),
        w: smallW,
        h: smallH,
        rotation: [-2, 2.5, -1, 1.5, -2.5][i],
      })
    }

    return slots
  },
}

// ── Layout: Scattered ────────────────────────────────────────────────────────
// Photos scattered like they were tossed onto a table — controlled chaos

const scattered: LayoutTemplate = {
  id: "scattered",
  name: "Scattered",
  emoji: "🎲",
  description: "Tossed on a table — artfully messy",
  minPhotos: 1,
  maxPhotos: 6,
  getSlots(W, H, count) {
    const margin = 90
    const startY = 150
    const usableW = W - margin * 2
    const usableH = H - 300

    // Pre-designed scattered positions (tested to not overlap badly)
    const presets: Record<number, LayoutSlot[]> = {
      1: [
        { x: W * 0.15, y: startY + 80, w: usableW * 0.7, h: usableW * 0.52, rotation: -4 },
      ],
      2: [
        { x: margin, y: startY + 20, w: usableW * 0.55, h: usableW * 0.38, rotation: -5 },
        { x: W * 0.4, y: startY + usableH * 0.38, w: usableW * 0.55, h: usableW * 0.38, rotation: 4 },
      ],
      3: [
        { x: margin, y: startY, w: usableW * 0.5, h: usableW * 0.36, rotation: -4 },
        { x: W * 0.45, y: startY + 40, w: usableW * 0.45, h: usableW * 0.32, rotation: 6 },
        { x: W * 0.2, y: startY + usableH * 0.42, w: usableW * 0.55, h: usableW * 0.38, rotation: -2 },
      ],
      4: [
        { x: margin, y: startY, w: usableW * 0.48, h: usableW * 0.34, rotation: -3 },
        { x: W * 0.48, y: startY + 30, w: usableW * 0.45, h: usableW * 0.32, rotation: 5 },
        { x: margin - 10, y: startY + usableH * 0.36, w: usableW * 0.46, h: usableW * 0.33, rotation: 4 },
        { x: W * 0.46, y: startY + usableH * 0.4, w: usableW * 0.48, h: usableW * 0.34, rotation: -3 },
      ],
      5: [
        { x: margin, y: startY, w: usableW * 0.42, h: usableW * 0.3, rotation: -4 },
        { x: W * 0.46, y: startY + 15, w: usableW * 0.42, h: usableW * 0.3, rotation: 3 },
        { x: margin + 30, y: startY + usableH * 0.3, w: usableW * 0.38, h: usableW * 0.27, rotation: 5 },
        { x: W * 0.42, y: startY + usableH * 0.33, w: usableW * 0.38, h: usableW * 0.27, rotation: -2 },
        { x: W * 0.22, y: startY + usableH * 0.6, w: usableW * 0.5, h: usableW * 0.35, rotation: -3 },
      ],
      6: [
        { x: margin, y: startY, w: usableW * 0.38, h: usableW * 0.27, rotation: -4 },
        { x: W * 0.38, y: startY + 20, w: usableW * 0.32, h: usableW * 0.23, rotation: 5 },
        { x: W * 0.6, y: startY - 10, w: usableW * 0.34, h: usableW * 0.25, rotation: -2 },
        { x: margin - 10, y: startY + usableH * 0.3, w: usableW * 0.4, h: usableW * 0.28, rotation: 3 },
        { x: W * 0.4, y: startY + usableH * 0.34, w: usableW * 0.36, h: usableW * 0.26, rotation: -5 },
        { x: W * 0.2, y: startY + usableH * 0.6, w: usableW * 0.52, h: usableW * 0.36, rotation: 2 },
      ],
    }

    return presets[Math.min(count, 6)] ?? presets[6]
  },
}

// ── Layout: Timeline ─────────────────────────────────────────────────────────
// Vertical journal-style with alternating sides

const timeline: LayoutTemplate = {
  id: "timeline",
  name: "Timeline",
  emoji: "📅",
  description: "Journal-style, alternating left and right",
  minPhotos: 1,
  maxPhotos: 6,
  getSlots(W, H, count) {
    const margin = 80
    const startY = 150
    const usableH = H - 280
    // From 4 photos up, the two sides overlap in height, so keep each under half the width
    const photoW = (W - margin * 2) * (count > 3 ? 0.48 : 0.55)
    const photoH = photoW * 0.65
    const slotH = usableH / Math.max(count, 1)
    const step = count > 3 ? (usableH - photoH) / (count - 1) : slotH
    const top = count > 3 ? startY : startY + (slotH - photoH) / 2

    return Array.from({ length: Math.min(count, 6) }, (_, i) => {
      const isLeft = i % 2 === 0
      return {
        x: isLeft ? margin : W - margin - photoW,
        y: top + i * step,
        w: photoW,
        h: photoH,
        rotation: isLeft ? -2.5 : 2.5,
      }
    })
  },
}

// ── Layout: Filmstrip ────────────────────────────────────────────────────────
// Horizontal row like a film strip — works great for 3-4 photos

const filmstrip: LayoutTemplate = {
  id: "filmstrip",
  name: "Film Strip",
  emoji: "🎬",
  description: "Horizontal row like frames on a film roll",
  minPhotos: 1,
  maxPhotos: 6,
  getSlots(W, H, count) {
    const margin = 60
    const usableW = W - margin * 2
    const gap = 12
    const cols = Math.min(count, 3)
    const rows = Math.ceil(count / cols)
    const cellW = (usableW - gap * (cols - 1)) / cols
    const cellH = cellW * 1.2 // portrait orientation for film frames
    const startY = (H - rows * (cellH + gap)) / 2

    return Array.from({ length: count }, (_, i) => ({
      x: margin + (i % cols) * (cellW + gap),
      y: startY + Math.floor(i / cols) * (cellH + gap),
      w: cellW,
      h: cellH,
      rotation: 0,
    }))
  },
}

// ── Export all templates ──────────────────────────────────────────────────────

export const LAYOUT_TEMPLATES: LayoutTemplate[] = [
  gridClean,
  featureSmall,
  scattered,
  timeline,
  filmstrip,
]

/** Used until a screen lets people pick a layout. Fills the page at every photo count. */
export const DEFAULT_LAYOUT = scattered
