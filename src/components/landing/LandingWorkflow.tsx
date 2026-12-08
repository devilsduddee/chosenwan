"use client"

import React from "react"
import Link from "next/link"
import { Globe, Lock, ShieldCheck } from "lucide-react"
import { BlurFade } from "@/components/magicui/blur-fade"

export function LandingWorkflow() {
  return (
    <section
      id="alur-kerja"
      className="scroll-mt-20 md:scroll-mt-24 max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-12 border-t border-[#DBC2B1]/70"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
        {/* Left Anchor Column: Clear Access Overview + Public Access */}
        <BlurFade delay={0.04} className="lg:col-span-5 flex flex-col gap-5">
          <div className="space-y-2">
            <h2 className="font-headline text-[24px] leading-[30px] sm:text-[32px] sm:leading-[40px] font-bold tracking-[-0.4px] text-[#231A14]">
              Batas akses jelas antara info publik dan ruang kelas.
            </h2>
            <p className="font-body text-sm text-[#554337] leading-relaxed">
              Jadwal kuliah dan pengumuman kampus dapat dibuka siapa saja, sedangkan daftar tugas
              dan pengelolaannya hanya terbuka untuk anggota terautentikasi.
            </p>
          </div>

          <div className="rounded-[24px] bg-white border border-[#DBC2B1] p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="w-10 h-10 rounded-[12px] bg-[#DCFCE7] flex items-center justify-center text-[#14532D] shrink-0">
                  <Globe className="w-5 h-5" strokeWidth={2} />
                </span>
                <h3 className="font-title text-base font-semibold text-[#231A14] truncate">
                  Pengunjung Publik
                </h3>
              </div>
              <span className="shrink-0 whitespace-nowrap font-label text-xs font-semibold bg-[#DCFCE7] text-[#14532D] px-3 py-1 rounded-full">
                Tanpa Login
              </span>
            </div>

            <p className="font-body text-sm text-[#554337] leading-relaxed">
              Lihat jadwal kuliah harian kelas 3IA01, pengumuman dosen yang diterbitkan, serta
              informasi lomba berposter dari beranda maupun portal.
            </p>

            <Link
              href="/portal?tab=schedule"
              className="min-h-[44px] px-5 rounded-full bg-[#231A14] text-white hover:bg-[#8F4A00] font-label text-xs sm:text-sm font-semibold inline-flex items-center justify-center transition-[transform,background-color] duration-150 ease-[var(--ease-out)] active:scale-[0.97] w-full sm:w-auto"
            >
              Buka Jadwal Publik
            </Link>
          </div>
        </BlurFade>

        {/* Right Asymmetric Stack: Authenticated Roles */}
        <div className="lg:col-span-7 flex flex-col gap-4 sm:gap-5">
          <BlurFade delay={0.08}>
            <div className="rounded-[24px] bg-[#DEE1FF] border border-[#DBC2B1]/60 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
              <div className="space-y-2 max-w-lg">
                <div className="flex items-center gap-2.5 flex-wrap">
                  <span className="w-9 h-9 rounded-[12px] bg-white flex items-center justify-center text-[#3B54C5] shrink-0">
                    <Lock className="w-4 h-4" strokeWidth={2} />
                  </span>
                  <h3 className="font-title text-base sm:text-lg font-semibold text-[#001258]">
                    Anggota Kelas 3IA01
                  </h3>
                  <span className="font-label text-[11px] font-semibold bg-white text-[#001258] px-2.5 py-0.5 rounded-full">
                    Privat Kelas
                  </span>
                </div>
                <p className="font-body text-sm text-[#001258]/85 leading-relaxed">
                  Masuk menggunakan akun kelas untuk memantau tugas prioritas di bawah 24 jam,
                  instruksi pengerjaan, dan menyalin ringkasan ke WhatsApp.
                </p>
              </div>

              <Link
                href="/login"
                className="min-h-[44px] px-5 rounded-full bg-white text-[#001258] hover:bg-[#FFF8F5] font-label text-xs sm:text-sm font-semibold inline-flex items-center justify-center transition-[transform,background-color] duration-150 ease-[var(--ease-out)] active:scale-[0.97] shrink-0"
              >
                Masuk Anggota
              </Link>
            </div>
          </BlurFade>

          <BlurFade delay={0.12}>
            <div className="rounded-[24px] bg-[#FFEDE3] border border-[#DBC2B1] p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
              <div className="space-y-2 max-w-lg">
                <div className="flex items-center gap-2.5 flex-wrap">
                  <span className="w-9 h-9 rounded-[12px] bg-[#8F4A00] flex items-center justify-center text-white shrink-0">
                    <ShieldCheck className="w-4 h-4" strokeWidth={2} />
                  </span>
                  <h3 className="font-title text-base sm:text-lg font-semibold text-[#2F1400]">
                    Ketua Kelas &amp; PJ Matkul
                  </h3>
                  <span className="font-label text-[11px] font-semibold bg-[#231A14] text-white px-2.5 py-0.5 rounded-full">
                    Publisher
                  </span>
                </div>
                <p className="font-body text-sm text-[#554337] leading-relaxed">
                  Terbitkan tugas baru, perbarui slot jadwal mingguan, unggah poster ke ImageKit, dan
                  atur draft konten sebelum dibagikan ke kelas.
                </p>
              </div>

              <Link
                href="/login"
                className="min-h-[44px] px-5 rounded-full bg-[#8F4A00] hover:bg-[#723A00] text-white font-label text-xs sm:text-sm font-semibold inline-flex items-center justify-center transition-[transform,background-color] duration-150 ease-[var(--ease-out)] active:scale-[0.97] shrink-0"
              >
                Masuk Pengurus
              </Link>
            </div>
          </BlurFade>
        </div>
      </div>
    </section>
  )
}
