"use server"

import { db } from "@/db"
import { courses } from "@/db/schema"
import { asc } from "drizzle-orm"
import { requirePublisherSession } from "@/lib/actions/guards"
import { parseChatWithGroq, type ParseTargetType } from "@/lib/groq-parser"
import { checkRateLimit } from "@/lib/rate-limit"
import { parseChatInputSchema, type ParsedChatDraft } from "@/lib/validations"

export type ParseChatActionResult =
  | { ok: true; data: ParsedChatDraft }
  | { ok: false; error: string }

/**
 * Mengekstrak pesan chat WhatsApp/kampus menjadi draft form terstruktur sesuai tipe yang dipilih user.
 * Hanya tersedia untuk publisher terautentikasi (pj / ketua_kelas) dengan rate limit.
 */
export async function parseChatToDraftAction(
  rawText: string,
  targetType: ParseTargetType
): Promise<ParseChatActionResult> {
  try {
    const session = await requirePublisherSession(
      "Hanya publisher (PJ atau Ketua Kelas) yang dapat menggunakan AI Chat Parser."
    )

    const limitResult = checkRateLimit(`ai-parse:${session.userId}`, {
      limit: 12,
      windowMs: 60_000,
    })
    if (!limitResult.allowed) {
      return {
        ok: false,
        error: `Terlalu banyak permintaan ekstraksi. Tunggu ${limitResult.retryAfterSeconds} detik lalu coba lagi.`,
      }
    }

    const parsedInput = parseChatInputSchema.safeParse({ rawText, targetType })
    if (!parsedInput.success) {
      return {
        ok: false,
        error: parsedInput.error.issues[0]?.message || "Input pesan atau tipe konten tidak valid.",
      }
    }

    const courseRows = await db
      .select({
        id: courses.id,
        name: courses.name,
        lecturer: courses.lecturer,
      })
      .from(courses)
      .orderBy(asc(courses.name))

    const draft = await parseChatWithGroq(
      parsedInput.data.rawText,
      parsedInput.data.targetType,
      courseRows
    )
    return { ok: true, data: draft }
  } catch (err) {
    const message =
      err instanceof Error && err.message
        ? err.message
        : "Terjadi kesalahan saat menganalisis pesan chat."
    return { ok: false, error: message }
  }
}
