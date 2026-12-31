"use client"

import { useState } from "react"
import Link from "next/link"
import { saveAllPhotos, saveSinglePhoto } from "@/lib/utils/download"

interface ProjectViewProps {
  title: string
  detail: string
  mode: string
  images: { id: string; url: string; filename: string }[]
}

/** Saved images are either data URLs or cloud storage links; the download helpers need data URLs. */
async function toDataUrl(url: string): Promise<string> {
  if (url.startsWith("data:")) return url
  const res = await fetch(url)
  if (!res.ok) throw new Error(`Image request failed: ${res.status}`)
  const blob = await res.blob()
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result as string)
    reader.onerror = () => reject(reader.error)
    reader.readAsDataURL(blob)
  })
}

export function ProjectView({ title, detail, mode, images }: ProjectViewProps) {
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState(false)

  const save = async (chosen: ProjectViewProps["images"]) => {
    setIsSaving(true)
    setError(false)
    try {
      const files = await Promise.all(
        chosen.map(async ({ url, filename }) => ({ dataUrl: await toDataUrl(url), filename }))
      )
      if (files.length === 1) await saveSinglePhoto(files[0].dataUrl, files[0].filename)
      else await saveAllPhotos(files, title, `${mode}.zip`)
    } catch {
      setError(true)
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div className="space-y-6">
      <Link href="/dashboard" className="text-sm text-gray-500 hover:text-gray-900 transition-colors">← All memories</Link>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{title}</h1>
          <p className="text-sm text-gray-400 mt-1">{detail}</p>
        </div>
        {images.length > 1 && (
          <button
            onClick={() => save(images)}
            disabled={isSaving}
            className="px-5 py-2.5 rounded-2xl bg-gray-900 text-white text-sm font-semibold hover:bg-gray-800 disabled:opacity-50 transition-colors"
          >
            {isSaving ? "Saving…" : "Download all"}
          </button>
        )}
      </div>
      {error && <p role="alert" className="text-sm text-red-500">That download didn&apos;t work. Please try again.</p>}
      {images.length === 0 ? (
        <p className="text-sm text-gray-500">No images were saved with this memory.</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {images.map((image, i) => (
            <figure key={image.id} className="flex flex-col rounded-2xl border border-gray-200 bg-white p-3">
              {/* eslint-disable-next-line @next/next/no-img-element -- may be a data URL or any storage host */}
              <img src={image.url} alt={`${title}, image ${i + 1}`} className="w-full max-h-[70vh] object-contain my-auto" />
              <button
                onClick={() => save([image])}
                disabled={isSaving}
                className="mt-3 py-2 rounded-xl border border-gray-200 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 transition-colors"
              >
                Download
              </button>
            </figure>
          ))}
        </div>
      )}
    </div>
  )
}
