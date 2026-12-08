"use client"

import React from "react"
import { usePortalStore } from "@/lib/portal-store"
import { WifiOff, RotateCcw } from "lucide-react"

export function PortalStatusBanner() {
  const { isLoading, hasError, errorMessage, refreshData } = usePortalStore()

  if (hasError) {
    return (
      <div
        role="alert"
        className="mb-5 rounded-[24px] bg-[#FFDAD6] border border-[#BA1A1A]/30 p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3"
      >
        <div className="flex items-start gap-2.5 text-xs sm:text-sm text-[#93000A]">
          <WifiOff className="w-4 h-4 text-[#BA1A1A] shrink-0 mt-0.5" />
          <span className="font-label font-semibold leading-relaxed">
            {errorMessage || "Gagal memuat info terbaru. Periksa koneksi internetmu."}
          </span>
        </div>
        <button
          type="button"
          onClick={() => refreshData()}
          className="min-h-[44px] px-5 rounded-full bg-[#231A14] hover:bg-[#8F4A00] text-white font-label text-xs font-semibold inline-flex items-center gap-1.5 shrink-0 cursor-pointer active:scale-[0.98]"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Coba Lagi</span>
        </button>
      </div>
    )
  }

  if (isLoading) {
    return (
      <div className="space-y-4 mb-5" aria-busy="true" aria-label="Memuat data portal">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="h-28 rounded-[24px] bg-white border border-[#DBC2B1] animate-pulse" />
          <div className="h-28 rounded-[24px] bg-white border border-[#DBC2B1] animate-pulse" />
          <div className="h-28 rounded-[24px] bg-white border border-[#DBC2B1] animate-pulse" />
        </div>
        <div className="h-44 rounded-[24px] bg-white border border-[#DBC2B1] animate-pulse" />
      </div>
    )
  }

  return null
}
