# Task Breakdown: Full Audit Remediation — Chosenwan

---

## Phase 1: Security Hardening & Backend Boundary Integrity

### Task 1: Fail-Closed Session Secret & Strict Auth Claim Validation
**Description:** Menghapus risiko pemalsuan cookie sesi di production akibat hardcoded fallback secret di `src/lib/auth.ts`, serta menghapus fallback JWT `jose` sehingga sesi 100% memakai PASETO `v3.local` dengan validasi claim ketat.
**Acceptance criteria:**
- [x] Aplikasi melempar error eksplisit saat startup/auth di `NODE_ENV === "production"` jika `SESSION_SECRET` / `JWT_SECRET` tidak diset atau panjangnya `< 32` karakter.
- [x] Fallback `jwtVerify` dihapus sepenuhnya (pure PASETO `v3.local`) dan seluruh claim (`userId`, `name`, `role`) divalidasi terhadap schema allowlist role (`"member" | "pj" | "ketua_kelas"`).
**Verification:**
- [x] Typecheck passes: `npx tsc --noEmit`
- [x] Unit check: `src/lib/__tests__/auth.test.ts` memverifikasi token invalid, role/token non-PASETO, dan secret kosong/pendek di production ditolak (`null` / throw).
**Dependencies:** None
**Files likely touched:**
- `src/lib/auth.ts`
- `src/lib/session-token.ts`
- `.env.example`

### Task 2: Server-Side Zod Validation & RBAC Ownership Enforcement
**Description:** Memasang validasi Zod langsung di batas Server Actions agar mutasi data tidak bergantung pada validasi client, serta menutup celah ownership pada `togglePinEventAction` (hak kelola jadwal tetap untuk `ketua_kelas` dan `pj` sesuai keputusan pengguna).
**Acceptance criteria:**
- [x] `createTaskAction`, `updateTaskAction`, `createEventAction`, `updateEventAction`, `createScheduleAction`, dan `updateScheduleAction` memvalidasi seluruh input memakai schema Zod server-side (menolak URL non-`http(s)`, `day_of_week` di luar `1..6`, atau string melebihi batas wajar).
- [x] `togglePinEventAction` memeriksa kepemilikan (`session.role === "ketua_kelas" || existing.idAcc === session.userId`) sebelum mengubah `isPinned`.
- [x] Hak mutasi jadwal di `schedules.ts` dan `ScheduleTimeline.tsx` dipertahankan untuk `ketua_kelas` & `pj` sesuai konfirmasi pengguna.
**Verification:**
- [x] Tests pass: `src/lib/__tests__/validations.test.ts` menguji penolakan URL `javascript:` / localhost / metadata SSRF, serta `createTaskAction`/`updateEventAction`/`togglePinEventAction` menjaga session & ownership di server.
- [x] Typecheck passes: `npx tsc --noEmit`
**Dependencies:** Task 1
**Files likely touched:**
- `src/lib/validations.ts`
- `src/lib/url-safety.ts`
- `src/lib/actions/tasks.ts`
- `src/lib/actions/events.ts`
- `src/lib/actions/schedules.ts`

### Task 3: ImageKit Orphan Poster Cleanup & Base64 Guard
**Description:** Memastikan file poster lama di ImageKit selalu dibersihkan saat poster dihapus/diganti pada `updateEventAction` (`FR-04`) dan mencegah data base64 mentah tersimpan diam-diam ke database jika upload ImageKit gagal.
**Acceptance criteria:**
- [x] Menghapus poster dari form edit (`poster_url` menjadi `""` atau `null`) atau menggantinya dengan URL baru otomatis memanggil `deletePosterFromImageKit(existing.posterFileId)` dan mengosongkan `posterFileId`.
- [x] Jika `uploadPosterToImageKit` gagal saat ImageKit terkonfigurasi, server action mengembalikan error terstruktur alih-alih menyimpan Data URL berukuran besar ke kolom SQLite.
**Verification:**
- [x] Typecheck passes: `npx tsc --noEmit`
- [x] Code verification: `resolvePosterUpdate` di `events.ts` memanggil `deletePosterFromImageKit(existing.posterFileId)` saat poster dihapus/diganti dan melempar error terstruktur jika `isImageKitConfigured()` gagal upload.
**Dependencies:** Task 2
**Files likely touched:**
- `src/lib/actions/events.ts`
- `src/lib/imagekit.ts`

