"use client"

import React from "react"
import { Task } from "@/types"
import { usePortalStore } from "@/lib/portal-store"
import { useCurrentTime } from "@/lib/use-current-time"
import { formatIndonesianDate, formatIndonesianTime, isTaskPast, isTaskUrgent } from "@/lib/date-utils"
import { Calendar, Link2, ChevronRight } from "lucide-react"

interface TaskCardProps {
  task: Task
}

export function TaskCard({ task }: TaskCardProps) {
  const { setSelectedTaskForDetail } = usePortalStore()
  const { now, mounted } = useCurrentTime()

  const dueDate = new Date(task.due_date)
  const isPast = mounted && now > 0 ? isTaskPast(dueDate, now) : false
  const isUrgent = mounted && now > 0 ? isTaskUrgent(dueDate, now) : false

  const formattedDate = formatIndonesianDate(dueDate, {
    showDayName: true,
    shortDayName: true,
    shortMonth: true,
  })
  const formattedTime = formatIndonesianTime(dueDate)

  return (
    <button
      type="button"
      onClick={() => setSelectedTaskForDetail(task)}
      className={`w-full h-full flex flex-col justify-between text-left rounded-[24px] p-5 border transition-colors duration-150 cursor-pointer active:scale-[0.99] group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8F4A00] ${
        isPast
          ? "bg-[#FFF1E9] border-[#DBC2B1]/80 opacity-90"
          : "bg-white border-[#DBC2B1] hover:border-[#8F4A00]"
      }`}
    >
      <div className="space-y-2.5 w-full">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          {isPast ? (
            <span className="font-label text-xs font-semibold bg-[#DCFCE7] text-[#14532D] px-3 py-1 rounded-full">
              Tenggat Lewat
            </span>
          ) : isUrgent ? (
            <span className="font-label text-xs font-semibold bg-[#FFDAD6] text-[#93000A] px-3 py-1 rounded-full">
              Mendesak
            </span>
          ) : (
            <span className="font-label text-xs font-semibold bg-[#FEF3C7] text-[#78350F] px-3 py-1 rounded-full">
              Aktif
            </span>
          )}

          <span className="font-mono text-xs font-medium text-[#554337]">
            {task.course?.code || "3IA01"}
          </span>
        </div>

        <h3 className="font-title text-base sm:text-lg font-semibold text-[#231A14] leading-snug line-clamp-2">
          {task.title}
        </h3>

        <p className="font-body text-xs sm:text-sm text-[#554337] line-clamp-2 leading-relaxed">
          {task.instructions}
        </p>
      </div>

      <div className="w-full mt-4 pt-3 border-t border-[#DBC2B1]/70 flex items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-1.5 text-[#554337] min-w-0">
          <Calendar className="w-3.5 h-3.5 text-[#8F4A00] shrink-0" strokeWidth={1.75} />
          <span className="font-mono text-xs tabular-nums truncate" suppressHydrationWarning>
            {formattedDate} • {formattedTime}
          </span>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {task.submission_url && (
            <span className="inline-flex items-center gap-1 text-[11px] bg-[#DEE1FF] text-[#001258] px-2.5 py-0.5 rounded-full font-label font-semibold">
              <Link2 className="w-3 h-3" /> Link
            </span>
          )}
          <ChevronRight className="w-4 h-4 text-[#8F4A00] group-hover:translate-x-0.5 transition-transform" />
        </div>
      </div>
    </button>
  )
}
