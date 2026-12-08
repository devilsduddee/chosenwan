import { Announcement } from "@/types"
import { isSafeHttpUrl } from "@/lib/url-safety"

export { isSafeHttpUrl }

export function getAnnouncementCategoryMeta(cat: string) {
  switch (cat) {
    case "ACADEMIC":
      return {
        label: "Info Dosen / Akademik",
        bgClass: "bg-[#DEE1FF]",
        textColor: "text-[#001258]",
      }
    case "CAMPUS_NEWS":
      return {
        label: "Berita Kampus",
        bgClass: "bg-[#FFEDE3]",
        textColor: "text-[#2F1400]",
      }
    case "COMPETITION":
      return {
        label: "Info Lomba",
        bgClass: "bg-[#F1DAFF]",
        textColor: "text-[#2D004F]",
      }
    default:
      return {
        label: "Pengumuman",
        bgClass: "bg-[#FFF1E9]",
        textColor: "text-[#231A14]",
      }
  }
}

export function buildAnnouncementWhatsAppText(announcement: Announcement): string {
  const categoryMeta = getAnnouncementCategoryMeta(announcement.category_type)
  return (
    `📢 *INFO KELAS: ${announcement.title}*\n` +
    `🏷 *Kategori:* ${categoryMeta.label}\n` +
    (announcement.course ? `📚 *Mata Kuliah:* ${announcement.course.code} · ${announcement.course.name}\n` : "") +
    `\n${announcement.content}\n` +
    (announcement.source_url ? `\n🔗 *Sumber Resmi:* ${announcement.source_url}\n` : "") +
    `\n_Info via Chosenwan Portal_`
  )
}
