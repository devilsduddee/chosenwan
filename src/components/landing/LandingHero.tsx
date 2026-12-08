"use client"

import React from "react"
import Link from "next/link"
import { usePortalStore } from "@/lib/portal-store"
import { useCurrentTime } from "@/lib/use-current-time"
import { usePwa } from "@/lib/pwa-context"
import { BlurFade } from "@/components/magicui/blur-fade"
import { ArrowDown, Lock, MapPin, Smartphone } from "lucide-react"

const DAY_NAMES: Record<number, string> = {
  1: "Senin",
  2: "Selasa",
  3: "Rabu",
  4: "Kamis",
  5: "Jumat",
  6: "Sabtu",
}

export function LandingHero() {
  const { schedules, announcements } = usePortalStore()
  const { currentDay } = useCurrentTime()
  const { isStandalone, triggerInstall, openModal } = usePwa()

  const todaySlots = schedules
    .filter((s) => s.day_of_week === currentDay)
    .sort((a, b) => a.start_time.localeCompare(b.start_time))

  // If today has no slots, fall back to the earliest day in schedules so the preview shows real class data
  const fallbackDay =
    todaySlots.length > 0
      ? currentDay
      : schedules.length > 0
      ? Math.min(...schedules.map((s) => s.day_of_week))
      : currentDay

  const previewSlots = (
    todaySlots.length > 0
      ? todaySlots
      : schedules
          .filter((s) => s.day_of_week === fallbackDay)
          .sort((a, b) => a.start_time.localeCompare(b.start_time))
  ).slice(0, 3)

  const previewDayName = DAY_NAMES[fallbackDay] || "Senin"
  const isTodayShown = fallbackDay === currentDay

  const latestEvent = announcements.find((a) => a.status === "PUBLISHED") || null

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-5 sm:pt-8 pb-6 sm:pb-10">
      <div className="rounded-[28px] sm:rounded-[32px] bg-[#FFEDE3] p-5 sm:p-8 lg:p-11 grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-10 items-center">
        {/* Left Column: Direct Editorial Headline & Actions */}
        <div className="lg:col-span-7 flex flex-col gap-5 sm:gap-6">
          <BlurFade delay={0.03} inView={false}>
            <p className="font-label text-xs sm:text-sm font-semibold text-[#8F4A00]">
              Portal Informasi Kelas 3IA01
            </p>
          </BlurFade>

          <BlurFade delay={0.08} inView={false}>
            <h1 className="font-headline text-[30px] leading-[36px] tracking-[-0.5px] sm:text-[40px] sm:leading-[46px] lg:text-[46px] lg:leading-[52px] lg:tracking-[-0.75px] font-bold text-[#2F1400] text-balance">
              Jadwal kuliah 3IA01, info lomba, dan tugas kelas di satu tempat.
            </h1>
          </BlurFade>

          <BlurFade delay={0.13} inView={false}>
            <p className="font-body text-sm sm:text-base text-[#554337] leading-relaxed max-w-prose text-pretty">
              Pantau jadwal harian kelas dan agenda lomba kampus secara langsung tanpa login. Masuk
              akun kelas untuk memeriksa tenggat tugas dan tautan pengumpulan.
            </p>
          </BlurFade>

          <BlurFade delay={0.18} inView={false} className="space-y-2.5 pt-1">
            <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3">
              <a
                href="#jadwal-3ia01"
                className="min-h-[48px] inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-[#231A14] text-white hover:bg-[#8F4A00] transition-[transform,background-color] duration-150 ease-[var(--ease-out)] font-label text-sm font-semibold active:scale-[0.97]"
              >
                <span>Cek Jadwal Hari Ini</span>
                <ArrowDown className="w-4 h-4" strokeWidth={2} />
              </a>

              <Link
                href="/login"
                className="min-h-[48px] inline-flex items-center justify-center px-6 py-3 rounded-full bg-white text-[#231A14] border border-[#DBC2B1] hover:bg-[#FFF1E9] transition-[transform,background-color] duration-150 ease-[var(--ease-out)] font-label text-sm font-semibold active:scale-[0.97]"
              >
                Masuk Akun Kelas
              </Link>
            </div>

            {!isStandalone && (
              <div className="flex flex-wrap items-center gap-2 pt-0.5 text-xs text-[#554337]">
                <button
                  type="button"
                  onClick={triggerInstall}
                  className="min-h-[44px] px-2 inline-flex items-center gap-1.5 font-label font-semibold text-[#8F4A00] hover:underline cursor-pointer"
                >
                  <Smartphone className="w-3.5 h-3.5 shrink-0" strokeWidth={2} />
                  <span>Pasang di HP</span>
                </button>
                <span aria-hidden="true" className="text-[#DBC2B1]">•</span>
                <button
                  type="button"
                  onClick={openModal}
                  className="min-h-[44px] px-2 font-body underline underline-offset-2 hover:text-[#231A14] cursor-pointer"
                >
                  Panduan iOS &amp; Android
                </button>
              </div>
            )}
          </BlurFade>
        </div>

        {/* Right Column: Live Schedule & Notice Preview Card */}
        <div className="lg:col-span-5">
          <BlurFade delay={0.14} inView={false}>
            <div className="w-full max-w-md mx-auto lg:ml-auto rounded-[24px] bg-white border border-[#DBC2B1] p-4 sm:p-5 shadow-sm space-y-3.5">
              <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#DBC2B1]/70">
                <div className="min-w-0">
                  <p className="font-label text-xs font-semibold text-[#8F4A00]">
                    {isTodayShown ? `Jadwal Hari Ini (${previewDayName})` : `Jadwal ${previewDayName}`}
                  </p>
                  <p className="font-title text-sm font-bold text-[#231A14] truncate">
                    Kelas 3IA01
                  </p>
                </div>
                <span className="px-3 py-1 rounded-full bg-[#FFF1E9] text-[#2F1400] font-label text-xs font-semibold shrink-0">
                  {previewSlots.length} Matkul
                </span>
              </div>

              {previewSlots.length > 0 ? (
                <div className="space-y-2.5">
                  {previewSlots.map((slot) => (
                    <div
                      key={slot.id}
                      className="rounded-[16px] bg-[#FFF8F5] border border-[#DBC2B1]/70 px-3.5 py-2.5 flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <p className="font-mono text-[11px] font-medium text-[#8F4A00] tabular-nums">
                          {slot.start_time} - {slot.end_time}
                        </p>
                        <p className="font-title text-xs sm:text-sm font-semibold text-[#231A14] truncate mt-0.5">
                          {slot.course?.name || "Mata Kuliah"}
                        </p>
                      </div>
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#DEE1FF] text-[#001258] font-label text-[11px] font-semibold shrink-0">
                        <MapPin className="w-3 h-3 shrink-0" strokeWidth={2} />
                        {slot.room}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="rounded-[16px] bg-[#FFF8F5] border border-[#DBC2B1]/70 p-4 text-center">
                  <p className="font-body text-xs text-[#554337]">
                    Buka bagian jadwal di bawah untuk memilih hari kuliah.
                  </p>
                </div>
              )}

              <div className="rounded-[18px] bg-[#231A14] text-white p-3.5 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#FFEDE3] text-[#231A14] font-label text-[11px] font-semibold">
                    <Lock className="w-3 h-3" strokeWidth={2} />
                    <span>Tugas Privat 3IA01</span>
                  </span>
                  <Link
                    href="/portal"
                    className="font-label text-xs font-semibold text-[#FFB781] hover:underline"
                  >
                    Buka Portal
                  </Link>
                </div>
                <p className="font-body text-xs text-[#DBC2B1] leading-snug line-clamp-1">
                  {latestEvent
                    ? `Info terbaru: ${latestEvent.title}`
                    : "Daftar tugas & link pengumpulan dilindungi sesi login."}
                </p>
              </div>
            </div>
          </BlurFade>
        </div>
      </div>
    </section>
  )
}
