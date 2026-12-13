# PRODUCT REQUIREMENTS DOCUMENT (PRD)
# CampusBridge
**Version:** 1.0  
**Project Type:** AI-Powered Student Community Platform  
**Development Team:** 2 Developers  
**Development Approach:** AI-Assisted Development / Vibe Coding  
**Target:** Hackathon MVP – MLH x ISA Hack Day 2026

---

# 1. PRODUCT OVERVIEW

## 1.1. Product Description

CampusBridge adalah platform komunitas mahasiswa internasional yang memungkinkan mahasiswa dari berbagai universitas dan negara untuk saling menemukan, berkomunikasi, berbagi pengalaman, serta membangun hubungan melalui kesamaan tujuan dan minat.

CampusBridge menggunakan kecerdasan buatan untuk membantu mengatasi hambatan komunikasi antarbahasa melalui penerjemahan pesan, penjelasan konteks budaya, dan rekomendasi koneksi yang relevan.

Platform ini tidak dirancang sebagai media sosial biasa. Fokus utamanya adalah membantu mahasiswa menemukan komunitas kecil yang memiliki tujuan serupa, kemudian mendorong mereka untuk melakukan aktivitas bersama.

## 1.2. Product Vision

Menjadi platform yang membantu mahasiswa dari berbagai negara membangun hubungan, memahami perbedaan budaya, dan berkolaborasi tanpa terhalang bahasa maupun batas universitas.

## 1.3. Tagline

**Connect beyond borders. Understand beyond languages.**

## 1.4. Core Values

1. **Connect:** Mempertemukan mahasiswa berdasarkan tujuan dan minat.
2. **Understand:** Membantu mahasiswa memahami bahasa serta konteks budaya.
3. **Experience:** Mendorong interaksi digital menjadi pengalaman nyata.

---

# 2. PROBLEM STATEMENT

Mahasiswa internasional dan mahasiswa pertukaran sering menghadapi kesulitan ketika ingin berinteraksi dengan mahasiswa dari negara atau universitas lain.

Beberapa permasalahan yang ingin diselesaikan:

- Hambatan bahasa ketika berkomunikasi.
- Kesulitan memahami istilah lokal dan konteks budaya.
- Kesulitan menemukan mahasiswa dengan tujuan atau minat yang sama.
- Kurangnya ruang komunitas kecil yang berorientasi pada aktivitas.
- Terjemahan biasa belum tentu menyampaikan maksud dan konteks sebenarnya.

CampusBridge hadir untuk menyelesaikan permasalahan tersebut melalui kombinasi komunitas mahasiswa, sistem pencocokan berbasis tujuan, dan kecerdasan buatan.

---

# 3. TARGET USERS

## 3.1. Primary Users

- Mahasiswa internasional.
- Mahasiswa pertukaran pelajar.
- Mahasiswa dari universitas berbeda.
- Mahasiswa yang ingin belajar bahasa dan budaya baru.

## 3.2. Secondary Users

- Organisasi mahasiswa.
- Himpunan mahasiswa.
- Klub dan komunitas universitas.

## 3.3. User Personas

**Persona A — Local Student**

Mahasiswa Indonesia yang ingin mencari teman internasional, berlatih bahasa Inggris, dan memperkenalkan budaya kampusnya.

**Persona B — International Student**

Mahasiswa dari China yang ingin mengenal kehidupan mahasiswa Indonesia, mencari teman belajar, dan memahami lingkungan kampus.

**Persona C — Community Organizer**

Mahasiswa yang ingin membuat kelompok diskusi, aktivitas belajar, atau pertukaran budaya lintas universitas.

---

# 4. PRODUCT SCOPE

## 4.1. MVP Features — Must Have

Fitur yang harus berfungsi untuk demonstrasi hackathon:

