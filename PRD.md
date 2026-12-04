# Product Requirements Document (PRD): AmethystLoom

**Versi Dokumen:** 1.0  
**Tanggal:** 4 Desember 2026  
**Status:** Final Draft (Siap Implementasi)  
**Target Platform:** Web (Desktop & Mobile Responsive)

---

## 1. Ringkasan Eksekutif & Visi Produk

### 1.1 Latar Belakang
**AmethystLoom** adalah platform web yang berfungsi sebagai **portfolio studio/pribadi sekaligus showcase komunitas** untuk menampilkan karya-karya modifikasi game **Minecraft (Java Edition & Bedrock Edition)** — meliputi Mods, Resource Packs, Addons, Shaders, Data Packs, dan Maps/Worlds.

Banyak kreator membutuhkan tempat terpusat yang estetik untuk memamerkan karya mereka beserta dokumentasi visual, kompatibilitas versi, dan ruang diskusi, tanpa memaksa pengunjung membuat akun hanya untuk sekadar meninggalkan komentar atau masukan. Di sisi lain, pengelolaan file binary (`.jar`, `.mcpack`, `.zip`) memiliki risiko keamanan dan biaya bandwidth tinggi, sehingga distribusi unduhan diarahkan ke tautan eksternal tepercaya (Modrinth, CurseForge, GitHub, dll.).

### 1.2 Visi & Value Proposition
- **Untuk Pengunjung / Pemain:** Menemukan, melihat preview visual, mengunduh karya melalui tautan resmi, dan berdiskusi atau memberi feedback lewat **komentar tanpa login**.
- **Untuk Studio / Pemilik Platform:** Etalase utama karya pribadi/studio dengan kontrol penuh atas kurasi kualitas dan moderasi.
- **Untuk Kreator Lain:** Ruang publikasi terkurasi dengan profil kreator, manajemen versi & tautan eksternal, serta interaksi langsung dengan pengguna.

---

## 2. User Personas & Hak Akses (RBAC)

| Role | Deskripsi | Hak Akses Utama |
| :--- | :--- | :--- |
| **Guest (Visitor)** | Pengunjung umum tanpa akun/login. | Melihat katalog & detail karya, menggunakan filter/pencarian, klik link download eksternal, membaca & menulis komentar (dengan anti-spam), melaporkan karya/komentar. |
| **Creator** | Kreator terdaftar yang login via OAuth/Email. | Membuat, mengedit, dan mengajukan karya baru (masuk antrean review Admin), mengelola daftar versi & link eksternal miliknya, membalas komentar dengan badge `Creator`, menghapus komentar di karyanya sendiri. |
| **Verified Creator** | Kreator terpercaya yang disetujui Admin. | Sama seperti Creator, namun karya baru dapat **auto-publish** tanpa menunggu review Admin + memiliki badge terverifikasi. |
| **Admin / Studio** | Pemilik platform & tim moderator. | Akses penuh: approve/reject karya di antrean review, verifikasi kreator, moderasi/hapus komentar atau karya mana saja, kelola laporan (`reports`), dan auto-publish karya studio. |

---

## 3. Ruang Lingkup Produk (Scope & Non-Goals)

### 3.1 In-Scope (MVP)
1. Katalog publik dengan pencarian teks dan filter multi-atribut (Kategori, Edition, Versi Minecraft, Loader).
2. Halaman detail karya (galeri screenshot, deskripsi Markdown, matriks versi & link eksternal, penghitung views & clicks).
3. Sistem komentar **tanpa login** dengan nested replies, perlindungan anti-spam (Turnstile + Honeypot + Rate Limit), dan moderasi.
4. Sistem akun khusus **Kreator/Admin** (Supabase Auth) untuk submit & kelola karya.
5. Panel Admin sederhana untuk review/approval karya dan moderasi laporan.
6. Antarmuka default Bahasa Inggris dengan dukungan lokalisasi Bahasa Indonesia (EN/ID) dan tema Dark Mode bernuansa Amethyst.

