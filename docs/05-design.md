# 05 - Design System: Chosenwan (Warm Editorial Bento v2.0)

- **Versi:** 2.0
- **Tanggal:** 2026-12-08
- **Status:** Approved
- **Sumber input:** `04-prd.md` v1.6 dan referensi desain Stitch (`reference/stitch_choosenwan_student_portal/`).
- **Skill digunakan:** `design-md`, `mobile-native`

## TL;DR

Chosenwan v2.0 mengadopsi gaya **Warm Editorial Bento** dari referensi Stitch: kanvas hangat **Warm Cream (`#FFF8F5`)**, kartu putih bersih dengan border mist hangat (`#DBC2B1`), sudut membulat besar (`24px`–`32px`), tiga blok pastel kontras (`Peach #FFEDE3`, `Periwinkle #DEE1FF`, `Lilac #F1DAFF`), aksen primer **Rust Amber (`#8F4A00`)**, serta jangkar kartu **Warm Ink (`#231A14`)** untuk deadline prioritas dan tombol utama.

---

## 1. Color Palette & Roles (Stitch Warm Bento)

| Nama Token | Hex Code | Peran Fungsional |
|---|---|---|
| **Warm Alabaster Surface** | `#FFF8F5` | Latar kanvas utama seluruh halaman (`/`, `/login`, `/portal`). |
| **Surface Container Lowest** | `#FFFFFF` | Kartu utama, sidebar desktop, bottom navigation mobile, dan modal. |
| **Surface Container Low** | `#FFF1E9` | Kontainer sekunder, input field, kartu arsip/profil sidebar, nested slot jadwal. |
| **Peach Tint (Primary Container)** | `#FFEDE3` | Hero banner landing page, sorotan jadwal *Hari Ini*, pill aktif sidebar, dan KPI Tugas Aktif. |
| **Periwinkle Tint (Secondary)** | `#DEE1FF` | Kartu/badge kategori Akademik, Info Lomba, dan KPI Acara Tersedia. |
| **Lilac Tint (Tertiary)** | `#F1DAFF` | Kartu/badge Info Seminar dan KPI Deadline 1 Minggu. |
| **Ink Dark** | `#231A14` | Teks utama, kartu deadline prioritas (*Dark Anchor*), tab hari aktif, dan CTA sekunder gelap. |
| **Primary Rust Amber** | `#8F4A00` | CTA primer & logo badge (hover: `#D77921`). |
| **On Surface Variant** | `#554337` | Teks pendukung, subjudul, label dosen/ruang, dan ikon nav non-aktif. |
| **Outline Variant** | `#DBC2B1` | Garis tepi tipis (`1px`) kartu, sidebar, input, dan divider. |
| **Status Safe / Warning / Error** | `#DCFCE7` (`#166534`) / `#FEF3C7` (`#924C00`) / `#BA1A1A` (`#FFDAD6`) | Status jadwal/aman, mendekati tenggat, serta status mendesak & error. |

---

## 2. Typography Rules

- **Display / Headline / Title / Label:** `Instrument Sans` (weight `400`–`700`, `font-headline` / `font-display` / `font-label`)
- **Body Copy:** `Alata` (`font-body`)
- **Monospace (Jam, Kode Matkul, Tanggal Metadata):** `Source Code Pro` (`font-mono`, `tabular-nums`)

---

## 3. Radii & Icons

- **Hero, Modal & Form Upload:** `rounded-[32px]`
- **Kartu Bento, KPI, Tugas & Info:** `rounded-[24px]`
- **Input, Thumbnail & Nested Slot:** `rounded-[16px]`
- **Button, Tab & Filter Pill:** `rounded-full`
- **Icons:** Paket seragam `lucide-react` (`strokeWidth={1.75}` / `2`).

---

## 4. Layout & Navigation Architecture

- **Landing Page (`/`):** Sticky top navbar (`h-20` desktop / `h-16` mobile), Hero Peach Bento 12-kolom (tanpa gambar stok eksternal; memakai kartu ringkasan live UI), Jadwal Publik interaktif (Senin–Sabtu), Info Lomba & Kampus terpublikasi (`PUBLISHED`, memakai `poster_url` ImageKit bila tersedia), Banner CTA gelap `#231A14`, serta fixed bottom nav di mobile (`Beranda`, `Jadwal`, `Acara`, `3IA01`).
- **Portal Shell (`/portal`):**
  - **Desktop (`>= 768px`):** Persistent Left Sidebar (`w-64`) berisi `Ringkasan`, `Deadline Tugas`, `Info Dosen & Kampus`, `Jadwal 3IA01`, `Upload Acara` (publisher), `Halaman Publik`, dan kartu profil/role di bagian bawah + Top Bar sapaan.
  - **Mobile (`< 768px`):** Header ringkas + Fixed 5-Tab Bottom Navigation Bar (`Beranda`, `Ringkasan`, `Tugas`, `Info`, `Jadwal`) + akses cepat tambah/kelola bagi publisher.

> **Batasan Teknis (UI-Only):** Perubahan tampilan tidak mengubah skema Turso (`src/db/schema.ts`), Server Actions (`src/lib/actions/*`), maupun PASETO auth. Data `task` dan `DRAFT` tetap 100% diblokir untuk pengunjung non-login.