### Task 4: CSP Security Headers, Per-Account Login Throttle & Dependency Audit
**Description:** Memusatkan konfigurasi header keamanan (menghindari duplikasi `next.config.ts` vs `vercel.json`), menambahkan `Content-Security-Policy` yang ketat, menambah pelacakan percobaan login per username, serta menghapus dependensi `jose`.
**Acceptance criteria:**
- [x] Response HTTP menyertakan header `Content-Security-Policy` yang aman untuk script, style, font, dan gambar (`'self'`, `data:`, `https://ik.imagekit.io`, `https:`).
- [x] Login memiliki pembatasan percobaan gagal per username (`name`) selain per-IP di `proxy.ts`.
- [x] Dependensi tak terpakai (`jose`) dihapus dari `package.json`.
**Verification:**
- [x] Build succeeds: `npm run build`
- [x] CSP & security headers dikonfigurasi di `next.config.ts` dan deduplicated di `vercel.json`.
**Dependencies:** Task 1
**Files likely touched:**
- `next.config.ts`
- `vercel.json`
- `src/lib/actions/auth.ts`
- `src/lib/rate-limit.ts`
- `package.json`

## Checkpoint: After Tasks 1-4 (Security & Boundary Gate)
- [x] `npm run build` dan `npx tsc --noEmit` sukses
- [x] Tidak ada endpoint mutasi/privasi tanpa validasi sesi & input server-side
- [x] Header keamanan (CSP, HSTS, X-Frame-Options, nosniff) terverifikasi

---

## Phase 2: Data Integrity, Form Correctness & Edge Cases

### Task 5: Fix Double Toast, Unawaited Mutations & Double-Submit Lock
**Description:** Memperbaiki penanganan async di `ContentEditorDialog` dan `PublisherDashboard` agar dialog hanya menutup & menampilkan toast sukses setelah server action benar-benar berhasil, serta mencegah *double submit* (`06-spec.md` §11).
**Acceptance criteria:**
- [x] `ContentEditorDialog` melakukan `await` pada `addTask`/`updateTask`/`addAnnouncement`/`updateAnnouncement` di dalam `try/catch`; jika gagal, modal tetap terbuka (input user tidak hilang) dan tidak ada toast sukses ganda.
- [x] Tombol *Simpan Draft*, *Terbitkan*, dan *Ya, Hapus* (`DeleteConfirmDialog`) menampilkan status loading & `disabled` selama request berjalan.
- [x] Toast sukses hanya muncul satu kali per aksi berhasil.
**Verification:**
- [x] Build succeeds: `npm run build`
- [x] Code audit: toast sukses dipusatkan di caller setelah `await`, tanpa toast ganda di `portal-store.tsx`.
**Dependencies:** None
**Files likely touched:**
- `src/components/publisher/ContentEditorDialog.tsx`
- `src/components/publisher/PublisherDashboard.tsx`
- `src/components/publisher/DeleteConfirmDialog.tsx`

### Task 6: Fix Saturday Default Day, UTC Edit Timezone Shift & Form/Schema Parity
**Description:** Memperbaiki bug logika hari Sabtu di `useCurrentTime`, bug pergeseran UTC `-7 jam` saat mengedit `due_date` di `ContentEditorDialog`, serta menyelaraskan field UI yang belum tersimpan di database (`week_number` dihapus, `event_date` dibuka di form, `lecturer_name` read-only dari course, `course.code` deterministik unik).
**Acceptance criteria:**
- [x] `useCurrentTime()` mengembalikan `6` pada hari Sabtu (`d === 6`), bukan `1` (Senin).
- [x] Pre-fill `due_date` pada `ContentEditorDialog` memformat waktu lokal WIB (`YYYY-MM-DDTHH:mm`) tanpa menggeser ke UTC.
- [x] `event_date` tersimpan via UI `AnnouncementFormFields`, `deriveCourseCode` mencegah tabrakan kode `"SIS"`, serta field mati `week_number` & `lecturer_name` editable dibersihkan agar 100% selaras dengan schema Turso.
**Verification:**
- [x] Build succeeds: `npm run build`
- [x] Tests pass: `date-utils.test.ts` & `course-utils.test.ts` lolos (`npm test`).
**Dependencies:** Task 2
**Files likely touched:**
- `src/lib/use-current-time.ts`
- `src/lib/date-utils.ts`
- `src/lib/course-utils.ts`
- `src/components/publisher/ContentEditorDialog.tsx`
- `src/components/publisher/AnnouncementFormFields.tsx`
- `src/components/schedule/ScheduleEditorDialog.tsx`
- `src/lib/actions/portal.ts`