### 3.2 Out of Scope / Non-Goals (MVP)
- **Direct File Hosting:** Website **tidak** menyimpan atau melayani unduhan file binary mod/pack (`.jar`, `.mcaddon`, `.zip`, dll.). Semua unduhan menggunakan tautan eksternal.
- **Login untuk Pengunjung Biasa:** Pengunjung tidak perlu dan tidak diminta login untuk membaca, mengunduh, atau berkomentar.
- **Sistem Pembayaran / Monetisasi:** Tidak ada transaksi jual-beli, langganan berbayar, atau payout kreator pada fase MVP.
- **Forum Umum / Chat Real-time:** Interaksi komunitas difokuskan pada kolom komentar di masing-masing halaman karya.

---

## 4. Spesifikasi Fitur Fungsional (Functional Requirements)

### 4.1 Eksplorasi & Discovery (Publik, Tanpa Login)
- **Landing / Showcase Page:**
  - Hero section menampilkan karya unggulan (*Featured Creations*) dari Studio & kreator pilihan.
  - Tab/section cepat: *Latest*, *Most Viewed*, *Most Clicked*, serta pintasan kategori.
- **Katalog & Multi-Facet Filter:**
  - **Search Bar:** Pencarian berdasarkan judul, ringkasan, nama kreator, atau tag.
  - **Kategori:** `Mod`, `Resource Pack`, `Addon`, `Shader`, `Data Pack`, `Map / World`.
  - **Edition:** `Java Edition`, `Bedrock Edition`, `Both`.
  - **Versi Minecraft:** Multi-select atau dropdown (mis. `1.21.x`, `1.20.4`, `1.20.1`, `1.19.2`, dll.).
  - **Loader / Platform:** `Fabric`, `Forge`, `NeoForge`, `Quilt`, `OptiFine`, `Iris`, `Bedrock Script/Behavior`, `Vanilla`.
  - **Sorting:** Terbaru (`Newest`), Terpopuler (`Most Viewed`), Paling Banyak Diunduh (`Most Clicked`), Terakhir Diperbarui (`Recently Updated`).

### 4.2 Halaman Detail Karya
- **Header Karya:** Thumbnail/ikon, judul, ringkasan singkat, kategori, badge Edition & Loader, nama kreator (link ke profil kreator), jumlah views & link clicks.
- **Galeri Media:** Carousel / lightbox gambar screenshot resolusi tinggi (di-host di Supabase Storage) serta opsional embed video YouTube.
- **Deskripsi Lengkap:** Mendukung format **Markdown** (heading, list, code block, tabel, callout, gambar inline) yang di-render aman (sanitized HTML).
- **Tab / Bagian Versi & Download (External Links):**
  - Daftar rilis versi (mis. `v1.2.0`, `v1.1.0`) beserta tanggal rilis, kompatibilitas versi Minecraft & Loader, serta *changelog* singkat.
  - Tombol **Download** yang mengarah ke tautan eksternal (Modrinth, CurseForge, GitHub Releases, PlanetMinecraft, MediaFire, dll.) dengan label domain tujuan yang jelas agar transparan bagi pengguna.
  - Setiap klik tombol download mencatat increment `download_clicks` secara asinkron sebelum/saat redirect.
- **Tombol Laporkan (`Report`):** Memungkinkan pengunjung melaporkan link rusak, konten berbahaya, atau pelanggaran hak cipta tanpa login.

### 4.3 Sistem Komentar Tanpa Login (Guest Comments)
- **Form Komentar Publik:**
  - Field **Nama / Nickname** (wajib, mis. 2–32 karakter; dapat disimpan di `localStorage` browser agar pengunjung tidak perlu mengetik ulang).
  - Field **Isi Komentar** (wajib, teks polos/Markdown ringan tanpa link spam sembarangan, batas 1.000 karakter).
  - Widget **Cloudflare Turnstile** (invisible/managed challenge) + field **Honeypot** tersembunyi untuk menyaring bot.
- **Nested Replies (Balasan Bertingkat):**
  - Pengunjung dapat membalas komentar yang sudah ada (kedalaman tampilan maksimal 2–3 level agar tetap rapi di mobile).
- **Identitas Kreator & Admin Terverifikasi:**
  - Jika pengguna yang sedang login sebagai **Kreator pemilik karya** atau **Admin** membalas komentar, sistem otomatis menautkan `user_id` dan menampilkan badge **`Creator`** atau **`Admin`** agar pengunjung tahu balasan tersebut resmi (mencegah impersonasi).
  - Guest tidak diizinkan menggunakan nama yang persis sama dengan label sistem atau meniru badge terverifikasi.
