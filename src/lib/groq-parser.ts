import { deriveCourseCode } from "@/lib/course-utils"
import { isSafeHttpUrl } from "@/lib/url-safety"
import { parsedChatDraftSchema, type ParsedChatDraft } from "@/lib/validations"

interface CourseReference {
  id: string
  name: string
  lecturer: string | null
}

export type ParseTargetType = "task" | "announcement"

interface RawTaskGroqOutput {
  course_id: string
  title: string
  body: string
  date_time: string
  reference_url: string
}

interface RawAnnouncementGroqOutput extends RawTaskGroqOutput {
  category_type: "ACADEMIC" | "CAMPUS_NEWS" | "COMPETITION"
}

const GROQ_CHAT_COMPLETIONS_URL = "https://api.groq.com/openai/v1/chat/completions"
const DEFAULT_GROQ_MODEL = "openai/gpt-oss-20b"
const REQUEST_TIMEOUT_MS = 15_000

const TASK_JSON_SCHEMA = {
  name: "chosenwan_task_draft",
  schema: {
    type: "object",
    properties: {
      course_id: { type: "string" },
      title: { type: "string" },
      body: { type: "string" },
      date_time: { type: "string" },
      reference_url: { type: "string" },
    },
    required: ["course_id", "title", "body", "date_time", "reference_url"],
    additionalProperties: false,
  },
} as const

const ANNOUNCEMENT_JSON_SCHEMA = {
  name: "chosenwan_announcement_draft",
  schema: {
    type: "object",
    properties: {
      category_type: { type: "string", enum: ["ACADEMIC", "CAMPUS_NEWS", "COMPETITION"] },
      course_id: { type: "string" },
      title: { type: "string" },
      body: { type: "string" },
      date_time: { type: "string" },
      reference_url: { type: "string" },
    },
    required: ["category_type", "course_id", "title", "body", "date_time", "reference_url"],
    additionalProperties: false,
  },
} as const

function formatNowWibContext(now: Date): string {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Jakarta",
    weekday: "long",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(now)

  const get = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((part) => part.type === type)?.value ?? ""

  return `${get("weekday")}, ${get("year")}-${get("month")}-${get("day")} ${get("hour")}:${get("minute")} WIB`
}

function buildSystemPrompt(
  targetType: ParseTargetType,
  coursesList: CourseReference[],
  nowWib: string
): string {
  const courseCatalog =
    coursesList.length > 0
      ? coursesList
          .map((c) => {
            const code = deriveCourseCode(c.name)
            const lecturer = c.lecturer ? ` | Dosen: ${c.lecturer}` : ""
            return `- id="${c.id}" | kode="${code}" | nama="${c.name}"${lecturer}`
          })
          .join("\n")
      : "(Belum ada daftar mata kuliah terdaftar)"

  const commonHeader = [
    "Anda adalah asisten ekstraksi teks akademik untuk portal kelas mahasiswa 3IA01 (Chosenwan).",
    `Waktu referensi saat ini: ${nowWib}.`,
    "Ubah teks pesan WhatsApp/chat menjadi JSON terstruktur berbahasa Indonesia yang rapi, ringkas, dan akurat sesuai skema.",
    "",
    "Daftar mata kuliah kelas 3IA01 yang valid:",
    courseCatalog,
    "",
  ]

  if (targetType === "task") {
    return [
      ...commonHeader,
      "Mode yang dipilih pengguna secara manual: TUGAS KULIAH.",
      "Aturan pengisian field:",
      '1. course_id: cocokkan nama/singkatan mata kuliah atau nama dosen dari daftar di atas lalu salin tepat nilai id-nya. Jika tidak yakin, isi "".',
      "2. title: judul tugas yang jelas (3-12 kata, maksimal 200 karakter, tanpa emoji berlebihan atau tanda pisah em-dash).",
      "3. body: instruksi pengerjaan tugas yang rapi dan jelas (format file, ketentuan kelompok/individu, cara pengumpulan). Jangan mengarang info yang tidak ada di teks.",
      '4. date_time: konversi tanggal & jam tenggat ke format "YYYY-MM-DDTHH:mm" WIB (jika jam tidak disebut, gunakan "23:59"; jika tanggal sama sekali tidak disebut, isi "").',
      '5. reference_url: ekstrak maksimal 1 tautan http/https pengumpulan tugas (Drive/Classroom/LMS), atau "" jika tidak ada.',
    ].join("\n")
  }

  return [
    ...commonHeader,
    "Mode yang dipilih pengguna secara manual: PENGUMUMAN / INFO.",
    "Aturan pengisian field:",
    '1. category_type: pilih "ACADEMIC" (info dosen/jadwal/ruang/kelas), "CAMPUS_NEWS" (berita kampus/beasiswa/seminar umum), atau "COMPETITION" (lomba/hackathon/kompetisi).',
    '2. course_id: cocokkan mata kuliah dari daftar di atas jika pengumuman khusus untuk matkul tertentu; jika bersifat umum, isi "".',
    "3. title: judul pengumuman yang jelas (3-12 kata, maksimal 200 karakter, tanpa emoji berlebihan atau tanda pisah em-dash).",
    "4. body: isi pengumuman yang rapi dan mudah dibaca (pertahankan waktu, ruangan, persyaratan). Jangan mengarang info yang tidak ada di teks.",
    '5. date_time: konversi tanggal acara/kegiatan ke format "YYYY-MM-DD", atau "" jika tidak disebut.',
    '6. reference_url: ekstrak maksimal 1 tautan http/https sumber resmi/pendaftaran dari teks, atau "" jika tidak ada.',
  ].join("\n")
}

