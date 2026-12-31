import type { UploadedPhoto } from "@/types"
import type { LayoutTemplate, LayoutSlot } from "./scrapbook-layouts"

function loadImg(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.crossOrigin = "anonymous"
    img.onload = () => resolve(img)
    img.onerror = () => reject(new Error(`Failed to load: ${src.slice(0, 60)}`))
    img.src = src
  })
}

function drawCover(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  x: number, y: number, w: number, h: number
) {
  const ir = img.naturalWidth / img.naturalHeight
  const rr = w / h
  let sx = 0, sy = 0, sw = img.naturalWidth, sh = img.naturalHeight
  if (ir > rr) { sw = sh * rr; sx = (img.naturalWidth - sw) / 2 }
  else { sh = sw / rr; sy = (img.naturalHeight - sh) / 2 }
  ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h)
}

// ── Decorative elements ──────────────────────────────────────────────────────

function drawTapeStrip(ctx: CanvasRenderingContext2D, x: number, y: number, angle: number) {
  ctx.save()
  ctx.translate(x, y)
  ctx.rotate((angle * Math.PI) / 180)
  ctx.fillStyle = "rgba(255, 240, 200, 0.75)"
  ctx.fillRect(-32, -7, 64, 14)
  ctx.strokeStyle = "rgba(200, 180, 140, 0.25)"
  ctx.lineWidth = 0.5
  for (let i = -30; i < 30; i += 5) {
    ctx.beginPath(); ctx.moveTo(i, -6); ctx.lineTo(i + 2, 6); ctx.stroke()
  }
  ctx.restore()
}

function drawSticker(ctx: CanvasRenderingContext2D, emoji: string, x: number, y: number, size: number, angle: number) {
  ctx.save()
  ctx.translate(x, y)
  ctx.rotate((angle * Math.PI) / 180)
  ctx.font = `${size}px serif`
  ctx.textAlign = "center"
  ctx.textBaseline = "middle"
  ctx.fillText(emoji, 0, 0)
  ctx.restore()
}

function drawHandwrittenText(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, size: number, color: string, angle = 0) {
  ctx.save()
  ctx.translate(x, y)
  ctx.rotate((angle * Math.PI) / 180)
  ctx.font = `italic ${size}px Georgia, serif`
  ctx.fillStyle = color
  ctx.textAlign = "center"
  ctx.fillText(text, 0, 0)
  ctx.restore()
}

// ── Scrapbook styles ─────────────────────────────────────────────────────────

export interface ScrapbookStyle {
  id: string
  name: string
  bgColor: string
  paperColor: string
  accentColor: string
  textColor: string
  doodleColor: string
  stickers: string[]
  font: string
}

export const SCRAPBOOK_STYLES: ScrapbookStyle[] = [
  {
    id: "travel",
    name: "Travel Journal",
    bgColor: "#f5efe6",
    paperColor: "#fffdf5",
    accentColor: "#c49a6c",
    textColor: "#5c3a1e",
    doodleColor: "#8b6040",
    stickers: ["✈️", "🗺️", "📍", "🌅", "🏖️", "⛰️"],
    font: "Georgia, serif",
  },
  {
    id: "friends",
    name: "Friend Book",
    bgColor: "#fff0f5",
    paperColor: "#fff8fa",
    accentColor: "#ff69b4",
    textColor: "#8b2252",
    doodleColor: "#cc4488",
    stickers: ["💕", "🫶", "✨", "🌟", "😂", "🤳"],
    font: "'Arial Rounded MT Bold', Arial, sans-serif",
  },
  {
    id: "love",
    name: "Love Journal",
    bgColor: "#fff5f5",
    paperColor: "#fffafa",
    accentColor: "#e8384f",
    textColor: "#8b0000",
    doodleColor: "#cc2244",
    stickers: ["❤️", "💌", "🌹", "💑", "🥰", "💋"],
    font: "Georgia, serif",
  },
  {
    id: "collage",
    name: "Memory Collage",
    bgColor: "#f0f0ff",
    paperColor: "#f8f8ff",
    accentColor: "#6666cc",
    textColor: "#333366",
    doodleColor: "#4444aa",
    stickers: ["⭐", "🎨", "📸", "🎶", "🌈", "✨"],
    font: "Helvetica, Arial, sans-serif",
  },
]

