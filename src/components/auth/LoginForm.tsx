"use client"

import React, { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { loginFormSchema, LoginFormValues } from "@/lib/validations"
import { usePortalStore } from "@/lib/portal-store"
import { BrandLogo } from "@/components/layout/BrandLogo"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { toast } from "sonner"
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Eye,
  EyeOff,
  Home,
  LogOut,
  ShieldCheck,
} from "lucide-react"

export function LoginForm() {
  const router = useRouter()
  const { userRole, currentUser, loginPublisher, logoutPublisher, setActiveTab } = usePortalStore()
  const [showPassword, setShowPassword] = useState(false)
  const [loginError, setLoginError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginFormSchema),
    defaultValues: {
      name: "",
      password: "",
    },
  })

  const onSubmit = async (values: LoginFormValues) => {
    setLoginError(null)
    setIsSubmitting(true)
    try {
      const result = await loginPublisher(values.name, values.password)
      if (!result.ok) {
        setLoginError(result.error || "Nama pengguna atau kata sandi salah.")
        return
      }

      toast.success(`Selamat datang, ${result.user?.name}!`)
      setActiveTab("overview")
      router.push("/portal")
    } catch {
      setLoginError("Terjadi kesalahan saat masuk.")
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="my-auto w-full max-w-[440px] mx-auto py-2 space-y-3.5">
      {/* Top Navigation */}
      <div className="flex items-center justify-between gap-2">
        <Link
          href="/portal"
          className="min-h-[44px] px-4 rounded-full bg-white hover:bg-[#FFF1E9] border border-[#DBC2B1] inline-flex items-center gap-1.5 font-label text-xs font-semibold text-[#231A14] active:scale-[0.97] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8F4A00]"
        >
          <ArrowLeft className="w-3.5 h-3.5 text-[#554337] shrink-0" strokeWidth={2} />
          <span>Kembali ke Portal</span>
        </Link>

        <Link
          href="/"
          className="min-h-[44px] px-4 rounded-full bg-white hover:bg-[#FFF1E9] border border-[#DBC2B1] inline-flex items-center gap-1.5 font-label text-xs font-semibold text-[#554337] hover:text-[#231A14] active:scale-[0.97] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8F4A00]"
        >
          <Home className="w-3.5 h-3.5 shrink-0" strokeWidth={1.75} />
          <span>Beranda</span>
        </Link>
      </div>

      {/* Main Warm Login Card */}
      <div className="bg-white rounded-[32px] p-6 sm:p-8 border border-[#DBC2B1] shadow-sm space-y-6">
        {/* Peach Header Accent */}
        <div className="rounded-[20px] bg-[#FFEDE3] p-4 flex items-center gap-3.5">
          <BrandLogo className="w-11 h-11" />
          <div className="min-w-0">
            <h1 className="font-headline text-lg sm:text-xl font-bold text-[#2F1400] tracking-tight leading-tight">
              Masuk Portal 3IA01
            </h1>
            <p className="font-body text-xs text-[#554337] mt-0.5">
              Khusus Anggota Kelas, PJ Matkul, dan Ketua Kelas.
            </p>
          </div>
        </div>

        {/* Already Logged In Notice */}
        {userRole !== "guest" && (
          <div className="bg-[#FFF1E9] rounded-[20px] p-4 border border-[#DBC2B1] space-y-3">
            <div className="flex items-start gap-2.5">
              <ShieldCheck className="w-5 h-5 text-[#166534] shrink-0 mt-0.5" />
              <div className="space-y-0.5 text-xs">
                <p className="font-title font-semibold text-[#231A14]">
                  Sesi aktif: {currentUser.name}
                </p>
                <p className="font-body text-[#554337]">
                  Masuk sebagai{" "}
                  <strong className="text-[#231A14]">
                    {userRole === "ketua_kelas"
                      ? "Ketua Kelas"
                      : userRole === "pj"
                      ? "PJ Matkul"
                      : "Anggota Kelas"}
                  </strong>
                  .
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button
                type="button"
                onClick={() => {
                  setActiveTab("overview")
                  router.push("/portal")
                }}
                className="flex-1 min-h-[44px] rounded-full bg-[#231A14] hover:bg-[#8F4A00] text-white font-label text-xs font-semibold active:scale-[0.98] transition-colors cursor-pointer"
              >
                <span>Buka Dashboard</span>
                <ArrowRight className="w-3.5 h-3.5 ml-1" />
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={async () => {
                  await logoutPublisher()
                }}
                className="min-h-[44px] px-4 rounded-full border-[#DBC2B1] bg-white hover:bg-[#FFEDE3] font-label text-xs font-semibold text-[#231A14] active:scale-[0.98] transition-colors cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5 mr-1.5" />
                <span>Keluar</span>
              </Button>
            </div>
          </div>
        )}

        {/* Error Alert */}
        {loginError && (
          <div
            role="alert"
            aria-live="polite"
            className="bg-[#FFDAD6] border border-[#BA1A1A]/30 text-[#93000A] rounded-[16px] p-3.5 flex items-start gap-2.5 text-xs"
          >
            <AlertCircle className="w-4 h-4 text-[#BA1A1A] shrink-0 mt-0.5" />
            <span className="font-body leading-relaxed">{loginError}</span>
          </div>
        )}

        {/* Username / Password Form */}
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="name" className="font-label text-xs font-semibold text-[#231A14] block">
              Nama Pengguna (Username)
            </label>
            <Input
              id="name"
              type="text"
              autoComplete="username"
              autoCapitalize="none"
              autoCorrect="off"
              enterKeyHint="next"
              placeholder="Contoh: ketua, pj, atau member"
              {...form.register("name")}
              className="h-12 px-4 rounded-[16px] bg-[#FFF1E9] border-[#DBC2B1] text-base sm:text-sm text-[#231A14] placeholder:text-[#6E5A4D] focus-visible:border-[#8F4A00] focus-visible:ring-0"
            />
            {form.formState.errors.name && (
              <p className="text-xs font-medium text-[#BA1A1A]">
                {form.formState.errors.name.message}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <label htmlFor="password" className="font-label text-xs font-semibold text-[#231A14] block">
              Kata Sandi
            </label>
            <div className="relative">
              <Input
                id="password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                autoCapitalize="none"
                autoCorrect="off"
                enterKeyHint="go"
                placeholder="Masukkan kata sandi"
                {...form.register("password")}
                className="h-12 pl-4 pr-12 rounded-[16px] bg-[#FFF1E9] border-[#DBC2B1] text-base sm:text-sm text-[#231A14] placeholder:text-[#6E5A4D] focus-visible:border-[#8F4A00] focus-visible:ring-0"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Sembunyikan kata sandi" : "Lihat kata sandi"}
                className="absolute right-0.5 top-1/2 -translate-y-1/2 w-11 h-11 flex items-center justify-center rounded-xl text-[#554337] hover:text-[#231A14] active:scale-95 transition-colors cursor-pointer"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            {form.formState.errors.password && (
              <p className="text-xs font-medium text-[#BA1A1A]">
                {form.formState.errors.password.message}
              </p>
            )}
          </div>

          <Button
            type="submit"
            disabled={isSubmitting}
            className="w-full min-h-[48px] rounded-full bg-[#231A14] hover:bg-[#8F4A00] text-white font-label text-sm font-semibold active:scale-[0.98] transition-colors cursor-pointer disabled:opacity-60"
          >
            <span>{isSubmitting ? "Memverifikasi..." : "Masuk Dashboard"}</span>
            <ArrowRight className="w-4 h-4 ml-1.5" />
          </Button>
        </form>
      </div>
    </div>
  )
}
