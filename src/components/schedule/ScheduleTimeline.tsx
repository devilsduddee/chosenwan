"use client"

import React, { useState } from "react"
import { usePortalStore } from "@/lib/portal-store"
import { useCurrentTime } from "@/lib/use-current-time"
import { Schedule } from "@/types"
import { DaySelectorStrip } from "@/components/schedule/DaySelectorStrip"
import { ScheduleSlotCard } from "@/components/schedule/ScheduleSlotCard"
import { ScheduleEditorDialog } from "@/components/schedule/ScheduleEditorDialog"
import { DeleteConfirmDialog } from "@/components/publisher/DeleteConfirmDialog"
import { Coffee, Plus } from "lucide-react"

const WEEK_DAYS = [
  { id: 1, name: "Senin" },
  { id: 2, name: "Selasa" },
  { id: 3, name: "Rabu" },
  { id: 4, name: "Kamis" },
  { id: 5, name: "Jumat" },
  { id: 6, name: "Sabtu" },
]

export function ScheduleTimeline() {
  const { schedules, userRole, deleteSchedule } = usePortalStore()
  const { currentDay } = useCurrentTime()

  const [userSelectedDay, setUserSelectedDay] = useState<number | null>(null)
  const selectedDay = userSelectedDay ?? currentDay

  const [isScheduleEditorOpen, setIsScheduleEditorOpen] = useState(false)
  const [editingSchedule, setEditingSchedule] = useState<Schedule | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<Schedule | null>(null)

  const canManageSchedule = userRole === "ketua_kelas" || userRole === "pj"

  const classCounts = schedules.reduce<Record<number, number>>((acc, s) => {
    acc[s.day_of_week] = (acc[s.day_of_week] ?? 0) + 1
    return acc
  }, {})

  const mobileDaySchedules = schedules
    .filter((s) => s.day_of_week === selectedDay)
    .sort((a, b) => a.start_time.localeCompare(b.start_time))

  const handleOpenCreate = (dayNum?: number) => {
    if (dayNum) setUserSelectedDay(dayNum)
    setEditingSchedule(null)
    setIsScheduleEditorOpen(true)
  }

  const handleOpenEdit = (slot: Schedule) => {
    setEditingSchedule(slot)
    setIsScheduleEditorOpen(true)
  }

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return
    try {
      await deleteSchedule(deleteTarget.id)
    } finally {
      setDeleteTarget(null)
    }
  }

  // Place Today first at top as full-width Peach card, and other days in balanced 2-column grid
  const todayDayObj = WEEK_DAYS.find((d) => d.id === currentDay) || WEEK_DAYS[0]
  const otherDays = WEEK_DAYS.filter(
    (d) => d.id !== todayDayObj.id && ((classCounts[d.id] ?? 0) > 0 || d.id <= 5)
  )
  const todaySlots = schedules
    .filter((s) => s.day_of_week === todayDayObj.id)
    .sort((a, b) => a.start_time.localeCompare(b.start_time))
  const todayGridCols =
    todaySlots.length === 1
      ? "grid-cols-1 max-w-2xl"
      : todaySlots.length === 2
      ? "grid-cols-1 md:grid-cols-2"
      : "grid-cols-1 md:grid-cols-2 xl:grid-cols-3"

  return (
    <div className="space-y-5 sm:space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <h2 className="font-headline text-xl sm:text-2xl font-bold text-[#231A14]">
            Jadwal Kuliah 3IA01
          </h2>
          <p className="font-body text-xs sm:text-sm text-[#554337]">
            Jadwal Perkuliahan Semester Ganjil. Perubahan ruangan tampil di tab Info.
          </p>
        </div>

        {canManageSchedule && (
          <button
            type="button"
            onClick={() => handleOpenCreate()}
            className="min-h-[44px] px-5 rounded-full bg-[#231A14] hover:bg-[#8F4A00] text-white font-label text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 shrink-0 transition-colors active:scale-95 cursor-pointer"
          >
            <Plus className="w-4 h-4" strokeWidth={2} />
            <span>Tambah Jadwal</span>
          </button>
        )}
      </div>

      {/* MOBILE VIEW: Day Selector Strip + Active Day Peach Bento Card */}
      <div className="md:hidden space-y-4">
        <DaySelectorStrip
          selectedDay={selectedDay}
          onSelectDay={setUserSelectedDay}
          classCounts={classCounts}
        />

        <section className="rounded-[24px] bg-[#FFEDE3] p-5 border border-[#DBC2B1] space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-title text-lg font-semibold text-[#2F1400]">
              {WEEK_DAYS.find((d) => d.id === selectedDay)?.name}
              {selectedDay === currentDay ? " (Hari Ini)" : ""}
            </h3>
            <span className="px-3 py-1 rounded-full bg-[#231A14] text-white font-label text-xs font-semibold">
              {mobileDaySchedules.length} Matkul
            </span>
          </div>

          {mobileDaySchedules.length > 0 ? (
            <div className="flex flex-col gap-3">
              {mobileDaySchedules.map((slot) => (
                <ScheduleSlotCard
                  key={slot.id}
                  schedule={slot}
                  nestedInPeach
                  canManage={canManageSchedule}
                  onEdit={() => handleOpenEdit(slot)}
                  onDelete={() => setDeleteTarget(slot)}
                />
              ))}
            </div>
          ) : (
            <div className="rounded-[16px] bg-white p-6 text-center space-y-2">
              <div className="w-10 h-10 rounded-full bg-[#FFF1E9] text-[#8F4A00] flex items-center justify-center mx-auto">
                <Coffee className="w-5 h-5" />
              </div>
              <p className="font-title text-sm font-semibold text-[#231A14]">
                Tidak Ada Perkuliahan
              </p>
              <p className="font-body text-xs text-[#554337]">
                Tidak ada mata kuliah terjadwal di hari{" "}
                {WEEK_DAYS.find((d) => d.id === selectedDay)?.name}.
              </p>
            </div>
          )}
        </section>
      </div>

      {/* DESKTOP VIEW: Featured Today Peach Bento + Balanced 2-Column Weekly Grid */}
      <div className="hidden md:flex flex-col gap-5">
        <section className="rounded-[24px] p-6 border border-[#DBC2B1] bg-[#FFEDE3] flex flex-col gap-4">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-title text-lg font-semibold text-[#2F1400]">
              {todayDayObj.name} (Hari Ini)
            </h3>
            <span className="px-3 py-1 rounded-full bg-[#231A14] text-white font-label text-xs font-semibold">
              Aktif • {todaySlots.length} Matkul
            </span>
          </div>

          {todaySlots.length > 0 ? (
            <div className={`grid ${todayGridCols} gap-4`}>
              {todaySlots.map((slot) => (
                <ScheduleSlotCard
                  key={slot.id}
                  schedule={slot}
                  nestedInPeach
                  canManage={canManageSchedule}
                  onEdit={() => handleOpenEdit(slot)}
                  onDelete={() => setDeleteTarget(slot)}
                />
              ))}
            </div>
          ) : (
            <div className="rounded-[16px] p-5 text-center border border-dashed border-[#DBC2B1] bg-white">
              <p className="font-body text-xs sm:text-sm text-[#554337]">
                Tidak ada perkuliahan rutin pada hari {todayDayObj.name}.
              </p>
            </div>
          )}
        </section>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-stretch">
          {otherDays.map((day) => {
            const slots = schedules
              .filter((s) => s.day_of_week === day.id)
              .sort((a, b) => a.start_time.localeCompare(b.start_time))

            return (
              <section
                key={day.id}
                className="rounded-[24px] p-6 border border-[#DBC2B1] bg-white flex flex-col gap-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-title text-lg font-semibold text-[#231A14]">
                    {day.name}
                  </h3>
                  <span className="px-3 py-1 rounded-full font-label text-xs font-semibold bg-[#FFF1E9] text-[#8F4A00]">
                    {slots.length} Matkul
                  </span>
                </div>

                {slots.length > 0 ? (
                  <div className="flex flex-col gap-3 flex-1">
                    {slots.map((slot) => (
                      <ScheduleSlotCard
                        key={slot.id}
                        schedule={slot}
                        canManage={canManageSchedule}
                        onEdit={() => handleOpenEdit(slot)}
                        onDelete={() => setDeleteTarget(slot)}
                      />
                    ))}
                  </div>
                ) : (
                  <div className="rounded-[16px] p-5 text-center border border-dashed border-[#DBC2B1] bg-[#FFF8F5]">
                    <p className="font-body text-xs sm:text-sm text-[#554337]">
                      Tidak ada perkuliahan rutin pada hari {day.name}.
                    </p>
                  </div>
                )}
              </section>
            )
          })}
        </div>
      </div>

      <ScheduleEditorDialog
        isOpen={isScheduleEditorOpen}
        onClose={() => setIsScheduleEditorOpen(false)}
        defaultDay={selectedDay}
        editingSchedule={editingSchedule}
      />

      <DeleteConfirmDialog
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
        title={deleteTarget?.course?.name || "Slot Jadwal"}
        itemType="jadwal"
      />
    </div>
  )
}
