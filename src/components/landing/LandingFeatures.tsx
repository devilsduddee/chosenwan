"use client"

import React, { useState } from "react"
import Link from "next/link"
import { usePortalStore } from "@/lib/portal-store"
import { useCurrentTime } from "@/lib/use-current-time"
import { formatIndonesianDate } from "@/lib/date-utils"
import { isSafePosterSrc } from "@/lib/image-utils"
import { Announcement } from "@/types"
import { AnnouncementDetailSheet } from "@/components/info/AnnouncementDetailSheet"
import { BlurFade } from "@/components/magicui/blur-fade"
import { CalendarDays, MapPin, Megaphone, School, Trophy } from "lucide-react"

const DAYS = [
  { id: 1, short: "Sen", full: "Senin" },
  { id: 2, short: "Sel", full: "Selasa" },
  { id: 3, short: "Rab", full: "Rabu" },
  { id: 4, short: "Kam", full: "Kamis" },
  { id: 5, short: "Jum", full: "Jumat" },
  { id: 6, short: "Sab", full: "Sabtu" },
]

const SLOT_BADGE_STYLES = [
  "bg-[#DEE1FF] text-[#001258]",
  "bg-[#FFEDE3] text-[#2F1400]",
  "bg-[#F1DAFF] text-[#2D004F]",
]