### Task 7: SSR Portal Hydration, Loading Skeleton, Offline Error/Retry & Store Cleanup
**Description:** Menghilangkan client-fetch waterfall saat membuka `/portal` dengan melempar initial data dari Server Component, menambahkan skeleton loading & banner error + tombol *"Coba Lagi"* (`06-spec.md` §11), serta merapikan penamaan `mock-store.tsx`.
**Acceptance criteria:**
- [x] `/portal` melakukan SSR load `getInitialPortalData()` di server (`PortalHydrator` dalam `<Suspense>`) sehingga konten langsung tampil tanpa flash *empty state* atau card gembok sebelum data tiba.
- [x] Error koneksi menampilkan kartu peringatan eksplisit (`PortalStatusBanner`) dengan tombol *"Coba Lagi"* (`refreshData()`).
- [x] `mock-store.tsx` dirapikan menjadi `portal-store.tsx`, `resetToDefaults` yang mati dihapus, dan `userRole` disinkronkan (`"guest" | "member" | "pj" | "ketua_kelas"`).
**Verification:**
- [x] Build succeeds: `npm run build`
- [x] Route `/portal` dibangun dengan Partial Prerendering (`◐ /portal`) + `<Suspense>` SSR hydrator.
**Dependencies:** Task 6
**Files likely touched:**
- `src/app/portal/layout.tsx`
- `src/app/portal/page.tsx`
- `src/components/layout/PortalHydrator.tsx`
- `src/components/layout/PortalHydratorClient.tsx`
- `src/components/layout/PortalStatusBanner.tsx`
- `src/lib/portal-store.tsx`
- `src/types/index.ts`
- `src/types/store.ts`

### Task 8: Course & Account Administration untuk Ketua Kelas
**Description:** Menyediakan antarmuka ringan khusus `ketua_kelas` untuk menambah/mengubah master mata kuliah (`course`) serta membuat akun atau mereset password anggota kelas (`04-prd.md` FR-03 & §8 Risiko Manajemen Akun).
**Acceptance criteria:**
- [x] `ketua_kelas` dapat menambah/mengedit mata kuliah + nama dosen dari dashboard tanpa menjalankan script `seed.ts`.
- [x] `ketua_kelas` dapat membuat akun baru (`member` / `pj`) dan mereset kata sandi akun yang lupa (password di-hash `bcryptjs` 12 rounds di server).
**Verification:**
- [x] Build succeeds: `npm run build`
- [x] Guard server action `assertKetuaKelas()` di `src/lib/actions/admin.ts` menolak selain `role === "ketua_kelas"`.
**Dependencies:** Task 2, Task 7
**Files likely touched:**
- `src/lib/actions/admin.ts`
- `src/components/publisher/PublisherDashboard.tsx`
- `src/components/publisher/AdminManageSheet.tsx`

## Checkpoint: After Tasks 5-8 (Functional & Spec Parity)
- [x] `npm run build` & `npx tsc --noEmit` sukses
- [x] Seluruh fitur PRD v1.5–v1.6 dan edge cases `06-spec.md` §11 berfungsi end-to-end

---

## Phase 3: Mobile-Native, UI Polish & Anti-Slop Fixes

### Task 9: Fix Raw Markdown Asterisks, Preview Accuracy & ESLint Warnings
**Description:** Membersihkan tanda bintang literal `*pin*` dan `*read-only*` yang tercetak mentah di JSX landing page, menyelaraskan preview jadwal/bento dengan data riil (`C-5`), dan menghapus unused imports di `LandingFeatures.tsx`.
**Acceptance criteria:**
- [x] Tidak ada karakter `*pin*` atau `*read-only*` literal di teks yang dirender pada `LandingFeatures.tsx` dan `LandingWorkflow.tsx`.
- [x] Data contoh jadwal pada `LandingFeatures.tsx` cocok dengan jadwal riil kelas 3IA01 (`Sen 3 mk, Sel 3 mk, Kam 2 mk`).
- [x] `npm run lint` berjalan dengan **0 errors dan 0 warnings**.
**Verification:**
- [x] Lint passes: `npm run lint`
- [x] Build & visual check pada `#fitur` dan `#alur-kerja` di browser.
**Dependencies:** None
**Files likely touched:**
- `src/components/landing/LandingFeatures.tsx`
- `src/components/landing/LandingWorkflow.tsx`

