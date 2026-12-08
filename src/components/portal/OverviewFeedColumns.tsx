"use client"

import React, { useState } from "react"
import Link from "next/link"
import { usePortalStore } from "@/lib/portal-store"
import { formatIndonesianDate, formatIndonesianTime } from "@/lib/date-utils"
import { Announcement, Task } from "@/types"
import {
  ArrowRight,
  Edit2,
  Lock,
  Megaphone,
  School,
  Trash2,
  Trophy,
} from "lucide-react"

interface OverviewFeedColumnsProps {
  isTasksGated: boolean
  activeTasks: Task[]
  publishedEvents: Announcement[]
  onSelectAnnouncement: (item: Announcement) => void
  onRequestDeleteTask: (task: Task) => void
}

export function OverviewFeedColumns({
  isTasksGated,
  activeTasks,
  publishedEvents,
  onSelectAnnouncement,
  onRequestDeleteTask,
}: OverviewFeedColumnsProps) {
  const {
    setActiveTab,
    setSelectedTaskForDetail,
    canManageContent,
    setEditingContent,
    setIsEditorOpen,
  } = usePortalStore()

  const [infoFilter, setInfoFilter] = useState<"ALL" | "ACADEMIC" | "CAMPUS_NEWS">("ALL")

  const primaryTask = activeTasks[0] || null
  const secondaryTasks = activeTasks.slice(1, 3)

  const infoFeedItems = publishedEvents
    .filter((a) => (infoFilter === "ALL" ? true : a.category_type === infoFilter))
    .slice(0, 3)

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-start">
      {/* Left: Deadline Tugas 3IA01 */}
      <section className="lg:col-span-6 flex flex-col gap-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-title text-lg sm:text-[20px] font-semibold text-[#231A14]">
            Deadline Tugas 3IA01
          </h2>
          <button
            type="button"
            onClick={() => setActiveTab("tasks")}
            className="min-h-[44px] px-4 rounded-full bg-[#FFDAD6] text-[#93000A] font-label text-xs font-semibold hover:opacity-90 active:scale-[0.97] transition-[transform,opacity] cursor-pointer"
          >
            {isTasksGated ? "Login Akses" : `${activeTasks.length} Aktif`}
          </button>
        </div>

        {isTasksGated ? (
          <div className="rounded-[24px] bg-[#231A14] text-white p-6 space-y-4">
            <div className="w-11 h-11 rounded-full bg-[#FFEDE3] text-[#231A14] flex items-center justify-center">
              <Lock className="w-5 h-5" strokeWidth={2} />
            </div>
            <div className="space-y-1.5">
              <h3 className="font-headline text-lg font-bold text-white">
                Daftar Tugas Dilindungi Akun Kelas
              </h3>
              <p className="font-body text-sm text-[#DBC2B1] leading-relaxed">
                Masuk sebagai anggota atau pengurus 3IA01 untuk membuka tenggat tugas dan link pengumpulan.
              </p>
            </div>
            <Link
              href="/login"
              className="min-h-[44px] inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#FFEDE3] text-[#231A14] hover:bg-[#8F4A00] hover:text-white font-label text-xs font-semibold transition-colors active:scale-[0.97]"
            >
              <span>Masuk Akun 3IA01</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            {primaryTask ? (
              <div className="rounded-[24px] bg-[#231A14] text-white p-5 sm:p-6 flex flex-col gap-4">
                <button
                  type="button"
                  onClick={() => setSelectedTaskForDetail(primaryTask)}
                  className="text-left flex flex-col gap-3 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFB781] rounded-[16px]"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 w-full">
                    <span className="px-3 py-1 rounded-full bg-[#BA1A1A] text-white font-label text-xs font-semibold">
                      Prioritas Terdekat
                    </span>
                    <span className="font-mono text-xs text-[#FFB781] tabular-nums">
                      {formatIndonesianDate(primaryTask.due_date, { shortMonth: true })},{" "}
                      {formatIndonesianTime(primaryTask.due_date)} WIB
                    </span>
                  </div>
                  <div>
                    <h3 className="font-title text-lg font-semibold text-white">
                      {primaryTask.title}
                    </h3>
                    <p className="font-body text-xs sm:text-sm text-[#DBC2B1] mt-1">
                      {primaryTask.course?.name || "Mata Kuliah"} •{" "}
                      {primaryTask.course?.lecturer || "Dosen Pengampu"}
                    </p>
                  </div>
                </button>

                <div className="pt-3 border-t border-white/15 flex flex-wrap items-center justify-between gap-3">
                  <span className="font-label text-xs font-semibold text-[#FFEDE3]">
                    {primaryTask.course?.code || "3IA01"}
                  </span>
                  {canManageContent(primaryTask.created_by) && (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingContent({ type: "task", data: primaryTask })
                          setIsEditorOpen(true)
                        }}
                        className="min-h-[44px] inline-flex items-center gap-1.5 px-4 rounded-full bg-white/10 hover:bg-[#8F4A00] text-white font-label text-xs font-semibold transition-colors active:scale-[0.97] cursor-pointer"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                        <span>Edit</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onRequestDeleteTask(primaryTask)}
                        className="min-h-[44px] inline-flex items-center gap-1.5 px-4 rounded-full bg-[#FFDAD6] text-[#93000A] hover:bg-[#BA1A1A] hover:text-white font-label text-xs font-semibold transition-colors active:scale-[0.97] cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Hapus</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="rounded-[24px] bg-white border border-[#DBC2B1] p-6 text-center">
                <p className="font-title text-sm font-semibold text-[#231A14]">
                  Belum ada tugas aktif minggu ini.
                </p>
              </div>
            )}

            {secondaryTasks.map((task) => (
              <div
                key={task.id}
                className="rounded-[24px] bg-white p-5 border border-[#DBC2B1] flex flex-col gap-3 hover:border-[#8F4A00]/60 transition-colors"
              >
                <div className="flex items-start justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => setSelectedTaskForDetail(task)}
                    className="min-w-0 flex-1 text-left space-y-2.5 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8F4A00] rounded-[12px]"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="px-3 py-1 rounded-full bg-[#FEF3C7] text-[#78350F] font-label text-xs font-semibold tabular-nums">
                        {formatIndonesianDate(task.due_date, { shortMonth: true })},{" "}
                        {formatIndonesianTime(task.due_date)} WIB
                      </span>
                      <span className="font-mono text-xs text-[#554337]">
                        {task.course?.code || "3IA01"}
                      </span>
                    </div>
                    <div>
                      <h3 className="font-title text-base font-semibold text-[#231A14]">
                        {task.title}
                      </h3>
                      <p className="font-body text-xs sm:text-sm text-[#554337] mt-0.5">
                        {task.course?.name || "Mata Kuliah"}
                      </p>
                    </div>
                  </button>

                  {canManageContent(task.created_by) && (
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        aria-label={`Edit ${task.title}`}
                        onClick={() => {
                          setEditingContent({ type: "task", data: task })
                          setIsEditorOpen(true)
                        }}
                        className="w-11 h-11 rounded-full bg-[#FFF1E9] hover:bg-[#FFEDE3] text-[#8F4A00] flex items-center justify-center active:scale-[0.97] cursor-pointer"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        aria-label={`Hapus ${task.title}`}
                        onClick={() => onRequestDeleteTask(task)}
                        className="w-11 h-11 rounded-full bg-[#FFDAD6] hover:bg-[#BA1A1A] text-[#93000A] hover:text-white flex items-center justify-center active:scale-[0.97] cursor-pointer transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Right: Informasi Terbaru */}
      <section className="lg:col-span-6 flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-title text-lg sm:text-[20px] font-semibold text-[#231A14]">
            Informasi Terbaru
          </h2>

          <div className="inline-flex items-center gap-1 p-1 rounded-full bg-[#FFF1E9]">
            {[
              { id: "ALL", label: "Semua" },
              { id: "ACADEMIC", label: "Dosen" },
              { id: "CAMPUS_NEWS", label: "Kampus" },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setInfoFilter(t.id as typeof infoFilter)}
                className={`min-h-[44px] px-4 rounded-full font-label text-xs font-semibold transition-colors cursor-pointer ${
                  infoFilter === t.id
                    ? "bg-[#231A14] text-white"
                    : "text-[#554337] hover:text-[#231A14]"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-4">
          {infoFeedItems.length > 0 ? (
            infoFeedItems.map((item) => {
              const isAcademic = item.category_type === "ACADEMIC"
              const isComp = item.category_type === "COMPETITION"
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectAnnouncement(item)}
                  className="w-full text-left rounded-[24px] bg-white p-5 border border-[#DBC2B1] flex flex-col gap-3 cursor-pointer hover:border-[#8F4A00]/60 active:scale-[0.99] transition-[transform,border-color] duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8F4A00]"
                >
                  <div className="flex items-start justify-between gap-3 w-full">
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${
                          isAcademic
                            ? "bg-[#DEE1FF] text-[#3B54C5]"
                            : isComp
                            ? "bg-[#F1DAFF] text-[#7C3BB3]"
                            : "bg-[#FFEDE3] text-[#8F4A00]"
                        }`}
                      >
                        {isAcademic ? (
                          <School className="w-4 h-4" />
                        ) : isComp ? (
                          <Trophy className="w-4 h-4" />
                        ) : (
                          <Megaphone className="w-4 h-4" />
                        )}
                      </span>
                      <div className="min-w-0">
                        <h3 className="font-title text-sm sm:text-base font-semibold text-[#231A14] truncate">
                          {item.title}
                        </h3>
                        <p className="font-body text-xs text-[#554337] truncate">
                          {formatIndonesianDate(item.created_at, { shortMonth: true })}
                          {item.course ? ` • ${item.course.name}` : ""}
                        </p>
                      </div>
                    </div>
                    <span
                      className={`px-3 py-1 rounded-full font-label text-[11px] font-semibold shrink-0 ${
                        isAcademic
                          ? "bg-[#DEE1FF] text-[#001258]"
                          : isComp
                          ? "bg-[#F1DAFF] text-[#2D004F]"
                          : "bg-[#FFEDE3] text-[#2F1400]"
                      }`}
                    >
                      {isAcademic ? "Info Dosen" : isComp ? "Lomba" : "Info Kampus"}
                    </span>
                  </div>
                  <p className="font-body text-xs sm:text-sm text-[#554337] line-clamp-2 leading-relaxed">
                    {item.content}
                  </p>
                </button>
              )
            })
          ) : (
            <div className="rounded-[24px] bg-white border border-[#DBC2B1] p-6 text-center">
              <p className="font-body text-sm text-[#554337]">
                Belum ada pengumuman di kategori ini.
              </p>
            </div>
          )}
        </div>
      </section>
    </div>
  )
}
