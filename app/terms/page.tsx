import type { Metadata } from "next"
import { LegalPage } from "@/components/layout/legal-page"
import { FREE_TIER } from "@/constants/config"

export const metadata: Metadata = { title: "Terms of Service — AI Memory Booth" }

export default function TermsPage() {
  return (
    <LegalPage
      title="Terms of Service"
      sections={[
        {
          heading: "Using Memory Booth",
          body: [
            "Memory Booth turns photos you choose into strips, polaroids, prints, scrapbook pages and memory packs.",
            `The free plan includes ${FREE_TIER.dailyProjects} memories a day.`,
          ],
        },
        {
          heading: "Your photos",
          body: [
            "Your photos and the memories you make from them stay yours.",
            "Only use photos you have the right to use, and be considerate of the people in them.",
          ],
        },
        {
          heading: "AI suggestions",
          body: ["Captions and stories written by AI can be wrong. Check them before you share."],
        },
        {
          heading: "Keep your own copies",
          body: ["Download anything you want to keep. We can't promise that saved memories will always be available."],
        },
      ]}
    />
  )
}
