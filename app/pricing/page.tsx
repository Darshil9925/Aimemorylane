import type { Metadata } from "next"
import { Header } from "@/components/layout/header"
import { Footer } from "@/components/layout/footer"
import { Pricing } from "@/components/landing/pricing"

export const metadata: Metadata = { title: "Pricing — AI Memory Booth" }

export default function PricingPage() {
  return (
    <>
      <Header />
      <main className="flex-1 pt-12">
        <Pricing />
      </main>
      <Footer />
    </>
  )
}
