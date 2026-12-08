"use client"

import React, { useEffect, useState } from "react"
import { useForm, useWatch } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { Schedule } from "@/types"
import { scheduleFormSchema, ScheduleFormValues } from "@/lib/validations"
import { usePortalStore } from "@/lib/portal-store"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Loader2, User } from "lucide-react"

interface ScheduleEditorDialogProps {
  isOpen: boolean
  onClose: () => void
  defaultDay: number
  editingSchedule: Schedule | null
}

const DAY_OPTIONS = [
  { value: "1", label: "Senin" },
  { value: "2", label: "Selasa" },
  { value: "3", label: "Rabu" },
  { value: "4", label: "Kamis" },
  { value: "5", label: "Jumat" },
  { value: "6", label: "Sabtu" },
]

export function ScheduleEditorDialog({
  isOpen,
  onClose,
  defaultDay,
  editingSchedule,
}: ScheduleEditorDialogProps) {
  const { courses, currentUser, addSchedule, updateSchedule } = usePortalStore()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [showDiscardConfirm, setShowDiscardConfirm] = useState(false)

  const form = useForm<ScheduleFormValues>({
    resolver: zodResolver(scheduleFormSchema),
    defaultValues: {
      course_id: "",
      day_of_week: String(defaultDay),
      start_time: "08:00",
      end_time: "10:30",
      room: "",
    },
  })

  const selectedCourseId = useWatch({ control: form.control, name: "course_id" })
  const selectedCourse = courses.find((c) => c.id === selectedCourseId)

  useEffect(() => {
    if (!isOpen) return
    setShowDiscardConfirm(false)
    if (editingSchedule) {
      form.reset({
        course_id: editingSchedule.course_id,
        day_of_week: String(editingSchedule.day_of_week),
        start_time: editingSchedule.start_time,
        end_time: editingSchedule.end_time,
        room: editingSchedule.room,
      })
    } else {
      form.reset({
        course_id: courses[0]?.id || "",
        day_of_week: String(defaultDay),
        start_time: "08:00",
        end_time: "10:30",
        room: "",
      })
    }
  }, [isOpen, editingSchedule, defaultDay, courses, form])

  const onSubmit = async (values: ScheduleFormValues) => {
    if (isSubmitting) return
    setIsSubmitting(true)
    const payload = {
      course_id: values.course_id,
      updated_by: currentUser.id,
      day_of_week: Number(values.day_of_week),
      start_time: values.start_time,
      end_time: values.end_time,
      room: values.room,
    }

    try {
      if (editingSchedule) {
        await updateSchedule(editingSchedule.id, payload)
      } else {
        await addSchedule(payload)
      }
      onClose()
    } catch {
      // Error toast ditangani di dalam store; modal tetap terbuka
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleRequestClose = () => {
    if (isSubmitting) return
    if (form.formState.isDirty && !showDiscardConfirm) {
      setShowDiscardConfirm(true)
      return
    }
    setShowDiscardConfirm(false)
    onClose()
  }

  return (
    <Sheet open={isOpen} onOpenChange={(open) => !open && handleRequestClose()}>
      <SheetContent
        side="bottom"
        className="w-full sm:max-w-lg mx-auto rounded-t-[32px] sm:rounded-[32px] sm:mb-4 p-6 sm:p-8 pb-[calc(1.5rem+env(safe-area-inset-bottom,0px))] max-h-[90dvh] overflow-y-auto overscroll-contain bg-white border border-[#DBC2B1] shadow-lg"
      >
        <SheetHeader className="text-left space-y-2">
          <div className="inline-flex items-center self-start px-3 py-1 rounded-full bg-[#FFEDE3] text-[#2F1400] font-label text-xs font-semibold">
            Jadwal Kelas 3IA01
          </div>
          <SheetTitle className="font-headline text-xl font-bold text-[#231A14]">
            {editingSchedule ? "Edit Jadwal Kuliah" : "Tambah Jadwal Kuliah"}
          </SheetTitle>
          <SheetDescription className="font-body text-xs sm:text-sm text-[#554337]">
            Jadwal statis per semester. Untuk perubahan kelas satu kali pertemuan, posting di tab Info.
          </SheetDescription>
        </SheetHeader>

        {showDiscardConfirm && (
          <div
            role="alert"
            className="mt-4 rounded-[20px] bg-[#FEF3C7] border border-[#924C00]/30 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
          >
            <p className="font-body text-xs text-[#78350F] leading-relaxed">
              Perubahan jadwal belum disimpan. Tutup dan buang perubahan ini?
            </p>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setShowDiscardConfirm(false)}
                className="min-h-[44px] px-4 rounded-full bg-white text-[#231A14] font-label text-xs font-semibold cursor-pointer"
              >
                Lanjut Edit
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowDiscardConfirm(false)
                  onClose()
                }}
                className="min-h-[44px] px-4 rounded-full bg-[#BA1A1A] text-white font-label text-xs font-semibold cursor-pointer"
              >
                Ya, Buang
              </button>
            </div>
          </div>
        )}

        <form onSubmit={form.handleSubmit(onSubmit)} className="mt-5 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label htmlFor="sched-day" className="font-label text-xs font-semibold text-[#231A14] block">Hari Kuliah</label>
              <select
                id="sched-day"
                {...form.register("day_of_week")}
                className="w-full h-11 px-3.5 rounded-[16px] bg-[#FFF1E9] border border-[#DBC2B1] font-label text-sm sm:text-xs font-semibold text-[#231A14] focus:outline-none focus:border-[#8F4A00]"
              >
                {DAY_OPTIONS.map((d) => (
                  <option key={d.value} value={d.value}>
                    {d.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="sched-course" className="font-label text-xs font-semibold text-[#231A14] block">Mata Kuliah</label>
              <select
                id="sched-course"
                {...form.register("course_id")}
                className="w-full h-11 px-3.5 rounded-[16px] bg-[#FFF1E9] border border-[#DBC2B1] font-label text-sm sm:text-xs font-semibold text-[#231A14] focus:outline-none focus:border-[#8F4A00]"
              >
                <option value="">Pilih Mata Kuliah...</option>
                {courses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.code}: {c.name}
                  </option>
                ))}
              </select>
              {form.formState.errors.course_id && (
                <p className="text-xs text-[#BA1A1A]">{form.formState.errors.course_id.message}</p>
              )}
            </div>
          </div>

          {selectedCourse && (
            <div className="rounded-[16px] bg-[#FFF8F5] border border-[#DBC2B1] px-3.5 py-2.5 flex items-center gap-2 text-xs text-[#554337]">
              <User className="w-4 h-4 text-[#8F4A00] shrink-0" />
              <span className="truncate font-body">
                Dosen: <strong className="text-[#231A14]">{selectedCourse.lecturer_name || "Belum diisi"}</strong>
              </span>
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label htmlFor="sched-start" className="font-label text-xs font-semibold text-[#231A14] block">Jam Mulai</label>
              <Input
                id="sched-start"
                type="time"
                {...form.register("start_time")}
                className="h-11 px-3.5 rounded-[16px] bg-[#FFF1E9] border-[#DBC2B1] text-base sm:text-sm text-[#231A14] focus-visible:border-[#8F4A00] focus-visible:ring-0"
              />
              {form.formState.errors.start_time && (
                <p className="text-xs text-[#BA1A1A]">{form.formState.errors.start_time.message}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <label htmlFor="sched-end" className="font-label text-xs font-semibold text-[#231A14] block">Jam Selesai</label>
              <Input
                id="sched-end"
                type="time"
                {...form.register("end_time")}
                className="h-11 px-3.5 rounded-[16px] bg-[#FFF1E9] border-[#DBC2B1] text-base sm:text-sm text-[#231A14] focus-visible:border-[#8F4A00] focus-visible:ring-0"
              />
              {form.formState.errors.end_time && (
                <p className="text-xs text-[#BA1A1A]">{form.formState.errors.end_time.message}</p>
              )}
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="sched-room" className="font-label text-xs font-semibold text-[#231A14] block">Ruangan / Lab</label>
            <Input
              id="sched-room"
              placeholder="Contoh: Lab Komputer 2 / Ruang 302"
              {...form.register("room")}
              className="h-11 px-3.5 rounded-[16px] bg-[#FFF1E9] border-[#DBC2B1] text-base sm:text-sm text-[#231A14] focus-visible:border-[#8F4A00] focus-visible:ring-0"
            />
            {form.formState.errors.room && (
              <p className="text-xs text-[#BA1A1A]">{form.formState.errors.room.message}</p>
            )}
          </div>

          <div className="pt-3 flex items-center gap-3">
            <Button
              type="button"
              variant="outline"
              disabled={isSubmitting}
              onClick={handleRequestClose}
              className="flex-1 min-h-[46px] rounded-full border-[#DBC2B1] bg-[#FFF1E9] hover:bg-[#FFEDE3] font-label text-xs sm:text-sm font-semibold text-[#231A14] disabled:opacity-60 cursor-pointer"
            >
              Batal
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting}
              className="flex-1 min-h-[46px] rounded-full bg-[#231A14] hover:bg-[#8F4A00] text-white font-label text-xs sm:text-sm font-semibold flex items-center justify-center gap-1.5 disabled:opacity-60 cursor-pointer"
            >
              {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>
                {isSubmitting
                  ? "Menyimpan..."
                  : editingSchedule
                  ? "Simpan Perubahan"
                  : "Simpan Jadwal"}
              </span>
            </Button>
          </div>
        </form>
      </SheetContent>
    </Sheet>
  )
}
