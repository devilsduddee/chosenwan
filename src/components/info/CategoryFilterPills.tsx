"use client"

import React from "react"
import { usePortalStore } from "@/lib/portal-store"
import { Sparkles, School, Megaphone, Trophy } from "lucide-react"

export function CategoryFilterPills() {
  const { selectedCategoryFilter, setSelectedCategoryFilter } = usePortalStore()

  const categories = [
    { id: "ALL", label: "Semua Info", icon: Sparkles },
    { id: "ACADEMIC", label: "Info Dosen", icon: School },
    { id: "CAMPUS_NEWS", label: "Info Kampus", icon: Megaphone },
    { id: "COMPETITION", label: "Info Lomba", icon: Trophy },
  ]

  return (
    <div
      role="tablist"
      aria-label="Filter kategori info"
      className="inline-flex max-w-full items-center gap-1.5 overflow-x-auto overscroll-x-contain no-scrollbar p-1.5 rounded-full bg-[#FFF1E9]"
    >
      {categories.map((cat) => {
        const Icon = cat.icon
        const isActive = selectedCategoryFilter === cat.id

        return (
          <button
            key={cat.id}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => setSelectedCategoryFilter(cat.id)}
            className={`min-h-[44px] px-4 sm:px-5 py-1.5 rounded-full font-label text-xs sm:text-sm font-semibold inline-flex items-center gap-2 shrink-0 transition-colors select-none active:scale-[0.97] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8F4A00] ${
              isActive
                ? "bg-[#231A14] text-white"
                : "text-[#554337] hover:text-[#231A14]"
            }`}
          >
            <Icon className="w-4 h-4 shrink-0" strokeWidth={1.75} />
            <span>{cat.label}</span>
          </button>
        )
      })}
    </div>
  )
}
