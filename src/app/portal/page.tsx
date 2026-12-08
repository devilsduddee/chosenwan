"use client"

import React, { useEffect, useRef } from "react"
import { useRouter } from "next/navigation"
import { usePortalStore } from "@/lib/portal-store"
import { PortalStatusBanner } from "@/components/layout/PortalStatusBanner"
import { PortalOverview } from "@/components/portal/PortalOverview"
import { TaskList } from "@/components/tasks/TaskList"
import { AnnouncementList } from "@/components/info/AnnouncementList"
import { ScheduleTimeline } from "@/components/schedule/ScheduleTimeline"
import { PublisherDashboard } from "@/components/publisher/PublisherDashboard"
import { ContentEditorDialog } from "@/components/publisher/ContentEditorDialog"
import { ActiveTab } from "@/types"

export default function PortalPage() {
  const router = useRouter()
  const { activeTab, setActiveTab, userRole, isLoading, hasError } = usePortalStore()
  const syncedRoleRef = useRef<string | null>(null)

  useEffect(() => {
    if (isLoading) return

    const params = new URLSearchParams(window.location.search)
    const tabParam = params.get("tab") as ActiveTab | null

    if (tabParam === "publisher") {
      if (userRole === "guest") {
        router.replace("/login")
        return
      }
      if (userRole === "pj" || userRole === "ketua_kelas") {
        setActiveTab("publisher")
      }
      syncedRoleRef.current = userRole
      return
    }

    if (tabParam && ["overview", "tasks", "info", "schedule"].includes(tabParam)) {
      if (syncedRoleRef.current !== userRole) {
        setActiveTab(tabParam)
        syncedRoleRef.current = userRole
      }
      return
    }

    // Only apply default landing tab once per auth-role transition so manual tab clicks aren't overridden
    if (syncedRoleRef.current !== userRole) {
      syncedRoleRef.current = userRole
      setActiveTab(userRole === "guest" ? "schedule" : "overview")
    }
  }, [router, setActiveTab, userRole, isLoading])

  useEffect(() => {
    if (!isLoading && activeTab === "publisher" && userRole !== "pj" && userRole !== "ketua_kelas") {
      router.replace(userRole === "guest" ? "/login" : "/portal")
    }
  }, [activeTab, userRole, isLoading, router])

  return (
    <>
      <PortalStatusBanner />
      {!isLoading && !hasError && (
        <>
          {activeTab === "overview" && <PortalOverview />}
          {activeTab === "tasks" && <TaskList />}
          {activeTab === "info" && <AnnouncementList />}
          {activeTab === "schedule" && <ScheduleTimeline />}
          {activeTab === "publisher" && (userRole === "pj" || userRole === "ketua_kelas") && (
            <PublisherDashboard />
          )}
        </>
      )}

      <ContentEditorDialog />
    </>
  )
}