- **Anti-Spam & Rate Limiting:**
  - Rate limit berdasarkan hash IP + fingerprint sesi (mis. maks. 3 komentar per 5 menit per IP).
  - Filter kata terlarang / link mencurigakan otomatis (*auto-flag* atau tolak).
- **Moderasi Komentar:**
  - Kreator pemilik karya dan Admin dapat melakukan **soft-delete** atau menyembunyikan komentar spam/kasar di halaman karyanya.

### 4.4 Autentikasi & Dashboard Kreator
- **Login & Registrasi Kreator:**
  - Menggunakan **Supabase Auth**: OAuth (**GitHub**, **Discord**, **Google**) dan **Email/Password**.
  - Saat pertama kali login, kreator melengkapi profil singkat (`username`, `display_name`, `avatar`, `bio`, tautan sosial/Modrinth/GitHub).
- **Dashboard Kreator (`/dashboard`):**
  - Daftar karya milik kreator beserta statusnya: `draft`, `pending_review`, `published`, `rejected`.
  - **Form Submit / Edit Karya:**
    - Metadata dasar (judul, slug otomatis, kategori, edition, tags, ringkasan).
    - Upload thumbnail & galeri screenshot ke Supabase Storage (dengan kompresi/validasi ukuran & format WebP/PNG/JPG).
    - Editor deskripsi Markdown dengan live preview.
    - Pengelola versi (`Add Version`): nomor versi, changelog, daftar MC versions, loader, dan 1+ external download URL (validasi format URL HTTPS).
  - Notifikasi alasan penolakan jika karya berstatus `rejected`.

### 4.5 Panel Admin & Moderasi (`/admin`)
- **Antrean Review Karya (`Review Queue`):**
  - Melihat daftar karya berstatus `pending_review`.
  - Aksi: **Approve** (status menjadi `published`), **Reject** (wajib isi catatan/alasan untuk kreator), atau **Feature** (tandai sebagai karya unggulan di halaman utama).
- **Manajemen Kreator:**
  - Mengubah status kreator menjadi `verified_creator` (auto-publish) atau menangguhkan akun pelanggar (`suspended`).
- **Pusat Moderasi Laporan & Komentar:**
  - Daftar laporan dari pengguna (link mati, spam komentar, plagiarisme) dengan aksi cepat hapus komentar, unpublish karya, atau tandai selesai (`resolved`).

---

## 5. Arsitektur Teknis & Tech Stack

| Lapisan | Teknologi | Alasan Pemilihan |
| :--- | :--- | :--- |
| **Frontend & SSR** | **Next.js (App Router)** + **TypeScript** | SEO optimal (SSR/ISR untuk halaman katalog & detail karya), Server Actions/Route Handlers yang aman, performa tinggi. |
| **Styling & UI** | **Tailwind CSS** + **shadcn/ui** (opsional) | Pengembangan cepat, konsisten untuk tema Dark Mode Amethyst, aksesibel. |
| **Backend & DB** | **Supabase (PostgreSQL + RLS)** | Database relasional kuat, Row Level Security (RLS) untuk kontrol akses ketat antara guest, creator, dan admin. |
| **Auth** | **Supabase Auth** | Mendukung OAuth (GitHub, Discord, Google) dan Email tanpa setup server auth terpisah. |
| **Media Storage** | **Supabase Storage** | Menyimpan avatar, thumbnail, dan galeri screenshot karya dengan CDN bawaan. |
| **Anti-Spam** | **Cloudflare Turnstile** + Upstash/DB Rate Limit | Verifikasi bot ringan tanpa CAPTCHA yang mengganggu pengguna. |
| **Hosting & Deploy** | **Vercel** | Integrasi native dengan Next.js, Edge caching, CI/CD otomatis dari Git. |

```mermaid
flowchart LR
    Visitor["Guest Visitor (No Login)"] -->|Browse & Comment| NextJS["Next.js App Router (Vercel)"]
    Creator["Creator / Admin (Logged In)"] -->|Auth & Manage| NextJS
    NextJS -->|Verify Bot| Turnstile["Cloudflare Turnstile"]
    NextJS -->|Query & RLS| SupabaseDB["Supabase PostgreSQL"]
    NextJS -->|Auth Session| SupabaseAuth["Supabase Auth"]
    NextJS -->|Images / Gallery| SupabaseStorage["Supabase Storage"]
    Visitor -->|Download Click| External["Modrinth / CurseForge / GitHub"]
```