1. Authentication.
2. User Profile.
3. University Selection.
4. Language Preferences.
5. Multilingual Website Interface.
6. Discovery Feed.
7. Create Goal Card.
8. Join Goal Card.
9. Smart Matching.
10. Gemini Translation.
11. Cultural Context Assistant.
12. Group Chat.
13. Report and Block.

## 4.2. Additional Features — If Time Allows

- AI Conversation Starter.
- Match Explanation.
- Activity Planner.
- Resource Sharing.
- Community Events.
- Connection Journey.

## 4.3. Future Development

- Dukungan banyak bahasa secara lebih luas.
- Verifikasi universitas.
- Federasi komunitas antaruniversitas.
- Moderasi berbasis AI yang lebih lengkap.
- Notifikasi.
- Personalization dan rekomendasi lebih lanjut.
- Analitik aktivitas komunitas.

## 4.4. Out of Scope for MVP

- Sistem pembayaran.
- Subscription.
- Video call.
- Voice translation.
- Sistem followers yang kompleks.
- Algoritma rekomendasi berbasis machine learning khusus.
- Integrasi resmi dengan sistem akademik universitas.

---

# 5. USER JOURNEY & APPLICATION WORKFLOW

Bagian ini merupakan alur utama yang menjadi dasar seluruh pengembangan CampusBridge.

## 5.1. Registration & Authentication

Pengguna membuka website dan dapat membuat akun melalui:

- Google OAuth.
- Email dan password.

GitHub OAuth dapat ditambahkan apabila waktu memungkinkan.

Setelah berhasil melakukan registrasi, pengguna diarahkan ke halaman onboarding.

## 5.2. Onboarding

Pengguna melengkapi informasi awal.

Informasi yang diperlukan:

| Field | Description |
|---|---|
| Full Name | Nama pengguna |
| University | Universitas asal |
| Country | Negara asal |
| Interface Language | Bahasa tampilan website |
| Primary Language | Bahasa utama pengguna |
| Other Languages | Bahasa lain yang dipahami |
| Interests | Minat pengguna |
| Bio | Deskripsi singkat |

Onboarding harus sederhana dan tidak membuat pengguna merasa sedang mengisi formulir panjang.

## 5.3. Language System

CampusBridge memiliki dua sistem bahasa yang terpisah.

**A. Interface Language**

Mengatur seluruh bahasa antarmuka website, seperti:

- Home / Beranda.
- Explore / Jelajahi.
- Messages / Pesan.
- Settings / Pengaturan.
- Profile / Profil.

Bahasa awal:
- Bahasa Indonesia (`id`).
- English (`en`).

Sistem harus dirancang agar bahasa lain dapat ditambahkan tanpa mengubah keseluruhan aplikasi.

**B. Communication Language**

Mengatur bahasa yang digunakan untuk membaca dan berkomunikasi.

Contoh:
- Pengguna A menulis dalam bahasa Indonesia.
- Pengguna B membaca dalam bahasa Inggris.
- Pengguna C membaca dalam bahasa Mandarin.

Teks asli harus tetap disimpan dan tersedia untuk dilihat pengguna.

Terjemahan tidak boleh menggantikan konten asli.

## 5.4. Home / Discovery

Setelah onboarding, pengguna diarahkan ke halaman utama.

Halaman ini menjadi pusat aktivitas pengguna.

Komponen utama:

- Welcome section.
- Discovery Feed.
- Recommended Goal Cards.
- Popular Communities.
- Recent Activities.
- Create Goal Card.
- Navigation Sidebar.

Feed harus berorientasi pada tujuan dan aktivitas mahasiswa, bukan sekadar konten sosial tanpa arah.

## 5.5. Create Goal Card

Pengguna dapat membuat postingan berupa tujuan atau aktivitas yang ingin dilakukan.

Contoh:
- Looking for programming study partners.
- Want to practice English.
- Looking for cultural exchange friends.
- Organizing an international discussion.

Data Goal Card:

