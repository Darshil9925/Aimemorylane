import type { Metadata } from "next"
import { LegalPage } from "@/components/layout/legal-page"

export const metadata: Metadata = { title: "Privacy Policy — AI Memory Booth" }

export default function PrivacyPage() {
  return (
    <LegalPage
      title="Privacy Policy"
      sections={[
        {
          heading: "Your photos",
          body: [
            "Strips, polaroids, prints and scrapbook pages are made in your browser. We don't store the original photos you pick.",
            "If you use AI captions or a Memory Pack, smaller copies of your photos are sent through our server to our AI provider, Anthropic, so it can describe them and suggest text.",
          ],
        },
        {
          heading: "If you sign in",
          body: [
            "We keep your email address, plus your name and profile picture if you sign in with Google.",
            "When you create a memory while signed in, we save the finished images with details such as the title, style and photo count. For a Memory Pack, we also save the AI's descriptions and story.",
            "Saved images are kept in online storage. Anyone who has an image's direct link may be able to open it.",
          ],
        },
        {
          heading: "Daily limits",
          body: ["To count free memories, we use your account or a guest ID, together with a scrambled form of your IP address."],
        },
        {
          id: "cookies",
          heading: "Cookies",
          body: [
            "We set a guest cookie that lasts up to a year and is used to count your free memories. If you sign in, we also use cookies to keep you signed in.",
          ],
        },
      ]}
    />
  )
}