---

## 6. Desain Database (Skema PostgreSQL)

Berikut adalah struktur tabel inti di Supabase beserta relasinya:

1. **`profiles`** (terhubung ke `auth.users`)
   - `id` (uuid, PK, FK -> `auth.users.id`)
   - `username` (text, unique, not null)
   - `display_name` (text, not null)
   - `avatar_url` (text)
   - `bio` (text)
   - `role` (enum: `creator`, `verified_creator`, `admin`, default `creator`)
   - `social_links` (jsonb: `{ github, modrinth, curseforge, discord }`)
   - `is_suspended` (boolean, default `false`)
   - `created_at` (timestamptz)

2. **`creations`**
   - `id` (uuid, PK)
   - `author_id` (uuid, FK -> `profiles.id`)
   - `slug` (text, unique, not null)
   - `title` (text, not null)
   - `summary` (text, not null)
   - `description_md` (text, not null)
   - `category` (enum: `mod`, `resourcepack`, `addon`, `shader`, `datapack`, `map`)
   - `edition` (enum: `java`, `bedrock`, `both`)
   - `thumbnail_url` (text)
   - `tags` (text[])
   - `status` (enum: `draft`, `pending_review`, `published`, `rejected`, default `draft`)
   - `rejection_reason` (text, nullable)
   - `is_featured` (boolean, default `false`)
   - `views_count` (bigint, default `0`)
   - `clicks_count` (bigint, default `0`)
   - `created_at`, `updated_at`, `published_at` (timestamptz)

3. **`creation_images`**
   - `id` (uuid, PK)
   - `creation_id` (uuid, FK -> `creations.id` ON DELETE CASCADE)
   - `image_url` (text, not null)
   - `caption` (text)
   - `sort_order` (int, default `0`)

4. **`creation_versions`**
   - `id` (uuid, PK)
   - `creation_id` (uuid, FK -> `creations.id` ON DELETE CASCADE)
   - `version_number` (text, not null)
   - `changelog_md` (text)
   - `mc_versions` (text[], mis. `['1.21.1', '1.21']`)
   - `loaders` (text[], mis. `['fabric', 'neoforge']`)
   - `external_links` (jsonb, array of `{ label, url, platform }`)
   - `released_at` (timestamptz, default `now()`)

5. **`comments`**
   - `id` (uuid, PK)
   - `creation_id` (uuid, FK -> `creations.id` ON DELETE CASCADE)
   - `parent_id` (uuid, FK -> `comments.id` ON DELETE CASCADE, nullable untuk root comment)
   - `author_user_id` (uuid, FK -> `profiles.id`, nullable — terisi hanya jika kreator/admin login yang membalas)
   - `guest_name` (text, nullable — terisi jika guest tanpa login)
   - `body` (text, not null)
   - `ip_hash` (text, not null — untuk rate limiting & anti-spam, tidak ditampilkan ke publik)
   - `is_deleted` (boolean, default `false`)
   - `created_at` (timestamptz)

6. **`reports`**
   - `id` (uuid, PK)
   - `target_type` (enum: `creation`, `comment`)
   - `target_id` (uuid, not null)
   - `reason` (text, not null)
   - `details` (text)
   - `status` (enum: `open`, `resolved`, `dismissed`, default `open`)
   - `created_at` (timestamptz)

### Ringkasan Kebijakan RLS (Row Level Security)
- `creations`: Publik (`anon`) hanya bisa `SELECT` di mana `status = 'published'`. Kreator bisa `SELECT`/`INSERT`/`UPDATE` miliknya sendiri. Admin bisa akses semua.
- `comments`: Publik hanya bisa `SELECT` di mana `is_deleted = false` (kolom `ip_hash` tidak di-expose via public API/view). Insert komentar diproses melalui Next.js Server Action / Route Handler agar verifikasi Turnstile & rate limit berjalan di server sebelum menulis ke DB.

---

## 7. Desain UI/UX & Arah Visual (Amethyst Theme)