### Task 10: Touch Target >= 44px, Input Zoom Fix, Lightbox & Dead File Cleanup
**Description:** Menjamin seluruh elemen interaktif di portal & publisher memenuhi ukuran sentuhan minimal `44 × 44 px` (`antislop-layoutmobile` & `06-spec.md` §12), menghapus `!important` font override global di `globals.css`, memperbaiki `image-lightbox.tsx`, serta membersihkan file mati.
**Acceptance criteria:**
- [x] Seluruh tombol aksi (Edit/Delete/Pin di `ScheduleSlotCard`, `PublisherContentItem`, `PublisherDashboard`, tombol clear di `TaskFilterBar` & `AnnouncementFormFields`, tombol header di `TopHeader`) memiliki area sentuh >= `44 × 44 px`.
- [x] `globals.css` tidak memakai `font-size: 16px !important` secara paksa pada `<select>` kecil; input teks menggunakan kelas responsif tanpa distorsi UI.
- [x] `image-lightbox.tsx` tidak memiliki duplikasi kelas `pb-*` maupun `touch-none` pemblokir pan/zoom; `transition-all` diganti properti transisi spesifik (`emil-design-eng`).
- [x] File tak terpakai `PwaInstallPrompt.tsx`, `mock-store.tsx`, dan `public/manifest.json` dihapus.
**Verification:**
- [x] Build succeeds: `npm run build`
- [x] Visual check viewport mobile `360x740` dan desktop `1280x800`.
**Dependencies:** Task 9
**Files likely touched:**
- `src/app/globals.css`
- `src/components/ui/image-lightbox.tsx`
- `src/components/schedule/ScheduleSlotCard.tsx`
- `src/components/publisher/PublisherContentItem.tsx`
- `src/components/publisher/PublisherDashboard.tsx`
- `src/components/tasks/TaskFilterBar.tsx`
- `src/components/layout/TopHeader.tsx`
- `src/components/layout/PwaInstallPrompt.tsx` *(dihapus)*

## Checkpoint: After Tasks 9-10 (UI & Mobile-Native Gate)
- [x] `npm run lint` 0 warnings, `npm run build` sukses
- [x] Setiap file kode sumber tetap `< 500` baris (`AGENTS.md` Rule 2)

---

## Phase 4: Automated Testing & Spec Reconciliation

### Task 11: Setup `tsx --test` (`node:test`) & Suite Pengujian Unit
**Description:** Menambahkan skrip test native Node (`tsx --test`, tanpa menambah dependency produksi/Vitest baru sesuai `AGENTS.md` Rule 4) beserta pengujian otomatis untuk autentikasi PASETO, validasi Zod/SSRF, rate limit, course code, dan helper tanggal/waktu.
**Acceptance criteria:**
- [x] Skrip `"test": "tsx --test src/lib/__tests__/*.test.ts"` tersedia di `package.json`.
- [x] 5 suite test berjalan hijau (12 test cases): `auth.test.ts`, `validations.test.ts`, `date-utils.test.ts`, `course-utils.test.ts`, dan `rate-limit.test.ts`.
**Verification:**
- [x] Tests pass: `npm test` (`12/12` pass)
**Dependencies:** Tasks 1, 2, 6
**Files likely touched:**
- `package.json`
- `src/lib/__tests__/*.test.ts`

### Task 12: Sinkronisasi Kontrak Spec & Dokumentasi (`06-spec.md`, `AGENTS.md`)
**Description:** Menyelaraskan dokumentasi proyek (`AGENTS.md` dan `docs/06-spec.md`) dengan arsitektur aktif Next.js Server Actions + Turso + PASETO `v3.local` + ImageKit.io sesuai konfirmasi pengguna (tanpa membuat REST `/api/v1/*`).
**Acceptance criteria:**
- [x] `AGENTS.md` dan `docs/06-spec.md` konsisten 100% dengan arsitektur & struktur folder aktual di `src/`.
- [x] Changelog v1.6 tercatat di `docs/06-spec.md`.
**Verification:**
- [x] Build succeeds: `npm run build`
**Dependencies:** Tasks 1–11
**Files likely touched:**
- `AGENTS.md`
- `docs/06-spec.md`

## Checkpoint: Complete
- [x] `npm run lint` (0 errors, 0 warnings)
- [x] `npx tsc --noEmit` & `npm run build` sukses
- [x] `npm audit` ditinjau (`10 moderate` pada dev/transitive deps `esbuild`/`minimatch`/`uuid`; 0 critical/high)