| Field | Description |
|---|---|
| Title | Judul tujuan |
| Description | Penjelasan tujuan |
| Original Language | Bahasa asli |
| Tags | Kategori dan minat |
| University | Universitas pembuat |
| Visibility | Public / University Only |
| Max Members | Batas anggota jika diperlukan |
| Status | Open / Closed |

Ketika pengguna membuat Goal Card:

1. Sistem menyimpan teks asli.
2. Sistem mendeteksi atau menggunakan bahasa yang dipilih.
3. Gemini menghasilkan terjemahan.
4. Gemini menghasilkan catatan konteks jika diperlukan.
5. Gemini dapat menyarankan tag.
6. Pengguna dapat memeriksa dan menyetujui hasil.
7. Goal Card diterbitkan.

AI tidak boleh otomatis menentukan izin akses pengguna.

## 5.6. Visibility Settings

Tersedia dua pilihan:

**Public**

Goal Card dapat ditemukan oleh pengguna dari universitas berbeda.

**University Only**

Goal Card hanya dapat ditemukan oleh pengguna dari universitas yang sama.

Pengaturan visibilitas harus diterapkan pada query backend, bukan hanya menyembunyikan konten di frontend.

## 5.7. Discovery & Smart Matching

CampusBridge menyediakan rekomendasi berdasarkan kesamaan:

- Tujuan.
- Minat.
- Tag.
- Preferensi bahasa.
- Universitas dan visibilitas.

Matching MVP menggunakan sistem deterministik berbasis aturan dan skor sederhana.

Contoh:

User A:
- Programming.
- Language Exchange.
- Education.

User B:
- Programming.
- Education.
- Technology.

Keduanya memiliki kesamaan minat dan berpotensi direkomendasikan.

Gemini tidak boleh menentukan siapa yang boleh bergabung atau mengambil keputusan otorisasi.

## 5.8. Join Goal Card

Pengguna dapat membuka detail Goal Card dan bergabung ke kelompok.

Ketentuan:

- Goal Card harus berstatus Open.
- Tidak boleh bergabung dua kali.
- Jumlah anggota tidak boleh melebihi batas.
- Pengguna harus memenuhi aturan visibilitas.
- Anggota yang bergabung mendapatkan akses ke ruang kelompok terkait.

## 5.9. Group Chat

Setiap Goal Card dapat memiliki satu ruang kelompok.

Fitur MVP:

- Mengirim pesan teks.
- Menampilkan identitas pengirim.
- Menampilkan waktu pesan.
- Menampilkan teks asli.
- Menampilkan hasil terjemahan.
- Mengakses konteks terjemahan jika tersedia.
- Memuat riwayat pesan.
- Melaporkan atau memblokir pengguna.

Gunakan Supabase Realtime untuk memperbarui percakapan.

## 5.10. Gemini Translation & Context

Gemini digunakan untuk membantu komunikasi lintas bahasa.

Input:
- Original text.
- Source language.
- Target language.
- Optional context.

Output terstruktur:

- `translated_text`
- `context_note`
- `suggested_tags`
- `moderation_flags`

Terjemahan harus tetap mempertahankan maksud pengguna.

Context Note hanya ditampilkan ketika diperlukan.

Pengguna tetap dapat melihat teks asli.

Terjemahan yang sudah tersedia sebaiknya disimpan dan digunakan kembali agar tidak mengirim permintaan Gemini berulang kali.

## 5.11. Cultural Context Assistant

Pengguna dapat meminta penjelasan terhadap istilah atau ungkapan yang sulit dipahami.

Contoh:

Original: "Ayo nongkrong setelah kelas."

Penjelasan: "Nongkrong" merupakan ungkapan informal bahasa Indonesia untuk berkumpul dan menghabiskan waktu bersama, biasanya dalam suasana santai.

Fitur ini membantu pengguna memahami konteks, bukan sekadar arti literal.

## 5.12. Report & Block

Pengguna dapat:

- Melaporkan Goal Card.
- Melaporkan pesan.
- Melaporkan pengguna.
- Memblokir pengguna.

