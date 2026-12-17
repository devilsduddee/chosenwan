<p align="center">
  <img src="branding/chosenwan-lockup-horizontal-color.svg" alt="Chosenwan Logo" width="380" />
</p>

<p align="center">
  <b>Portal Informasi Kelas Mobile-First Kelas 3IA01</b><br />
  Membantu mahasiswa memantau jadwal kuliah harian, tenggat pengumpulan tugas, dan pengumuman akademik tanpa terselip di obrolan grup WhatsApp.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Next.js-16.4-231A14?logo=nextdotjs&logoColor=white" alt="Next.js" />
  <img src="https://img.shields.io/badge/React-19-231A14?logo=react&logoColor=61DAFB" alt="React 19" />
  <img src="https://img.shields.io/badge/TypeScript-5-231A14?logo=typescript&logoColor=3178C6" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Tailwind-CSS_v4-231A14?logo=tailwindcss&logoColor=38BDF8" alt="Tailwind CSS" />
  <img src="https://img.shields.io/badge/Turso-libSQL-231A14?logo=sqlite&logoColor=4ADE80" alt="Turso" />
  <img src="https://img.shields.io/badge/Drizzle-ORM-231A14?logo=drizzle&logoColor=C5F74F" alt="Drizzle ORM" />
  <img src="https://img.shields.io/badge/ImageKit-CDN-231A14?logo=imagekit&logoColor=white" alt="ImageKit" />
  <img src="https://img.shields.io/badge/Groq-AI_Parser-8F4A00" alt="Groq AI Parser" />
</p>

---

## Daftar Isi

