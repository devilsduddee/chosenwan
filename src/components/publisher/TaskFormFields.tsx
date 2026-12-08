"use client"

import React from "react"
import { UseFormReturn } from "react-hook-form"
import { TaskFormValues } from "@/lib/validations"
import { Course } from "@/types"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"

interface TaskFormFieldsProps {
  form: UseFormReturn<TaskFormValues>
  courses: Course[]
}

export function TaskFormFields({ form, courses }: TaskFormFieldsProps) {
  const {
    register,
    formState: { errors },
  } = form

  return (
    <div className="space-y-4">
      <div className="space-y-1.5">
        <label htmlFor="task-course" className="font-label text-xs font-semibold text-[#231A14] block">
          Mata Kuliah <span className="text-[#BA1A1A]">*</span>
        </label>
        <select
          id="task-course"
          {...register("course_id")}
          className="w-full h-11 px-3.5 rounded-[16px] bg-[#FFF1E9] border border-[#DBC2B1] font-label text-sm sm:text-xs font-semibold text-[#231A14] focus:outline-none focus:border-[#8F4A00]"
        >
          <option value="">Pilih Mata Kuliah</option>
          {courses.map((c) => (
            <option key={c.id} value={c.id}>
              {c.code}: {c.name}
            </option>
          ))}
        </select>
        {errors.course_id && (
          <p className="text-xs text-[#BA1A1A]">{errors.course_id.message}</p>
        )}
      </div>

      <div className="space-y-1.5">
        <label htmlFor="task-title" className="font-label text-xs font-semibold text-[#231A14] block">
          Judul Tugas <span className="text-[#BA1A1A]">*</span>
        </label>
        <Input
          id="task-title"
          placeholder="Contoh: Tugas 3: ERD Sistem Kasir"
          {...register("title")}
          className="h-11 px-3.5 rounded-[16px] bg-[#FFF1E9] border-[#DBC2B1] text-base sm:text-xs text-[#231A14] focus-visible:border-[#8F4A00] focus-visible:ring-0"
        />
        {errors.title && (
          <p className="text-xs text-[#BA1A1A]">{errors.title.message}</p>
        )}
      </div>

      <div className="space-y-1.5">
        <label htmlFor="task-due-date" className="font-label text-xs font-semibold text-[#231A14] block">
          Batas Waktu (Deadline) <span className="text-[#BA1A1A]">*</span>
        </label>
        <Input
          id="task-due-date"
          type="datetime-local"
          {...register("due_date")}
          className="h-11 px-3.5 rounded-[16px] bg-[#FFF1E9] border-[#DBC2B1] text-base sm:text-xs text-[#231A14] focus-visible:border-[#8F4A00] focus-visible:ring-0"
        />
        {errors.due_date && (
          <p className="text-xs text-[#BA1A1A]">{errors.due_date.message}</p>
        )}
      </div>

      <div className="space-y-1.5">
        <label htmlFor="task-instructions" className="font-label text-xs font-semibold text-[#231A14] block">
          Instruksi &amp; Rincian <span className="text-[#BA1A1A]">*</span>
        </label>
        <Textarea
          id="task-instructions"
          rows={3}
          placeholder="Jelaskan detail instruksi pengerjaan tugas dari dosen..."
          {...register("instructions")}
          className="px-3.5 py-2.5 rounded-[16px] bg-[#FFF1E9] border-[#DBC2B1] text-base sm:text-xs text-[#231A14] resize-none focus-visible:border-[#8F4A00] focus-visible:ring-0"
        />
        {errors.instructions && (
          <p className="text-xs text-[#BA1A1A]">{errors.instructions.message}</p>
        )}
      </div>

      <div className="space-y-1.5">
        <label htmlFor="task-submission-url" className="font-label text-xs font-semibold text-[#231A14] block">
          Link Pengumpulan (Opsional)
        </label>
        <Input
          id="task-submission-url"
          type="url"
          inputMode="url"
          autoCapitalize="none"
          autoCorrect="off"
          placeholder="https://drive.google.com/... atau classroom.google.com"
          {...register("submission_url")}
          className="h-11 px-3.5 rounded-[16px] bg-[#FFF1E9] border-[#DBC2B1] text-base sm:text-xs text-[#231A14] focus-visible:border-[#8F4A00] focus-visible:ring-0"
        />
        {errors.submission_url && (
          <p className="text-xs text-[#BA1A1A]">{errors.submission_url.message}</p>
        )}
      </div>
    </div>
  )
}
