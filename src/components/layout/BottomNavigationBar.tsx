"use client"

import React from "react"
import Link from "next/link"
import { usePortalStore } from "@/lib/portal-store"
import { ActiveTab } from "@/types"
import { CalendarDays, CheckSquare, Home, LayoutDashboard, Megaphone, SlidersHorizontal } from "lucide-react"

export function BottomNavigationBar() {
  const { activeTab, setActiveTab, userRole } = usePortalStore()
  const isPublisher = userRole === "ketua_kelas" || userRole === "pj"

  const navItems: { id: ActiveTab; label: string; icon: React.ElementType }[] = [
    { id: "overview", label: isPublisher ? "Ringkas" : "Ringkasan", icon: LayoutDashboard },
    { id: "tasks", label: "Tugas", icon: CheckSquare },
    { id: "info", label: "Info", icon: Megaphone },
    { id: "schedule", label: "Jadwal", icon: CalendarDays },
  ]

  if (isPublisher) {
    navItems.push({ id: "publisher", label: "Kelola", icon: SlidersHorizontal })
  }

  return (
    <nav
      aria-label="Navigasi Mobile Portal"
      className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-white border-t border-[#DBC2B1] px-1.5 pt-1.5 pb-[calc(0.5rem+env(safe-area-inset-bottom,0px))]"
    >
      <div className="flex items-center justify-around">
        <Link
          href="/"
          className="min-w-[50px] min-h-[44px] px-1 flex flex-col items-center justify-center gap-0.5 text-[#554337] hover:text-[#231A14] active:scale-[0.97]"
        >
          <Home className="w-5 h-5" strokeWidth={1.75} />
          <span className="font-label text-[11px] font-semibold leading-none">Beranda</span>
        </Link>

        {navItems.map((item) => {
          const Icon = item.icon
          const isActive = activeTab === item.id
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id)}
              className={`min-w-[50px] min-h-[44px] px-1 flex flex-col items-center justify-center gap-0.5 transition-colors active:scale-[0.97] cursor-pointer ${
                isActive ? "text-[#8F4A00]" : "text-[#554337] hover:text-[#231A14]"
              }`}
            >
              <Icon className="w-5 h-5" strokeWidth={isActive ? 2.25 : 1.75} />
              <span className="font-label text-[11px] font-semibold leading-none">{item.label}</span>
            </button>
          )
        })}
      </div>
    </nav>
  )
}