---

## Phase 5: Landing Page Motion & Selective Magic UI Animations

### Task 13: Install `motion` & Sync Markdown Documentation
**Description:** Memasang dependensi `motion` atas persetujuan pengguna (`AGENTS.md` Rule 4) dan memperbarui dokumen aturan/desain/spec (`AGENTS.md`, `docs/05-design.md`, `docs/06-spec.md`) tanpa memakai Aceternity UI maupun GSAP.
**Acceptance criteria:**
- [x] Paket `motion` terpasang di `package.json`.
- [x] `AGENTS.md`, `docs/05-design.md`, `docs/06-spec.md`, `tasks/plan.md`, dan `tasks/todo.md` mencantumkan adopsi selektif Magic UI (`BlurFade`, `BorderBeam`, `AnimatedBeam`, `NumberTicker`) serta aturan mempertahankan desain landing page.

### Task 14: Build Selective Magic UI Components (Playful Bento Tokens)
**Description:** Membuat 4 komponen ringan berbasis `motion/react` di `src/components/magicui/` yang memakai warna `#111318`, `#F6C866`, `#A8C0FF`, `#EA9DFB`, `#4CD98B` dan menghormati `prefers-reduced-motion`.
**Acceptance criteria:**
- [x] `blur-fade.tsx`, `border-beam.tsx`, `animated-beam.tsx`, dan `number-ticker.tsx` tersedia di `src/components/magicui/` dan masing-masing `< 200` baris.
**Verification:**
- [x] Typecheck passes: `npx tsc --noEmit`

### Task 15: Wire Animations into Landing Page Without Visual Layout Changes
**Description:** Memasang `BlurFade`, `NumberTicker`, `BorderBeam`, dan `AnimatedBeam` pada `LandingHero.tsx`, `LandingFeatures.tsx`, dan `LandingWorkflow.tsx` tanpa mengubah desain, warna, jarak, maupun isi teks landing page.
**Acceptance criteria:**
- [x] `LandingHero` menggunakan `BlurFade` entrance berurutan, `NumberTicker` pada 4 angka metrik Bento preview, dan `BorderBeam` halus pada kartu anchor gelap `#111318`.
- [x] `LandingFeatures` menggunakan `BlurFade` stagger saat masuk viewport dan `BorderBeam` pada kartu anchor gelap tugas privat.
- [x] `LandingWorkflow` menggunakan `BlurFade` pada 3 kartu persona serta `AnimatedBeam` halus di balik gap grid desktop antar 3 peran tanpa mengubah tampilan kartu.
**Verification:**
- [x] `npm run lint` (0 warnings), `npx tsc --noEmit`, dan `npm run build` sukses.

---

## Phase 6: Stitch UI Redesign (UI-Only, Zero Backend Changes)

### Task 16: Design Tokens, Typography & Global Styling (`globals.css`, `layout.tsx`)
**Description:** Memperbarui variabel warna Tailwind v4 (`#FFF8F5`, `#231A14`, `#8F4A00`, `#FFEDE3`, `#DEE1FF`, `#F1DAFF`, `#DBC2B1`), radius (`16/24/32px`), serta memuat Google Fonts `Instrument Sans`, `Alata`, dan `Source Code Pro` di `src/app/layout.tsx`.
**Acceptance criteria:**
- [x] Seluruh token warna & font dari `reference/stitch_choosenwan_student_portal` tersedia di `globals.css` dan `layout.tsx`.
- [x] Tidak ada perubahan pada server actions, auth, atau skema database.
**Verification:**
- [x] Build succeeds: `npx tsc --noEmit`
**Dependencies:** Konfirmasi pertanyaan terbuka pengguna
**Files likely touched:** `src/app/globals.css`, `src/app/layout.tsx`

### Task 17: Sync Design Specs (`docs/05-design.md`, `AGENTS.md`)
**Description:** Memperbarui dokumentasi warna, font, dan hierarki navigasi di `docs/05-design.md` & `AGENTS.md` agar sejalan dengan desain Stitch yang dipilih.
**Acceptance criteria:**
- [x] `docs/05-design.md` mencatat palet baru, font baru, dan shell sidebar desktop + 5-tab mobile.
**Verification:**
- [x] Markdown konsisten dengan implementasi UI.
**Dependencies:** Task 16
**Files likely touched:** `docs/05-design.md`, `AGENTS.md`

