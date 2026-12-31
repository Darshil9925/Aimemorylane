import { AuthCard } from "@/components/auth/auth-card"

export const metadata = { title: "Sign in — AI Memory Booth" }

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ error?: string | string[] }> }) {
  const { error } = await searchParams
  return (
    <AuthCard
      title="Welcome to Memory Booth"
      description="Sign in to save your memories"
      error={Boolean(error)}
      other={{ text: "New here?", label: "Create an account", href: "/signup" }}
    />
  )
}
