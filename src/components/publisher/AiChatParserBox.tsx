"use client"

import { useState } from "react"
import { parseChatToDraftAction } from "@/lib/actions/ai-parser"
import type { ParsedChatDraft } from "@/lib/validations"
import { Textarea } from "@/components/ui/textarea"
import { Button } from "@/components/ui/button"
import { Sparkles, ChevronDown, ChevronUp, Loader2, Eraser, AlertCircle } from "lucide-react"
import { toast } from "sonner"

interface AiChatParserBoxProps {
  targetType: "task" | "announcement"
  disabled?: boolean
  onApplyDraft: (draft: ParsedChatDraft) => void
}

const MAX_CHAT_CHARS = 6000
const MIN_CHAT_CHARS = 10

export function AiChatParserBox({
  targetType,
  disabled = false,
  onApplyDraft,
}: AiChatParserBoxProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [rawText, setRawText] = useState("")
  const [isParsing, setIsParsing] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  const trimmedLength = rawText.trim().length
  const canParse =
    !disabled && !isParsing && trimmedLength >= MIN_CHAT_CHARS && trimmedLength <= MAX_CHAT_CHARS
  const targetLabel = targetType === "task" ? "Tugas Kuliah" : "Pengumuman / Info"

  const handleExtract = async () => {
    if (!canParse) return
    setIsParsing(true)
    setErrorMessage(null)

    try {
      const result = await parseChatToDraftAction(rawText, targetType)
      if (!result.ok) {
        setErrorMessage(result.error)
        toast.error(result.error)
        return
      }

      onApplyDraft(result.data)
      setIsOpen(false)
    } catch {
      const fallbackError =
        "Gagal memproses pesan chat. Silakan coba lagi atau isi form secara manual."
      setErrorMessage(fallbackError)
      toast.error(fallbackError)
    } finally {
      setIsParsing(false)
    }
  }

  const handleClear = () => {
    if (isParsing) return
    setRawText("")
    setErrorMessage(null)
  }

  return (
    <div className="mt-4 shrink-0 rounded-[20px] bg-[#FFF1E9] border border-[#DBC2B1] overflow-hidden">
      <button
        type="button"
        disabled={disabled || isParsing}
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        className="w-full min-h-[48px] px-4 py-3 flex items-center justify-between gap-3 text-left hover:bg-[#FFEDE3]/70 transition-colors cursor-pointer disabled:opacity-60"
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="w-8 h-8 rounded-full bg-[#FFEDE3] border border-[#DBC2B1] text-[#8F4A00] flex items-center justify-center shrink-0">
            <Sparkles className="w-4 h-4" />
          </span>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-label text-xs sm:text-sm font-bold text-[#231A14]">
                Isi Otomatis dari Chat (AI)
              </span>
              <span className="px-2 py-0.5 rounded-full bg-[#DEE1FF] text-[#090F4B] font-label text-[10px] font-semibold">
                Mode: {targetLabel}
              </span>
            </div>
            <p className="font-body text-[11px] text-[#554337] truncate">
              Tempel pesan WA untuk mengisi form {targetLabel} secara otomatis
            </p>
          </div>
        </div>
        <span className="text-[#554337] shrink-0">
          {isOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </span>
      </button>

      {isOpen && (
        <div className="px-4 pb-4 pt-1 border-t border-[#DBC2B1]/70 space-y-3">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="ai-chat-raw-input"
                className="font-label text-xs font-semibold text-[#231A14]"
              >
                Teks Pesan Chat / Broadcast
              </label>
              <span
                className={`font-mono text-[11px] ${
                  trimmedLength > MAX_CHAT_CHARS ? "text-[#BA1A1A] font-semibold" : "text-[#554337]"
                }`}
              >
                {rawText.length}/{MAX_CHAT_CHARS}
              </span>
            </div>
            <Textarea
              id="ai-chat-raw-input"
              rows={4}
              value={rawText}
              disabled={disabled || isParsing}
              onChange={(e) => {
                setRawText(e.target.value)
                if (errorMessage) setErrorMessage(null)
              }}
              placeholder={
                targetType === "task"
                  ? "Contoh: Teman-teman 3IA01, untuk matkul SBD1 ada tugas membuat ERD sistem kasir, dikumpulkan maksimal Jumat jam 23.59 ke https://..."
                  : "Contoh: Info untuk 3IA01: besok kelas Grafik Komputer pindah ke ruang D656 mulai pukul 08.00 WIB..."
              }
              className="min-h-[96px] rounded-[16px] bg-white border-[#DBC2B1] text-base sm:text-xs text-[#231A14] focus-visible:border-[#8F4A00] focus-visible:ring-0"
            />
          </div>

          {errorMessage && (
            <div
              role="alert"
              className="rounded-[14px] bg-[#FFDAD6] px-3 py-2.5 flex items-start gap-2 text-[#BA1A1A]"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <p className="font-body text-xs leading-relaxed">{errorMessage}</p>
            </div>
          )}

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
            <p className="font-body text-[11px] text-[#554337] leading-snug">
              AI hanya mengekstrak isian ke form {targetLabel}. Periksa kembali sebelum disimpan.
            </p>
            <div className="flex items-center gap-2 shrink-0">
              {rawText.length > 0 && (
                <Button
                  type="button"
                  variant="secondary"
                  disabled={disabled || isParsing}
                  onClick={handleClear}
                  className="min-h-[44px] px-3.5 rounded-full bg-white hover:bg-[#FFEDE3] border border-[#DBC2B1] text-[#231A14] font-label text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                >
                  <Eraser className="w-3.5 h-3.5" />
                  <span>Bersihkan</span>
                </Button>
              )}
              <Button
                type="button"
                disabled={!canParse}
                onClick={handleExtract}
                className="min-h-[44px] px-4 rounded-full bg-[#231A14] hover:bg-[#8F4A00] text-white font-label text-xs font-semibold flex items-center gap-1.5 disabled:opacity-50 cursor-pointer"
              >
                {isParsing ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Sparkles className="w-3.5 h-3.5" />
                )}
                <span>{isParsing ? "Menganalisis..." : `Ekstrak ke ${targetLabel}`}</span>
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
