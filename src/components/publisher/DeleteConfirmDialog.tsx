"use client"

import React from "react"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { AlertTriangle, Trash2, Loader2 } from "lucide-react"

interface DeleteConfirmDialogProps {
  isOpen: boolean
  onClose: () => void
  onConfirm: () => void | Promise<void>
  title: string
  itemType?: "tugas" | "pengumuman" | "jadwal" | "matkul" | "akun"
  itemName?: string
  isDeleting?: boolean
}

const ITEM_TYPE_LABEL = {
  tugas: "Tugas",
  pengumuman: "Pengumuman",
  jadwal: "Slot Jadwal",
  matkul: "Mata Kuliah",
  akun: "Akun",
} as const

export function DeleteConfirmDialog({
  isOpen,
  onClose,
  onConfirm,
  title,
  itemType = "tugas",
  itemName,
  isDeleting = false,
}: DeleteConfirmDialogProps) {
  const displayTarget = itemName || title
  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && !isDeleting && onClose()}>
      <DialogContent className="max-w-sm mx-auto rounded-[32px] p-6 bg-white border border-[#DBC2B1] shadow-lg">
        <DialogHeader className="text-left space-y-2.5">
          <div className="w-11 h-11 rounded-full bg-[#FFDAD6] text-[#BA1A1A] flex items-center justify-center">
            <AlertTriangle className="w-5 h-5" strokeWidth={2} />
          </div>
          <DialogTitle className="font-headline text-lg font-bold text-[#231A14]">
            Hapus {ITEM_TYPE_LABEL[itemType]}?
          </DialogTitle>
          <DialogDescription className="font-body text-xs sm:text-sm text-[#554337] leading-relaxed">
            Apakah kamu yakin ingin menghapus{" "}
            <strong className="text-[#231A14]">&ldquo;{displayTarget}&rdquo;</strong>?
            Tindakan ini tidak dapat dibatalkan.
          </DialogDescription>
        </DialogHeader>

        <DialogFooter className="mt-4 flex flex-row gap-2.5 justify-end">
          <Button
            type="button"
            variant="outline"
            disabled={isDeleting}
            onClick={onClose}
            className="flex-1 min-h-[44px] rounded-full border-[#DBC2B1] bg-[#FFF1E9] text-[#231A14] hover:bg-[#FFEDE3] font-label text-xs font-semibold disabled:opacity-60 cursor-pointer"
          >
            Batal
          </Button>
          <Button
            type="button"
            disabled={isDeleting}
            onClick={onConfirm}
            className="flex-1 min-h-[44px] rounded-full bg-[#BA1A1A] hover:bg-[#93000A] text-white font-label text-xs font-semibold flex items-center justify-center gap-1.5 disabled:opacity-60 cursor-pointer"
          >
            {isDeleting ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Trash2 className="w-4 h-4" strokeWidth={2} />
            )}
            <span>{isDeleting ? "Menghapus..." : "Ya, Hapus"}</span>
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
