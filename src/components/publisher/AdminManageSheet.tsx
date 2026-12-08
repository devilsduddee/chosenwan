"use client"

import React, { useEffect, useState, useCallback } from "react"
import { usePortalStore } from "@/lib/portal-store"
import {
  listClassAccountsAction,
  upsertCourseAction,
  createClassAccountAction,
  resetClassAccountPasswordAction,
} from "@/lib/actions/admin"
import { Course } from "@/types"
import { AdminAccountsPanel, AdminAccountRow } from "@/components/publisher/AdminAccountsPanel"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { toast } from "sonner"
import { BookOpen, Loader2, Plus, Users, Edit3 } from "lucide-react"

interface AdminManageSheetProps {
  isOpen: boolean
  onClose: () => void
}

export function AdminManageSheet({ isOpen, onClose }: AdminManageSheetProps) {
  const { courses, refreshData } = usePortalStore()
  const [tab, setTab] = useState<"courses" | "accounts">("courses")
  const [accounts, setAccounts] = useState<AdminAccountRow[]>([])
  const [loadingAccounts, setLoadingAccounts] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  // Course state
  const [editingCourse, setEditingCourse] = useState<Course | null>(null)
  const [courseName, setCourseName] = useState("")
  const [courseLecturer, setCourseLecturer] = useState("")

  const loadAccounts = useCallback(async () => {
    setLoadingAccounts(true)
    try {
      const list = await listClassAccountsAction()
      setAccounts(list)
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Gagal memuat daftar akun.")
    } finally {
      setLoadingAccounts(false)
    }
  }, [])

  useEffect(() => {
    if (isOpen && tab === "accounts") {
      loadAccounts()
    }
  }, [isOpen, tab, loadAccounts])

  const handleSaveCourse = async (e: React.FormEvent) => {
    e.preventDefault()
    if (submitting) return
    setSubmitting(true)
    try {
      await upsertCourseAction({
        id: editingCourse?.id,
        name: courseName,
        lecturer: courseLecturer,
      })
      toast.success(editingCourse ? "Mata kuliah diperbarui" : "Mata kuliah ditambahkan")
      setEditingCourse(null)
      setCourseName("")
      setCourseLecturer("")
      await refreshData()
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Gagal menyimpan mata kuliah")
    } finally {
      setSubmitting(false)
    }
  }

  const handleCreateAccount = async (payload: {
    name: string
    password: string
    role: "member" | "pj"
  }): Promise<boolean> => {
    if (submitting) return false
    setSubmitting(true)
    try {
      await createClassAccountAction(payload)
      toast.success(`Akun ${payload.name} berhasil dibuat`)
      await loadAccounts()
      return true
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Gagal membuat akun")
      return false
    } finally {
      setSubmitting(false)
    }
  }

  const handleResetPassword = async (accountId: string, newPassword: string): Promise<boolean> => {
    if (submitting) return false
    setSubmitting(true)
    try {
      const updated = await resetClassAccountPasswordAction({ accountId, newPassword })
      toast.success(`Kata sandi ${updated.name} berhasil direset`)
      return true
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Gagal mereset kata sandi")
      return false
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Sheet open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <SheetContent
        side="bottom"
        className="w-full sm:max-w-lg mx-auto rounded-t-[32px] sm:rounded-[32px] sm:mb-4 p-6 sm:p-8 pb-[calc(1.5rem+env(safe-area-inset-bottom,0px))] max-h-[90dvh] overflow-y-auto overscroll-contain bg-white border border-[#DBC2B1] shadow-lg"
      >
        <SheetHeader className="text-left space-y-1.5">
          <SheetTitle className="font-headline text-xl font-bold text-[#231A14]">
            Kelola Matkul &amp; Akun Kelas
          </SheetTitle>
          <SheetDescription className="font-body text-xs sm:text-sm text-[#554337]">
            Khusus Ketua Kelas: tambah atau ubah master mata kuliah serta atur akun anggota.
          </SheetDescription>
        </SheetHeader>

        {/* Tabs */}
        <div className="grid grid-cols-2 gap-1.5 p-1.5 bg-[#FFF1E9] rounded-full mt-4">
          <button
            type="button"
            onClick={() => setTab("courses")}
            className={`min-h-[44px] rounded-full font-label text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer ${
              tab === "courses" ? "bg-[#231A14] text-white" : "text-[#554337]"
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>Mata Kuliah ({courses.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setTab("accounts")}
            className={`min-h-[44px] rounded-full font-label text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer ${
              tab === "accounts" ? "bg-[#231A14] text-white" : "text-[#554337]"
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            <span>Akun Kelas</span>
          </button>
        </div>

        {tab === "courses" ? (
          <div className="mt-4 space-y-4">
            <form onSubmit={handleSaveCourse} className="space-y-3 bg-[#FFF8F5] p-4 rounded-[20px] border border-[#DBC2B1]">
              <p className="font-title text-xs font-semibold text-[#231A14]">
                {editingCourse ? `Edit: ${editingCourse.name}` : "Tambah Mata Kuliah Baru"}
              </p>
              <div className="space-y-1">
                <label htmlFor="admin-course-name" className="font-label text-xs font-semibold text-[#231A14] block">
                  Nama Mata Kuliah
                </label>
                <Input
                  id="admin-course-name"
                  placeholder="Misal: Pemrograman Web"
                  value={courseName}
                  onChange={(e) => setCourseName(e.target.value)}
                  required
                  className="h-11 px-3.5 rounded-[16px] bg-white border-[#DBC2B1] text-base sm:text-xs"
                />
              </div>
              <div className="space-y-1">
                <label htmlFor="admin-course-lecturer" className="font-label text-xs font-semibold text-[#231A14] block">
                  Dosen Pengampu (Opsional)
                </label>
                <Input
                  id="admin-course-lecturer"
                  placeholder="Nama dosen pengampu"
                  value={courseLecturer}
                  onChange={(e) => setCourseLecturer(e.target.value)}
                  className="h-11 px-3.5 rounded-[16px] bg-white border-[#DBC2B1] text-base sm:text-xs"
                />
              </div>
              <div className="flex gap-2">
                {editingCourse && (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setEditingCourse(null)
                      setCourseName("")
                      setCourseLecturer("")
                    }}
                    className="min-h-[44px] rounded-full border-[#DBC2B1] font-label text-xs font-semibold"
                  >
                    Batal
                  </Button>
                )}
                <Button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 min-h-[44px] rounded-full bg-[#231A14] hover:bg-[#8F4A00] text-white font-label text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  {submitting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Plus className="w-3.5 h-3.5" />}
                  <span>{editingCourse ? "Simpan Perubahan" : "Tambah Mata Kuliah"}</span>
                </Button>
              </div>
            </form>

            <div className="space-y-2">
              {courses.map((c) => (
                <div
                  key={c.id}
                  className="flex items-center justify-between gap-2 p-3.5 rounded-[18px] border border-[#DBC2B1] bg-white"
                >
                  <div className="min-w-0">
                    <p className="font-title text-xs font-semibold text-[#231A14] truncate">
                      {c.code} • {c.name}
                    </p>
                    <p className="font-body text-xs text-[#554337] truncate">
                      {c.lecturer_name || "Dosen belum diatur"}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingCourse(c)
                      setCourseName(c.name)
                      setCourseLecturer(c.lecturer_name || "")
                    }}
                    aria-label={`Edit ${c.name}`}
                    className="w-11 h-11 rounded-full bg-[#FFF1E9] text-[#8F4A00] hover:bg-[#FFEDE3] flex items-center justify-center shrink-0 cursor-pointer"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <AdminAccountsPanel
            accounts={accounts}
            loadingAccounts={loadingAccounts}
            submitting={submitting}
            onCreateAccount={handleCreateAccount}
            onResetPassword={handleResetPassword}
          />
        )}
      </SheetContent>
    </Sheet>
  )
}