Laporan disimpan untuk ditinjau.

Pengguna yang diblokir tidak boleh menghubungi atau berinteraksi dengan pemblokir melalui fitur yang dibatasi oleh sistem.

---

# 6. WEBSITE STRUCTURE & NAVIGATION

Struktur navigasi yang direkomendasikan:

```text
CampusBridge
│
├── Authentication
│   ├── Login
│   ├── Register
│   └── Forgot Password
│
├── Onboarding
│   ├── Personal Information
│   ├── University
│   ├── Language Preferences
│   └── Interests
│
└── Main Application
    │
    ├── Home / Discovery
    │   ├── Recommended Goals
    │   ├── Recent Posts
    │   └── Community Highlights
    │
    ├── Explore
    │   ├── Goal Cards
    │   ├── Universities
    │   └── Categories
    │
    ├── Create Goal
    │
    ├── Messages
    │   ├── Group List
    │   └── Group Chat
    │
    ├── Activities
    │
    ├── Profile
    │
    └── Settings
        ├── Account
        ├── Interface Language
        ├── Communication Preferences
        └── Privacy
```

Menu Activities dapat disiapkan sebagai bagian pengembangan lanjutan jika belum memungkinkan untuk implementasi MVP.

---

# 7. UI/UX DESIGN REQUIREMENTS

## 7.1. Design Direction

CampusBridge harus memiliki tampilan seperti produk SaaS atau startup teknologi yang matang.

Arah visual:

- Modern.
- Minimalis.
- Profesional.
- Clean.
- International.
- Tidak terlihat seperti template AI generik.

## 7.2. Visual Identity

Rekomendasi:

- Primary: Deep Navy.
- Background: White / Soft Neutral.
- Accent: Blue atau Cyan secara terbatas.
- Typography: Inter atau font modern sejenis.
- Border: Subtle.
- Card: Clean dan konsisten.
- Icon: Lucide Icons.

Hindari penggunaan gradient berlebihan, warna terlalu ramai, shadow berlebihan, dan dekorasi yang tidak memiliki fungsi.

## 7.3. Main Layout

Desktop:

- Sidebar navigation.
- Main content area.
- Optional right sidebar untuk rekomendasi dan aktivitas.

Mobile:

- Responsive layout.
- Bottom navigation.
- Card yang menyesuaikan ukuran layar.
- Chat yang nyaman digunakan.

## 7.4. UX Principles

1. Navigasi harus mudah dipahami.
2. Informasi penting harus mudah ditemukan.
3. Pengguna tidak perlu melewati terlalu banyak langkah.
4. Terjemahan harus jelas dibedakan dari teks asli.
5. Loading, error, empty state, dan success state harus tersedia.
6. Pengalaman bahasa harus konsisten di seluruh halaman.

---

# 8. TECHNICAL ARCHITECTURE

## 8.1. Recommended Technology Stack

| Layer | Technology |
|---|---|
| Framework | Next.js |
| Language | TypeScript |
| Styling | Tailwind CSS |
| UI Components | shadcn/ui |
| Icons | Lucide |
| Form | React Hook Form |
| Validation | Zod |
| Database | Supabase PostgreSQL |
| Authentication | Supabase Auth |
| Realtime | Supabase Realtime |
| AI | Gemini API |
| Internationalization | next-intl |
| Deployment | Vercel |
| Version Control | GitHub |

Stack ini menjadi rekomendasi awal. Jangan menambahkan library baru tanpa alasan yang jelas.

## 8.2. Architecture Overview

```text
                 USER
                   |
                   v
             NEXT.JS APP
                   |
       +-----------+-----------+
       |           |           |
       v           v           v
   Frontend     Server      i18n Layer
   Components   Actions     next-intl
                   |
          +--------+--------+
          |                 |
          v                 v
      SUPABASE           GEMINI API
          |                 |
    +-----+------+          |
    |     |      |          |
    v     v      v          v
   Auth  DB   Realtime   AI Processing
    |     |      |          |
    +-----+------+----------+
                   |
                   v
             USER RESPONSE
```

