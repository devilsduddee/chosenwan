"use client"

import { useState, useEffect } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import {
  taskFormSchema,
  TaskFormValues,
  announcementFormSchema,
  AnnouncementFormValues,
  type ParsedChatDraft,
} from "@/lib/validations"
import { usePortalStore } from "@/lib/portal-store"
import { formatDateInputValue, formatDateTimeLocalInput } from "@/lib/date-utils"
import { Task, Announcement } from "@/types"
import { AiChatParserBox } from "@/components/publisher/AiChatParserBox"
import { TaskFormFields } from "@/components/publisher/TaskFormFields"
import { AnnouncementFormFields } from "@/components/publisher/AnnouncementFormFields"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet"
import { Button } from "@/components/ui/button"
import { CheckSquare, Megaphone, Send, Bookmark, Loader2 } from "lucide-react"
import { toast } from "sonner"

export function ContentEditorDialog() {
  const {
    isEditorOpen,
    setIsEditorOpen,
    editingContent,
    setEditingContent,
    courses,
    currentUser,
    addTask,
    updateTask,
    addAnnouncement,
    updateAnnouncement,
  } = usePortalStore()

  const [selectedType, setSelectedType] = useState<"task" | "announcement">("task")
  const [submittingStatus, setSubmittingStatus] = useState<"DRAFT" | "PUBLISHED" | null>(null)
  const [showDiscardConfirm, setShowDiscardConfirm] = useState(false)
  const contentType = editingContent ? editingContent.type : selectedType
  const isSubmitting = submittingStatus !== null

  const taskForm = useForm<TaskFormValues>({
    resolver: zodResolver(taskFormSchema),
    defaultValues: {
      course_id: "",
      title: "",
      instructions: "",
      due_date: "",
      submission_url: "",
    },
  })

  const announcementForm = useForm<AnnouncementFormValues>({
    resolver: zodResolver(announcementFormSchema),
    defaultValues: {
      category_type: "ACADEMIC",
      course_id: "",
      title: "",
      content: "",
      event_date: "",
      source_url: "",
      poster_url: "",
      is_pinned: false,
    },
  })

  const isDirty =
    contentType === "task" ? taskForm.formState.isDirty : announcementForm.formState.isDirty

  useEffect(() => {
    if (!isEditorOpen) return
    setShowDiscardConfirm(false)

    if (editingContent) {
      if (editingContent.type === "task") {
        const t = editingContent.data as Task
        const dateStr = t.due_date ? formatDateTimeLocalInput(t.due_date) : ""
        taskForm.reset({
          course_id: t.course_id || "",
          title: t.title || "",
          instructions: t.instructions || "",
          due_date: dateStr,
          submission_url: t.submission_url || "",
        })
      } else {
        const a = editingContent.data as Announcement
        announcementForm.reset({
          category_type: a.category_type || "ACADEMIC",
          course_id: a.course_id || "",
          title: a.title || "",
          content: a.content || "",
          event_date: a.event_date ? formatDateInputValue(a.event_date) : "",
          source_url: a.source_url || "",
          poster_url: a.poster_url || "",
          is_pinned: Boolean(a.is_pinned),
        })
      }
    } else {
      taskForm.reset({
        course_id: "",
        title: "",
        instructions: "",
        due_date: "",
        submission_url: "",
      })
      announcementForm.reset({
        category_type: "ACADEMIC",
        course_id: "",
        title: "",
        content: "",
        event_date: formatDateInputValue(new Date()),
        source_url: "",
        poster_url: announcementForm.getValues("poster_url") || "",
        is_pinned: Boolean(announcementForm.getValues("is_pinned")),
      })
    }
  }, [editingContent, isEditorOpen, taskForm, announcementForm])

  const handleClose = () => {
    if (isSubmitting) return
    if (isDirty && !showDiscardConfirm) {
      setShowDiscardConfirm(true)
      return
    }
    setShowDiscardConfirm(false)
    setIsEditorOpen(false)
    setEditingContent(null)
  }

  const handleForceDiscard = () => {
    setShowDiscardConfirm(false)
    setIsEditorOpen(false)
    setEditingContent(null)
  }

  const handleApplyParsedDraft = (draft: ParsedChatDraft) => {
    setShowDiscardConfirm(false)

    if (draft.content_type === "task") {
      taskForm.reset(
        {
          course_id: draft.course_id,
          title: draft.title,
          instructions: draft.instructions,
          due_date: draft.due_date,
          submission_url: draft.submission_url,
        },
        { keepDefaultValues: true }
      )
      if (!draft.course_id || !draft.due_date) {
        toast.info("Form Tugas terisi. Lengkapi mata kuliah atau tenggat yang masih kosong sebelum menyimpan.")
      } else {
        toast.success("Form Tugas terisi otomatis. Periksa kembali sebelum menyimpan.")
      }
      return
    }

    announcementForm.reset(
      {
        category_type: draft.category_type,
        course_id: draft.course_id,
        title: draft.title,
        content: draft.content,
        event_date: draft.event_date,
        source_url: draft.source_url,
        poster_url: announcementForm.getValues("poster_url") || "",
        is_pinned: Boolean(announcementForm.getValues("is_pinned")),
      },
      { keepDefaultValues: true }
    )
    toast.success("Form Pengumuman terisi otomatis. Periksa kembali kategori & tanggal sebelum menyimpan.")
  }

  const handleSubmitContent = (status: "DRAFT" | "PUBLISHED") => {
    if (isSubmitting) return

    if (contentType === "task") {
      taskForm.handleSubmit(async (values) => {
        setSubmittingStatus(status)
        try {
          const payload = {
            course_id: values.course_id,
            title: values.title,
            instructions: values.instructions,
            due_date: new Date(values.due_date).toISOString(),
            submission_url: values.submission_url || undefined,
            status,
            created_by: currentUser.id,
          }

          if (editingContent && editingContent.type === "task") {
            await updateTask(editingContent.data.id, payload)
          } else {
            await addTask(payload)
          }
          setIsEditorOpen(false)
          setEditingContent(null)
        } catch {
          // Toast error ditampilkan oleh store; dialog tetap terbuka agar input tidak hilang
        } finally {
          setSubmittingStatus(null)
        }
      })()
    } else {
      announcementForm.handleSubmit(async (values) => {
        setSubmittingStatus(status)
        try {
          const payload = {
            category_type: values.category_type,
            course_id: values.course_id || undefined,
            title: values.title,
            content: values.content,
            event_date: values.event_date || undefined,
            source_url: values.source_url || undefined,
            poster_url: values.poster_url || null,
            is_pinned: Boolean(values.is_pinned),
            status,
            created_by: currentUser.id,
          }

          if (editingContent && editingContent.type === "announcement") {
            await updateAnnouncement(editingContent.data.id, payload)
          } else {
            await addAnnouncement(payload)
          }
          setIsEditorOpen(false)
          setEditingContent(null)
        } catch {
          // Toast error ditampilkan oleh store; dialog tetap terbuka agar input tidak hilang
        } finally {
          setSubmittingStatus(null)
        }
      })()
    }
  }

  return (
    <Sheet open={isEditorOpen} onOpenChange={(open) => !open && handleClose()}>
      <SheetContent
        side="bottom"
        className="w-full sm:max-w-2xl mx-auto rounded-t-[32px] sm:rounded-[32px] sm:mb-4 p-6 sm:p-8 pb-[calc(1.5rem+env(safe-area-inset-bottom,0px))] max-h-[92dvh] overflow-y-auto overscroll-contain bg-white border border-[#DBC2B1] shadow-lg flex flex-col"
      >
        <SheetHeader className="text-left space-y-2 shrink-0 p-0">
          <div className="inline-flex items-center gap-1.5 self-start px-3 py-1 rounded-full bg-[#FFEDE3] text-[#2F1400] font-label text-xs font-semibold">
            <span>{contentType === "task" ? "Deadline Tugas 3IA01" : "Info & Acara 3IA01"}</span>
          </div>
          <SheetTitle className="font-headline text-xl sm:text-[24px] font-bold text-[#231A14]">
            {editingContent ? "Edit Konten" : "Tambah / Edit Konten Kelas"}
          </SheetTitle>
          <SheetDescription className="font-body text-xs sm:text-sm text-[#554337]">
            Publisher: <strong className="text-[#231A14]">{currentUser.full_name || currentUser.name}</strong>
          </SheetDescription>
        </SheetHeader>

        {!editingContent && (
          <>
            <div className="grid grid-cols-2 gap-1.5 p-1.5 bg-[#FFF1E9] rounded-full mt-4 shrink-0">
              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => setSelectedType("task")}
                className={`min-h-[44px] rounded-full font-label text-xs sm:text-sm font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer disabled:opacity-60 ${
                  contentType === "task"
                    ? "bg-[#231A14] text-white"
                    : "text-[#554337] hover:text-[#231A14]"
                }`}
              >
                <CheckSquare className="w-4 h-4" />
                <span>Tugas Kuliah</span>
              </button>
              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => setSelectedType("announcement")}
                className={`min-h-[44px] rounded-full font-label text-xs sm:text-sm font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer disabled:opacity-60 ${
                  contentType === "announcement"
                    ? "bg-[#231A14] text-white"
                    : "text-[#554337] hover:text-[#231A14]"
                }`}
              >
                <Megaphone className="w-4 h-4" />
                <span>Pengumuman / Info</span>
              </button>
            </div>

            <AiChatParserBox
              targetType={contentType}
              disabled={isSubmitting}
              onApplyDraft={handleApplyParsedDraft}
            />
          </>
        )}

        {showDiscardConfirm && (
          <div
            role="alert"
            className="mt-4 shrink-0 rounded-[20px] bg-[#FEF3C7] border border-[#924C00]/30 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
          >
            <p className="font-body text-xs text-[#78350F] leading-relaxed">
              Ada isian form yang belum disimpan. Yakin ingin menutup tanpa menyimpan?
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
                onClick={handleForceDiscard}
                className="min-h-[44px] px-4 rounded-full bg-[#BA1A1A] text-white font-label text-xs font-semibold cursor-pointer"
              >
                Ya, Buang
              </button>
            </div>
          </div>
        )}

        <div className="mt-5 shrink-0">
          {contentType === "task" ? (
            <TaskFormFields form={taskForm} courses={courses} />
          ) : (
            <AnnouncementFormFields form={announcementForm} courses={courses} />
          )}
        </div>

        <div className="mt-6 pt-4 border-t border-[#DBC2B1] grid grid-cols-2 gap-3 shrink-0">
          <Button
            type="button"
            variant="secondary"
            disabled={isSubmitting}
            onClick={() => handleSubmitContent("DRAFT")}
            className="min-h-[46px] rounded-full bg-[#FFF1E9] hover:bg-[#FFEDE3] border border-[#DBC2B1] text-[#231A14] font-label text-xs sm:text-sm font-semibold flex items-center justify-center gap-1.5 disabled:opacity-60 cursor-pointer"
          >
            {submittingStatus === "DRAFT" ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Bookmark className="w-4 h-4" />
            )}
            <span>{submittingStatus === "DRAFT" ? "Menyimpan..." : "Simpan Draft"}</span>
          </Button>

          <Button
            type="button"
            disabled={isSubmitting}
            onClick={() => handleSubmitContent("PUBLISHED")}
            className="min-h-[46px] rounded-full bg-[#231A14] hover:bg-[#8F4A00] text-white font-label text-xs sm:text-sm font-semibold flex items-center justify-center gap-1.5 disabled:opacity-60 cursor-pointer"
          >
            {submittingStatus === "PUBLISHED" ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Send className="w-4 h-4" />
            )}
            <span>{submittingStatus === "PUBLISHED" ? "Menerbitkan..." : "Terbitkan"}</span>
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  )
}