### Task 18: Landing Page Hero, Navbar, Dark CTA & Footer (`/`)
**Description:** Merombak `LandingNavbar.tsx`, `LandingHero.tsx` (kontainer peach `rounded-[32px]` + CTA + kartu preview), `LandingFooter.tsx`, dan banner gelap `#231A14`.
**Acceptance criteria:**
- [x] Layout Hero 12-kolom desktop dan 1-kolom mobile selaras dengan `choosenwan_landing_page_*`.
- [x] Aset gambar hero aman tanpa broken external URL.
**Verification:**
- [x] Typecheck & visual check mobile (`360px`) + desktop (`1280px`).
**Dependencies:** Task 16
**Files likely touched:** `src/components/landing/LandingNavbar.tsx`, `src/components/landing/LandingHero.tsx`, `src/components/landing/LandingFooter.tsx`

### Task 19: Landing Page Live Public Schedule & Event Showcase (`/`)
**Description:** Menampilkan strip hari & grid jadwal kuliah publik + grid Lomba/Seminar/Acara publik (`status = 'PUBLISHED'`) di `src/app/page.tsx` dengan data riil server tanpa membocorkan `tasks` maupun `DRAFT`.
**Acceptance criteria:**
- [x] Pengunjung `/` dapat berpindah hari jadwal dan memfilter info/acara publik langsung di landing page.
- [x] Data `tasks` dan `DRAFT` tetap 100% tidak pernah dikirim ke client `/`.
**Verification:**
- [x] Build succeeds: `npm run build`
**Dependencies:** Task 18
**Files likely touched:** `src/app/page.tsx`, `src/components/landing/LandingFeatures.tsx`, `src/components/landing/LandingWorkflow.tsx`

### Task 20: Redesign Halaman Login (`/login`)
**Description:** Memperbarui tampilan `LoginForm.tsx` dan `src/app/login/page.tsx` memakai palet Warm Cream `#FFF8F5`, Peach `#FFEDE3`, `rounded-[24px]`/`rounded-[32px]`, dan tombol `#231A14` / `#8F4A00`.
**Acceptance criteria:**
- [x] Alur autentikasi PASETO (`loginAction`) tetap berfungsi identik; hanya styling UI yang diperbarui.
**Verification:**
- [x] Typecheck passes & form login responsif di mobile.
**Dependencies:** Task 16
**Files likely touched:** `src/app/login/page.tsx`, `src/components/auth/LoginForm.tsx`

### Task 21: Portal Navigation Shell (Desktop Sidebar, Top Header & 5-Tab Mobile Nav)
**Description:** Menambahkan `DesktopSidebar.tsx` (`w-64`), memperbarui `TopHeader.tsx`, `BottomNavigationBar.tsx` (5 tab: Beranda, Ringkasan, Tugas, Info, Jadwal), `portal/layout.tsx`, `portal/page.tsx`, serta menambahkan tab UI `"overview"` di `portal-store.tsx` / `types/`.
**Acceptance criteria:**
- [x] Desktop menampilkan sidebar persisten + header sambutan; mobile menampilkan header ringkas + 5-tab fixed bottom nav.
- [x] Role guard tetap berlaku (`guest` tidak dapat masuk dashboard publisher, dan tab `Ringkasan` tetap menyembunyikan data tugas dari tamu).
**Verification:**
- [x] `npx tsc --noEmit` & navigasi antar tab lancar tanpa hydration error.
**Dependencies:** Task 16
**Files likely touched:** `src/components/layout/DesktopSidebar.tsx`, `src/components/layout/TopHeader.tsx`, `src/components/layout/BottomNavigationBar.tsx`, `src/app/portal/layout.tsx`, `src/app/portal/page.tsx`, `src/types/index.ts`, `src/lib/portal-store.tsx`

### Task 22: Ringkasan Dashboard (`PortalOverview`)
**Description:** Membuat tampilan awal `Ringkasan` (`ia01_dashboard`) berisi 3 KPI card pastel (`Lilac`, `Periwinkle`, `Peach`), row acara/lomba aktif, serta workspace 2 kolom (Deadline Tugas + Info Terbaru).
**Acceptance criteria:**
- [x] Angka KPI dan daftar dihitung dinamis dari state `PortalStore` (`tasks`, `announcements`).
- [x] Untuk `guest`, blok tugas tetap menampilkan state terkunci / ajakan login (tidak membocorkan tugas).
**Verification:**
- [x] Visual check desktop (`1280px`) & mobile (`360px`).
**Dependencies:** Task 21
**Files likely touched:** `src/components/portal/PortalOverview.tsx`, `src/app/portal/page.tsx`

