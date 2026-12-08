import React from "react"
import Link from "next/link"
import { BrandLogo } from "@/components/layout/BrandLogo"

export function LandingNavbar() {
  return (
    <header className="sticky top-0 z-30 bg-[#FFF8F5] border-b border-[#DBC2B1] pt-[env(safe-area-inset-top,0px)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 md:h-20 flex items-center justify-between gap-4 sm:gap-6">
        <Link
          href="/"
          className="flex items-center gap-3 min-w-0 min-h-[44px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8F4A00] rounded-[16px]"
        >
          <BrandLogo className="w-9 h-9 md:w-10 md:h-10" />
          <div className="min-w-0 flex items-baseline gap-2">
            <span className="font-headline text-lg md:text-[20px] font-bold text-[#231A14] tracking-tight truncate">
              Chosenwan
            </span>
            <span className="hidden sm:inline font-mono text-xs font-medium text-[#8F4A00]">
              3IA01
            </span>
          </div>
        </Link>

        <nav aria-label="Navigasi utama" className="hidden md:flex items-center gap-6">
          <a
            href="#jadwal-3ia01"
            className="min-h-[44px] inline-flex items-center px-2 font-label text-sm font-semibold text-[#231A14] hover:text-[#8F4A00] transition-colors duration-150"
          >
            Jadwal 3IA01
          </a>
          <a
            href="#info-mahasiswa"
            className="min-h-[44px] inline-flex items-center px-2 font-label text-sm font-semibold text-[#554337] hover:text-[#8F4A00] transition-colors duration-150"
          >
            Lomba &amp; Info
          </a>
          <a
            href="#alur-kerja"
            className="min-h-[44px] inline-flex items-center px-2 font-label text-sm font-semibold text-[#554337] hover:text-[#8F4A00] transition-colors duration-150"
          >
            Hak Akses
          </a>
        </nav>

        <div className="flex items-center gap-2.5 shrink-0">
          <Link
            href="/portal"
            className="min-h-[44px] inline-flex items-center justify-center px-4 md:px-6 py-2 rounded-full bg-[#231A14] md:bg-[#8F4A00] text-white hover:bg-[#723A00] transition-[transform,background-color] duration-150 ease-[var(--ease-out)] font-label text-xs md:text-sm font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8F4A00] focus-visible:ring-offset-2 active:scale-[0.97]"
          >
            <span className="md:hidden">Portal 3IA01</span>
            <span className="hidden md:inline">Buka Portal 3IA01</span>
          </Link>
        </div>
      </div>
    </header>
  )
}
