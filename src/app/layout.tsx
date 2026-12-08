import type { Metadata, Viewport } from "next"
import "./globals.css"
import { Instrument_Sans, Alata, Source_Code_Pro } from "next/font/google"
import { cn } from "@/lib/utils"
import { PortalStoreProvider } from "@/lib/portal-store"
import { PwaProvider } from "@/lib/pwa-context"
import { Toaster } from "@/components/ui/sonner"
import { PwaInstallModal } from "@/components/layout/PwaInstallModal"

const instrumentSans = Instrument_Sans({
  subsets: ["latin"],
  variable: "--font-instrument",
  weight: ["400", "500", "600", "700"],
})

const alata = Alata({
  subsets: ["latin"],
  variable: "--font-alata",
  weight: ["400"],
})

const sourceCodePro = Source_Code_Pro({
  subsets: ["latin"],
  variable: "--font-source-code",
  weight: ["400", "500", "600"],
})

export const metadata: Metadata = {
  title: "Chosenwan: Portal Informasi Kelas 3IA01",
  description: "Cek tugas kuliah, jadwal statis harian, dan pengumuman kampus kelas 3IA01 dengan cepat.",
  applicationName: "Chosenwan",
  authors: [{ name: "Chosenwan Team" }],
  generator: "Next.js",
  keywords: ["Chosenwan", "3IA01", "Gunadarma", "Jadwal Kuliah", "Tugas Kelas", "Portal Mahasiswa"],
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/favicon.svg", type: "image/svg+xml" },
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [
      { url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    ],
  },
  manifest: "/site.webmanifest",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Chosenwan",
  },
  formatDetection: {
    telephone: false,
  },
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  interactiveWidget: "resizes-content",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#FFF8F5" },
    { media: "(prefers-color-scheme: dark)", color: "#FFF8F5" },
  ],
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="id"
      className={cn(
        "antialiased",
        instrumentSans.variable,
        alata.variable,
        sourceCodePro.variable
      )}
    >
      <body className="bg-[#FFF8F5] min-h-dvh text-[#231A14] font-body">
        <PwaProvider>
          <PortalStoreProvider>
            {children}
            <PwaInstallModal />
            <Toaster position="top-center" richColors />
          </PortalStoreProvider>
        </PwaProvider>
      </body>
    </html>
  )
}
