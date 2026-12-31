import { Header } from "./header"
import { Footer } from "./footer"

interface LegalPageProps {
  title: string
  sections: { id?: string; heading: string; body: string[] }[]
}

export function LegalPage({ title, sections }: LegalPageProps) {
  return (
    <>
      <Header />
      <main className="flex-1 w-full max-w-2xl mx-auto px-6 pt-32 pb-24">
        <h1 className="text-4xl font-bold tracking-tight mb-6">{title}</h1>
        {/* Remove this note once the text has been reviewed. */}
        <p className="mb-12 px-4 py-3 rounded-2xl bg-amber-50 border border-amber-200 text-sm text-amber-900">
          Draft. This page is still being reviewed and may change.
        </p>
        <div className="space-y-10">
          {sections.map(({ id, heading, body }) => (
            <section key={heading} id={id} className="scroll-mt-24 space-y-3">
              <h2 className="text-lg font-semibold">{heading}</h2>
              {body.map((text) => (
                <p key={text} className="text-gray-600 leading-relaxed">{text}</p>
              ))}
            </section>
          ))}
        </div>
      </main>
      <Footer />
    </>
  )
}