export function LandingFeatures() {
  const { schedules, announcements } = usePortalStore()
  const { currentDay } = useCurrentTime()
  const [userSelectedDay, setUserSelectedDay] = useState<number | null>(null)
  const selectedDay = userSelectedDay ?? currentDay
  const [eventFilter, setEventFilter] = useState<"ALL" | "ACADEMIC" | "CAMPUS_NEWS" | "COMPETITION">("ALL")
  const [detailAnnouncement, setDetailAnnouncement] = useState<Announcement | null>(null)

  const daySchedules = schedules
    .filter((s) => s.day_of_week === selectedDay)
    .sort((a, b) => a.start_time.localeCompare(b.start_time))

  const publishedEvents = announcements.filter((a) => a.status === "PUBLISHED")
  const filteredEvents =
    eventFilter === "ALL"
      ? publishedEvents
      : publishedEvents.filter((a) => a.category_type === eventFilter)

  const scheduleGridCols =
    daySchedules.length === 1
      ? "grid-cols-1 max-w-2xl"
      : daySchedules.length === 2
      ? "grid-cols-1 md:grid-cols-2"
      : "grid-cols-1 md:grid-cols-2 lg:grid-cols-3"

  const eventGridCols =
    filteredEvents.length === 1
      ? "grid-cols-1 max-w-2xl"
      : filteredEvents.length === 2
      ? "grid-cols-1 md:grid-cols-2"
      : "grid-cols-1 md:grid-cols-2 lg:grid-cols-3"

  return (
    <>
      {/* Jadwal Kelas 3IA01 Section */}
      <section id="jadwal-3ia01" className="scroll-mt-20 md:scroll-mt-24 max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
        <BlurFade delay={0.04} className="flex flex-col md:flex-row md:items-end justify-between gap-5 mb-6 sm:mb-8">
          <div className="flex flex-col gap-1.5">
            <h2 className="font-headline text-[24px] leading-[30px] sm:text-[34px] sm:leading-[42px] font-bold tracking-[-0.4px] text-[#231A14]">
              Jadwal Kelas 3IA01
            </h2>
            <p className="font-body text-sm text-[#554337]">
              Pilih hari untuk melihat mata kuliah, ruangan, dan dosen pengampu semester aktif.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Pilih hari jadwal kuliah"
            className="grid grid-cols-6 sm:inline-flex items-center gap-1 sm:gap-1.5 p-1.5 rounded-full bg-white border border-[#DBC2B1]"
          >
            {DAYS.map((day) => {
              const isActive = selectedDay === day.id
              return (
                <button
                  key={day.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setUserSelectedDay(day.id)}
                  className={`min-h-[44px] px-2 sm:px-4 py-2 rounded-full font-label text-xs sm:text-sm font-semibold transition-[background-color,color] duration-150 cursor-pointer active:scale-[0.97] ${
                    isActive
                      ? "bg-[#231A14] text-white"
                      : "text-[#554337] hover:text-[#231A14] hover:bg-[#FFF1E9]"
                  }`}
                >
                  {day.short}
                </button>
              )
            })}
          </div>
        </BlurFade>

        {daySchedules.length > 0 ? (
          <div className={`grid ${scheduleGridCols} gap-4 sm:gap-5 items-stretch`}>
            {daySchedules.map((slot, index) => {
              const badgeStyle = SLOT_BADGE_STYLES[index % SLOT_BADGE_STYLES.length]
              return (
                <article
                  key={slot.id}
                  className="h-full rounded-[24px] bg-white p-5 sm:p-6 border border-[#DBC2B1] flex flex-col justify-between gap-5"
                >
                  <div className="flex flex-col gap-3">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <span className={`px-3 py-1 rounded-full ${badgeStyle} font-mono text-[13px] font-medium tabular-nums`}>
                        {slot.start_time} - {slot.end_time}
                      </span>
                      <span className="font-mono text-[13px] font-medium text-[#554337]">
                        {slot.course?.code || "MK"}
                      </span>
                    </div>
                    <h3 className="font-title text-lg sm:text-[20px] font-semibold text-[#231A14] leading-snug">
                      {slot.course?.name || "Mata Kuliah"}
                    </h3>
                    <p className="font-body text-sm text-[#554337]">
                      {slot.course?.lecturer || slot.lecturer_name || "Dosen Pengampu"}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-[#DBC2B1] flex items-center justify-between gap-3">
                    <span className="inline-flex items-center gap-1.5 font-label text-xs font-semibold text-[#554337]">
                      <MapPin className="w-4 h-4 text-[#8F4A00]" strokeWidth={1.75} />
                      {slot.room}
                    </span>
                    <span className="px-3 py-1 rounded-full bg-[#DCFCE7] text-[#14532D] font-label text-xs font-semibold">
                      Terjadwal
                    </span>
                  </div>
                </article>
              )
            })}
          </div>
        ) : (
          <div className="rounded-[24px] bg-[#FFF1E9] border border-[#DBC2B1] p-7 text-center">
            <p className="font-title text-base font-semibold text-[#231A14]">
              Tidak ada perkuliahan rutin pada hari {DAYS.find((d) => d.id === selectedDay)?.full}.
            </p>
            <p className="font-body text-sm text-[#554337] mt-1">
              Pilih hari lain di strip atas untuk melihat jadwal kelas 3IA01.
            </p>
          </div>
        )}
      </section>

      {/* Info Lomba, Akademik & Kampus Section */}
      <section id="info-mahasiswa" className="scroll-mt-20 md:scroll-mt-24 max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
        <BlurFade delay={0.05} className="flex flex-col md:flex-row md:items-end justify-between gap-5 mb-6 sm:mb-8">
          <div className="flex flex-col gap-1.5">
            <h2 className="font-headline text-[24px] leading-[30px] sm:text-[34px] sm:leading-[42px] font-bold tracking-[-0.4px] text-[#231A14]">
              Info Lomba, Akademik &amp; Kampus
            </h2>
            <p className="font-body text-sm text-[#554337]">
              Agenda terpublikasi kelas 3IA01, pengumuman dosen, dan kompetisi kampus.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Filter kategori info"
            className="flex overflow-x-auto no-scrollbar items-center gap-1.5 p-1.5 rounded-full bg-[#FFF1E9] max-w-full"
          >
            {[
              { id: "ALL", label: "Semua" },
              { id: "ACADEMIC", label: "Akademik" },
              { id: "CAMPUS_NEWS", label: "Kampus" },
              { id: "COMPETITION", label: "Lomba" },
            ].map((tab) => {
              const active = eventFilter === tab.id
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setEventFilter(tab.id as typeof eventFilter)}
                  className={`min-h-[44px] px-4 sm:px-5 py-2 rounded-full font-label text-xs sm:text-sm font-semibold whitespace-nowrap transition-[background-color,color] duration-150 cursor-pointer active:scale-[0.97] ${
                    active ? "bg-[#231A14] text-white" : "text-[#554337] hover:text-[#231A14]"
                  }`}
                >
                  {tab.label}
                </button>
              )
            })}
          </div>
        </BlurFade>

        {filteredEvents.length > 0 ? (
          <div className="space-y-6">
            <div className={`grid ${eventGridCols} gap-5 items-stretch`}>
              {filteredEvents.slice(0, 6).map((item) => {
                const theme =
                  item.category_type === "ACADEMIC"
                    ? {
                        cardBg: "bg-[#DEE1FF]",
                        textColor: "text-[#001258]",
                        badgeLabel: "Akademik",
                        iconColor: "text-[#3B54C5]",
                        Icon: School,
                      }
                    : item.category_type === "COMPETITION"
                    ? {
                        cardBg: "bg-[#F1DAFF]",
                        textColor: "text-[#2D004F]",
                        badgeLabel: "Info Lomba",
                        iconColor: "text-[#7C3BB3]",
                        Icon: Trophy,
                      }
                    : {
                        cardBg: "bg-[#FFEDE3]",
                        textColor: "text-[#2F1400]",
                        badgeLabel: "Berita Kampus",
                        iconColor: "text-[#8F4A00]",
                        Icon: Megaphone,
                      }

                const poster = item.poster_url && isSafePosterSrc(item.poster_url) ? item.poster_url : null
                const dateLabel = formatIndonesianDate(item.event_date || item.created_at, {
                  shortMonth: true,
                  showYear: true,
                })
                const Icon = theme.Icon

                return (
                  <article
                    key={item.id}
                    className={`h-full rounded-[24px] ${theme.cardBg} p-5 sm:p-6 flex flex-col justify-between gap-4`}
                  >
                    <div className="flex flex-col gap-3.5">
                      {poster && (
                        <div className="rounded-[16px] overflow-hidden bg-white aspect-video">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={poster}
                            alt={`Poster ${item.title}`}
                            width={640}
                            height={360}
                            className="w-full h-full object-cover"
                          />
                        </div>
                      )}

                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white ${theme.textColor} font-label text-xs font-semibold`}>
                          <Icon className={`w-3.5 h-3.5 ${theme.iconColor}`} strokeWidth={2} />
                          <span>{theme.badgeLabel}</span>
                        </span>
                        <span className={`font-label text-xs font-semibold ${theme.textColor} tabular-nums inline-flex items-center gap-1`}>
                          <CalendarDays className="w-3.5 h-3.5" strokeWidth={1.75} />
                          {dateLabel}
                        </span>
                      </div>

                      <h3 className={`font-title text-lg font-semibold leading-snug ${theme.textColor}`}>
                        {item.title}
                      </h3>
                      <p className={`font-body text-sm ${theme.textColor}/90 line-clamp-3 leading-relaxed`}>
                        {item.content}
                      </p>
                    </div>

                    <footer className="flex items-center justify-between gap-3 pt-2 border-t border-black/10">
                      <span className={`font-label text-xs font-semibold ${theme.textColor} truncate`}>
                        {item.course?.name || (item.source_url ? "Tersedia tautan sumber" : "Info Resmi 3IA01")}
                      </span>
                      <button
                        type="button"
                        onClick={() => setDetailAnnouncement(item)}
                        className="min-h-[44px] inline-flex items-center justify-center px-4 rounded-full bg-[#231A14] text-white hover:bg-[#8F4A00] transition-[transform,background-color] duration-150 ease-[var(--ease-out)] active:scale-[0.97] font-label text-xs font-semibold shrink-0 cursor-pointer"
                      >
                        Baca Rincian
                      </button>
                    </footer>
                  </article>
                )
              })}
            </div>

            {filteredEvents.length > 6 && (
              <div className="flex justify-center">
                <Link
                  href="/portal?tab=info"
                  className="min-h-[44px] px-6 rounded-full bg-white border border-[#DBC2B1] hover:bg-[#FFF1E9] text-[#231A14] font-label text-sm font-semibold inline-flex items-center justify-center transition-colors active:scale-[0.97]"
                >
                  Lihat Semua {filteredEvents.length} Info di Portal
                </Link>
              </div>
            )}
          </div>
        ) : (
          <div className="rounded-[24px] bg-[#FFF1E9] border border-[#DBC2B1] p-7 text-center">
            <p className="font-title text-base font-semibold text-[#231A14]">
              Belum ada pengumuman terpublikasi di kategori ini.
            </p>
            <p className="font-body text-sm text-[#554337] mt-1">
              Info terbaru dari pengurus kelas atau kampus akan otomatis tampil di sini.
            </p>
          </div>
        )}
      </section>

      <AnnouncementDetailSheet
        announcement={detailAnnouncement}
        onClose={() => setDetailAnnouncement(null)}
      />
    </>
  )
}
