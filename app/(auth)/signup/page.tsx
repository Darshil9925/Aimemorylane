import { AuthCard } from "@/components/auth/auth-card"

export const metadata = { title: "Create your account — AI Memory Booth" }

// Google and email links create the account on first use, so this shares the sign-in form.
export default function SignupPage() {
  return (
    <AuthCard
      title="Create your account"
      description="Save your memories and come back to them"
      other={{ text: "Already have an account?", label: "Sign in", href: "/login" }}
    />
  )
}