## 8.3. Important Architecture Rules

- Gemini API key hanya boleh berada di server.
- Jangan menyimpan secret key di frontend.
- Semua operasi sensitif harus divalidasi di server.
- Supabase Row Level Security harus diaktifkan untuk tabel yang berisi data pengguna.
- Setiap pengguna hanya dapat mengakses data sesuai hak aksesnya.
- Translation cache digunakan untuk mengurangi pemanggilan API.
- Gunakan environment variables.
- Jangan mencampur UI, business logic, dan database query dalam satu file besar.
- Gunakan komponen reusable.
- Hindari hardcoding data yang seharusnya berasal dari database.

## 8.4. Gemini Integration

Buat satu service khusus untuk integrasi Gemini.

Contoh tanggung jawab:

```text
AI Service
├── translateText()
├── generateContextNote()
├── suggestTags()
├── moderateContent()
└── generateConversationStarter()
```

Tidak semua fungsi harus menggunakan model atau prompt yang sama.

Untuk MVP, prioritaskan translation dan context note.

Gunakan model Gemini yang tersedia dan sesuai kebutuhan serta kuota API pada saat pengembangan. Jangan mengandalkan nama model yang sudah deprecated.

---

# 9. DATABASE DESIGN

Database menggunakan Supabase PostgreSQL.

Tabel utama yang direkomendasikan:

## 9.1. profiles

Menyimpan informasi pengguna.

```text
id
full_name
avatar_url
university_id
country_code
bio
interface_language
primary_language
created_at
updated_at
```

## 9.2. universities

Menyimpan informasi universitas.

```text
id
name
country_code
website
created_at
```

## 9.3. user_languages

Menyimpan bahasa yang dipahami pengguna.

```text
id
user_id
language_code
proficiency_level
```

## 9.4. intents

Menyimpan Goal Cards.

```text
id
user_id
university_id
title
description
original_language
visibility
max_members
status
created_at
updated_at
```

## 9.5. intent_translations

Menyimpan hasil terjemahan Goal Cards.

```text
id
intent_id
language_code
translated_title
translated_description
context_note
created_at
```

## 9.6. intent_tags

Menyimpan hubungan antara Goal Cards dan kategori.

```text
intent_id
tag_id
```

## 9.7. tags

Menyimpan kategori minat.

```text
id
name
slug
```

## 9.8. rooms

Menyimpan ruang kelompok.

```text
id
intent_id
name
created_at
```

## 9.9. room_members

Menyimpan anggota kelompok.

```text
id
room_id
user_id
joined_at
```

## 9.10. messages

Menyimpan pesan asli.

```text
id
room_id
sender_id
original_text
original_language
created_at
```

## 9.11. message_translations

Menyimpan terjemahan pesan.

```text
id
message_id
language_code
translated_text
context_note
created_at
```

## 9.12. reports

Menyimpan laporan.

```text
id
reporter_id
target_type
target_id
reason
description
status
created_at
```

## 9.13. blocks

Menyimpan hubungan blokir.

```text
id
blocker_id
blocked_id
created_at
```

Catatan: Skema ini merupakan rancangan konseptual. Tipe data, foreign key, unique constraints, indexes, cascade rules, dan kebijakan RLS harus ditentukan saat implementasi.

---

# 10. SECURITY & PRIVACY REQUIREMENTS

Keamanan merupakan bagian dari MVP, bukan pekerjaan tambahan setelah aplikasi selesai.

Ketentuan:

1. Password dikelola Supabase Auth.
2. API key tidak boleh dikirim ke browser.
3. RLS harus diterapkan pada tabel pengguna dan komunitas.
4. Validasi dilakukan menggunakan Zod.
5. Pengguna tidak boleh membaca pesan dari grup yang bukan anggotanya.
6. Pengguna tidak boleh mengubah identitas atau hak akses pengguna lain.
7. Visibilitas University Only wajib divalidasi melalui backend.
8. Report dan Block harus memiliki aturan akses yang jelas.
9. Input pengguna harus ditangani secara aman.
10. Jangan mempercayai hasil AI sebagai sumber otorisasi.

