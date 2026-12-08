"use client"

import React, { useRef, useState } from "react"
import { UseFormReturn, useWatch } from "react-hook-form"
import { AnnouncementFormValues } from "@/lib/validations"
import { compressPosterImage, isSafePosterSrc } from "@/lib/image-utils"
import { Course } from "@/types"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { ImagePlus, X, Pin } from "lucide-react"
import { toast } from "sonner"

interface AnnouncementFormFieldsProps {
  form: UseFormReturn<AnnouncementFormValues>
  courses: Course[]
}

export function AnnouncementFormFields({ form, courses }: AnnouncementFormFieldsProps) {
  const {
    register,
    control,
    setValue,
    formState: { errors },
  } = form

  const selectedCategory = useWatch({ control, name: "category_type" })
  const posterUrl = useWatch({ control, name: "poster_url" })
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [isProcessingPoster, setIsProcessingPoster] = useState(false)

  const categories = [
    { id: "ACADEMIC", label: "Akademik" },
    { id: "CAMPUS_NEWS", label: "Berita" },
    { id: "COMPETITION", label: "Lomba" },
  ] as const

  const handlePosterFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ""
    if (!file) return

    setIsProcessingPoster(true)
    try {
      const compressedDataUrl = await compressPosterImage(file)
      setValue("poster_url", compressedDataUrl, { shouldValidate: true, shouldDirty: true })
      toast.success("Gambar pengumuman siap dilampirkan")
    } catch (err) {
      const message = err instanceof Error ? err.message : "Gagal memproses gambar"
      toast.error(message)
    } finally {
      setIsProcessingPoster(false)
    }
  }

  const handleClearPoster = () => {
    setValue("poster_url", "", { shouldValidate: true, shouldDirty: true })
  }

  const showPosterField = true
  const posterLabel =
    selectedCategory === "COMPETITION"
      ? "Poster Perlombaan (Opsional)"
      : selectedCategory === "ACADEMIC"
      ? "Gambar / Foto Pengumuman (Opsional, misal Jadwal UTS)"
      : "Poster / Gambar Info (Opsional)"
  const hasValidPosterPreview = isSafePosterSrc(posterUrl)

  return (
    <div className="space-y-4">
      <div className="space-y-1.5">
        <span id="ann-category-label" className="font-label text-xs font-semibold text-[#231A14] block">
          Kategori Info <span className="text-[#BA1A1A]">*</span>
        </span>
        <div role="group" aria-labelledby="ann-category-label" className="grid grid-cols-3 gap-1.5 p-1.5 bg-[#FFF1E9] rounded-full">
          {categories.map((c) => {
            const isSelected = selectedCategory === c.id
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => setValue("category_type", c.id)}
                className={`min-h-[44px] rounded-full font-label text-xs font-semibold transition-colors active:scale-[0.97] cursor-pointer ${
                  isSelected
                    ? "bg-[#231A14] text-white"
                    : "text-[#554337] hover:text-[#231A14]"
                }`}
              >
                {c.label}
              </button>
            )
          })}
        </div>
        {errors.category_type && (
          <p className="text-xs text-[#BA1A1A]">{errors.category_type.message}</p>
        )}
      </div>

      {selectedCategory === "ACADEMIC" && (
        <div className="space-y-1.5">
          <label htmlFor="ann-course" className="font-label text-xs font-semibold text-[#231A14] block">
            Terkait Mata Kuliah (Opsional)
          </label>
          <select
            id="ann-course"
            {...register("course_id")}
            className="w-full h-11 px-3.5 rounded-[16px] bg-[#FFF1E9] border border-[#DBC2B1] font-label text-sm sm:text-xs font-semibold text-[#231A14] focus:outline-none focus:border-[#8F4A00]"
          >
            <option value="">Pengumuman Umum (Bukan Matkul Tertentu)</option>
            {courses.map((c) => (
              <option key={c.id} value={c.id}>
                {c.code}: {c.name}
              </option>
            ))}
          </select>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="sm:col-span-2 space-y-1.5">
          <label htmlFor="ann-title" className="font-label text-xs font-semibold text-[#231A14] block">
            Judul Informasi <span className="text-[#BA1A1A]">*</span>
          </label>
          <Input
            id="ann-title"
            placeholder="Contoh: Perubahan Ruangan Kuliah Kamis"
            {...register("title")}
            className="h-11 px-3.5 rounded-[16px] bg-[#FFF1E9] border-[#DBC2B1] text-base sm:text-xs text-[#231A14] focus-visible:border-[#8F4A00] focus-visible:ring-0"
          />
          {errors.title && (
            <p className="text-xs text-[#BA1A1A]">{errors.title.message}</p>
          )}
        </div>

        <div className="space-y-1.5">
          <label htmlFor="ann-event-date" className="font-label text-xs font-semibold text-[#231A14] block">
            Tanggal Acara / Info
          </label>
          <Input
            id="ann-event-date"
            type="date"
            {...register("event_date")}
            className="h-11 px-3.5 rounded-[16px] bg-[#FFF1E9] border-[#DBC2B1] text-base sm:text-xs text-[#231A14] focus-visible:border-[#8F4A00] focus-visible:ring-0"
          />
          {errors.event_date && (
            <p className="text-xs text-[#BA1A1A]">{errors.event_date.message}</p>
          )}
        </div>
      </div>

      <div className="space-y-1.5">
        <label htmlFor="ann-content" className="font-label text-xs font-semibold text-[#231A14] block">
          Isi Ringkas Informasi <span className="text-[#BA1A1A]">*</span>
        </label>
        <Textarea
          id="ann-content"
          rows={3}
          placeholder="Tuliskan detail pengumuman yang jelas dan ringkas..."
          {...register("content")}
          className="px-3.5 py-2.5 rounded-[16px] bg-[#FFF1E9] border-[#DBC2B1] text-base sm:text-xs text-[#231A14] resize-none focus-visible:border-[#8F4A00] focus-visible:ring-0"
        />
        {errors.content && (
          <p className="text-xs text-[#BA1A1A]">{errors.content.message}</p>
        )}
      </div>

      {showPosterField && (
        <div className="space-y-2.5 rounded-[20px] bg-[#FFEDE3]/70 border-2 border-dashed border-[#DBC2B1] p-4">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="ann-poster-url" className="font-label text-xs font-semibold text-[#2F1400]">
              {posterLabel}
            </label>
            <span className="font-mono text-[11px] font-medium text-[#554337]">PNG / JPG / WebP</span>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp"
            onChange={handlePosterFileChange}
            className="hidden"
          />

          {hasValidPosterPreview && posterUrl && (
            <div className="relative rounded-[16px] overflow-hidden border border-[#DBC2B1] bg-white">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={posterUrl}
                alt="Preview poster perlombaan"
                className="w-full max-h-48 object-contain mx-auto bg-[#FFF8F5]"
              />
              <button
                type="button"
                onClick={handleClearPoster}
                aria-label="Hapus poster"
                title="Hapus poster"
                className="absolute top-1.5 right-1.5 w-11 h-11 rounded-full bg-[#231A14]/85 hover:bg-[#BA1A1A] text-white flex items-center justify-center transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
            <button
              type="button"
              disabled={isProcessingPoster}
              onClick={() => fileInputRef.current?.click()}
              className="min-h-[44px] px-4 rounded-full bg-[#231A14] hover:bg-[#8F4A00] text-white font-label text-xs font-semibold inline-flex items-center justify-center gap-1.5 shrink-0 transition-colors cursor-pointer disabled:opacity-60"
            >
              <ImagePlus className="w-4 h-4" strokeWidth={2} />
              <span>{isProcessingPoster ? "Memproses..." : posterUrl ? "Ganti File" : "Upload Poster"}</span>
            </button>

            <Input
              id="ann-poster-url"
              type="url"
              inputMode="url"
              autoCapitalize="none"
              autoCorrect="off"
              placeholder="atau tempel link gambar (https://...)"
              value={posterUrl?.startsWith("data:") ? "" : posterUrl || ""}
              onChange={(e) => setValue("poster_url", e.target.value, { shouldValidate: true })}
              className="h-11 px-3.5 rounded-[16px] bg-white border-[#DBC2B1] text-base sm:text-xs text-[#231A14] focus-visible:border-[#8F4A00] focus-visible:ring-0"
            />
          </div>

          {errors.poster_url && (
            <p className="text-xs text-[#BA1A1A]">{errors.poster_url.message}</p>
          )}
        </div>
      )}

      <div className="space-y-1.5">
        <label htmlFor="ann-source-url" className="font-label text-xs font-semibold text-[#231A14] block">
          Tautan Sumber Resmi (Opsional)
        </label>
        <Input
          id="ann-source-url"
          type="url"
          inputMode="url"
          autoCapitalize="none"
          autoCorrect="off"
          placeholder="https://instagram.com/p/... atau website lomba"
          {...register("source_url")}
          className="h-11 px-3.5 rounded-[16px] bg-[#FFF1E9] border-[#DBC2B1] text-base sm:text-xs text-[#231A14] focus-visible:border-[#8F4A00] focus-visible:ring-0"
        />
        {errors.source_url && (
          <p className="text-xs text-[#BA1A1A]">{errors.source_url.message}</p>
        )}
      </div>

      <label
        htmlFor="is_pinned"
        className="rounded-[20px] bg-[#FFF1E9] hover:bg-[#FFEDE3] border border-[#DBC2B1] p-4 flex items-start justify-between gap-3 cursor-pointer transition-colors"
      >
        <div className="space-y-0.5">
          <div className="flex items-center gap-1.5">
            <Pin className="w-3.5 h-3.5 text-[#8F4A00]" strokeWidth={2} />
            <span className="font-label text-xs font-semibold text-[#231A14]">
              Sematkan di Paling Atas (Pin)
            </span>
          </div>
          <p className="font-body text-xs text-[#554337] leading-relaxed">
            Aktifkan agar pengumuman penting selalu tampil di urutan teratas feed Info &amp; Kampus.
          </p>
        </div>
        <input
          id="is_pinned"
          type="checkbox"
          {...register("is_pinned")}
          className="w-5 h-5 rounded-md accent-[#8F4A00] cursor-pointer mt-0.5 shrink-0"
        />
      </label>
    </div>
  )
}
