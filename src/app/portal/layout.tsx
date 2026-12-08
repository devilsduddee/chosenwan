import React, { Suspense } from "react"
import { DesktopSidebar } from "@/components/layout/DesktopSidebar"
import { TopHeader } from "@/components/layout/TopHeader"
import { BottomNavigationBar } from "@/components/layout/BottomNavigationBar"
import { PortalHydrator } from "@/components/layout/PortalHydrator"

export default function PortalLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-dvh bg-[#FFF8F5] text-[#231A14] flex">
      <Suspense fallback={null}>
        <PortalHydrator />
      </Suspense>
      <DesktopSidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <TopHeader />
        <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-8 pb-[calc(6rem+env(safe-area-inset-bottom,0px))] lg:pb-12">
          {children}
        </main>
      </div>
      <BottomNavigationBar />
    </div>
  )
}
