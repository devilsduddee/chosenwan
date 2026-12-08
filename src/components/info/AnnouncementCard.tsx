"use client"

import React, { useState } from "react"
import { Announcement } from "@/types"
import { formatIndonesianDate } from "@/lib/date-utils"
import { isSafePosterSrc } from "@/lib/image-utils"
import { getAnnouncementCategoryMeta, isSafeHttpUrl } from "@/lib/announcement-utils"
import { Calendar, ChevronRight, Image as ImageIcon, Link2, Megaphone, Pin, School, Trophy } from "lucide-react"

interface AnnouncementCardProps {
  announcement: Announcement
  onSelect: (announcement: Announcement) => void
}

export function AnnouncementCard({ announcement, onSelect }: AnnouncementCardProps) {
  const [posterFailed, setPosterFailed] = useState(false)

  const posterSrc =
    !posterFailed && isSafePosterSrc(announcement.poster_url)
      ? announcement.poster_url
      : null

  const formattedDate = formatIndonesianDate(announcement.created_at, {
    showDayName: true,
    shortDayName: true,
    shortMonth: true,
  })

  const categoryMeta = getAnnouncementCategoryMeta(announcement.category_type)
  const hasSourceUrl = isSafeHttpUrl(announcement.source_url)

  const isAcademic = announcement.category_type === "ACADEMIC"
  const isCompetition = announcement.category_type === "COMPETITION"
  const Icon = isAcademic ? School : isCompetition ? Trophy : Megaphone
  const iconTone = isAcademic
    ? "bg-[#DEE1FF] text-[#3B54C5]"
    : isCompetition
    ? "bg-[#F1DAFF] text-[#7C3BB3]"
    : "bg-[#FFEDE3] text-[#8F4A00]"

  return (
    <button
      type="button"
      onClick={() => onSelect(announcement)}
      className={`w-full h-full flex flex-col justify-between text-left bg-white rounded-[24px] p-5 sm:p-6 border transition-colors duration-150 cursor-pointer active:scale-[0.99] group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8F4A00] ${
        announcement.is_pinned
          ? "border-[#8F4A00] ring-1 ring-[#8F4A00]/20"
          : "border-[#DBC2B1] hover:border-[#8F4A00]"
      }`}
    >
      <div className="w-full space-y-3.5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <span className={`w-11 h-11 rounded-full ${iconTone} flex items-center justify-center shrink-0`}>
              <Icon className="w-5 h-5" strokeWidth={2} />
            </span>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 flex-wrap">
                {announcement.is_pinned && (
                  <span className="inline-flex items-center gap-1 font-label text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-[#231A14] text-white">
                    <Pin className="w-2.5 h-2.5 fill-white" /> Dipin
                  </span>
                )}
                <span
                  className={`font-label text-[11px] font-semibold px-2.5 py-0.5 rounded-full ${categoryMeta.bgClass} ${categoryMeta.textColor}`}
                >
                  {categoryMeta.label}
                </span>
              </div>
              <div className="flex items-center gap-2 text-xs text-[#554337] mt-1">
                <span className="inline-flex items-center gap-1 font-mono tabular-nums" suppressHydrationWarning>
                  <Calendar className="w-3 h-3 text-[#8F4A00]" />
                  {formattedDate}
                </span>
                {announcement.course && (
                  <span className="font-mono text-[11px] font-medium bg-[#FFF1E9] text-[#8F4A00] px-2 py-0.5 rounded-full">
                    {announcement.course.code}
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>

        <h3 className="font-title text-base sm:text-lg font-semibold text-[#231A14] leading-snug line-clamp-2">
          {announcement.title}
        </h3>

        {posterSrc && (
          <div className="w-full rounded-[16px] overflow-hidden border border-[#DBC2B1] bg-[#FFF8F5]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={posterSrc}
              alt={`Poster ${announcement.title}`}
              onError={() => setPosterFailed(true)}
              className="w-full max-h-44 object-cover object-top"
            />
          </div>
        )}

        <p className="font-body text-xs sm:text-sm text-[#554337] leading-relaxed line-clamp-3">
          {announcement.content}
        </p>
      </div>

      <div className="w-full mt-4 pt-3 border-t border-[#DBC2B1]/70 flex items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-1.5 text-[#554337] flex-wrap">
          {posterSrc && (
            <span className="inline-flex items-center gap-1 text-[11px] bg-[#F1DAFF] text-[#2D004F] px-2.5 py-0.5 rounded-full font-label font-semibold">
              <ImageIcon className="w-3 h-3" /> Poster
            </span>
          )}
          {hasSourceUrl && (
            <span className="inline-flex items-center gap-1 text-[11px] bg-[#FFF1E9] text-[#8F4A00] px-2.5 py-0.5 rounded-full font-label font-semibold">
              <Link2 className="w-3 h-3" /> Sumber Resmi
            </span>
          )}
          {!posterSrc && !hasSourceUrl && (
            <span className="font-body text-xs text-[#554337]">Ketuk untuk detail</span>
          )}
        </div>

        <div className="inline-flex items-center gap-1 font-label text-xs font-semibold text-[#8F4A00] shrink-0">
          <span>Detail</span>
          <ChevronRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
        </div>
      </div>
    </button>
  )
}