function sanitizeParsedOutput(
  targetType: ParseTargetType,
  raw: RawTaskGroqOutput | RawAnnouncementGroqOutput,
  validCourseIds: Set<string>
): ParsedChatDraft {
  const safeCourseId = validCourseIds.has(raw.course_id.trim()) ? raw.course_id.trim() : ""
  const safeTitle = raw.title.trim().slice(0, 200) || "Draft Konten Kelas"
  const safeBody = raw.body.trim().slice(0, 5000) || safeTitle
  const trimmedUrl = raw.reference_url.trim().slice(0, 2048)
  const safeUrl = trimmedUrl && isSafeHttpUrl(trimmedUrl) ? trimmedUrl : ""
  const rawDateTime = raw.date_time.trim()

  if (targetType === "task") {
    const dueDate = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(rawDateTime)
      ? rawDateTime
      : /^\d{4}-\d{2}-\d{2}$/.test(rawDateTime)
        ? `${rawDateTime}T23:59`
        : ""

    return parsedChatDraftSchema.parse({
      content_type: "task",
      course_id: safeCourseId,
      title: safeTitle,
      instructions: safeBody,
      due_date: dueDate,
      submission_url: safeUrl,
    })
  }

  const eventDate = /^\d{4}-\d{2}-\d{2}/.test(rawDateTime) ? rawDateTime.slice(0, 10) : ""
  const announcementRaw = raw as RawAnnouncementGroqOutput

  return parsedChatDraftSchema.parse({
    content_type: "announcement",
    category_type: announcementRaw.category_type,
    course_id: safeCourseId,
    title: safeTitle,
    content: safeBody,
    event_date: eventDate,
    source_url: safeUrl,
  })
}

/**
 * Memanggil Groq Chat Completions (Structured Outputs) di sisi server sesuai tipe target manual.
 */
export async function parseChatWithGroq(
  rawText: string,
  targetType: ParseTargetType,
  coursesList: CourseReference[]
): Promise<ParsedChatDraft> {
  const apiKey = process.env.GROQ_API_KEY?.trim()
  if (!apiKey) {
    throw new Error(
      "GROQ_API_KEY belum dikonfigurasi di server. Tambahkan kunci Groq di .env.local untuk mengaktifkan AI Chat Parser."
    )
  }

  const model = process.env.GROQ_MODEL?.trim() || DEFAULT_GROQ_MODEL
  const isGptOss = model.startsWith("openai/gpt-oss")
  const systemPrompt = buildSystemPrompt(targetType, coursesList, formatNowWibContext(new Date()))
  const validCourseIds = new Set(coursesList.map((course) => course.id))
  const jsonSchemaConfig = targetType === "task" ? TASK_JSON_SCHEMA : ANNOUNCEMENT_JSON_SCHEMA

  let response: Response
  try {
    response = await fetch(GROQ_CHAT_COMPLETIONS_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model,
        temperature: 0.1,
        max_completion_tokens: 2048,
        ...(isGptOss ? { reasoning_effort: "low" } : {}),
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: rawText },
        ],
        response_format: {
          type: "json_schema",
          json_schema: {
            ...jsonSchemaConfig,
            strict: isGptOss,
          },
        },
      }),
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      cache: "no-store",
    })
  } catch (err) {
    if (err instanceof Error && (err.name === "TimeoutError" || err.name === "AbortError")) {
      throw new Error("Permintaan ke Groq melebihi batas waktu (15 detik). Silakan coba lagi.")
    }
    throw new Error("Gagal terhubung ke layanan Groq API. Periksa koneksi jaringan server.")
  }

  if (!response.ok) {
    if (response.status === 401 || response.status === 403) {
      throw new Error("Autentikasi Groq API ditolak. Periksa kembali nilai GROQ_API_KEY di server.")
    }
    if (response.status === 429) {
      throw new Error("Kuota permintaan Groq sedang penuh. Tunggu sebentar lalu coba lagi.")
    }
    throw new Error(`Layanan Groq mengembalikan status ${response.status}. Coba lagi nanti.`)
  }

  const payload = (await response.json()) as {
    choices?: Array<{ message?: { content?: string | null } }>
  }
  const content = payload.choices?.[0]?.message?.content
  if (!content) {
    throw new Error("Groq tidak mengembalikan hasil ekstraksi. Pastikan pesan cukup jelas.")
  }

  let parsedJson: RawTaskGroqOutput | RawAnnouncementGroqOutput
  try {
    parsedJson = JSON.parse(content) as RawTaskGroqOutput | RawAnnouncementGroqOutput
  } catch {
    throw new Error("Format respons AI tidak dapat dibaca. Silakan coba ulangi ekstraksi.")
  }

  try {
    return sanitizeParsedOutput(targetType, parsedJson, validCourseIds)
  } catch {
    throw new Error("Hasil ekstraksi AI kurang lengkap. Coba lengkapi pesan chat lalu ulangi.")
  }
}
