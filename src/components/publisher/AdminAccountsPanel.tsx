"use client"

import React, { useState } from "react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Eye, EyeOff, KeyRound, Loader2, Plus } from "lucide-react"

export interface AdminAccountRow {
  id: string
  name: string
  role: "member" | "pj" | "ketua_kelas"
  createdAt: string
}

interface AdminAccountsPanelProps {
  accounts: AdminAccountRow[]
  loadingAccounts: boolean
  submitting: boolean
  onCreateAccount: (payload: {
    name: string
    password: string
    role: "member" | "pj"
  }) => Promise<boolean>
  onResetPassword: (accountId: string, newPassword: string) => Promise<boolean>
}

export function AdminAccountsPanel({
  accounts,
  loadingAccounts,
  submitting,
  onCreateAccount,
  onResetPassword,
}: AdminAccountsPanelProps) {
  const [newUsername, setNewUsername] = useState("")
  const [newPassword, setNewPassword] = useState("")
  const [showNewPassword, setShowNewPassword] = useState(false)
  const [newRole, setNewRole] = useState<"member" | "pj">("member")
  const [resetTargetId, setResetTargetId] = useState<string | null>(null)
  const [resetPasswordVal, setResetPasswordVal] = useState("")
  const [showResetPassword, setShowResetPassword] = useState(false)
  const [confirmResetId, setConfirmResetId] = useState<string | null>(null)

  const handleSubmitCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    const ok = await onCreateAccount({
      name: newUsername,
      password: newPassword,
      role: newRole,
    })
    if (ok) {
      setNewUsername("")
      setNewPassword("")
      setShowNewPassword(false)
    }
  }

  const handleConfirmReset = async (accountId: string) => {
    const ok = await onResetPassword(accountId, resetPasswordVal)
    if (ok) {
      setResetTargetId(null)
      setConfirmResetId(null)
      setResetPasswordVal("")
      setShowResetPassword(false)
    }
  }

  return (
    <div className="mt-4 space-y-4">
      <form
        onSubmit={handleSubmitCreate}
        className="space-y-3 bg-[#FFF8F5] p-4 rounded-[20px] border border-[#DBC2B1]"
      >
        <p className="font-title text-xs font-semibold text-[#231A14]">Buat Akun Anggota / PJ</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          <div className="space-y-1">
            <label htmlFor="admin-new-username" className="font-label text-xs font-semibold text-[#231A14] block">
              Username
            </label>
            <Input
              id="admin-new-username"
              placeholder="Misal: andi"
              value={newUsername}
              onChange={(e) => setNewUsername(e.target.value)}
              required
              className="h-11 px-3.5 rounded-[16px] bg-white border-[#DBC2B1] text-base sm:text-xs"
            />
          </div>
          <div className="space-y-1">
            <label htmlFor="admin-new-role" className="font-label text-xs font-semibold text-[#231A14] block">
              Peran Akun
            </label>
            <select
              id="admin-new-role"
              value={newRole}
              onChange={(e) => setNewRole(e.target.value as "member" | "pj")}
              className="w-full h-11 px-3.5 rounded-[16px] bg-white border border-[#DBC2B1] font-label text-sm sm:text-xs font-semibold text-[#231A14]"
            >
              <option value="member">Anggota Kelas (Read-Only)</option>
              <option value="pj">PJ Matkul (Publisher)</option>
            </select>
          </div>
        </div>
        <div className="space-y-1">
          <label htmlFor="admin-new-password" className="font-label text-xs font-semibold text-[#231A14] block">
            Kata Sandi Awal
          </label>
          <div className="relative">
            <Input
              id="admin-new-password"
              type={showNewPassword ? "text" : "password"}
              placeholder="Minimal 6 karakter"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              required
              minLength={6}
              className="h-11 pl-3.5 pr-12 rounded-[16px] bg-white border-[#DBC2B1] text-base sm:text-xs"
            />
            <button
              type="button"
              onClick={() => setShowNewPassword((prev) => !prev)}
              aria-label={showNewPassword ? "Sembunyikan sandi baru" : "Lihat sandi baru"}
              className="absolute right-0.5 top-1/2 -translate-y-1/2 w-11 h-11 flex items-center justify-center rounded-xl text-[#554337] hover:text-[#231A14] cursor-pointer"
            >
              {showNewPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
          {newPassword.length > 0 && newPassword.length < 6 && (
            <p className="text-xs text-[#BA1A1A]">Kata sandi minimal 6 karakter.</p>
          )}
        </div>
        <Button
          type="submit"
          disabled={submitting || newPassword.length < 6 || !newUsername.trim()}
          className="w-full min-h-[44px] rounded-full bg-[#231A14] hover:bg-[#8F4A00] text-white font-label text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
        >
          {submitting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Plus className="w-3.5 h-3.5" />}
          <span>Buat Akun</span>
        </Button>
      </form>

      {loadingAccounts ? (
        <p className="font-body text-xs text-[#554337] text-center py-4">Memuat daftar akun...</p>
      ) : (
        <div className="space-y-2">
          {accounts.map((acc) => (
            <div key={acc.id} className="p-3.5 rounded-[18px] border border-[#DBC2B1] bg-white space-y-2">
              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className="font-title text-xs font-semibold text-[#231A14] truncate">{acc.name}</p>
                  <p className="font-label text-[11px] text-[#8F4A00] uppercase font-semibold">
                    {acc.role === "ketua_kelas"
                      ? "Ketua Kelas"
                      : acc.role === "pj"
                      ? "PJ Matkul"
                      : "Anggota"}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setResetTargetId(resetTargetId === acc.id ? null : acc.id)
                    setConfirmResetId(null)
                    setResetPasswordVal("")
                    setShowResetPassword(false)
                  }}
                  className="min-h-[44px] px-3.5 rounded-full bg-[#FFF1E9] hover:bg-[#FFEDE3] text-[#231A14] font-label text-xs font-semibold inline-flex items-center gap-1 shrink-0 cursor-pointer"
                >
                  <KeyRound className="w-3.5 h-3.5 text-[#8F4A00]" />
                  <span>Reset Sandi</span>
                </button>
              </div>

              {resetTargetId === acc.id && (
                <div className="space-y-2 pt-1">
                  <div className="flex items-center gap-2">
                    <div className="relative flex-1 min-w-0">
                      <Input
                        type={showResetPassword ? "text" : "password"}
                        aria-label={`Kata sandi baru untuk ${acc.name}`}
                        placeholder="Kata sandi baru (min 6 karakter)"
                        value={resetPasswordVal}
                        onChange={(e) => {
                          setResetPasswordVal(e.target.value)
                          setConfirmResetId(null)
                        }}
                        className="h-11 pl-3.5 pr-11 rounded-[16px] bg-[#FFF8F5] border-[#DBC2B1] text-base sm:text-xs"
                      />
                      <button
                        type="button"
                        onClick={() => setShowResetPassword((prev) => !prev)}
                        aria-label={showResetPassword ? "Sembunyikan sandi" : "Lihat sandi"}
                        className="absolute right-0 top-1/2 -translate-y-1/2 w-11 h-11 flex items-center justify-center rounded-xl text-[#554337] hover:text-[#231A14] cursor-pointer"
                      >
                        {showResetPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                    {confirmResetId !== acc.id && (
                      <Button
                        type="button"
                        disabled={submitting || resetPasswordVal.length < 6}
                        onClick={() => setConfirmResetId(acc.id)}
                        className="min-h-[44px] px-4 rounded-full bg-[#231A14] hover:bg-[#8F4A00] text-white font-label text-xs font-semibold shrink-0 cursor-pointer disabled:opacity-50"
                      >
                        Lanjut
                      </Button>
                    )}
                  </div>

                  {resetPasswordVal.length > 0 && resetPasswordVal.length < 6 && (
                    <p className="text-xs text-[#BA1A1A]">
                      Kata sandi baru harus minimal 6 karakter ({resetPasswordVal.length}/6).
                    </p>
                  )}

                  {confirmResetId === acc.id && (
                    <div className="rounded-[14px] bg-[#FEF3C7] border border-[#924C00]/30 p-3 flex flex-wrap items-center justify-between gap-2">
                      <span className="font-body text-xs text-[#78350F]">
                        Yakin reset sandi akun <strong>{acc.name}</strong>?
                      </span>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          disabled={submitting}
                          onClick={() => setConfirmResetId(null)}
                          className="min-h-[44px] px-3.5 rounded-full bg-white text-[#231A14] font-label text-xs font-semibold cursor-pointer"
                        >
                          Batal
                        </button>
                        <button
                          type="button"
                          disabled={submitting}
                          onClick={() => handleConfirmReset(acc.id)}
                          className="min-h-[44px] px-4 rounded-full bg-[#BA1A1A] hover:bg-[#93000A] text-white font-label text-xs font-semibold cursor-pointer"
                        >
                          Ya, Reset
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
