"use client"

import React from "react"
import { usePortalStore } from "@/lib/portal-store"
import { useCurrentTime } from "@/lib/use-current-time"
import { isTaskUrgent } from "@/lib/date-utils"
import { TaskStatusFilter } from "@/types"
import { CheckSquare, AlertCircle, Megaphone, Trophy, ArrowUpRight } from "lucide-react"

interface BentoSummaryGridProps {
  currentStatusFilter?: TaskStatusFilter
  onSelectStatusFilter?: (status: TaskStatusFilter) => void
}

export function BentoSummaryGrid({
  currentStatusFilter = "ALL",
  onSelectStatusFilter,
}: BentoSummaryGridProps) {
  const { tasks, announcements, setActiveTab, setSelectedCategoryFilter } = usePortalStore()
  const { now, mounted } = useCurrentTime()

  const publishedTasks = tasks.filter((t) => t.status === "PUBLISHED")
  const urgentTasksCount =
    mounted && now > 0 ? publishedTasks.filter((t) => isTaskUrgent(t.due_date, now)).length : 0

  const campusNewsCount = announcements.filter(
    (a) => a.status === "PUBLISHED" && a.category_type === "CAMPUS_NEWS"
  ).length

  const competitionCount = announcements.filter(
    (a) => a.status === "PUBLISHED" && a.category_type === "COMPETITION"
  ).length

  const isAllActive = currentStatusFilter === "ALL"
  const isUrgentActive = currentStatusFilter === "URGENT"

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
      <button
        type="button"
        onClick={() => onSelectStatusFilter?.("ALL")}
        className={`bg-[#FFF1E9] p-4 rounded-[24px] flex flex-col justify-between text-left transition-colors active:scale-[0.98] cursor-pointer min-h-[116px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8F4A00] ${
          isAllActive ? "border-2 border-[#231A14]" : "border border-[#DBC2B1] hover:border-[#8F4A00]"
        }`}
      >
        <div className="flex items-center justify-between gap-1">
          <div className="w-9 h-9 rounded-full bg-white text-[#8F4A00] flex items-center justify-center shrink-0">
            <CheckSquare className="w-4 h-4" strokeWidth={2} />
          </div>
          <span className="font-label text-[11px] font-semibold text-[#554337] bg-white px-2.5 py-0.5 rounded-full shrink-0">
            Semua
          </span>
        </div>
        <div className="mt-3">
          <p className="font-label text-xs font-semibold text-[#554337] truncate">Semua Tugas</p>
          <p className="font-headline text-[28px] sm:text-3xl font-bold text-[#231A14] leading-none mt-1 tabular-nums">
            {publishedTasks.length}
          </p>
        </div>
      </button>

      <button
        type="button"
        onClick={() => onSelectStatusFilter?.("URGENT")}
        className={`bg-[#F1DAFF] p-4 rounded-[24px] flex flex-col justify-between text-left transition-colors active:scale-[0.98] cursor-pointer min-h-[116px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7C3BB3] ${
          isUrgentActive ? "border-2 border-[#231A14]" : "border border-[#DBC2B1]/60 hover:border-[#7C3BB3]"
        }`}
      >
        <div className="flex items-center justify-between gap-1">
          <div className="w-9 h-9 rounded-full bg-white text-[#BA1A1A] flex items-center justify-center shrink-0">
            <AlertCircle className="w-4 h-4" strokeWidth={2.2} />
          </div>
          <span className="font-label text-[11px] font-semibold bg-[#231A14] text-white px-2.5 py-0.5 rounded-full shrink-0">
            24 Jam
          </span>
        </div>
        <div className="mt-3">
          <p className="font-label text-xs font-semibold text-[#2D004F] truncate">Mendesak</p>
          <p
            className="font-headline text-[28px] sm:text-3xl font-bold text-[#2D004F] leading-none mt-1 tabular-nums"
            suppressHydrationWarning
          >
            {urgentTasksCount}
          </p>
        </div>
      </button>

      <button
        type="button"
        onClick={() => {
          setSelectedCategoryFilter("CAMPUS_NEWS")
          setActiveTab("info")
        }}
        className="bg-[#FFEDE3] p-4 rounded-[24px] border border-[#DBC2B1]/70 hover:border-[#8F4A00] flex flex-col justify-between text-left transition-colors active:scale-[0.98] cursor-pointer group min-h-[116px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8F4A00]"
      >
        <div className="flex items-center justify-between gap-1">
          <div className="w-9 h-9 rounded-full bg-white text-[#8F4A00] flex items-center justify-center shrink-0">
            <Megaphone className="w-4 h-4" strokeWidth={2} />
          </div>
          <span className="inline-flex items-center gap-0.5 font-label text-[11px] font-semibold text-[#2F1400] bg-white px-2.5 py-0.5 rounded-full shrink-0">
            <span>Info</span>
            <ArrowUpRight className="w-3 h-3" />
          </span>
        </div>
        <div className="mt-3">
          <p className="font-label text-xs font-semibold text-[#2F1400] truncate">Berita Kampus</p>
          <p className="font-headline text-[28px] sm:text-3xl font-bold text-[#2F1400] leading-none mt-1 tabular-nums">
            {campusNewsCount}
          </p>
        </div>
      </button>

      <button
        type="button"
        onClick={() => {
          setSelectedCategoryFilter("COMPETITION")
          setActiveTab("info")
        }}
        className="bg-[#DEE1FF] p-4 rounded-[24px] border border-[#DBC2B1]/60 hover:border-[#3B54C5] flex flex-col justify-between text-left transition-colors active:scale-[0.98] cursor-pointer group min-h-[116px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B54C5]"
      >
        <div className="flex items-center justify-between gap-1">
          <div className="w-9 h-9 rounded-full bg-white text-[#3B54C5] flex items-center justify-center shrink-0">
            <Trophy className="w-4 h-4" strokeWidth={2} />
          </div>
          <span className="inline-flex items-center gap-0.5 font-label text-[11px] font-semibold text-[#001258] bg-white px-2.5 py-0.5 rounded-full shrink-0">
            <span>Lomba</span>
            <ArrowUpRight className="w-3 h-3" />
          </span>
        </div>
        <div className="mt-3">
          <p className="font-label text-xs font-semibold text-[#001258] truncate">Info Lomba</p>
          <p className="font-headline text-[28px] sm:text-3xl font-bold text-[#001258] leading-none mt-1 tabular-nums">
            {competitionCount}
          </p>
        </div>
      </button>
    </div>
  )
}