### Task 23: Redesign Tab Deadline Tugas
**Description:** Memperbarui `TaskList.tsx`, `TaskFilterBar.tsx`, `UrgentTaskCard.tsx`, `TaskCard.tsx`, dan `TaskDetailSheet.tsx` sesuai `deadline_tugas_ia01` (filter tab pill dengan counter, dark priority card 2 kolom, grid tugas 2 kolom + tombol edit/hapus untuk publisher).
**Acceptance criteria:**
- [x] Filter status (`Semua`, `Mendesak`, `Aktif`, `Lewat`), search, WhatsApp copy, dan guard link aman `isSafeHttpUrl` tetap bekerja.
**Verification:**
- [x] Visual & build check lulus.
**Dependencies:** Task 21
**Files likely touched:** `src/components/tasks/*.tsx`

### Task 24: Redesign Tab Info Dosen & Kampus
**Description:** Memperbarui `AnnouncementList.tsx`, `CategoryFilterPills.tsx`, `AnnouncementCard.tsx`, dan `AnnouncementDetailSheet.tsx` sesuai `info_dosen_kampus` dengan filter pill, badge kategori pastel, metadata strip, dan lightbox poster.
**Acceptance criteria:**
- [x] Filter kategori, pin/unpin publisher, detail poster zoom, dan sanitasi URL tetap berfungsi normal.
**Verification:**
- [x] Visual & build check lulus.
**Dependencies:** Task 21
**Files likely touched:** `src/components/info/*.tsx`

### Task 25: Redesign Tab Jadwal Kuliah
**Description:** Memperbarui `ScheduleTimeline.tsx`, `DaySelectorStrip.tsx`, dan `ScheduleSlotCard.tsx` sesuai `jadwal_kelas_ia01` (grid mingguan bento di desktop dengan kartu Hari Ini berlatar Peach `#FFEDE3`, serta day strip + slot harian di mobile).
**Acceptance criteria:**
- [x] Mendukung seluruh hari Senin–Sabtu (`1..6`) dan tombol edit/hapus jadwal bagi `pj` & `ketua_kelas`.
**Verification:**
- [x] Visual & build check lulus.
**Dependencies:** Task 21
**Files likely touched:** `src/components/schedule/*.tsx`

### Task 26: Redesign Modals, Upload Acara & Dashboard Publisher
**Description:** Memperbarui `PublisherDashboard.tsx`, `ContentEditorDialog.tsx`, `TaskFormFields.tsx`, `AnnouncementFormFields.tsx`, `ScheduleEditorDialog.tsx`, `DeleteConfirmDialog.tsx`, dan `AdminManageSheet.tsx` dengan gaya dialog `rounded-[32px]`, switcher mode, dropzone poster peach, dan mobile bottom sheet tanpa menghilangkan field backend (`DRAFT/PUBLISHED`, `submission_url`, `event_date`, `is_pinned`, kelola matkul/akun ketua).
**Acceptance criteria:**
- [ ] Seluruh mutasi Server Actions (`create/update/delete` task, event, schedule, admin matkul/akun) berjalan tanpa error validasi.
**Verification:**
- [x] `npm run build` & `npx tsc --noEmit` lulus.
**Dependencies:** Tasks 22–25
**Files likely touched:** `src/components/publisher/*.tsx`, `src/components/schedule/ScheduleEditorDialog.tsx`

### Task 27: Final QA, File Line-Count Check (< 500 Baris) & Visual Browser Audit
**Description:** Menjalankan pemeriksaan akhir codebase dan inspeksi browser viewport desktop + mobile.
**Acceptance criteria:**
- [x] `npm run lint` (`0` errors, `0` warnings), `npx tsc --noEmit`, dan `npm run build` lulus.
- [x] Tidak ada file `.ts`/`.tsx`/`.css` >= 500 baris.
- [ ] Tidak ada horizontal overflow di mobile `360px` maupun desktop `1280px`.
**Verification:**
- [ ] Lint + tsc + build + browser visual check pass (lint/tsc/build lulus; audit visual browser dihentikan oleh user takeover di `http://localhost:3001`).
**Dependencies:** Task 26

## Checkpoint: After Redesign Complete
- [x] `npm run lint`, `npx tsc --noEmit`, `npm run build` lulus
- [x] Backend (`src/db`, `src/lib/actions`, `src/lib/auth.ts`, `src/proxy.ts`) 0 perubahan
- [ ] Semua screen diuji di desktop & mobile viewport

