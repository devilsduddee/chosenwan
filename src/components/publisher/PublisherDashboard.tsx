"use client"

import React, { useState } from "react"
import { usePortalStore } from "@/lib/portal-store"
import { Task, Announcement } from "@/types"
import { PublisherContentItem } from "@/components/publisher/PublisherContentItem"
import { DeleteConfirmDialog } from "@/components/publisher/DeleteConfirmDialog"
import { AdminManageSheet } from "@/components/publisher/AdminManageSheet"
import { Plus, Inbox, RotateCcw, LogOut, Settings2, Search, X } from "lucide-react"
import { toast } from "sonner"

export function PublisherDashboard() {
  const {
    tasks,
    announcements,
    currentUser,
    userRole,
    canManageContent,
    logoutPublisher,
    setIsEditorOpen,
    setEditingContent,
    deleteTask,
    deleteAnnouncement,
    refreshData,
  } = usePortalStore()

  const [activeSegment, setActiveSegment] = useState<"PUBLISHED" | "DRAFT">("PUBLISHED")
  const [typeFilter, setTypeFilter] = useState<"ALL" | "TASK" | "ANNOUNCEMENT">("ALL")
  const [searchQuery, setSearchQuery] = useState("")
  const [isAdminOpen, setIsAdminOpen] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)

  const [deleteTarget, setDeleteTarget] = useState<{
    type: "task" | "announcement"
    item: Task | Announcement
  } | null>(null)

  const filteredTasks = tasks.filter((t) => t.status === activeSegment)
  const filteredAnnouncements = announcements.filter((a) => a.status === activeSegment)

  type CombinedItem = {
    type: "task" | "announcement"
    item: Task | Announcement
    created_at: string
  }

  const combinedItems: CombinedItem[] = []
  const query = searchQuery.trim().toLowerCase()

  if (typeFilter === "ALL" || typeFilter === "TASK") {
    filteredTasks
      .filter(
        (t) =>
          !query ||
          t.title.toLowerCase().includes(query) ||
          t.instructions.toLowerCase().includes(query) ||
          Boolean(t.course?.code?.toLowerCase().includes(query)) ||
          Boolean(t.course?.name.toLowerCase().includes(query))
      )
      .forEach((t) => combinedItems.push({ type: "task", item: t, created_at: t.created_at }))
  }

  if (typeFilter === "ALL" || typeFilter === "ANNOUNCEMENT") {
    filteredAnnouncements
      .filter(
        (a) =>
          !query ||
          a.title.toLowerCase().includes(query) ||
          a.content.toLowerCase().includes(query) ||
          Boolean(a.course?.code?.toLowerCase().includes(query)) ||
          Boolean(a.course?.name.toLowerCase().includes(query))
      )
      .forEach((a) =>
        combinedItems.push({ type: "announcement", item: a, created_at: a.created_at })
      )
  }

  combinedItems.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())

  const totalPublished =
    tasks.filter((t) => t.status === "PUBLISHED").length +
    announcements.filter((a) => a.status === "PUBLISHED").length
  const totalDrafts =
    tasks.filter((t) => t.status === "DRAFT").length +
    announcements.filter((a) => a.status === "DRAFT").length

  const handleEdit = (type: "task" | "announcement", item: Task | Announcement) => {
    setEditingContent({ type, data: item })
    setIsEditorOpen(true)
  }

  const handleDeleteConfirm = async () => {
    if (!deleteTarget || isDeleting) return
    setIsDeleting(true)
    try {
      if (deleteTarget.type === "task") {
        await deleteTask(deleteTarget.item.id)
      } else {
        await deleteAnnouncement(deleteTarget.item.id)
      }
      setDeleteTarget(null)
    } catch {
      // Error toast ditangani oleh portal-store; dialog tetap terbuka
    } finally {
      setIsDeleting(false)
    }
  }

  return (
    <div className="space-y-5 sm:space-y-6">
      <div className="space-y-1">
        <h2 className="font-headline text-xl sm:text-2xl font-bold text-[#231A14]">
          Kelola Konten 3IA01
        </h2>
        <p className="font-body text-xs sm:text-sm text-[#554337]">
          Buat tugas atau pengumuman baru, simpan sebagai draft, atau langsung terbitkan.
        </p>
      </div>

      {/* Overview Card */}
      <div className="bg-white rounded-[24px] p-5 sm:p-6 border border-[#DBC2B1] space-y-4">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <span className="font-label text-[11px] font-semibold uppercase tracking-wider text-[#8F4A00]">
              Ruang Publisher
            </span>
            <h3 className="font-headline text-lg font-bold text-[#231A14] truncate">
              {currentUser.full_name || currentUser.name}
            </h3>
            <p className="font-body text-xs text-[#554337] mt-0.5">
              {userRole === "ketua_kelas"
                ? "Ketua Kelas • Kelola semua postingan, jadwal, matkul & akun"
                : "PJ Matkul • Kelola postingan sendiri dan jadwal"}
            </p>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={async () => {
                await refreshData()
                toast.success("Data berhasil diperbarui dari database")
              }}
              className="w-11 h-11 rounded-full bg-[#FFF1E9] text-[#554337] hover:text-[#231A14] hover:bg-[#FFEDE3] flex items-center justify-center transition-colors cursor-pointer"
              title="Perbarui Data Database"
              aria-label="Perbarui Data Database"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => logoutPublisher()}
              className="min-h-[44px] px-3.5 rounded-full font-label text-xs font-semibold text-[#554337] hover:text-[#93000A] hover:bg-[#FFDAD6] inline-flex items-center gap-1.5 transition-colors cursor-pointer"
              title="Keluar Sesi"
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden sm:inline">Keluar</span>
            </button>
          </div>
        </div>

        <div className="flex flex-col md:flex-row md:items-center gap-3">
          <div className="grid grid-cols-2 gap-3 flex-1">
            <div className="bg-[#DCFCE7] p-4 rounded-[20px]">
              <span className="font-label text-xs font-semibold text-[#14532D]">Sudah Terbit</span>
              <p className="font-headline text-2xl font-bold text-[#14532D] tabular-nums mt-0.5">
                {totalPublished}
              </p>
            </div>
            <div className="bg-[#FFEDE3] p-4 rounded-[20px]">
              <span className="font-label text-xs font-semibold text-[#2F1400]">Draft</span>
              <p className="font-headline text-2xl font-bold text-[#2F1400] tabular-nums mt-0.5">
                {totalDrafts}
              </p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-2 shrink-0">
            {userRole === "ketua_kelas" && (
              <button
                type="button"
                onClick={() => setIsAdminOpen(true)}
                className="w-full sm:w-auto px-5 min-h-[44px] rounded-full bg-[#FFF1E9] hover:bg-[#FFEDE3] border border-[#DBC2B1] text-[#231A14] font-label font-semibold text-xs flex items-center justify-center gap-1.5 transition-colors active:scale-[0.98] cursor-pointer"
              >
                <Settings2 className="w-4 h-4 text-[#8F4A00]" strokeWidth={2} />
                <span>Matkul &amp; Akun</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                setEditingContent(null)
                setIsEditorOpen(true)
              }}
              className="w-full sm:w-auto sm:px-6 min-h-[44px] rounded-full bg-[#231A14] hover:bg-[#8F4A00] text-white font-label font-semibold text-xs flex items-center justify-center gap-2 transition-colors active:scale-[0.98] cursor-pointer"
            >
              <Plus className="w-4 h-4" strokeWidth={2} />
              <span>Buat Konten Baru</span>
            </button>
          </div>
        </div>
      </div>

      {/* Controls Toolbar */}
      <div className="flex flex-col gap-3">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          <div className="grid grid-cols-2 gap-1 p-1.5 bg-[#FFF1E9] rounded-full md:w-72">
            <button
              type="button"
              onClick={() => setActiveSegment("PUBLISHED")}
              className={`min-h-[44px] rounded-full font-label text-xs font-semibold transition-colors active:scale-[0.97] cursor-pointer ${
                activeSegment === "PUBLISHED"
                  ? "bg-[#231A14] text-white"
                  : "text-[#554337] hover:text-[#231A14]"
              }`}
            >
              Tayang ({totalPublished})
            </button>
            <button
              type="button"
              onClick={() => setActiveSegment("DRAFT")}
              className={`min-h-[44px] rounded-full font-label text-xs font-semibold transition-colors active:scale-[0.97] cursor-pointer ${
                activeSegment === "DRAFT"
                  ? "bg-[#231A14] text-white"
                  : "text-[#554337] hover:text-[#231A14]"
              }`}
            >
              Draft ({totalDrafts})
            </button>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {(["ALL", "TASK", "ANNOUNCEMENT"] as const).map((filter) => (
              <button
                key={filter}
                type="button"
                onClick={() => setTypeFilter(filter)}
                className={`min-h-[44px] px-4 rounded-full font-label text-xs font-semibold transition-colors active:scale-[0.97] cursor-pointer ${
                  typeFilter === filter
                    ? "bg-[#231A14] text-white"
                    : "bg-white text-[#554337] border border-[#DBC2B1] hover:text-[#231A14]"
                }`}
              >
                {filter === "ALL" ? "Semua Tipe" : filter === "TASK" ? "Tugas Saja" : "Info Saja"}
              </button>
            ))}
          </div>
        </div>

        <div className="relative w-full md:max-w-sm">
          <Search className="w-4 h-4 text-[#554337] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            enterKeyHint="search"
            autoComplete="off"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            aria-label="Cari konten publisher"
            placeholder="Cari judul konten atau MK..."
            className="w-full h-11 pl-10 pr-11 rounded-[16px] bg-white border border-[#DBC2B1] text-base sm:text-xs text-[#231A14] placeholder:text-[#6E5A4D] focus:outline-none focus:border-[#8F4A00] transition-colors [&::-webkit-search-cancel-button]:hidden"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              className="absolute right-0 top-1/2 -translate-y-1/2 w-11 h-11 flex items-center justify-center text-[#554337] hover:text-[#231A14] cursor-pointer"
              aria-label="Hapus pencarian konten"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Items List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
        {combinedItems.length > 0 ? (
          combinedItems.map((ci) => (
            <PublisherContentItem
              key={ci.item.id}
              type={ci.type}
              item={ci.item}
              canManage={canManageContent(ci.item.created_by)}
              onEdit={() => handleEdit(ci.type, ci.item)}
              onDelete={() => setDeleteTarget(ci)}
            />
          ))
        ) : (
          <div className="md:col-span-2 bg-white rounded-[24px] p-8 border border-[#DBC2B1] text-center space-y-3">
            <div className="w-12 h-12 rounded-full bg-[#FFF1E9] text-[#8F4A00] flex items-center justify-center mx-auto">
              <Inbox className="w-6 h-6" strokeWidth={1.75} />
            </div>
            <h3 className="font-title text-base font-semibold text-[#231A14]">Tidak Ada Konten</h3>
            <p className="font-body text-xs sm:text-sm text-[#554337] max-w-xs mx-auto leading-relaxed">
              {query || typeFilter !== "ALL"
                ? "Tidak ada konten yang cocok dengan kata kunci atau filter tipe ini."
                : `Tidak ada konten berstatus ${activeSegment === "PUBLISHED" ? "Tayang" : "Draft"}.`}
            </p>
            {(query || typeFilter !== "ALL") && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery("")
                  setTypeFilter("ALL")
                }}
                className="min-h-[44px] px-5 rounded-full bg-[#231A14] hover:bg-[#8F4A00] text-white font-label text-xs font-semibold inline-flex items-center justify-center transition-colors active:scale-[0.97] cursor-pointer"
              >
                Reset Pencarian
              </button>
            )}
          </div>
        )}
      </div>

      {/* Delete Confirmation Dialog */}
      <DeleteConfirmDialog
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDeleteConfirm}
        title={deleteTarget?.item.title || ""}
        itemType={deleteTarget?.type === "task" ? "tugas" : "pengumuman"}
        isDeleting={isDeleting}
      />

      {/* Admin Course & Account Management */}
      {userRole === "ketua_kelas" && (
        <AdminManageSheet isOpen={isAdminOpen} onClose={() => setIsAdminOpen(false)} />
      )}
    </div>
  )
}
