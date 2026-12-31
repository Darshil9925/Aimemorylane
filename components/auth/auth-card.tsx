import Link from "next/link"
import { FREE_TIER } from "@/constants/config"
import { LoginForm } from "./login-form"

interface AuthCardProps {
  title: string
  description: string
  error?: boolean
  other: { text: string; label: string; href: string }
}

export function AuthCard({ title, description, error, other }: AuthCardProps) {
  return (
    <div className="w-full max-w-sm px-4 py-8">
      <div className="bg-white rounded-3xl shadow-xl p-8 space-y-6">
        <div className="text-center space-y-1">
          <Link href="/" aria-label="Memory Booth home" className="text-2xl">📸</Link>
          <h1 className="text-xl font-bold text-gray-900">{title}</h1>
          <p className="text-sm text-gray-400">{description}</p>
        </div>
        {error && (
          <p role="alert" className="text-center text-sm text-red-500">Sign-in didn&apos;t work. Please try again.</p>
        )}
        <LoginForm />
      </div>
      <p className="text-center text-sm text-gray-500 mt-6">
        {other.text}{" "}
        <Link href={other.href} className="font-semibold text-gray-900 hover:underline">{other.label}</Link>
      </p>
      <p className="text-center text-sm text-gray-500 mt-2">
        <Link href="/dashboard" className="underline hover:text-gray-900">Continue without an account</Link>
      </p>
      <p className="text-center text-xs text-gray-400 mt-4">
        {FREE_TIER.dailyProjects} free memories per day · No credit card required
      </p>
    </div>
  )
}
