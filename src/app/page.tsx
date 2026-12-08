import React, { Suspense } from "react"
import { PortalHydrator } from "@/components/layout/PortalHydrator"
import { LandingNavbar } from "@/components/landing/LandingNavbar"
import { LandingHero } from "@/components/landing/LandingHero"
import { LandingFeatures } from "@/components/landing/LandingFeatures"
import { LandingWorkflow } from "@/components/landing/LandingWorkflow"
import { LandingFooter } from "@/components/landing/LandingFooter"

export default function LandingPage() {
  return (
    <div id="top" className="min-h-dvh bg-[#FFF8F5] text-[#231A14] flex flex-col">
      <Suspense fallback={null}>
        <PortalHydrator />
      </Suspense>
      <LandingNavbar />
      <main className="flex-1">
        <LandingHero />
        <LandingFeatures />
        <LandingWorkflow />
      </main>
      <LandingFooter />
    </div>
  )
}
