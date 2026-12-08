"use client"

import React, { useState } from "react"
import { usePortalStore } from "@/lib/portal-store"
import { useCurrentTime } from "@/lib/use-current-time"
import { formatIndonesianDate, formatIndonesianTime } from "@/lib/date-utils"
import { isSafeHttpUrl } from "@/lib/url-safety"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet"
import { Button } from "@/components/ui/button"
import { toast } from "sonner"
import { Calendar, ExternalLink, Check, Share2 } from "lucide-react"

export function TaskDetailSheet() {
  const { selectedTaskForDetail, setSelectedTaskForDetail } = usePortalStore()
  const { now, mounted } = useCurrentTime()
  const [copied, setCopied] = useState(false)

  if (!selectedTaskForDetail) return null

  const task = selectedTaskForDetail
  const dueDate = new Date(task.due_date)
  const isPast = mounted && now > 0 ? dueDate.getTime() < now : false
  const diffHours = mounted && now > 0 ? Math.round((dueDate.getTime() - now) / (1000 * 3600)) : 48

  const formattedDate = formatIndonesianDate(dueDate, {
    showDayName: true,
    showYear: true,
  })
  const formattedTime = formatIndonesianTime(dueDate)
  const safeSubmissionUrl = isSafeHttpUrl(task.submission_url) ? task.submission_url : null

  const handleCopyWhatsApp = async () => {
    const text =
      `📢 *TUGAS KELAS: ${task.course?.name || task.course?.code}*\n` +
      `📌 *Judul:* ${task.title}\n` +
      `⏰ *Deadline:* ${formattedDate}, ${formattedTime} WIB\n` +
      `📝 *Instruksi:*\n${task.instructions}\n` +
      (safeSubmissionUrl ? `🔗 *Link Pengumpulan:* ${safeSubmissionUrl}\n` : "") +
      `\n_Info via Chosenwan Portal_`

    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      toast.success("Format pesan berhasil disalin untuk WhatsApp!")
      setTimeout(() => setCopied(false), 2000)
    } catch {
      toast.error("Gagal menyalin otomatis. Silakan salin teks secara manual.")
    }
  }

  return (
    <Sheet
      open={!!selectedTaskForDetail}
      onOpenChange={(open) => !open && setSelectedTaskForDetail(null)}
    >
      <SheetContent
        side="bottom"
        className="w-full sm:max-w-lg mx-auto rounded-t-[32px] sm:rounded-[32px] sm:mb-4 p-6 pb-[calc(1.5rem+env(safe-area-inset-bottom,0px))] max-h-[90dvh] overflow-y-auto overscroll-contain bg-white border border-[#DBC2B1] shadow-lg"
      >
        <SheetHeader className="text-left space-y-2.5">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-label text-xs font-semibold bg-[#DEE1FF] text-[#001258] px-3 py-1 rounded-full">
              {task.course?.code} • {task.course?.name}
            </span>
            {isPast ? (
              <span className="font-label text-xs font-semibold bg-[#DCFCE7] text-[#14532D] px-3 py-1 rounded-full">
                Tenggat Lewat
              </span>
            ) : diffHours <= 24 ? (
              <span className="font-label text-xs font-semibold bg-[#BA1A1A] text-white px-3 py-1 rounded-full">
                Mendesak (~{diffHours} Jam)
              </span>
            ) : (
              <span className="font-label text-xs font-semibold bg-[#FEF3C7] text-[#78350F] px-3 py-1 rounded-full">
                Aktif
              </span>
            )}
          </div>

          <SheetTitle className="font-headline text-xl font-bold text-[#231A14] leading-snug">
            {task.title}
          </SheetTitle>
          <SheetDescription className="sr-only">
            Detail rincian instruksi tugas dan batas waktu pengumpulan
          </SheetDescription>
        </SheetHeader>

        <div className="mt-4 bg-[#FFF1E9] border border-[#DBC2B1] rounded-[20px] p-4 flex items-center justify-between text-xs">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-full bg-white flex items-center justify-center text-[#8F4A00] shrink-0">
              <Calendar className="w-4 h-4" strokeWidth={1.75} />
            </div>
            <div>
              <p className="font-body text-[11px] text-[#554337]">Batas Waktu</p>
              <p className="font-title font-semibold text-[#231A14] text-xs leading-tight" suppressHydrationWarning>
                {formattedDate}
              </p>
            </div>
          </div>
          <div className="text-right">
            <span className="font-body text-[10px] text-[#554337] block">Pukul</span>
            <span className="font-mono font-semibold text-[#231A14] text-xs" suppressHydrationWarning>
              {formattedTime} WIB
            </span>
          </div>
        </div>

        <div className="mt-5 space-y-2">
          <h3 className="font-label text-xs font-semibold text-[#554337]">
            Instruksi &amp; Rincian Tugas
          </h3>
          <div className="bg-[#FFF8F5] rounded-[20px] p-4 border border-[#DBC2B1]/80">
            <p className="font-body text-xs sm:text-sm text-[#231A14] leading-relaxed whitespace-pre-line">
              {task.instructions}
            </p>
          </div>
        </div>

        <div className="mt-6 space-y-2.5 pt-3 border-t border-[#DBC2B1]">
          {safeSubmissionUrl ? (
            <a
              href={safeSubmissionUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full min-h-[44px] rounded-full bg-[#231A14] hover:bg-[#8F4A00] text-white font-label font-semibold text-xs sm:text-sm flex items-center justify-center gap-2 transition-colors active:scale-[0.98]"
            >
              <span>Buka Link Pengumpulan</span>
              <ExternalLink className="w-4 h-4" strokeWidth={2} />
            </a>
          ) : (
            <div className="w-full min-h-[44px] rounded-full bg-[#FFF1E9] text-[#554337] font-body text-xs flex items-center justify-center">
              Belum ada tautan pengumpulan dari dosen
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
                <span>Salin Ringkasan untuk Grup WA</span>
              </>
            )}
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  )
}
