"use client"

import { useRef, useState, type ChangeEvent, type FormEvent } from "react"
import { useRouter } from "next/navigation"
import { ALLOWED_MEDIA_MIME_TYPES, isAllowedMediaFile, MAX_UPLOAD_BYTES } from "@/lib/mediaUploadRules"

const MAX_UPLOAD_MB = MAX_UPLOAD_BYTES / (1024 * 1024)

export function MediaUploadForm() {
  const router = useRouter()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [altText, setAltText] = useState("")
  const [file, setFile] = useState<File | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [uploading, setUploading] = useState(false)

  function onFileChange(event: ChangeEvent<HTMLInputElement>) {
    const selected = event.target.files?.[0] ?? null
    setError(null)

    if (!selected) {
      setFile(null)
      return
    }

    if (!isAllowedMediaFile(selected.type, selected.size)) {
      setFile(null)
      event.target.value = ""
      setError(`Choose a JPG, PNG, WebP or AVIF image up to ${MAX_UPLOAD_MB} MB.`)
      return
    }

    setFile(selected)
  }

  async function onSubmit(event: FormEvent) {
    event.preventDefault()
    if (!file) {
      setError("Choose a supported image first.")
      return
    }
    if (!altText.trim()) {
      setError("Meaningful alt text is required.")
      return
    }

    setUploading(true)
    setError(null)
    try {
      const formData = new FormData()
      formData.set("file", file)
      formData.set("altText", altText.trim())
      const response = await fetch("/api/media", { method: "POST", body: formData })

      if (!response.ok) {
        const data = await response.json().catch(() => null)
        setError(data?.error?.message ?? "Upload failed. Please try again.")
        return
      }

      setAltText("")
      setFile(null)
      if (fileInputRef.current) fileInputRef.current.value = ""
      router.refresh()
    } catch {
      setError("Upload failed because of a network error. Please try again.")
    } finally {
      setUploading(false)
    }
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-wrap items-end gap-3 rounded-card border border-admin-border bg-admin-surface p-4">
      <label className="flex min-w-[220px] flex-1 flex-col gap-1 text-caption text-admin-muted">
        Image file (JPG, PNG, WebP or AVIF, max {MAX_UPLOAD_MB} MB)
        <input
          ref={fileInputRef}
          type="file"
          accept={ALLOWED_MEDIA_MIME_TYPES.join(",")}
          onChange={onFileChange}
          disabled={uploading}
          required
          className="text-small text-white"
        />
      </label>
      <label className="flex min-w-[240px] flex-1 flex-col gap-1 text-caption text-admin-muted">
        Accessible image description
        <input
          value={altText}
          onChange={(event) => setAltText(event.target.value)}
          placeholder="Meaningful alt text (required)"
          maxLength={300}
          required
          disabled={uploading}
          className="rounded-md border border-admin-border bg-admin-bg px-3 py-2 text-small text-white placeholder:text-admin-muted"
        />
      </label>
      <button type="submit" disabled={uploading || !file || !altText.trim()} className="rounded-md bg-nexora-blue px-4 py-2 text-small font-semibold text-white disabled:opacity-60">
        {uploading ? "Uploading…" : "Upload"}
      </button>
      {error ? <p role="alert" className="w-full text-caption text-admin-danger">{error}</p> : null}
    </form>
  )
}