// ── Main renderer ────────────────────────────────────────────────────────────

export async function drawScrapbookPage(
  canvas: HTMLCanvasElement,
  photos: UploadedPhoto[],
  style: ScrapbookStyle,
  layout: LayoutTemplate,
  title: string,
  pageIndex: number
): Promise<void> {
  const W = 1080
  const H = 1440
  canvas.width = W
  canvas.height = H
  const ctx = canvas.getContext("2d")!
  ctx.imageSmoothingEnabled = true
  ctx.imageSmoothingQuality = "high"

  // ── Background ──────────────────────────────────────────────────────────
  ctx.fillStyle = style.bgColor
  ctx.fillRect(0, 0, W, H)

  // Subtle paper texture dots
  ctx.fillStyle = `${style.accentColor}0d`
  for (let i = 0; i < 150; i++) {
    ctx.beginPath()
    ctx.arc(Math.random() * W, Math.random() * H, Math.random() * 2 + 0.5, 0, Math.PI * 2)
    ctx.fill()
  }

  // ── Title strip ─────────────────────────────────────────────────────────
  const titleH = 70
  ctx.fillStyle = style.paperColor
  ctx.fillRect(60, 35, W - 120, titleH)
  ctx.strokeStyle = style.accentColor + "33"
  ctx.lineWidth = 1
  ctx.strokeRect(60, 35, W - 120, titleH)
  drawHandwrittenText(ctx, title || "memories ✦", W / 2, 35 + titleH / 2 + 6, 26, style.textColor)

  // ── Photos ──────────────────────────────────────────────────────────────
  const count = Math.min(photos.length, layout.maxPhotos)
  const slots = layout.getSlots(W, H, count)

  for (let i = 0; i < count; i++) {
    const slot = slots[i]
    const img = await loadImg(photos[i].previewUrl)

    ctx.save()
    ctx.translate(slot.x + slot.w / 2, slot.y + slot.h / 2)
    ctx.rotate((slot.rotation * Math.PI) / 180)

    // White photo border (printed photo look)
    const border = 7
    ctx.fillStyle = style.paperColor
    ctx.shadowColor = "rgba(0,0,0,0.12)"
    ctx.shadowBlur = 10
    ctx.shadowOffsetX = 1
    ctx.shadowOffsetY = 3
    ctx.fillRect(-slot.w / 2 - border, -slot.h / 2 - border, slot.w + border * 2, slot.h + border * 2)
    ctx.shadowColor = "transparent"

    // Photo image
    ctx.beginPath()
    ctx.rect(-slot.w / 2, -slot.h / 2, slot.w, slot.h)
    ctx.clip()
    drawCover(ctx, img, -slot.w / 2, -slot.h / 2, slot.w, slot.h)
    ctx.restore()

    // Tape on alternating photos (not every single one)
    if (i % 2 === 0) {
      drawTapeStrip(ctx, slot.x + slot.w / 2, slot.y - 4, slot.rotation * 0.5)
    }
    if (i === count - 1 && count > 1) {
      drawTapeStrip(ctx, slot.x + slot.w / 2, slot.y + slot.h + 4, -slot.rotation * 0.3)
    }
  }

  // ── Stickers (placed in empty corners, not on photos) ───────────────────
  const stickerPositions = [
    { x: 50, y: H - 120 },
    { x: W - 50, y: 130 },
    { x: W - 60, y: H - 130 },
    { x: 55, y: 130 },
  ]
  for (let i = 0; i < Math.min(3, style.stickers.length); i++) {
    const pos = stickerPositions[i]
    drawSticker(ctx, style.stickers[i], pos.x, pos.y, 28, (i - 1) * 8)
  }

  // ── Bottom note ─────────────────────────────────────────────────────────
  const notes = [
    "this was the best day ever ♡",
    "never forget this feeling",
    "core memory unlocked ✦",
    "the good old days ☀",
    "forever in my heart",
    "the memories we made ♡",
  ]
  drawHandwrittenText(ctx, notes[pageIndex % notes.length], W / 2, H - 65, 17, style.accentColor, -1)

  // Page number
  drawHandwrittenText(ctx, `page ${pageIndex + 1}`, W - 90, H - 35, 13, style.accentColor + "88")
}
