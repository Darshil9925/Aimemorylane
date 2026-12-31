import type { Metadata } from "next"
import { Caveat, Figtree, Shrikhand } from "next/font/google"
import Link from "next/link"
import { Story } from "@/components/landing/cinematic/story"
import styles from "@/components/landing/cinematic/story.module.css"
import { FREE_TIER, PRICING } from "@/constants/config"

const display = Shrikhand({ weight: "400", subsets: ["latin"], variable: "--font-display" })
const body = Figtree({ subsets: ["latin"], variable: "--font-body" })
const hand = Caveat({ weight: "700", subsets: ["latin"], variable: "--font-hand" })

export const metadata: Metadata = {
  title: "AI Memory Booth: the story of one photo",
  description:
    "Scroll back from one photo to the strip, polaroid, scrapbook and memory pack it became. Make your own from your camera roll.",
}

const rupees = (amount: number) => `₹${amount.toLocaleString("en-IN")}`

export default function StoryPage() {
  return (
    <main className={`${styles.page} ${display.variable} ${body.variable} ${hand.variable}`}>
      <Story />
      <section className={styles.after}>
        <h2 className={styles.statement}>You already took the photos. Now give them somewhere to live.</h2>
        <ol className={styles.steps}>
          <li>
            <h3>Pick a few photos</h3>
            <p>Up to {FREE_TIER.maxPhotosPerUpload} at a time on the free plan, straight from your phone or laptop.</p>
          </li>
          <li>
            <h3>Choose what they become</h3>
            <p>A strip, a polaroid, a disposable print, a scrapbook page, or a memory pack.</p>
          </li>
          <li>
            <h3>Save it and send it</h3>
            <p>Download the finished piece and share it with the people who were there.</p>
          </li>
        </ol>
        <div className={styles.plans}>
          <div className={styles.plan}>
            <h3>Free</h3>
            <p className={styles.price}>{rupees(0)}</p>
            <ul>
              <li>{FREE_TIER.dailyProjects} memories a day</li>
              <li>Up to {FREE_TIER.maxPhotosPerUpload} photos per upload</li>
              <li>Small watermark on exports</li>
            </ul>
            <Link href="/dashboard" className={styles.button}>Upload your photos</Link>
          </div>
          <div className={styles.plan}>
            <h3>Premium</h3>
            <p className={styles.price}>{rupees(PRICING.monthly.amount)} a month</p>
            <ul>
              <li>Or {rupees(PRICING.yearly.amount)} a year</li>
              <li>Unlimited memories</li>
              <li>HD exports with no watermark</li>
            </ul>
            <Link href="/pricing" className={styles.button}>See Premium</Link>
          </div>
        </div>
        <footer className={styles.footer}>
          <span>AI Memory Booth</span>
          <Link href="/pricing">Pricing</Link>
          <Link href="/privacy">Privacy</Link>
          <Link href="/terms">Terms</Link>
          <Link href="/login">Sign in</Link>
        </footer>
      </section>
    </main>
  )
}