---

# Phase 7: Integrasi AI Chat Parser (Groq LLM)

### Task 28: Env, Skema Zod Parser, Helper Groq & Server Action
**Description:** Menyiapkan `GROQ_API_KEY` + `GROQ_MODEL` di `.env.example`, menambahkan `parseChatInputSchema` & `parsedChatDraftSchema` di `src/lib/validations.ts`, membangun helper server-side `src/lib/groq-parser.ts` (Groq Chat Completions `response_format: json_schema` `strict: true` via native `fetch` dengan timeout 15s + konteks WIB & daftar matkul), serta Server Action `parseChatToDraftAction` di `src/lib/actions/ai-parser.ts` dengan `requirePublisherSession`, `checkRateLimit`, dan sanitasi URL `isSafeHttpUrl`.
**Acceptance criteria:**
- [x] Tamu/`member` ditolak (`requirePublisherSession`), input > 6000 karakter atau kosong ditolak oleh Zod.
- [x] Output LLM divalidasi ulang oleh Zod + `course_id` diverifikasi terhadap data Turso + URL disaring oleh `isSafeHttpUrl`.
- [x] Error saat `GROQ_API_KEY` kosong, timeout, atau limit Groq (429) mengembalikan pesan ramah tanpa membocorkan secret.
**Verification:**
- [x] `npx tsc --noEmit` lulus (uji live ke API Groq menunggu pengisian `GROQ_API_KEY` di `.env.local`).
**Dependencies:** Tidak ada (fondasi Phase 7)
**Files likely touched:** `.env.example`, `src/lib/validations.ts`, `src/lib/groq-parser.ts`, `src/lib/actions/ai-parser.ts`

### Task 29: Komponen `AiChatParserBox` & Integrasi `ContentEditorDialog`
**Description:** Membuat subkomponen `src/components/publisher/AiChatParserBox.tsx` bergaya Warm Editorial Bento (`#FFF1E9` / `#DBC2B1` / `#231A14`, tanpa em-dash `—`) untuk mode buat konten baru (`!editingContent`), lalu menyambungkannya ke `ContentEditorDialog.tsx` di bawah switcher manual (`Tugas Kuliah` vs `Pengumuman / Info`) agar ekstraksi hanya mengisi form yang dipilih (`shouldDirty: true`) untuk review manual sebelum `Simpan Draft` / `Terbitkan`.
**Acceptance criteria:**
- [x] Target sentuh tombol >= 44×44 px, memiliki loading state & lock anti-double-submit, dan tetap berfungsi sebagai panel opsional yang tidak menghalangi input manual.
- [x] Tidak pernah otomatis menyimpan atau menerbitkan konten tanpa klik konfirmasi publisher.
- [x] `ContentEditorDialog.tsx` dan `AiChatParserBox.tsx` masing-masing tetap `< 500` baris kode (`371` & `168` baris).
**Verification:**
- [ ] Uji interaktif alur paste teks WhatsApp tugas & pengumuman di UI `ContentEditorDialog` (menunggu `GROQ_API_KEY` di `.env.local`).
**Dependencies:** Task 28
**Files likely touched:** `src/components/publisher/AiChatParserBox.tsx`, `src/components/publisher/ContentEditorDialog.tsx`

### Task 30: Sinkronisasi Dokumen, Line-Count Check & Verifikasi Akhir
**Description:** Memperbarui dokumentasi (`docs/03-scope.md`, `docs/04-prd.md`, `docs/06-spec.md`, `AGENTS.md`) agar mencatat implementasi Groq AI Chat Parser pada struktur folder dan alur kerja, lalu menjalankan verifikasi kualitas menyeluruh.
**Acceptance criteria:**
- [x] `npm run lint` (`0` errors, `0` warnings), `npx tsc --noEmit`, dan `npm run build` lulus.
- [x] Seluruh file `.ts`/`.tsx`/`.css` tetap `< 500` baris.
- [ ] Tampilan dialog + AI parser bersih di viewport mobile (`360px`) maupun desktop (`1280px`) (belum dijalankan di browser karena menunggu sesi login publisher & `GROQ_API_KEY`).
**Verification:**
- [ ] Lint + tsc + build lulus; uji browser live belum dijalankan.
**Dependencies:** Task 29
**Files likely touched:** `docs/03-scope.md`, `docs/04-prd.md`, `docs/06-spec.md`, `AGENTS.md`
