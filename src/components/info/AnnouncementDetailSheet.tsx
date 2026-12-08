"use client"

import React, { useState } from "react"
import { Announcement } from "@/types"
import { formatIndonesianDate } from "@/lib/date-utils"
import { isSafePosterSrc } from "@/lib/image-utils"
import {
  buildAnnouncementWhatsAppText,
  getAnnouncementCategoryMeta,
  isSafeHttpUrl,
} from "@/lib/announcement-utils"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet"
import { ImageLightbox } from "@/components/ui/image-lightbox"
import { Button } from "@/components/ui/button"
import { toast } from "sonner"
import { Calendar, Check, ExternalLink, Maximize2, Share2, Pin } from "lucide-react"
import { usePortalStore } from "@/lib/portal-store"

interface AnnouncementDetailSheetProps {
  announcement: Announcement | null
  onClose: () => void
}

export function AnnouncementDetailSheet({
  announcement,
  onClose,
}: AnnouncementDetailSheetProps) {
  const { userRole, togglePinAnnouncement } = usePortalStore()
  const [copied, setCopied] = useState(false)
  const [isPinning, setIsPinning] = useState(false)
  const [isPosterZoomOpen, setIsPosterZoomOpen] = useState(false)
  const [failedPosterUrl, setFailedPosterUrl] = useState<string | null>(null)

  if (!announcement) return null

  const categoryMeta = getAnnouncementCategoryMeta(announcement.category_type)
  const formattedDate = formatIndonesianDate(announcement.event_date || announcement.created_at, {
    showDayName: true,
    showYear: true,
  })

  const rawPoster = announcement.poster_url
  const posterSrc =
    rawPoster && rawPoster !== failedPosterUrl && isSafePosterSrc(rawPoster)
      ? rawPoster
      : null

  const safeSourceUrl = isSafeHttpUrl(announcement.source_url)
    ? announcement.source_url
    : null

  const handleCopyWhatsApp = async () => {
    try {
      await navigator.clipboard.writeText(buildAnnouncementWhatsAppText(announcement))
      setCopied(true)
      toast.success("Info berhasil disalin untuk WhatsApp!")
      setTimeout(() => setCopied(false), 2000)
    } catch {
      toast.error("Gagal menyalin otomatis. Silakan salin info secara manual.")
    }
  }

  return (
    <>
      <Sheet open={!!announcement} onOpenChange={(open) => !open && onClose()}>
        <SheetContent
          side="bottom"
          className="w-full sm:max-w-lg mx-auto rounded-t-[32px] sm:rounded-[32px] sm:mb-4 p-6 pb-[calc(1.5rem+env(safe-area-inset-bottom,0px))] max-h-[90dvh] overflow-y-auto overscroll-contain bg-white border border-[#DBC2B1] shadow-lg"
        >
          <SheetHeader className="text-left space-y-2.5">
            <div className="flex items-center gap-2 flex-wrap">
              {announcement.is_pinned && (
                <span className="font-label text-xs font-semibold px-3 py-1 rounded-full bg-[#231A14] text-white inline-flex items-center gap-1">
                  <Pin className="w-3 h-3 fill-white" /> Dipin
                </span>
              )}
              <span
                className={`font-label text-xs font-semibold px-3 py-1 rounded-full ${categoryMeta.bgClass} ${categoryMeta.textColor}`}
              >
                {categoryMeta.label}
              </span>
              {announcement.course && (
                <span className="font-label text-xs font-semibold bg-[#FFF1E9] text-[#8F4A00] px-3 py-1 rounded-full">
                  {announcement.course.code} • {announcement.course.name}
                </span>
              )}
            </div>

            <SheetTitle className="font-headline text-xl font-bold text-[#231A14] leading-snug">
              {announcement.title}
            </SheetTitle>
            <SheetDescription className="sr-only">
              Detail lengkap pengumuman dan informasi kelas
            </SheetDescription>
          </SheetHeader>

          <div className="mt-4 bg-[#FFF1E9] border border-[#DBC2B1] rounded-[20px] p-4 flex items-center gap-3 text-xs">
            <div className="w-9 h-9 rounded-full bg-white flex items-center justify-center text-[#8F4A00] shrink-0">
              <Calendar className="w-4 h-4" strokeWidth={1.75} />
            </div>
            <div>
              <p className="font-body text-[11px] text-[#554337]">
                {announcement.event_date ? "Tanggal Agenda" : "Dipublikasikan"}
              </p>
              <p className="font-title font-semibold text-[#231A14] text-xs leading-tight" suppressHydrationWarning>
                {formattedDate}
              </p>
            </div>
          </div>

          {posterSrc && (
            <div className="mt-4 space-y-2">
              <button
                type="button"
                onClick={() => setIsPosterZoomOpen(true)}
                aria-label={`Perbesar poster ${announcement.title}`}
                className="relative w-full rounded-[20px] overflow-hidden border border-[#DBC2B1] bg-[#FFF8F5] cursor-pointer active:scale-[0.99] transition-transform block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8F4A00]"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={posterSrc}
                  alt={`Poster ${announcement.title}`}
                  onError={() => setFailedPosterUrl(rawPoster || null)}
                  className="w-full max-h-72 object-contain mx-auto bg-[#FFF8F5]"
                />
                <span className="absolute bottom-2.5 right-2.5 inline-flex items-center gap-1 rounded-full bg-[#231A14]/90 text-white font-label text-[11px] font-semibold px-3 py-1">
                  <Maximize2 className="w-3 h-3" strokeWidth={2} />
                  <span>Perbesar Poster</span>
                </span>
              </button>
            </div>
          )}

          <div className="mt-5 space-y-2">
            <h3 className="font-label text-xs font-semibold text-[#554337]">
              Rincian Informasi
            </h3>
            <div className="bg-[#FFF8F5] rounded-[20px] p-4 border border-[#DBC2B1]/80">
              <p className="font-body text-xs sm:text-sm text-[#231A14] leading-relaxed whitespace-pre-line">
                {announcement.content}
              </p>
            </div>
          </div>

          <div className="mt-6 space-y-2.5 pt-3 border-t border-[#DBC2B1]">
            {(userRole === "pj" || userRole === "ketua_kelas") && (
              <Button
                type="button"
                variant="outline"
                disabled={isPinning}
                onClick={async () => {
                  setIsPinning(true)
                  try {
                    await togglePinAnnouncement(announcement.id)
                    onClose()
                  } finally {
                    setIsPinning(false)
                  }
                }}
                className="w-full min-h-[44px] rounded-full border-[#231A14] bg-white text-[#231A14] hover:bg-[#FFF1E9] font-label font-semibold text-xs sm:text-sm flex items-center justify-center gap-2 active:scale-[0.98] cursor-pointer"
              >
                <Pin className={`w-4 h-4 ${announcement.is_pinned ? "fill-[#231A14]" : ""}`} />
                <span>
                  {isPinning
                    ? "Memperbarui sematan..."
                    : announcement.is_pinned
                    ? "Lepas Sematan (Unpin)"
                    : "Sematkan Info ini (Pin)"}
                </span>
              </Button>
            )}

            {safeSourceUrl ? (
              <a
                href={safeSourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full min-h-[44px] rounded-full bg-[#231A14] hover:bg-[#8F4A00] text-white font-label font-semibold text-xs sm:text-sm flex items-center justify-center gap-2 transition-colors active:scale-[0.98]"
              >
                <span>Buka Sumber Resmi</span>
                <ExternalLink className="w-4 h-4" strokeWidth={2} />
              </a>
            ) : (
              <div className="w-full min-h-[44px] rounded-full bg-[#FFF1E9] text-[#554337] font-body text-xs flex items-center justify-center">
                Sumber terverifikasi kelas 3IA01
              </div>
            )}

            <Button
              type="button"
              variant="outline"
              onClick={handleCopyWhatsApp}
              className="w-full min-h-[44px] rounded-full border-[#DBC2B1] bg-white text-[#231A14] hover:bg-[#FFF1E9] font-label font-semibold text-xs sm:text-sm flex items-center justify-center gap-2 active:scale-[0.98] cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4 text-[#166534]" strokeWidth={2.5} />
                  <span>Format WA Disalin!</span>
                </>
              ) : (
                <>
                  <Share2 className="w-4 h-4 text-[#8F4A00]" strokeWidth={2} />
                  <span>Salin Info untuk Grup WA</span>
                </>
              )}
            </Button>
          </div>
        </SheetContent>
      </Sheet>

      <ImageLightbox
        src={posterSrc}
        alt={`Poster penuh ${announcement.title}`}
        title={announcement.title}
        isOpen={isPosterZoomOpen}
        onClose={() => setIsPosterZoomOpen(false)}
      />
    </>
  )
}
