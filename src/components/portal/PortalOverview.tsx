"use client"

import React, { useState } from "react"
import { usePortalStore } from "@/lib/portal-store"
import { useCurrentTime } from "@/lib/use-current-time"
import { formatIndonesianDate, isTaskPast } from "@/lib/date-utils"
import { Announcement, Task } from "@/types"
import { AnnouncementDetailSheet } from "@/components/info/AnnouncementDetailSheet"
import { TaskDetailSheet } from "@/components/tasks/TaskDetailSheet"
import { DeleteConfirmDialog } from "@/components/publisher/DeleteConfirmDialog"
import { OverviewFeedColumns } from "@/components/portal/OverviewFeedColumns"
import {
  ArrowRight,
  CalendarClock,
  CheckSquare,
  PartyPopper,
  Plus,
} from "lucide-react"

export function PortalOverview() {
  const {
    tasks,
    announcements,
    isTasksGated,
    userRole,
    setActiveTab,
    setEditingContent,
    setIsEditorOpen,
    deleteTask,
  } = usePortalStore()
  const { now, mounted } = useCurrentTime()

  const [selectedAnnouncement, setSelectedAnnouncement] = useState<Announcement | null>(null)
  const [taskToDelete, setTaskToDelete] = useState<Task | null>(null)

  const isPublisher = userRole === "pj" || userRole === "ketua_kelas"

  const publishedTasks = tasks.filter((t) => t.status === "PUBLISHED")
  const activeTasks = publishedTasks
    .filter((t) => (mounted && now > 0 ? !isTaskPast(t.due_date, now) : true))
    .sort((a, b) => new Date(a.due_date).getTime() - new Date(b.due_date).getTime())

  const weekLimitMs = 7 * 24 * 3600 * 1000
  const tasksDueInWeek = activeTasks.filter((t) => {
    if (!mounted || now <= 0) return false
    const diff = new Date(t.due_date).getTime() - now
    return diff > 0 && diff <= weekLimitMs
  })

  const publishedEvents = announcements.filter((a) => a.status === "PUBLISHED")
  const featuredEvents = publishedEvents.slice(0, 3)

  const featuredGridCols =
    featuredEvents.length === 1
      ? "grid-cols-1 max-w-xl"
      : featuredEvents.length === 2
      ? "grid-cols-1 md:grid-cols-2"
      : "grid-cols-1 md:grid-cols-2 xl:grid-cols-3"

  return (
    <div className="flex flex-col gap-7 sm:gap-8">
      {/* 1. Status Summary Grid: 3 Core Metrics (Clickable Shortcuts) */}
      <section aria-label="Ringkasan Status" className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-5">
        {/* KPI 1: Lilac */}
        <button
          type="button"
          onClick={() => setActiveTab("tasks")}
          className="w-full text-left rounded-[24px] bg-[#F1DAFF] p-5 sm:p-6 flex flex-col justify-between gap-4 border border-transparent hover:border-[#7C3BB3]/50 transition-[transform,border-color] duration-150 active:scale-[0.98] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7C3BB3]"
        >
          <div className="flex items-center justify-between gap-2 w-full">
            <span className="w-11 h-11 rounded-full bg-white flex items-center justify-center text-[#BA1A1A]">
              <CalendarClock className="w-5 h-5" strokeWidth={2} />
            </span>
            <span className="px-3 py-1 rounded-full bg-white text-[#2D004F] font-label text-xs font-semibold">
              {isTasksGated ? "Perlu Login" : "7 Hari Kedepan"}
            </span>
          </div>
          <div className="flex items-baseline justify-between gap-2 w-full">
            <span className="font-title text-base font-semibold text-[#2D004F]">
              Deadline 1 Minggu
            </span>
            <span className="font-headline text-2xl sm:text-3xl font-bold text-[#2D004F] tabular-nums leading-none">
              {isTasksGated ? "Terkunci" : tasksDueInWeek.length}
            </span>
          </div>
        </button>

        {/* KPI 2: Periwinkle */}
        <button
          type="button"
          onClick={() => setActiveTab("info")}
          className="w-full text-left rounded-[24px] bg-[#DEE1FF] p-5 sm:p-6 flex flex-col justify-between gap-4 border border-transparent hover:border-[#3B54C5]/50 transition-[transform,border-color] duration-150 active:scale-[0.98] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B54C5]"
        >
          <div className="flex items-center justify-between gap-2 w-full">
            <span className="w-11 h-11 rounded-full bg-white flex items-center justify-center text-[#3B54C5]">
              <PartyPopper className="w-5 h-5" strokeWidth={2} />
            </span>
            <span className="px-3 py-1 rounded-full bg-white text-[#001258] font-label text-xs font-semibold">
              Info &amp; Lomba
            </span>
          </div>
          <div className="flex items-baseline justify-between gap-2 w-full">
            <span className="font-title text-base font-semibold text-[#001258]">
              Acara Tersedia
            </span>
            <span className="font-headline text-2xl sm:text-3xl font-bold text-[#001258] tabular-nums leading-none">
              {publishedEvents.length}
            </span>
          </div>
        </button>

        {/* KPI 3: Peach */}
        <button
          type="button"
          onClick={() => setActiveTab("tasks")}
          className="w-full text-left rounded-[24px] bg-[#FFEDE3] p-5 sm:p-6 flex flex-col justify-between gap-4 border border-transparent hover:border-[#8F4A00]/50 transition-[transform,border-color] duration-150 active:scale-[0.98] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8F4A00]"
        >
          <div className="flex items-center justify-between gap-2 w-full">
            <span className="w-11 h-11 rounded-full bg-white flex items-center justify-center text-[#8F4A00]">
              <CheckSquare className="w-5 h-5" strokeWidth={2} />
            </span>
            <span className="px-3 py-1 rounded-full bg-white text-[#2F1400] font-label text-xs font-semibold">
              {isTasksGated ? "Khusus Anggota" : "Belum Deadline"}
            </span>
          </div>
          <div className="flex items-baseline justify-between gap-2 w-full">
            <span className="font-title text-base font-semibold text-[#2F1400]">
              Total Tugas Aktif
            </span>
            <span className="font-headline text-2xl sm:text-3xl font-bold text-[#2F1400] tabular-nums leading-none">
              {isTasksGated ? "Masuk" : activeTasks.length}
            </span>
          </div>
        </button>
      </section>

      {/* 2. Acara, Lomba & Info Pilihan */}
      <section className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-title text-lg sm:text-[20px] font-semibold text-[#231A14]">
              Acara, Lomba &amp; Info Terbaru
            </h2>
            <p className="font-body text-xs sm:text-sm text-[#554337]">
              Agenda terpublikasi untuk mahasiswa 3IA01 &amp; informasi kampus.
            </p>
          </div>
          {isPublisher ? (
            <button
              type="button"
              onClick={() => {
                setEditingContent(null)
                setIsEditorOpen(true)
              }}
              className="min-h-[44px] inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#FFEDE3] text-[#2F1400] hover:bg-[#8F4A00] hover:text-white font-label text-xs font-semibold transition-[transform,background-color,color] duration-150 active:scale-[0.97] cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" strokeWidth={2} />
              <span>Upload Info Acara</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setActiveTab("info")}
              className="min-h-[44px] inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#FFF1E9] text-[#8F4A00] hover:bg-[#FFEDE3] font-label text-xs font-semibold transition-[transform,background-color] duration-150 active:scale-[0.97] cursor-pointer"
            >
              <span>Lihat Semua</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <div className={`grid ${featuredGridCols} gap-4`}>
          {featuredEvents.map((ev) => {
            const style =
              ev.category_type === "COMPETITION"
                ? { bg: "bg-[#F1DAFF]", fg: "text-[#2D004F]", label: "Lomba" }
                : ev.category_type === "ACADEMIC"
                ? { bg: "bg-[#DEE1FF]", fg: "text-[#001258]", label: "Akademik" }
                : { bg: "bg-[#FFEDE3]", fg: "text-[#2F1400]", label: "Kampus" }

            return (
              <button
                key={ev.id}
                type="button"
                onClick={() => setSelectedAnnouncement(ev)}
                className={`w-full text-left rounded-[24px] ${style.bg} p-5 flex flex-col justify-between gap-4 cursor-pointer hover:opacity-95 transition-[transform,opacity] duration-150 active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8F4A00]`}
              >
                <div className="flex flex-col gap-2 w-full">
                  <div className="flex items-center justify-between gap-2">
                    <span className={`px-3 py-1 rounded-full bg-white ${style.fg} font-label text-xs font-semibold`}>
                      {style.label}
                    </span>
                    <span className={`font-label text-xs font-semibold ${style.fg} tabular-nums`}>
                      {formatIndonesianDate(ev.event_date || ev.created_at, { shortMonth: true })}
                    </span>
                  </div>
                  <h3 className={`font-title text-base font-semibold ${style.fg} line-clamp-2`}>
                    {ev.title}
                  </h3>
                  <p className={`font-body text-xs sm:text-sm ${style.fg}/85 line-clamp-2`}>
                    {ev.content}
                  </p>
                </div>
                <div className="flex items-center justify-between pt-2 w-full">
                  <span className={`font-label text-xs font-semibold ${style.fg} truncate`}>
                    {ev.course?.name || "Info Publik"}
                  </span>
                  <ArrowRight className={`w-4 h-4 ${style.fg} shrink-0`} />
                </div>
              </button>
            )
          })}
        </div>
      </section>

      {/* 3. Two-Column Workspace: Deadline Tugas & Info Terbaru */}
      <OverviewFeedColumns
        isTasksGated={isTasksGated}
        activeTasks={activeTasks}
        publishedEvents={publishedEvents}
        onSelectAnnouncement={setSelectedAnnouncement}
        onRequestDeleteTask={setTaskToDelete}
      />

      <TaskDetailSheet />
      <AnnouncementDetailSheet
        announcement={selectedAnnouncement}
        onClose={() => setSelectedAnnouncement(null)}
      />
      <DeleteConfirmDialog
        isOpen={!!taskToDelete}
        title="Hapus Tugas Ini?"
        itemName={taskToDelete?.title}
        onClose={() => setTaskToDelete(null)}
        onConfirm={async () => {
          if (taskToDelete) {
            await deleteTask(taskToDelete.id)
          }
        }}
      />
    </div>
  )
}
