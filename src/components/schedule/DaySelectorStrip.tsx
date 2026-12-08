"use client"

import React from "react"

interface DaySelectorStripProps {
  selectedDay: number // 1 (Senin) - 6 (Sabtu)
  onSelectDay: (day: number) => void
  classCounts?: Record<number, number>
}

export function DaySelectorStrip({
  selectedDay,
  onSelectDay,
  classCounts,
}: DaySelectorStripProps) {
  const days = [
    { dayNumber: 1, label: "Sen", full: "Senin" },
    { dayNumber: 2, label: "Sel", full: "Selasa" },
    { dayNumber: 3, label: "Rab", full: "Rabu" },
    { dayNumber: 4, label: "Kam", full: "Kamis" },
    { dayNumber: 5, label: "Jum", full: "Jumat" },
    { dayNumber: 6, label: "Sab", full: "Sabtu" },
  ]

  return (
    <div className="grid grid-cols-6 gap-1 bg-white p-1.5 rounded-full border border-[#DBC2B1]">
      {days.map((d) => {
        const isActive = selectedDay === d.dayNumber
        const count = classCounts?.[d.dayNumber] ?? 0

        return (
          <button
            key={d.dayNumber}
            type="button"
            onClick={() => onSelectDay(d.dayNumber)}
            aria-label={`Pilih hari ${d.full} (${count} kelas)`}
            className={`min-h-[46px] py-2 px-1 rounded-full flex flex-col items-center justify-center transition-colors duration-150 select-none cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8F4A00] active:scale-95 ${
              isActive
                ? "bg-[#231A14] text-white font-bold"
                : "text-[#554337] hover:text-[#231A14] hover:bg-[#FFF1E9]"
            }`}
          >
            <span className="font-label text-xs uppercase tracking-wide leading-none">
              {d.label}
            </span>
            <span
              className={`w-1.5 h-1.5 rounded-full mt-1.5 transition-colors ${
                isActive ? "bg-[#FFB781]" : count > 0 ? "bg-[#8F4A00]" : "bg-transparent"
              }`}
            />
          </button>
        )
      })}
    </div>
  )
}