---

# 11. TEAM STRUCTURE & RESPONSIBILITIES

Tim terdiri dari dua orang.

Pengembangan menggunakan AI coding agents yang berbeda, sehingga pembagian tugas harus jelas.

## Developer A — Frontend & Product Experience

Tanggung jawab:

- Struktur Next.js.
- UI/UX implementation.
- Authentication interface.
- Onboarding.
- Profile.
- Discovery Feed.
- Goal Card.
- Group Chat interface.
- Responsive design.
- Integrasi API ke frontend.

## Developer B — Backend & AI Infrastructure

Tanggung jawab:

- Supabase configuration.
- Database schema.
- Authentication integration.
- RLS policies.
- Goal Card API.
- Matching logic.
- Gemini integration.
- Translation service.
- Realtime integration.
- Report and Block.
- Deployment support.

## Shared Responsibilities

Kedua developer bertanggung jawab atas:

- Integrasi antarmodul.
- Testing.
- Code review.
- Bug fixing.
- Demo preparation.
- Dokumentasi.

Pembagian ini adalah pembagian tanggung jawab utama, bukan larangan bagi salah satu developer untuk membantu pekerjaan lainnya.

---

# 12. AI CODING AGENT WORKFLOW

Bagian ini sangat penting karena proyek dikembangkan menggunakan lebih dari satu AI coding agent.

Kedua agent harus bekerja berdasarkan PRD yang sama.

## 12.1. Shared Project Context

Buat dokumen berikut di root project:

```text
project/
├── PRD.md
├── AGENTS.md
├── ARCHITECTURE.md
├── TASKS.md
├── API_CONTRACTS.md
├── DATABASE_SCHEMA.md
├── DESIGN_SYSTEM.md
└── src/
```

Fungsi masing-masing:

**PRD.md**

Menjelaskan produk, tujuan, fitur, dan kebutuhan.

**AGENTS.md**

Instruksi global untuk semua AI coding agents.

**ARCHITECTURE.md**

Menjelaskan struktur dan aturan arsitektur aplikasi.

**TASKS.md**

Daftar pekerjaan dan status pengembangan.

**API_CONTRACTS.md**

Kesepakatan format request dan response antarfrontend dan backend.

**DATABASE_SCHEMA.md**

Dokumentasi struktur database.

**DESIGN_SYSTEM.md**

Standar desain, komponen, warna, dan tipografi.

## 12.2. Global AI Agent Instructions

Setiap AI agent wajib mengikuti aturan berikut:

1. Baca PRD.md sebelum melakukan perubahan.
2. Baca AGENTS.md sebelum coding.
3. Periksa struktur project yang sudah ada.
4. Jangan membuat ulang konfigurasi yang sudah tersedia.
5. Jangan mengubah teknologi utama tanpa persetujuan tim.
6. Jangan mengarang endpoint atau struktur database.
7. Ikuti API_CONTRACTS.md.
8. Gunakan TypeScript dengan tipe yang jelas.
9. Gunakan komponen reusable.
10. Jangan membuat duplikasi fungsi.
11. Jangan mengubah file milik developer lain tanpa koordinasi.
12. Jangan menghapus kode yang sudah berfungsi tanpa alasan.
13. Jalankan pemeriksaan dan testing setelah menyelesaikan task.
14. Laporkan file yang diubah, dependensi baru, dan pekerjaan yang belum selesai.
15. Jika menemukan konflik requirement, hentikan perubahan terkait dan sampaikan masalahnya.

## 12.3. Parallel Development Rules

Karena kedua developer menggunakan agent berbeda:

