"use client"

import React, { useMemo, useState } from "react"
import Link from "next/link"
import { usePortalStore } from "@/lib/portal-store"
import { useCurrentTime } from "@/lib/use-current-time"
import { isTaskPast, isTaskUrgent } from "@/lib/date-utils"
import { TaskStatusFilter } from "@/types"
import { BentoSummaryGrid } from "@/components/tasks/BentoSummaryGrid"
import { UrgentTaskCard } from "@/components/tasks/UrgentTaskCard"
import { TaskFilterBar } from "@/components/tasks/TaskFilterBar"
import { TaskCard } from "@/components/tasks/TaskCard"
import { TaskDetailSheet } from "@/components/tasks/TaskDetailSheet"
import { CheckCircle2, Lock, ArrowRight, CalendarDays, Megaphone } from "lucide-react"

export function TaskList() {
  const {
    tasks,
    searchQuery,
    setSearchQuery,
    selectedCourseFilter,
    setSelectedCourseFilter,
    userRole,
    isTasksGated,
    setActiveTab,
  } = usePortalStore()
  const { now, mounted } = useCurrentTime()
  const [statusFilter, setStatusFilter] = useState<TaskStatusFilter>("ALL")
  const hasActiveFilter =
    Boolean(searchQuery.trim()) || selectedCourseFilter !== "ALL" || statusFilter !== "ALL"

  const publishedSorted = useMemo(() => {
    return tasks
      .filter((t) => t.status === "PUBLISHED")
      .sort((a, b) => new Date(a.due_date).getTime() - new Date(b.due_date).getTime())
  }, [tasks])

  const statusCounts = useMemo<Record<TaskStatusFilter, number>>(() => {
    if (!mounted || now <= 0) {
      return {
        ALL: publishedSorted.length,
        URGENT: 0,
        UPCOMING: publishedSorted.length,
        PAST: 0,
      }
    }
    return {
      ALL: publishedSorted.length,
      URGENT: publishedSorted.filter((t) => isTaskUrgent(t.due_date, now)).length,
      UPCOMING: publishedSorted.filter((t) => !isTaskPast(t.due_date, now)).length,
      PAST: publishedSorted.filter((t) => isTaskPast(t.due_date, now)).length,
    }
  }, [publishedSorted, mounted, now])

  const filtered = useMemo(() => {
    const query = searchQuery.toLowerCase()
    return publishedSorted.filter((t) => {
      const matchQuery =
        !query ||
        t.title.toLowerCase().includes(query) ||
        t.instructions.toLowerCase().includes(query) ||
        t.course?.code?.toLowerCase().includes(query) ||
        t.course?.name.toLowerCase().includes(query)

      const matchCourse =
        selectedCourseFilter === "ALL" || t.course_id === selectedCourseFilter

      if (!matchQuery || !matchCourse) return false

      if (mounted && now > 0) {
        if (statusFilter === "URGENT") return isTaskUrgent(t.due_date, now)
        if (statusFilter === "UPCOMING") return !isTaskPast(t.due_date, now)
        if (statusFilter === "PAST") return isTaskPast(t.due_date, now)
      }
      return true
    })
  }, [publishedSorted, searchQuery, selectedCourseFilter, mounted, now, statusFilter])

  const urgentTask = useMemo(() => {
    if (mounted && now > 0) {
      return publishedSorted.find((t) => isTaskUrgent(t.due_date, now))
    }
    return undefined
  }, [publishedSorted, mounted, now])

  if (userRole === "guest" || isTasksGated) {
    return (
      <div className="space-y-5 py-2">
        <div className="space-y-1">
          <h2 className="font-headline text-xl sm:text-2xl font-bold text-[#231A14]">
            Deadline Tugas Kelas
          </h2>
          <p className="font-body text-xs sm:text-sm text-[#554337]">
            Daftar tugas kuliah dan link pengumpulan Google Drive kelas 3IA01.
          </p>
        </div>

        <div className="bg-white rounded-[32px] p-6 sm:p-10 border border-[#DBC2B1] text-center space-y-5">
          <div className="w-16 h-16 rounded-[20px] bg-[#FFEDE3] text-[#8F4A00] flex items-center justify-center mx-auto">
            <Lock className="w-7 h-7" strokeWidth={2} />
          </div>

          <div className="space-y-2 max-w-md mx-auto">
            <span className="inline-flex items-center px-3 py-1 rounded-full bg-[#DEE1FF] text-[#001258] font-label text-xs font-semibold">
              Privasi Kelas Terlindungi
            </span>
            <h3 className="font-headline text-xl font-bold text-[#231A14]">
              Tugas Khusus Anggota Kelas 3IA01
            </h3>
            <p className="font-body text-xs sm:text-sm text-[#554337] leading-relaxed">
              Untuk menjaga kerahasiaan tugas dan tautan pengumpulan dari pihak luar, silakan masuk
              terlebih dahulu menggunakan akun kelas.
            </p>
          </div>

          <div className="pt-1 flex flex-col gap-2.5 max-w-xs mx-auto">
            <Link
              href="/login"
              className="w-full min-h-[46px] rounded-full bg-[#231A14] hover:bg-[#8F4A00] text-white font-label text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors"
            >
              <span>Masuk Akun Kelas</span>
              <ArrowRight className="w-4 h-4" />
            </Link>

            <div className="grid grid-cols-2 gap-2 w-full">
              <button
                type="button"
                onClick={() => setActiveTab("schedule")}
                className="min-h-[44px] rounded-full border border-[#DBC2B1] bg-[#FFF1E9] hover:bg-[#FFEDE3] font-label text-xs font-semibold text-[#231A14] inline-flex items-center justify-center gap-1.5 active:scale-[0.97] cursor-pointer"
              >
                <CalendarDays className="w-3.5 h-3.5 text-[#8F4A00]" />
                <span>Jadwal</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab("info")}
                className="min-h-[44px] rounded-full border border-[#DBC2B1] bg-[#FFF1E9] hover:bg-[#FFEDE3] font-label text-xs font-semibold text-[#231A14] inline-flex items-center justify-center gap-1.5 active:scale-[0.97] cursor-pointer"
              >
                <Megaphone className="w-3.5 h-3.5 text-[#8F4A00]" />
                <span>Info Kampus</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-5 sm:space-y-6">
      <div className="space-y-1">
        <h2 className="font-headline text-xl sm:text-2xl font-bold text-[#231A14]">
          Deadline Tugas Kelas 3IA01
        </h2>
        <p className="font-body text-xs sm:text-sm text-[#554337]">
          Pantau tenggat pengumpulan tugas, instruksi dosen, dan link Google Drive.
        </p>
      </div>

      <BentoSummaryGrid currentStatusFilter={statusFilter} onSelectStatusFilter={setStatusFilter} />

      {urgentTask && statusFilter !== "PAST" && !searchQuery && selectedCourseFilter === "ALL" && (
        <div className="space-y-2">
          <h3 className="font-label text-xs font-semibold text-[#8F4A00] px-1">
            Prioritas Terdekat
          </h3>
          <UrgentTaskCard task={urgentTask} />
        </div>
      )}

      <TaskFilterBar
        statusFilter={statusFilter}
        setStatusFilter={setStatusFilter}
        counts={statusCounts}
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
        {filtered.length > 0 ? (
          filtered.map((task) => <TaskCard key={task.id} task={task} />)
        ) : (
          <div className="md:col-span-2 bg-white rounded-[24px] p-8 border border-[#DBC2B1] text-center space-y-3">
            <div className="w-12 h-12 rounded-full bg-[#DCFCE7] text-[#14532D] flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-6 h-6" strokeWidth={2} />
            </div>
            <h3 className="font-title text-base font-semibold text-[#231A14]">
              Tidak Ada Tugas Ditemukan
            </h3>
            <p className="font-body text-xs sm:text-sm text-[#554337] max-w-xs mx-auto leading-relaxed">
              {hasActiveFilter
                ? "Tidak ada tugas yang cocok dengan filter atau kata kunci pencarian saat ini."
                : "Belum ada tugas yang diterbitkan."}
            </p>
            {hasActiveFilter && (
              <button
                type="button"
                onClick={() => {
                  setStatusFilter("ALL")
                  setSearchQuery("")
                  setSelectedCourseFilter("ALL")
                }}
                className="min-h-[44px] px-5 rounded-full bg-[#231A14] hover:bg-[#8F4A00] text-white font-label text-xs font-semibold inline-flex items-center justify-center transition-colors active:scale-[0.97] cursor-pointer"
              >
                Reset Semua Filter
              </button>
            )}
          </div>
        )}
      </div>

      <TaskDetailSheet />
    </div>
  )
}
