import Link from "next/link"
import { notFound } from "next/navigation"
import { auth } from "@/auth"
import { ProjectView } from "@/components/dashboard/project-view"
import { EmptyState } from "@/components/shared/empty-state"
import { getOwnedProject } from "@/lib/db/queries"

export const metadata = { title: "Your memory — AI Memory Booth" }

export default async function ProjectPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const session = await auth()

  if (!session?.user?.email) {
    return (
      <EmptyState
        icon="🔒"
        title="Sign in to see this memory"
        action={
          <Link href="/login" className="px-5 py-2.5 rounded-2xl bg-gray-900 text-white text-sm font-semibold hover:bg-gray-800 transition-colors">
            Sign in
          </Link>
        }
      />
    )
  }

  const project = await getOwnedProject(id, session.user.email)
  if (!project) notFound()

  const date = project.createdAt.toLocaleDateString("en-IN", { dateStyle: "long", timeZone: "Asia/Kolkata" })
  // Numeric sort, so image 10 comes after image 9
  const images = project.assets.toSorted((a, b) =>
    (a.filename ?? "").localeCompare(b.filename ?? "", "en", { numeric: true })
  )
  return (
    <ProjectView
      title={project.title || "Untitled memory"}
      detail={`${project.photoCount} photo${project.photoCount === 1 ? "" : "s"} · ${date}`}
      mode={project.mode}
      images={images.map((a, i) => ({ id: a.id, url: a.url, filename: a.filename ?? `${project.mode}-${i + 1}.png` }))}
    />
  )
}
