"use client"

import React, { useMemo, useState } from "react"
import { Announcement } from "@/types"
import { usePortalStore } from "@/lib/portal-store"
import { CategoryFilterPills } from "@/components/info/CategoryFilterPills"
import { AnnouncementCard } from "@/components/info/AnnouncementCard"
import { AnnouncementDetailSheet } from "@/components/info/AnnouncementDetailSheet"
import { Inbox, Search, X } from "lucide-react"

export function AnnouncementList() {
  const { announcements, selectedCategoryFilter, setSelectedCategoryFilter } = usePortalStore()
  const [selectedAnnouncement, setSelectedAnnouncement] = useState<Announcement | null>(null)
  const [searchQuery, setSearchQuery] = useState("")

  const filtered = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()
    return announcements
      .filter((a) => {
        if (a.status !== "PUBLISHED") return false
        if (selectedCategoryFilter !== "ALL" && a.category_type !== selectedCategoryFilter) {
          return false
        }
        if (!query) return true
        return (
          a.title.toLowerCase().includes(query) ||
          a.content.toLowerCase().includes(query) ||
          Boolean(a.course?.name.toLowerCase().includes(query)) ||
          Boolean(a.course?.code?.toLowerCase().includes(query))
        )
      })
      .sort((a, b) => {
        if (a.is_pinned && !b.is_pinned) return -1
        if (!a.is_pinned && b.is_pinned) return 1
        return new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      })
  }, [announcements, selectedCategoryFilter, searchQuery])

  const hasActiveFilter = selectedCategoryFilter !== "ALL" || searchQuery.trim().length > 0

  return (
    <div className="space-y-5 sm:space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="space-y-1">
          <h2 className="font-headline text-xl sm:text-2xl font-bold text-[#231A14]">
            Info Dosen &amp; Kampus
          </h2>
          <p className="font-body text-xs sm:text-sm text-[#554337]">
            Pengumuman dosen, kabar pindah ruang, berita kampus, dan info lomba 3IA01.
          </p>
        </div>

        <span className="px-3.5 py-1.5 rounded-full bg-[#FFEDE3] text-[#2F1400] font-label text-xs font-semibold">
          {filtered.length} Pengumuman
        </span>
      </div>

      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
        <CategoryFilterPills />

        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-[#554337] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            enterKeyHint="search"
            autoComplete="off"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            aria-label="Cari pengumuman atau mata kuliah"
            placeholder="Cari info, lomba, atau MK..."
            className="w-full h-11 pl-10 pr-11 rounded-[16px] bg-white border border-[#DBC2B1] text-base sm:text-xs text-[#231A14] placeholder:text-[#6E5A4D] focus:outline-none focus:border-[#8F4A00] transition-colors [&::-webkit-search-cancel-button]:hidden"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              className="absolute right-0 top-1/2 -translate-y-1/2 w-11 h-11 flex items-center justify-center text-[#554337] hover:text-[#231A14] cursor-pointer"
              aria-label="Hapus pencarian info"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
        {filtered.length > 0 ? (
          filtered.map((item) => (
            <AnnouncementCard
              key={item.id}
              announcement={item}
              onSelect={setSelectedAnnouncement}
            />
          ))
        ) : (
          <div className="md:col-span-2 bg-white rounded-[24px] p-8 border border-[#DBC2B1] text-center space-y-3">
            <div className="w-12 h-12 rounded-full bg-[#FFF1E9] text-[#8F4A00] flex items-center justify-center mx-auto">
              <Inbox className="w-6 h-6" strokeWidth={1.75} />
            </div>
            <h3 className="font-title text-base font-semibold text-[#231A14]">
              Belum Ada Pengumuman
            </h3>
            <p className="font-body text-xs sm:text-sm text-[#554337] max-w-xs mx-auto leading-relaxed">
              {hasActiveFilter
                ? "Tidak ada informasi yang cocok dengan filter atau kata kunci pencarian ini."
                : "Belum ada informasi terbaru yang diterbitkan."}
            </p>
            {hasActiveFilter && (
              <button
                type="button"
                onClick={() => {
                  setSelectedCategoryFilter("ALL")
                  setSearchQuery("")
                }}
                className="min-h-[44px] px-5 rounded-full bg-[#231A14] hover:bg-[#8F4A00] text-white font-label text-xs font-semibold inline-flex items-center justify-center transition-colors active:scale-[0.97] cursor-pointer"
              >
                Tampilkan Semua Info
              </button>
            )}
          </div>
        )}
      </div>

      <AnnouncementDetailSheet
        announcement={selectedAnnouncement}
        onClose={() => setSelectedAnnouncement(null)}
      />
    </div>
  )
}
