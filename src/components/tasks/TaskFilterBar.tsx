"use client"

import React from "react"
import { usePortalStore } from "@/lib/portal-store"
import { TaskStatusFilter } from "@/types"
import { Search, X } from "lucide-react"

interface TaskFilterBarProps {
  statusFilter: TaskStatusFilter
  setStatusFilter: (filter: TaskStatusFilter) => void
  counts?: Record<TaskStatusFilter, number>
}

const STATUS_PILLS: { id: TaskStatusFilter; label: string }[] = [
  { id: "ALL", label: "Semua" },
  { id: "URGENT", label: "Mendesak" },
  { id: "UPCOMING", label: "Aktif" },
  { id: "PAST", label: "Lewat" },
]

export function TaskFilterBar({ statusFilter, setStatusFilter, counts }: TaskFilterBarProps) {
  const {
    courses,
    searchQuery,
    setSearchQuery,
    selectedCourseFilter,
    setSelectedCourseFilter,
  } = usePortalStore()

  return (
    <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
      {/* Quick Status Pills */}
      <div className="flex items-center gap-1.5 overflow-x-auto overscroll-x-contain no-scrollbar p-1.5 rounded-full bg-[#FFF1E9] md:shrink-0">
        {STATUS_PILLS.map((pill) => {
          const isActive = statusFilter === pill.id
          const count = counts?.[pill.id]
          return (
            <button
              key={pill.id}
              type="button"
              onClick={() => setStatusFilter(pill.id)}
              className={`min-h-[44px] px-4 py-1.5 rounded-full font-label text-xs sm:text-sm font-semibold transition-colors duration-150 shrink-0 active:scale-[0.97] cursor-pointer ${
                isActive
                  ? "bg-[#231A14] text-white"
                  : "text-[#554337] hover:text-[#231A14]"
              }`}
            >
              {pill.label}
              {count !== undefined ? ` (${count})` : ""}
            </button>
          )
        })}
      </div>

      {/* Search Input & Course Selector */}
      <div className="flex items-center gap-2 md:flex-1 md:max-w-md">
        <div className="relative flex-1 min-w-0">
          <Search className="w-4 h-4 text-[#554337] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            enterKeyHint="search"
            autoComplete="off"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari tugas atau MK..."
            className="w-full h-11 pl-10 pr-11 rounded-[16px] bg-white border border-[#DBC2B1] text-base sm:text-xs text-[#231A14] placeholder:text-[#6E5A4D] focus:outline-none focus:border-[#8F4A00] transition-colors [&::-webkit-search-cancel-button]:hidden"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              className="absolute right-0 top-1/2 -translate-y-1/2 w-11 h-11 flex items-center justify-center text-[#554337] hover:text-[#231A14] cursor-pointer"
              aria-label="Hapus pencarian"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <div className="shrink-0">
          <select
            value={selectedCourseFilter}
            onChange={(e) => setSelectedCourseFilter(e.target.value)}
            aria-label="Filter berdasarkan mata kuliah"
            className="h-11 px-3.5 rounded-[16px] bg-[#FFF1E9] border border-[#DBC2B1] font-label text-sm sm:text-xs font-semibold text-[#231A14] focus:outline-none focus:border-[#8F4A00] transition-colors cursor-pointer"
          >
            <option value="ALL">Semua MK</option>
            {courses.map((c) => (
              <option key={c.id} value={c.id}>
                {c.code}
              </option>
            ))}
          </select>
        </div>
      </div>
    </div>
  )
}