- [Tentang Proyek](#tentang-proyek)
- [Fitur Utama](#fitur-utama)
- [Tech Stack](#tech-stack)
- [Struktur Direktori](#struktur-direktori)
- [Panduan Instalasi Lokal](#panduan-instalasi-lokal)
- [Konfigurasi Environment Variables (Vercel)](#konfigurasi-environment-variables-vercel)
- [Perintah Verifikasi & Kualitas Kode](#perintah-verifikasi--kualitas-kode)
- [Dokumentasi Terkait](#dokumentasi-terkait)

---

## Tentang Proyek

Chosenwan dirancang khusus untuk mengatasi masalah informasi perkuliahan yang kerap terkubur dalam ribuan pesan grup chat. Mahasiswa sering kali terlambat mengumpulkan tugas atau salah ruangan kuliah karena pengumuman penting tidak terorganisasi dengan baik.

Dengan Chosenwan:
- **Pengunjung Publik (`guest`):** Dapat langsung melihat halaman beranda, jadwal kuliah mingguan 3IA01, serta info kampus/lomba terpublikasi tanpa perlu login.
- **Anggota Kelas (`member`):** Mendapatkan akses terproteksi (*read-only*) ke ringkasan portal, daftar tenggat tugas, serta tautan privat pengumpulan tugas (Google Drive / Classroom / LMS).
- **Pengurus Kelas (`pj` & `ketua_kelas`):** Memiliki ruang publisher untuk membuat, menyematkan (*pin*), dan mengelola konten tugas, pengumuman, jadwal statis, bantuan **AI Chat Parser (Groq)**, serta manajemen mata kuliah & akun (khusus Ketua Kelas).

---

## Fitur Utama

- **Landing Page Publik Berbasis Data Riil:** Menampilkan jadwal hari aktif, info lomba/kampus berstatus `PUBLISHED`, dan panduan instalasi PWA (`Pasang di HP` untuk iOS & Android) dengan animasi ringan `motion` (`BlurFade`, mendukung `prefers-reduced-motion`).
- **Portal Warm Editorial Bento & Navigasi Responsif:** Sidebar persisten di desktop (`lg+`) dan Top Header + 5-tab Bottom Navigation di mobile dengan tampilan **Ringkasan**, **Deadline Tugas**, **Info Dosen & Kampus**, **Jadwal 3IA01**, dan **Kelola & Draft** (khusus publisher), terhidrasi dari SSR (`PortalHydrator`).
- **Jadwal Kuliah Statis 3IA01:** Tampilan jadwal Senin–Sabtu dengan sorotan hari aktif, jam mulai–selesai WIB, ruangan, dan nama dosen pengampu yang dapat diperbarui oleh `pj` dan `ketua_kelas`.
- **Tugas Kelas dengan Gated Privacy:** Data tugas (`task`) disaring ketat di server (`getInitialPortalData`) agar tidak pernah terkirim ke browser tamu sebelum login.
- **Info & Pengumuman dengan Pin & Poster ImageKit.io CDN:** Mendukung kategori `Akademik`, `Berita`, dan `Lomba`, fitur sematan (*pin*) di urutan teratas, kompresi gambar sisi klien, upload + pembersihan *orphan file* ImageKit.io (`poster_file_id`), serta **ImageLightbox** interaktif (zoom & pan).
- **AI Chat Parser via Groq LLM (`pj` & `ketua_kelas`):** Panel opsional pada modal tambah konten untuk mengekstrak pesan chat WhatsApp dosen/kelas menjadi *prefilled draft* (judul, instruksi/isi, pencocokan `course_id`, tanggal/jam WIB, dan URL aman) memakai Groq Structured Outputs (`json_schema`). Tipe konten (`Tugas Kuliah` vs `Pengumuman / Info`) dipilih manual oleh publisher dan hasil ekstraksi wajib ditinjau sebelum disimpan sebagai `DRAFT` atau `PUBLISHED`.
- **Manajemen Matkul & Akun (`ketua_kelas`):** Panel `AdminManageSheet` untuk menambah/mengedit daftar mata kuliah serta mengelola dan mereset kata sandi akun kelas.
- **Keamanan & Hardening OWASP:** HTTP Security Headers (`Content-Security-Policy`, HSTS, `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`), validasi Zod di client & Server Actions, proteksi SSRF (`url-safety.ts`), sesi terenkripsi **PASETO `v3.local`** pada HTTP-only cookie, rate limiting per-IP/per-akun, dan `src/proxy.ts` pemblokir scanner/bot.

---

## Tech Stack

| Lapisan | Teknologi | Peran & Alasan Pemilihan |
| :--- | :--- | :--- |
| **Framework** | Next.js 16.4 (App Router) | Server Components, Server Actions, Cache Components, dan Turbopack. |
| **Bahasa** | TypeScript 5 | *Type safety* end-to-end antara skema database, Server Actions, dan UI. |
| **Database** | Turso (libSQL / Edge SQLite) | Database SQLite terdistribusi berlatensi rendah untuk mode cloud maupun lokal (`file:chosenwan.db`). |
| **ORM** | Drizzle ORM | Skema 5 tabel relasional (`account`, `course`, `schedule`, `task`, `event`) bertipe aman. |
| **AI Parser** | Groq LLM (`fetch` Server-Side) | Ekstraksi chat ke JSON terstruktur via Groq Chat Completions (`response_format: json_schema`). |
| **Media CDN** | ImageKit.io | Upload dan pembersihan berkas poster pengumuman/lomba via CDN. |
| **Autentikasi** | PASETO (`v3.local`) + BcryptJS | Token sesi terenkripsi simetris di HTTP-only Cookie dengan hashing kata sandi bcrypt. |
| **Styling & UI** | Tailwind CSS v4 + shadcn/ui + Motion | Tema **Warm Editorial Bento** (`#FFF8F5` / `#FFEDE3` / `#231A14`), komponen `@base-ui/react`, dan `BlurFade`. |
| **Ikon & Toast** | Lucide React + Sonner | Set ikon outline seragam (stroke 1.75px) dan notifikasi toast non-blocking. |
| **Validasi** | Zod + React Hook Form | Validasi skema form klien dan batas input Server Actions. |

---

## Struktur Direktori

```text
chosenwan/
├── branding/               # Berkas master logo SVG dan panduan identitas visual
├── docs/                   # Spesifikasi proyek (Discovery, Scope, PRD, Design, Spec, Vibe Rules)
├── public/                 # Favicon, ikon PWA, dan site.webmanifest
├── src/
│   ├── app/                # Rute App Router: / (Landing), /login, /portal, robots.ts
│   ├── components/
│   │   ├── auth/           # LoginForm
│   │   ├── info/           # AnnouncementCard, AnnouncementList, AnnouncementDetailSheet, CategoryFilterPills
│   │   ├── landing/        # LandingNavbar, LandingHero, LandingFeatures, LandingWorkflow, LandingFooter
│   │   ├── layout/         # DesktopSidebar, TopHeader, BottomNavigationBar, PortalHydrator, PortalStatusBanner, PwaInstallModal, BrandLogo
│   │   ├── magicui/        # BlurFade (animasi ringan landing page)
│   │   ├── portal/         # PortalOverview, OverviewFeedColumns
│   │   ├── publisher/      # PublisherDashboard, ContentEditorDialog, AiChatParserBox, TaskFormFields, AnnouncementFormFields, AdminManageSheet, AdminAccountsPanel, DeleteConfirmDialog
│   │   ├── schedule/       # ScheduleTimeline, DaySelectorStrip, ScheduleSlotCard, ScheduleEditorDialog
│   │   ├── tasks/          # BentoSummaryGrid, UrgentTaskCard, TaskList, TaskCard, TaskFilterBar, TaskDetailSheet
│   │   └── ui/             # Komponen shadcn/ui (Button, Dialog, Sheet, Input, Textarea, Sonner) & ImageLightbox
│   ├── db/                 # Koneksi libSQL (index.ts), skema 5 tabel (schema.ts), dan seeder (seed.ts)
│   ├── lib/
│   │   ├── actions/        # Server Actions (auth, portal, tasks, events, schedules, admin, ai-parser, guards)
│   │   ├── auth.ts         # Pengelolaan HTTP-only cookie sesi PASETO v3.local
│   │   ├── groq-parser.ts  # Klien Groq Structured Outputs server-side
│   │   ├── imagekit.ts     # Upload & pembersihan poster ImageKit.io
│   │   ├── portal-store.tsx# State provider portal & sinkronisasi mutasi
│   │   ├── rate-limit.ts   # Fixed-window rate limiter login & AI parser
│   │   ├── session-token.ts# Enkripsi/dekripsi token PASETO v3.local
│   │   ├── url-safety.ts   # Sanitasi URL publik & proteksi anti-SSRF
│   │   └── validations.ts  # Skema Zod form klien, Server Actions, & AI parser
│   ├── proxy.ts            # Proxy guard (pemblokir scanner/bot & rate-limit dasar)
│   └── types/              # Definisi tipe domain portal dan store context
├── AGENTS.md               # Aturan coding agent & batas maksimal 500 baris/file
├── drizzle.config.ts       # Konfigurasi migrasi Drizzle ORM
├── next.config.ts          # Konfigurasi Next.js, Cache Components & CSP headers
├── vercel.json             # Header cache aset statis publik
└── package.json            # Daftar dependensi dan skrip proyek
```

---

## Panduan Instalasi Lokal

### 1. Kloning Repositori & Pasang Dependensi

```bash
git clone https://github.com/devilsduddee/chosenwan.git
cd chosenwan
npm install
```

### 2. Konfigurasi Environment Variables

Salin berkas template environment:

```bash
cp .env.example .env.local
```

Buka `.env.local` dan isi kredensial yang dibutuhkan:

```ini
TURSO_DATABASE_URL="libsql://_______.aws-ap-southeast-1.turso.io"
TURSO_AUTH_TOKEN="<token_turso_anda>"
SESSION_SECRET="<kunci_acak_minimal_32_karakter>"
IMAGEKIT_PUBLIC_KEY="<public_key_imagekit>"
IMAGEKIT_PRIVATE_KEY="<private_key_imagekit>"
IMAGEKIT_URL_ENDPOINT="https://ik.imagekit.io/<id_imagekit>"
GROQ_API_KEY="<groq_api_key_anda>"
GROQ_MODEL="openai/gpt-oss-20b"
```

*(Untuk pengujian lokal offline tanpa Turso Cloud, `TURSO_DATABASE_URL` dapat diisi `"file:chosenwan.db"`. Jika `GROQ_API_KEY` belum diisi, input manual tetap berjalan normal dan panel AI Parser menampilkan pesan konfigurasi.)*

### 3. Migrasi & Seed Database

Terapkan skema tabel ke database dan masukkan data awal kelas 3IA01:

```bash
npm run db:push
npm run db:seed
```

### 4. Jalankan Server Pengembangan

```bash
npm run dev
```

Buka [http://localhost:3000](http://localhost:3000) pada browser Anda.

---

## Konfigurasi Environment Variables (Vercel)

Saat melakukan deployment di platform **Vercel** (*Project Settings -> Environment Variables*), masukkan variabel berikut:

1. `TURSO_DATABASE_URL` : URL koneksi Turso Cloud (format `libsql://...`).
2. `TURSO_AUTH_TOKEN` : Token autentikasi database Turso Cloud.
3. `SESSION_SECRET` : String rahasia minimal 32 karakter untuk derivasi kunci enkripsi sesi PASETO `v3.local`.
4. `IMAGEKIT_PUBLIC_KEY` : Public API Key dari dashboard ImageKit.io.
5. `IMAGEKIT_PRIVATE_KEY` : Private API Key dari dashboard ImageKit.io.
6. `IMAGEKIT_URL_ENDPOINT` : URL Endpoint dari dashboard ImageKit.io (`https://ik.imagekit.io/...`).
7. `GROQ_API_KEY` : API Key dari [Groq Console](https://console.groq.com/keys) untuk fitur AI Chat Parser publisher.
8. `GROQ_MODEL` *(opsional)* : Model Groq yang digunakan (default `openai/gpt-oss-20b`).

---

## Perintah Verifikasi & Kualitas Kode

```bash
# Pemeriksaan tipe data TypeScript
npx tsc --noEmit

# Pemeriksaan gaya kode ESLint
npm run lint

# Pengujian kompilasi produksi Next.js
npm run build
```

---

## Dokumentasi Terkait

- [Product Requirements Document (`docs/04-prd.md`)](docs/04-prd.md)
- [Design System & Panduan Warm Bento (`docs/05-design.md`)](docs/05-design.md)
- [Spesifikasi Teknis & Arsitektur (`docs/06-spec.md`)](docs/06-spec.md)
- [Aturan Implementasi (`docs/07-vibe-rules.md`)](docs/07-vibe-rules.md)
- [Aturan Pengembangan Agent (`AGENTS.md`)](AGENTS.md)
