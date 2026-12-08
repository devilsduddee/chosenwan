"use client"

import React from "react"
import Link from "next/link"
import { usePortalStore } from "@/lib/portal-store"
import { BrandLogo } from "@/components/layout/BrandLogo"
import { ActiveTab } from "@/types"
import {
  ArrowUpRight,
  CalendarDays,
  CheckSquare,
  LayoutDashboard,
  LogIn,
  LogOut,
  Megaphone,
  SlidersHorizontal,
  Upload,
} from "lucide-react"

export function DesktopSidebar() {
  const {
    activeTab,
    setActiveTab,
    userRole,
    currentUser,
    logoutPublisher,
    setEditingContent,
    setIsEditorOpen,
  } = usePortalStore()

  const isPublisher = userRole === "ketua_kelas" || userRole === "pj"

  const navItems: { id: ActiveTab; label: string; icon: React.ElementType }[] = [
    { id: "overview", label: "Ringkasan", icon: LayoutDashboard },
    { id: "tasks", label: "Deadline Tugas", icon: CheckSquare },
    { id: "info", label: "Info Dosen & Kampus", icon: Megaphone },
    { id: "schedule", label: "Jadwal 3IA01", icon: CalendarDays },
  ]

  if (isPublisher) {
    navItems.push({ id: "publisher", label: "Kelola & Draft", icon: SlidersHorizontal })
  }

  const roleLabel =
    userRole === "ketua_kelas"
      ? "Ketua Kelas 3IA01"
      : userRole === "pj"
      ? "PJ Matkul 3IA01"
      : userRole === "member"
      ? "Anggota Kelas 3IA01"
      : "Tamu Publik"

  const initials = (currentUser.name || "3A")
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || "")
    .join("") || "3A"

  return (
    <aside className="hidden lg:flex w-64 shrink-0 min-h-dvh sticky top-0 h-dvh bg-white border-r border-[#DBC2B1] p-6 flex-col justify-between gap-6">
      <div className="flex flex-col gap-7">
        <Link
          href="/"
          className="flex items-center gap-3 rounded-[16px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8F4A00]"
        >
          <BrandLogo className="w-10 h-10" />
          <div className="min-w-0">
            <span className="font-headline text-lg font-semibold text-[#231A14] block leading-tight truncate">
              Chosenwan
            </span>
            <span className="font-label text-xs font-semibold text-[#8F4A00] block truncate">
              {isPublisher ? "Portal 3IA01 • Publisher" : "Portal Kelas 3IA01"}
            </span>
          </div>
        </Link>

        <nav aria-label="Menu Portal 3IA01" className="flex flex-col gap-1.5">
          {navItems.map((item) => {
            const Icon = item.icon
            const isActive = activeTab === item.id
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`w-full min-h-[44px] flex items-center gap-3 px-4 py-2.5 rounded-full font-label text-sm font-semibold transition-[transform,background-color,color] duration-150 ease-[var(--ease-out)] active:scale-[0.98] cursor-pointer text-left ${
                  isActive
                    ? "bg-[#FFEDE3] text-[#2F1400]"
                    : "text-[#554337] hover:bg-[#FFF1E9] hover:text-[#231A14]"
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" strokeWidth={isActive ? 2.2 : 1.75} />
                <span className="truncate">{item.label}</span>
              </button>
            )
          })}

          {isPublisher && (
            <button
              type="button"
              onClick={() => {
                setEditingContent(null)
                setIsEditorOpen(true)
              }}
              className="w-full min-h-[44px] flex items-center gap-3 px-4 py-2.5 rounded-full text-[#554337] hover:bg-[#FFF1E9] hover:text-[#8F4A00] font-label text-sm font-semibold transition-[transform,background-color,color] duration-150 ease-[var(--ease-out)] active:scale-[0.98] cursor-pointer text-left"
            >
              <Upload className="w-4 h-4 shrink-0" strokeWidth={1.75} />
              <span className="truncate">Upload Info / Tugas</span>
            </button>
          )}
        </nav>
      </div>

      {/* Bottom: External Link to Landing & User Profile Card */}
      <div className="space-y-3">
        <Link
          href="/"
          className="w-full min-h-[44px] flex items-center justify-between gap-2 px-4 py-2 rounded-full border border-[#DBC2B1]/80 bg-[#FFF8F5] text-[#554337] hover:bg-[#FFF1E9] hover:text-[#231A14] font-label text-xs font-semibold transition-colors duration-150"
        >
          <span className="truncate">Ke Beranda Landing</span>
          <ArrowUpRight className="w-4 h-4 shrink-0 text-[#8F4A00]" strokeWidth={1.75} />
        </Link>

        <div className="rounded-[24px] bg-[#FFF1E9] p-4 space-y-3 border border-[#DBC2B1]/60">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-full bg-[#8F4A00] text-white font-headline text-sm font-bold flex items-center justify-center shrink-0">
            {initials}
          </div>
          <div className="min-w-0">
            <p className="font-title text-sm font-semibold text-[#231A14] truncate">
              {currentUser.name}
            </p>
            <p className="font-body text-xs text-[#554337] truncate">{roleLabel}</p>
          </div>
        </div>

        {userRole === "guest" ? (
          <Link
            href="/login"
            className="w-full min-h-[44px] rounded-full bg-[#231A14] hover:bg-[#8F4A00] text-white font-label text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-[transform,background-color] duration-150 active:scale-[0.97]"
          >
            <LogIn className="w-3.5 h-3.5" />
            <span>Masuk Akun Kelas</span>
          </Link>
        ) : (
          <button
            type="button"
            onClick={() => void logoutPublisher()}
            className="w-full min-h-[44px] rounded-full bg-white hover:bg-[#FFDAD6] border border-[#DBC2B1] text-[#554337] hover:text-[#93000A] font-label text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-[transform,background-color,color] duration-150 active:scale-[0.97] cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Keluar Sesi</span>
          </button>
        )}
        </div>
      </div>
    </aside>
  )
}