- Setiap developer memiliki task yang jelas.
- Jangan meminta dua agent mengerjakan file yang sama secara bersamaan.
- Gunakan Git branch terpisah.
- Integrasikan pekerjaan melalui pull request atau review.
- Sepakati database dan API contract sebelum implementasi.
- Jangan melakukan merge terhadap kode yang belum diperiksa.

Contoh:

```text
main
│
├── feature/frontend-experience
│
├── feature/backend-ai
│
└── feature/integration
```

Hindari dua agent membuat asumsi sendiri tentang format data.

Contohnya, frontend tidak boleh menganggap endpoint menghasilkan `translation`, sementara backend menghasilkan `translated_text`.

Semua kontrak harus disepakati terlebih dahulu.

## 12.4. Task Completion Format

Setelah menyelesaikan task, setiap AI agent harus memberikan laporan:

```text
TASK COMPLETED

Task:
[Task name]

Files Created:
[List of files]

Files Modified:
[List of files]

Dependencies:
[New dependencies or none]

Implementation:
[Short explanation]

Testing:
[Tests performed]

Remaining Issues:
[Known issues]

Integration Notes:
[Requirements for other developer]
```

---

# 13. DEVELOPMENT ROADMAP

Target waktu hackathon: 09.00–17.00.

Waktu dapat disesuaikan dengan kondisi pengerjaan.

## Phase 1 — Foundation (09.00–10.00)

- Menentukan struktur project.
- Menyiapkan environment.
- Menghubungkan Supabase.
- Menentukan database schema.
- Menyepakati API contract.
- Menyiapkan Git branches.

## Phase 2 — Core Development (10.00–12.00)

Developer A:
- Authentication UI.
- Onboarding.
- Profile.
- Main layout.

Developer B:
- Supabase schema.
- Authentication integration.
- RLS.
- Goal Card backend.

## Phase 3 — Main Features (12.00–14.00)

Developer A:
- Discovery Feed.
- Create Goal Card.
- Goal Detail.
- Join interaction.

Developer B:
- Matching logic.
- Gemini translation.
- Translation storage.
- API integration.

## Phase 4 — Community & Integration (14.00–15.30)

Developer A:
- Group Chat UI.
- Translation display.
- Responsive improvements.

Developer B:
- Supabase Realtime.
- Message storage.
- Report and Block.
- Backend integration.

## Phase 5 — Testing & Polish (15.30–16.30)

- Testing user journey.
- Testing multilingual translation.
- Testing permissions.
- Fix critical bugs.
- Prepare demo accounts.

## Phase 6 — Demo Preparation (16.30–17.00)

- Final deployment check.
- Seed demo data.
- Prepare two demo accounts.
- Test demo scenario.
- Prepare presentation.

**Catatan:** Jadwal ini merupakan target agresif, bukan jaminan seluruh fitur akan selesai. Authentication, database, Goal Cards, dan kontrak API harus diprioritaskan sejak awal. Jika ada keterlambatan, kurangi fitur tambahan terlebih dahulu.

---

# 14. ACCEPTANCE CRITERIA

CampusBridge dianggap berhasil mencapai MVP apabila:

## Authentication & Profile

- Pengguna dapat melakukan registrasi.
- Pengguna dapat login.
- Pengguna dapat melengkapi profil.
- Pengguna dapat memilih universitas.
- Pengguna dapat mengatur preferensi bahasa.

## Internationalization

- Pengguna dapat menggunakan interface Bahasa Indonesia.
- Pengguna dapat menggunakan interface English.
- Pengguna dapat mengganti bahasa.
- Preferensi bahasa tersimpan.

## Discovery & Goal Cards

- Pengguna dapat melihat Goal Cards.
- Pengguna dapat membuat Goal Card.
- Pengguna dapat menentukan visibilitas.
- Pengguna dapat membuka detail Goal Card.
- Pengguna dapat bergabung.
- Sistem memeriksa batas anggota dan hak akses.

## AI Translation

