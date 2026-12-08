"use client"

import React from "react"
import { Task } from "@/types"
import { usePortalStore } from "@/lib/portal-store"
import { useCurrentTime } from "@/lib/use-current-time"
import { formatIndonesianDate, formatIndonesianTime } from "@/lib/date-utils"
import { Clock, ArrowRight } from "lucide-react"

interface UrgentTaskCardProps {
  task: Task
}

export function UrgentTaskCard({ task }: UrgentTaskCardProps) {
  const { setSelectedTaskForDetail } = usePortalStore()
  const { now, mounted } = useCurrentTime()

  const dueDate = new Date(task.due_date)
  const currentTime = mounted && now > 0 ? now : dueDate.getTime() - 5 * 3600 * 1000
  const diffHours = Math.round((dueDate.getTime() - currentTime) / (1000 * 3600))

  const countdownText =
    diffHours <= 0 ? "Hari Ini" : diffHours === 1 ? "1 Jam Lagi" : `~${diffHours} Jam Lagi`

  return (
    <button
      type="button"
      onClick={() => setSelectedTaskForDetail(task)}
      className="w-full text-left bg-[#231A14] text-white rounded-[24px] sm:rounded-[28px] p-5 sm:p-7 relative overflow-hidden transition-transform duration-150 active:scale-[0.99] cursor-pointer group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8F4A00]"
    >
      <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
        <div className="md:col-span-8 space-y-2.5">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="px-3 py-1 rounded-full bg-[#BA1A1A] text-white font-label text-xs font-semibold inline-flex items-center gap-1.5">
              <Clock className="w-3 h-3" strokeWidth={2.5} />
              <span suppressHydrationWarning>Prioritas • {countdownText}</span>
            </span>
            <span className="font-mono text-xs text-[#FFB781]">
              {task.course?.code || "3IA01"} • {task.course?.name || "Mata Kuliah"}
            </span>
          </div>

          <h3 className="font-headline text-xl sm:text-[24px] sm:leading-[32px] font-bold text-white group-hover:text-[#FFEDE3] transition-colors">
            {task.title}
          </h3>

          <p className="font-body text-xs sm:text-sm text-[#DBC2B1] line-clamp-2 leading-relaxed">
            {task.instructions}
          </p>
        </div>

        <div className="md:col-span-4 md:border-l md:border-white/15 md:pl-6 flex flex-row md:flex-col items-center md:items-start justify-between gap-3 pt-3 md:pt-0 border-t border-white/15 md:border-t-0">
          <div>
            <span className="font-label text-[11px] font-semibold uppercase tracking-wider text-[#DBC2B1] block">
              Batas Waktu
            </span>
            <span className="font-headline text-base sm:text-lg font-bold text-[#FFB781] tabular-nums" suppressHydrationWarning>
              {formatIndonesianDate(dueDate, { shortMonth: true })}, {formatIndonesianTime(dueDate)} WIB
            </span>
          </div>

          <span className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#FFEDE3] text-[#231A14] group-hover:bg-[#8F4A00] group-hover:text-white font-label text-xs font-semibold transition-colors shrink-0">
            <span>Buka Detail</span>
            <ArrowRight className="w-3.5 h-3.5" strokeWidth={2} />
          </span>
        </div>
      </div>
    </button>
  )
}
