"use client"

import React from "react"
import { Task, Announcement } from "@/types"
import { formatIndonesianDate } from "@/lib/date-utils"
import { Edit3, Trash2, BookOpen, Megaphone, Lock, Image as ImageIcon, Pin } from "lucide-react"
import { usePortalStore } from "@/lib/portal-store"

interface PublisherContentItemProps {
  type: "task" | "announcement"
  item: Task | Announcement
  canManage?: boolean
  onEdit: () => void
  onDelete: () => void
}

export function PublisherContentItem({
  type,
  item,
  canManage = true,
  onEdit,
  onDelete,
}: PublisherContentItemProps) {
  const { togglePinAnnouncement } = usePortalStore()
  const isTask = type === "task"
  const task = isTask ? (item as Task) : null
  const announcement = !isTask ? (item as Announcement) : null
  const isDraft = item.status === "DRAFT"

  const createdDate = formatIndonesianDate(item.created_at, {
    shortMonth: true,
  })

  return (
    <div className="bg-white rounded-[24px] p-5 border border-[#DBC2B1] hover:border-[#8F4A00] transition-[border-color] duration-150 h-full flex flex-col justify-between gap-3">
      <div className="space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="font-label text-[11px] font-semibold bg-[#FFF1E9] text-[#8F4A00] px-2.5 py-0.5 rounded-full flex items-center gap-1">
              {isTask ? <BookOpen className="w-3 h-3" /> : <Megaphone className="w-3 h-3" />}
              <span>{isTask ? "Tugas" : "Info"}</span>
            </span>

            {item.course && (
              <span className="font-mono text-[11px] font-medium bg-[#DEE1FF] text-[#001258] px-2.5 py-0.5 rounded-full">
                {item.course.code}
              </span>
            )}

            {announcement && !announcement.course && (
              <span className="font-label text-[11px] font-semibold bg-[#FFEDE3] text-[#2F1400] px-2.5 py-0.5 rounded-full">
                {announcement.category_type === "CAMPUS_NEWS"
                  ? "Kampus"
                  : announcement.category_type === "COMPETITION"
                  ? "Lomba"
                  : "Dosen"}
              </span>
            )}

            {announcement?.is_pinned && (
              <span className="font-label text-[11px] font-semibold bg-[#231A14] text-white px-2.5 py-0.5 rounded-full inline-flex items-center gap-1">
                <Pin className="w-2.5 h-2.5 fill-white" />
                <span>Dipin</span>
              </span>
            )}

            {announcement?.poster_url && (
              <span className="font-label text-[11px] font-semibold bg-[#F1DAFF] text-[#2D004F] px-2.5 py-0.5 rounded-full inline-flex items-center gap-1">
                <ImageIcon className="w-2.5 h-2.5" />
                <span>Poster</span>
              </span>
            )}
          </div>

          {isDraft ? (
            <span className="font-label text-[11px] font-semibold bg-[#FEF3C7] text-[#78350F] px-2.5 py-0.5 rounded-full">
              Draft
            </span>
          ) : (
            <span className="font-label text-[11px] font-semibold bg-[#DCFCE7] text-[#14532D] px-2.5 py-0.5 rounded-full">
              Tayang
            </span>
          )}
        </div>

        <h3 className="font-title text-base font-semibold text-[#231A14] leading-snug line-clamp-1">
          {item.title}
        </h3>

        <p className="font-body text-xs sm:text-sm text-[#554337] line-clamp-2 leading-relaxed">
          {isTask ? task?.instructions : announcement?.content}
        </p>
      </div>

      <div className="pt-3 border-t border-[#DBC2B1]/70 flex items-center justify-between">
        <span className="font-mono text-[11px] text-[#554337]" suppressHydrationWarning>
          Dibuat: {createdDate}
        </span>

        {canManage ? (
          <div className="flex items-center gap-1">
            {!isTask && announcement && (
              <button
                type="button"
                onClick={() => togglePinAnnouncement(announcement.id)}
                className={`w-11 h-11 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
                  announcement.is_pinned
                    ? "text-white bg-[#231A14]"
                    : "text-[#554337] hover:text-[#231A14] hover:bg-[#FFF1E9]"
                }`}
                title={announcement.is_pinned ? "Lepas Sematan (Unpin)" : "Sematkan di Atas (Pin)"}
                aria-label={announcement.is_pinned ? "Lepas Sematan" : "Sematkan di Atas"}
              >
                <Pin className={`w-4 h-4 ${announcement.is_pinned ? "fill-white" : ""}`} />
              </button>
            )}
            <button
              type="button"
              onClick={onEdit}
              className="w-11 h-11 rounded-full flex items-center justify-center bg-[#FFF1E9] text-[#8F4A00] hover:bg-[#FFEDE3] transition-colors cursor-pointer"
              title="Edit Konten"
              aria-label="Edit Konten"
            >
              <Edit3 className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onDelete}
              className="w-11 h-11 rounded-full flex items-center justify-center bg-[#FFDAD6] text-[#93000A] hover:bg-[#BA1A1A] hover:text-white transition-colors cursor-pointer"
              title="Hapus Konten"
              aria-label="Hapus Konten"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <span className="inline-flex items-center gap-1 font-label text-[11px] font-semibold text-[#554337] bg-[#FFF1E9] px-3 py-1 rounded-full">
            <Lock className="w-3 h-3" />
            <span>Publisher Lain</span>
          </span>
        )}
      </div>
    </div>
  )
}