- **Identitas Visual:**
  - **Tema Default:** Dark Mode bernuansa kristal Amethyst.
  - **Palet Warna Utama:**
    - Background Utama: `#0B0914` (Deep Obsidian/Void)
    - Surface / Card: `#141122` dengan border halus `#27203F`
    - Primary Accent (Amethyst): `#9D4EDD` / `#A855F7`
    - Secondary / Highlight: `#C084FC` (Soft Lavender) & `#22D3EE` (Cyan tipis untuk badge kompatibilitas)
    - Teks Utama: `#F8FAFC`, Teks Sekunder: `#94A3B8`
- **Tipografi:**
  - Heading & UI: `Plus Jakarta Sans` atau `Inter`
  - Metadata / Versi / Code: `JetBrains Mono`
- **Bahasa Antarmuka (i18n):**
  - Default: **Bahasa Inggris (`en`)** untuk menjangkau komunitas Minecraft global.
  - Opsi pengalih bahasa ke **Bahasa Indonesia (`id`)** di navbar/footer untuk UI statis (tombol, label filter, navigasi).

---

## 8. Kebutuhan Non-Fungsional (NFR)

1. **Performa:**
   - Skor Lighthouse Performance ≥ 90 pada halaman katalog dan detail karya.
   - Gambar thumbnail dan galeri menggunakan `next/image` dengan lazy loading dan format WebP.
2. **Keamanan & Anti-Spam:**
   - Sanitasi ketat seluruh input Markdown (`rehype-sanitize` atau setara) untuk mencegah XSS.
   - Validasi URL eksternal (hanya skema `https://`, blokir `javascript:` atau data URI).
   - Validasi Cloudflare Turnstile di sisi server untuk setiap pengiriman komentar dan laporan tanpa login.
   - `ip_hash` menggunakan salt rahasia di server agar privasi pengunjung tetap terjaga.
3. **SEO & Shareability:**
   - Dynamic `metadata` (OpenGraph & Twitter Cards) pada setiap halaman karya agar link yang dibagikan ke Discord/X menampilkan thumbnail, judul, dan ringkasan karya secara otomatis.
   - `sitemap.xml` dinamis untuk semua karya berstatus `published`.
4. **Aksesibilitas:**
   - Kontras teks memenuhi standar WCAG AA, navigasi keyboard penuh untuk modal galeri, dropdown filter, dan form komentar.

---

## 9. Metrik Keberhasilan (KPI)

- **Engagement Pengunjung:** Rata-rata *click-through rate* (CTR) dari halaman detail ke tombol download eksternal.
- **Partisipasi Diskusi:** Jumlah komentar valid per karya (rasio komentar terpublikasi vs. spam yang tertahan).
- **Pertumbuhan Katalog:** Jumlah kreator aktif terdaftar dan rasio karya yang lolos review (`published`) per bulan.
- **Kecepatan Moderasi:** Rata-rata waktu tunggu karya `pending_review` hingga disetujui/ditolak Admin (< 24–48 jam).

---

## 10. Roadmap & Milestone Implementasi

### Phase 1: MVP (Core Showcase & Guest Comments)
- Setup project Next.js + Tailwind CSS + Supabase (DB, Auth, Storage).
- Halaman Katalog publik dengan search & filter (Category, Edition, MC Version, Loader).
- Halaman Detail karya (galeri, Markdown, versi & external links + view/click counter).
- Fitur komentar tanpa login (nested reply + Turnstile + rate limit + badge Creator/Admin).
- Dashboard Kreator dasar (login OAuth/Email, submit karya, kelola versi).
- Panel Admin dasar (approve/reject karya, hapus komentar).

### Phase 2: Polish, i18n & Community Trust
- Dukungan Bilingual penuh (EN / ID switcher).
- Sistem Report publik & halaman moderasi laporan di Admin.
- Halaman Profil Kreator publik (`/creator/[username]`).
- Fitur *Verified Creator* (auto-publish) & *Featured Creations* di landing page.

### Phase 3: Growth & Automasi
- Sinkronisasi metadata opsional dari API Modrinth / CurseForge (auto-fill deskripsi atau badge versi).
- RSS Feed / Discord Webhook notifikasi saat ada karya baru terbit atau komentar baru masuk untuk kreator.
