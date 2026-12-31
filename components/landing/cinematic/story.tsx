"use client"

import Link from "next/link"
import { useEffect, useRef } from "react"
import { createArt, FOCUS } from "./art"
import { clamp, depth, LAST, leaves, settled, smooth, TRACK, view } from "./camera"
import styles from "./story.module.css"

const CAPTIONS: { line: string; text: string; ink?: boolean; low?: boolean }[] = [
  { line: "Memory Booth", text: "Turn your camera roll into photobooth strips, polaroids, disposable prints, scrapbook pages and memory packs." },
  { line: "The Strip", text: "Take one step back. It was one frame of four, still warm from the booth." },
  { line: "The Polaroid", text: "Back again. Someone hung it up and wrote on the white part.", low: true },
  { line: "The Disposable", text: "Flash on, date in the corner. Nobody checked how it looked.", ink: true },
  { line: "The Scrapbook", text: "Taped down next to the ticket stub, so the whole night stays together.", ink: true },
  { line: "The Memory Pack", text: "Strip, prints and pages, all made from the same handful of photos." },
  { line: "Your Turn", text: "It started as one photo in a camera roll. Yours has more of them." },
]

export function Story() {
  const track = useRef<HTMLElement>(null)
  const screen = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const front = useRef<HTMLCanvasElement>(null)
  const back = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const trackEl = track.current!, screenEl = screen.current!, el = canvas.current!
    const c = el.getContext("2d")!
    const captions = [...screenEl.querySelectorAll<HTMLElement>("[data-caption]")]
    const lines = captions.map((n) => n.querySelector<HTMLElement>("[data-line]")!)
    const texts = captions.map((n) => n.querySelector<HTMLElement>("[data-text]")!)
    const reduce = matchMedia("(prefers-reduced-motion: reduce)")
    const css = getComputedStyle(screenEl)
    const handFont = css.getPropertyValue("--font-hand").trim() || "cursive"
    const bodyFont = css.fontFamily

    let art: ReturnType<typeof createArt> | null = null
    let w = 0, h = 0, dpr = 1, s = -1, last = 0, frame = 0, dirty = true, gone = false
    const boxes = [6, 1, 4].map((point, i) => ({ point, from: point, moved: -1e4, next: 1400 + i * 700 }))

    function resize() {
      w = screenEl.clientWidth
      h = screenEl.clientHeight
      dpr = Math.min(devicePixelRatio || 1, 2)
      el.width = Math.round(w * dpr)
      el.height = Math.round(h * dpr)
      // Each big line fills the width, up to a limit that keeps it clear of the picture.
      lines.forEach((line) => {
        line.style.fontSize = ""
        if (w <= 760) {
          // Phones wrap the line, so only shrink it when a single word is too wide.
          const fit = line.clientWidth / line.scrollWidth
          if (fit < 1) line.style.fontSize = `${w * 0.18 * fit * 0.96}px`
          return
        }
        line.style.fontSize = "100px"
        const room = line.parentElement!.clientWidth
        line.style.fontSize = `${Math.min((room / line.scrollWidth) * 93, w * 0.125, h * 0.225)}px`
      })
      dirty = true
    }

    function focusBoxes(now: number, alpha: number) {
      for (const b of boxes) {
        if (!reduce.matches && now > b.next) {
          const free = FOCUS.map((_, i) => i).filter((i) => boxes.every((o) => o.point !== i))
          b.from = b.point
          b.point = free[Math.floor(Math.random() * free.length)]
          b.moved = now
          b.next = now + 1500 + Math.random() * 1700
        }
        const t = 1 - (1 - clamp((now - b.moved) / 420)) ** 3
        const [x0, y0, z0] = FOCUS[b.from], [x1, y1, z1, label] = FOCUS[b.point]
        const x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t, z = (z0 + (z1 - z0) * t) / 2
        const arm = Math.min(26, z * 0.45)
        c.globalAlpha = alpha
        c.strokeStyle = c.fillStyle = "#ffd75e"
        c.lineWidth = 3.2
        c.lineCap = "butt"
        c.beginPath()
        for (const [i, j] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
          c.moveTo(x + i * z, y + j * (z - arm))
          c.lineTo(x + i * z, y + j * z)
          c.lineTo(x + i * (z - arm), y + j * z)
        }
        c.stroke()
        if (t > 0.9) {
          c.font = `600 21px ${bodyFont}`
          c.textAlign = "left"
          c.fillText(label, x - z, y - z - 11)
        }
      }
      c.globalAlpha = 1
    }

    function paint(now: number) {
      if (!art) return
      const p = depth(s)
      const v = view(p, w, h)
      const k = v.k * dpr
      c.setTransform(1, 0, 0, 1, el.width / 2, el.height / 2)
      c.scale(k, k)
      c.rotate(-v.r)
      c.translate(-v.x, -v.y)
      art.scene(c, v.outer, 2000 * k)
      if (v.outer === 0) focusBoxes(now, 1 - clamp(s / 0.3))
    }

    function captionsAt() {
      let ink = false
      captions.forEach((node, n) => {
        const into = n === 0 ? 1 : clamp((s - settled(n) + 0.3) / 0.36)
        const out = n === LAST ? 0 : clamp((s - leaves(n) + 0.02) / (n === 0 ? 0.4 : 0.24))
        const shown = into > 0 && out < 1
        node.style.visibility = shown ? "visible" : "hidden"
        if (!shown) return
        const rise = 1 - (1 - into) ** 3
        const y = out > 0 ? out * out * 112 : (1 - rise) * 112
        lines[n].style.transform = `translateY(${y}%)`
        texts[n].style.opacity = String(Math.min(into, 1 - smooth(out * 1.3)))
        if (CAPTIONS[n].ink && into > 0.2 && out < 0.9) ink = true
      })
      screenEl.dataset.ink = String(ink)
    }

    function piles() {
      const away = trackEl.getBoundingClientRect().bottom / h
      if (away > 1.6 || reduce.matches) return
      front.current!.style.transform = `translate(-50%, ${-50 + away * 9}%)`
      back.current!.style.transform = `translate(-50%, ${-74 + away * 30}%) scaleX(-1)`
    }

    function tick(now: number) {
      if (gone) return
      frame = requestAnimationFrame(tick)
      const dt = Math.min(64, now - last)
      last = now
      const box = trackEl.getBoundingClientRect()
      const goal = clamp(-box.top / (box.height - h)) * (TRACK - 1)
      const before = s
      if (s < 0 || reduce.matches) s = goal
      else s += (goal - s) * (1 - Math.exp(-dt / 120))
      if (Math.abs(goal - s) < 0.0004) s = goal
      piles()
      if (box.bottom < 0) return
      const hopping = s < 0.3 && !reduce.matches
      if (s === before && !dirty && !hopping) return
      dirty = false
      paint(now)
      captionsAt()
    }

    const observer = new ResizeObserver(resize)
    observer.observe(screenEl)
    resize()
    // The handwriting is drawn into the pictures, so wait for the font before making them.
    Promise.allSettled([document.fonts.load(`700 60px ${handFont}`), document.fonts.ready]).then(() => {
      if (gone) return
      art = createArt(handFont)
      art.pile(front.current!, 31)
      art.pile(back.current!, 77)
      resize()
      screenEl.dataset.ready = "true"
    })
    frame = requestAnimationFrame(tick)
    return () => {
      gone = true
      cancelAnimationFrame(frame)
      observer.disconnect()
    }
  }, [])

  return (
    <>
      <section ref={track} className={styles.track} style={{ height: `${TRACK * 100}svh` }} aria-label="The story of one photo">
        <div ref={screen} className={styles.screen}>
          <canvas
            ref={canvas}
            className={styles.canvas}
            role="img"
            aria-label="A sunset photo of four friends. Scrolling pulls back to show it inside a photobooth strip, a polaroid, a disposable print, a scrapbook and a memory pack, and finally as one photo in a phone's camera roll."
          />
          <header className={styles.header}>
            <Link href="/" className={styles.mark}>memory booth</Link>
            <nav className={styles.nav}>
              <Link href="/login">Sign in</Link>
              <Link href="/signup">Start free</Link>
            </nav>
          </header>
          {CAPTIONS.map(({ line, text, low }, n) => {
            const Line = n === 0 ? "h1" : "h2"
            return (
              <div key={line} data-caption className={styles.caption} style={n ? { visibility: "hidden" } : undefined}>
                <div data-text className={low ? `${styles.text} ${styles.low}` : styles.text}>
                  <p>{text}</p>
                  {n === LAST && <Link href="/dashboard" className={styles.button}>Upload your photos</Link>}
                </div>
                <div className={styles.clip}>
                  <Line data-line className={styles.line}>{line}</Line>
                </div>
              </div>
            )
          })}
        </div>
      </section>
      <div className={styles.piles} aria-hidden>
        <canvas ref={back} className={styles.back} />
        <canvas ref={front} className={styles.front} />
      </div>
    </>
  )
}
