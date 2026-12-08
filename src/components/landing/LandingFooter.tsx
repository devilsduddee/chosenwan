"use client"

import React from "react"
import Link from "next/link"
import { BrandLogo } from "@/components/layout/BrandLogo"

export function LandingFooter() {
  return (
    <footer className="mt-4">
      {/* Dark Banner CTA */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-10 sm:pb-14 pt-2">
        <div className="rounded-[28px] sm:rounded-[32px] bg-[#231A14] text-white p-6 sm:p-8 lg:p-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex flex-col gap-2 max-w-xl">
            <span className="font-label text-xs font-semibold text-[#FFB781]">
              Khusus Anggota &amp; Pengurus 3IA01
            </span>
            <h2 className="font-headline text-xl sm:text-2xl font-bold text-white leading-snug">
              Cek deadline tugas dan pengumuman dosen terbaru.
            </h2>
            <p className="font-body text-sm text-[#DBC2B1] leading-relaxed">
              Masuk ke dashboard kelas 3IA01 untuk memantau daftar tugas aktif, tautan
              pengumpulan, dan kabar resmi dari dosen maupun kampus.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full md:w-auto shrink-0">
            <Link
              href="/portal"
              className="min-h-[46px] inline-flex items-center justify-center px-6 py-3 rounded-full bg-[#FFEDE3] text-[#231A14] hover:bg-[#8F4A00] hover:text-white transition-[transform,background-color,color] duration-150 ease-[var(--ease-out)] font-label text-sm font-semibold active:scale-[0.97]"
            >
              Buka Dashboard 3IA01
            </Link>
            <Link
              href="/login"
              className="min-h-[46px] inline-flex items-center justify-center px-6 py-3 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 text-white transition-[transform,background-color] duration-150 ease-[var(--ease-out)] font-label text-sm font-semibold active:scale-[0.97]"
            >
              Masuk Akun
            </Link>
          </div>
        </div>
      </section>

      {/* Clean Footer */}
      <div className="border-t border-[#DBC2B1] bg-white pb-[calc(1.5rem+env(safe-area-inset-bottom,0px))] pt-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <BrandLogo className="w-8 h-8" />
            <p className="font-body text-xs sm:text-sm text-[#554337]">
              Chosenwan • Portal Informasi Mahasiswa &amp; Kelas 3IA01
            </p>
          </div>

          <div className="flex items-center gap-3 sm:gap-5">
            <a
              href="#jadwal-3ia01"
              className="min-h-[44px] px-2 inline-flex items-center font-label text-xs font-semibold text-[#554337] hover:text-[#8F4A00] transition-colors"
            >
              Jadwal
            </a>
            <a
              href="#info-mahasiswa"
              className="min-h-[44px] px-2 inline-flex items-center font-label text-xs font-semibold text-[#554337] hover:text-[#8F4A00] transition-colors"
            >
              Info &amp; Acara
            </a>
            <Link
              href="/portal"
              className="min-h-[44px] px-2 inline-flex items-center font-label text-xs font-semibold text-[#8F4A00] hover:underline"
            >
              Portal 3IA01
            </Link>
          </div>
        </div>
      </div>
    </footer>
  )
}
