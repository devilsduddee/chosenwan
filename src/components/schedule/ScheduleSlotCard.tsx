"use client"

import React from "react"
import { Schedule } from "@/types"
import { Clock, MapPin, User, Edit3, Trash2 } from "lucide-react"

interface ScheduleSlotCardProps {
  schedule: Schedule
  canManage?: boolean
  nestedInPeach?: boolean
  onEdit?: () => void
  onDelete?: () => void
}

export function ScheduleSlotCard({
  schedule,
  canManage = false,
  nestedInPeach = false,
  onEdit,
  onDelete,
}: ScheduleSlotCardProps) {
  return (
    <div
      className={`rounded-[16px] p-4 border border-[#DBC2B1]/80 transition-colors duration-150 h-full flex flex-col justify-between gap-3 ${
        nestedInPeach ? "bg-white" : "bg-[#FFF1E9]"
      }`}
    >
      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="inline-flex items-center gap-1.5 font-mono text-xs font-medium text-[#8F4A00]">
            <Clock className="w-3.5 h-3.5 shrink-0" strokeWidth={2} />
            <span>
              {schedule.start_time} – {schedule.end_time}
            </span>
          </div>

          <div className="inline-flex items-center gap-1 font-label text-xs font-semibold bg-[#DEE1FF] text-[#001258] px-2.5 py-0.5 rounded-full max-w-[160px]">
            <MapPin className="w-3 h-3 shrink-0" strokeWidth={2} />
            <span className="truncate">{schedule.room}</span>
          </div>
        </div>

        <div className="space-y-0.5">
          <span className="font-mono text-[11px] font-medium text-[#554337] uppercase">
            {schedule.course?.code}
          </span>
          <h4 className="font-title text-base font-semibold text-[#231A14] leading-snug">
            {schedule.course?.name}
          </h4>
        </div>
      </div>

      {(schedule.lecturer_name || canManage) && (
        <div className="pt-2.5 border-t border-[#DBC2B1]/60 flex items-center justify-between gap-2 text-xs text-[#554337]">
          {schedule.lecturer_name ? (
            <div className="flex items-start gap-1.5 min-w-0">
              <User className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#8F4A00]" strokeWidth={1.75} />
              <span className="font-body text-xs leading-snug break-words">
                {schedule.lecturer_name}
              </span>
            </div>
          ) : (
            <span />
          )}

          {canManage && (
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={onEdit}
                className="w-11 h-11 rounded-full flex items-center justify-center bg-white hover:bg-[#FFEDE3] text-[#8F4A00] transition-colors active:scale-[0.97] cursor-pointer"
                title="Edit Slot Jadwal"
                aria-label="Edit Slot Jadwal"
              >
                <Edit3 className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={onDelete}
                className="w-11 h-11 rounded-full flex items-center justify-center bg-white hover:bg-[#FFDAD6] text-[#554337] hover:text-[#BA1A1A] transition-colors active:scale-[0.97] cursor-pointer"
                title="Hapus Slot Jadwal"
                aria-label="Hapus Slot Jadwal"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