- Sistem dapat mengirim permintaan terjemahan ke Gemini melalui server.
- Hasil terjemahan tersimpan.
- Teks asli tetap terlihat.
- Sistem dapat memberikan Context Note.
- Sistem dapat menggunakan hasil terjemahan yang sudah tersimpan.

## Matching

- Sistem dapat merekomendasikan Goal Cards.
- Matching berdasarkan tag dan preferensi.
- Hasil rekomendasi tidak menentukan hak akses pengguna.

## Group Chat

- Pengguna yang tergabung dapat mengirim pesan.
- Pesan tersimpan.
- Pesan dapat diperbarui melalui Realtime.
- Pesan asli dan terjemahan dapat ditampilkan.

## Security

- Pengguna tidak dapat mengakses grup tanpa izin.
- Pengguna tidak dapat membaca data pribadi pengguna lain.
- API key tidak terlihat di browser.
- Report dan Block memiliki fungsi dasar.

---

# 15. DEMO SCENARIO

Demo harus menunjukkan satu perjalanan pengguna yang utuh.

**Karakter:**

Rafi — Mahasiswa Universitas A, Indonesia.

Kevin — Mahasiswa Universitas B, China.

**Alur demo:**

1. Rafi melakukan registrasi dan melengkapi profil.
2. Rafi memilih Bahasa Indonesia.
3. Rafi membuat Goal Card untuk mencari teman belajar presentasi bahasa Inggris.
4. Gemini menghasilkan terjemahan bahasa Inggris beserta konteks.
5. Kevin login menggunakan akun demo.
6. Kevin menggunakan interface English.
7. Kevin menemukan Goal Card milik Rafi.
8. Kevin melihat terjemahan tanpa kehilangan teks asli.
9. Kevin bergabung ke ruang kelompok.
10. Rafi dan Kevin bertukar pesan.
11. Sistem menampilkan terjemahan pesan.
12. Keduanya menyepakati aktivitas belajar bersama.

**Pesan penutup demo:**

"CampusBridge doesn't just translate conversations. It helps students understand each other, find common goals, and build meaningful connections beyond borders."

---

# 16. DEVELOPMENT PRINCIPLES

Seluruh pengembangan CampusBridge harus mengikuti prinsip berikut:

**Product First**

Jangan membuat fitur hanya karena terlihat menarik. Setiap fitur harus memiliki alasan dan menyelesaikan masalah pengguna.

**Keep It Simple**

Utamakan implementasi sederhana yang mudah dipahami dan dikembangkan.

**Modular Architecture**

Pisahkan komponen, business logic, database, dan integrasi AI.

**Reusable Components**

Fungsi dan komponen yang digunakan berulang harus dibuat reusable.

**Scalable Foundation**

Bangun fondasi yang memungkinkan penambahan bahasa, fitur, dan integrasi tanpa perlu mengubah keseluruhan aplikasi.

**AI as an Assistant**

AI membantu menerjemahkan, memberikan konteks, dan menyarankan konten. Keputusan akses dan aturan bisnis tetap dikendalikan oleh sistem aplikasi.

**No Overengineering**

Jangan membangun sistem kompleks yang belum dibutuhkan oleh MVP.

**Continuous Integration**

Setiap fitur harus diuji dan diintegrasikan secara bertahap, bukan menunggu seluruh pekerjaan selesai.

---

# 17. FINAL PRODUCT DIRECTION

CampusBridge merupakan platform komunitas mahasiswa internasional yang menggabungkan:

- Social Discovery.
- AI-powered Translation.
- Cultural Context Understanding.
- Goal-based Matching.
- Small Group Communities.
- Cross-campus Collaboration.

Tujuan akhirnya bukan membuat mahasiswa sekadar melihat postingan satu sama lain, tetapi membantu mereka menemukan kesamaan, memahami perbedaan, membangun komunikasi, dan menciptakan pengalaman bersama.

**CampusBridge — Connect beyond borders. Understand beyond languages.**

**END OF DOCUMENT**