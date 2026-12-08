"use client"

import React, { useMemo, useState } from "react"
import { Announcement } from "@/types"
import { usePortalStore } from "@/lib/portal-store"
import { CategoryFilterPills } from "@/components/info/CategoryFilterPills"
import { AnnouncementCard } from "@/components/info/AnnouncementCard"
import { AnnouncementDetailSheet } from "@/components/info/AnnouncementDetailSheet"
import { Inbox } from "lucide-react"

export function AnnouncementList() {
  const { announcements, selectedCategoryFilter } = usePortalStore()
  const [selectedAnnouncement, setSelectedAnnouncement] = useState<Announcement | null>(null)

  const filtered = useMemo(() => {
    return announcements
      .filter((a) => {
        if (a.status !== "PUBLISHED") return false
        if (selectedCategoryFilter === "ALL") return true
        return a.category_type === selectedCategoryFilter
      })
      .sort((a, b) => {
        if (a.is_pinned && !b.is_pinned) return -1
        if (!a.is_pinned && b.is_pinned) return 1
        return new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      })
  }, [announcements, selectedCategoryFilter])

  return (
    <div className="space-y-5 sm:space-y-6">
      <div className="space-y-1">
        <h2 className="font-headline text-xl sm:text-2xl font-bold text-[#231A14]">
          Info Dosen &amp; Kampus
        </h2>
        <p className="font-body text-xs sm:text-sm text-[#554337]">
          Pengumuman dosen, kabar pindah ruang, berita kampus, dan info lomba 3IA01.
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <CategoryFilterPills />
        <span className="px-3.5 py-1.5 rounded-full bg-[#FFEDE3] text-[#2F1400] font-label text-xs font-semibold">
          {filtered.length} Pengumuman
        </span>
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
          <div className="md:col-span-2 bg-white rounded-[24px] p-8 border border-[#DBC2B1] text-center space-y-2.5">
            <div className="w-12 h-12 rounded-full bg-[#FFF1E9] text-[#8F4A00] flex items-center justify-center mx-auto">
              <Inbox className="w-6 h-6" strokeWidth={1.75} />
            </div>
            <h3 className="font-title text-base font-semibold text-[#231A14]">
              Belum Ada Pengumuman
            </h3>
            <p className="font-body text-xs sm:text-sm text-[#554337] max-w-xs mx-auto leading-relaxed">
              Belum ada informasi pada kategori ini. Silakan periksa kategori lain.
            </p>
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
