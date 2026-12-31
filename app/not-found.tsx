import Link from "next/link"

export const metadata = { title: "Page not found — AI Memory Booth" }

export default function NotFound() {
  return (
    <main className="flex-1 flex flex-col items-center justify-center gap-4 px-6 py-24 text-center">
      <p className="text-4xl">📭</p>
      <h1 className="text-2xl font-bold">We couldn&apos;t find that page</h1>
      <p className="text-sm text-gray-500">The link may be old, or the memory may belong to another account.</p>
      <div className="flex gap-3 mt-2">
        <Link href="/dashboard" className="px-5 py-2.5 rounded-2xl bg-gray-900 text-white text-sm font-semibold hover:bg-gray-800 transition-colors">
          Make a memory
        </Link>
        <Link href="/" className="px-5 py-2.5 rounded-2xl border border-gray-200 text-sm font-semibold hover:bg-gray-50 transition-colors">
          Go home
        </Link>
      </div>
    </main>
  )
}
