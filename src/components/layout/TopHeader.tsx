"use client"

import React from "react"
import Link from "next/link"
import { usePortalStore } from "@/lib/portal-store"
import { useCurrentTime } from "@/lib/use-current-time"
import { formatIndonesianDate } from "@/lib/date-utils"
import { BrandLogo } from "@/components/layout/BrandLogo"
import { LogIn, LogOut, Plus, SlidersHorizontal } from "lucide-react"

export function TopHeader() {
  const {
    activeTab,
    setActiveTab,
    userRole,
    currentUser,
    logoutPublisher,
    setIsEditorOpen,
    setEditingContent,
  } = usePortalStore()
  const { now, mounted } = useCurrentTime()

  const isPublisher = userRole === "ketua_kelas" || userRole === "pj"

  const todayFormatted =
    mounted && now > 0
      ? formatIndonesianDate(now, { showDayName: true, showYear: true })
      : "Semester Ganjil 3IA01"

  const tabHeadingMap = {
    overview: userRole === "guest" ? "Ringkasan 3IA01" : `Ringkasan ${currentUser.name}`,
    tasks: "Deadline Tugas",
    info: "Info Dosen & Kampus",
    schedule: "Jadwal 3IA01",
    publisher: "Kelola & Draft",
  }

  const roleLabel =
    userRole === "ketua_kelas"
      ? "Ketua Kelas"
      : userRole === "pj"
      ? "PJ Matkul"
      : userRole === "member"
      ? "Anggota Kelas"
      : "Tamu Publik"

  const initials = (currentUser.name || "3A")
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || "")
    .join("") || "3A"

  const handleCreateNew = () => {
    setEditingContent(null)
    setIsEditorOpen(true)
  }

  return (
    <header className="sticky top-0 z-30 bg-[#FFF8F5] border-b border-[#DBC2B1] pt-[env(safe-area-inset-top,0px)]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 lg:py-5 flex items-center justify-between gap-3">
        {/* Left: Mobile/Tablet Identity vs Desktop Page Title */}
        <div className="flex items-center gap-3 min-w-0">
          {userRole === "guest" ? (
            <Link href="/" className="lg:hidden shrink-0 rounded-[14px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8F4A00]">
              <BrandLogo className="w-10 h-10" />
            </Link>
          ) : (
            <div className="lg:hidden w-10 h-10 rounded-full bg-[#8F4A00] text-white font-headline text-xs font-bold flex items-center justify-center shrink-0">
              {initials}
            </div>
          )}

          <div className="min-w-0">
            <h1 className="font-headline text-base sm:text-lg lg:text-[24px] lg:leading-[32px] font-bold text-[#231A14] tracking-tight truncate">
              <span className="lg:hidden">
                {userRole === "guest" ? "Chosenwan 3IA01" : `Halo, ${currentUser.name}`}
              </span>
              <span className="hidden lg:inline">{tabHeadingMap[activeTab]}</span>
            </h1>
            <p className="font-body text-xs sm:text-sm text-[#554337] truncate" suppressHydrationWarning>
              <span className="lg:hidden">Kelas 3IA01 • {roleLabel}</span>
              <span className="hidden lg:inline">{todayFormatted} • Kelas 3IA01</span>
            </p>
          </div>
        </div>

        {/* Right: Publisher CTA / Auth Controls (>= 44px touch targets) */}
        <div className="flex items-center gap-2 shrink-0">
          {userRole === "guest" ? (
            <Link
              href="/login"
              className="min-h-[44px] px-4 sm:px-5 rounded-full bg-[#231A14] hover:bg-[#8F4A00] text-white font-label text-xs sm:text-sm font-semibold inline-flex items-center gap-2 transition-[transform,background-color] duration-150 ease-[var(--ease-out)] active:scale-[0.97]"
            >
              <LogIn className="w-4 h-4" strokeWidth={2} />
              <span>Masuk Akun</span>
            </Link>
          ) : (
            <>
              {isPublisher && (
                <>
                  <button
                    type="button"
                    onClick={() => setActiveTab(activeTab === "publisher" ? "overview" : "publisher")}
                    aria-label="Buka Kelola & Draft"
                    className={`lg:hidden min-h-[44px] px-3 rounded-full border inline-flex items-center gap-1.5 font-label text-xs font-semibold transition-[transform,background-color] duration-150 active:scale-[0.97] cursor-pointer ${
                      activeTab === "publisher"
                        ? "bg-[#FFEDE3] border-[#8F4A00] text-[#8F4A00]"
                        : "bg-white border-[#DBC2B1] text-[#554337]"
                    }`}
                  >
                    <SlidersHorizontal className="w-4 h-4 shrink-0" strokeWidth={2} />
                    <span className="hidden sm:inline">Kelola</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleCreateNew}
                    aria-label="Tambah Info atau Tugas"
                    className="min-h-[44px] w-11 lg:w-auto lg:px-5 rounded-full bg-[#231A14] hover:bg-[#8F4A00] text-white font-label text-sm font-semibold inline-flex items-center justify-center gap-2 transition-[transform,background-color] duration-150 ease-[var(--ease-out)] cursor-pointer active:scale-[0.97]"
                  >
                    <Plus className="w-4 h-4" strokeWidth={2.2} />
                    <span className="hidden lg:inline">Tambah Info / Tugas</span>
                  </button>
                </>
              )}

              <button
                type="button"
                onClick={() => void logoutPublisher()}
                aria-label="Keluar sesi"
                title="Keluar sesi"
                className="lg:hidden w-11 h-11 rounded-full bg-white border border-[#DBC2B1] text-[#554337] hover:text-[#BA1A1A] flex items-center justify-center transition-[transform,color] duration-150 active:scale-[0.97] cursor-pointer"
              >
                <LogOut className="w-4 h-4" strokeWidth={1.75} />
              </button>
            </>
          )}
        </div>
      </div>
    </header>
  )
}
