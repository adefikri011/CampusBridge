# CampusBridge

Platform komunitas mahasiswa lintas negara. Status repository saat ini: fondasi dokumentasi; implementasi aplikasi belum dimulai.

## Menjalankan aplikasi

Persyaratan: Node.js 20.9 atau lebih baru dan npm.

```bash
npm ci
npm run dev
```

Buka `http://localhost:3000`. Perintah pemeriksaan yang tersedia:

```bash
npm run lint
npm run typecheck
npm run build
```

Fondasi Next.js sudah dibuat dengan TypeScript, Tailwind CSS, dan shadcn/ui. Supabase, autentikasi, dan fitur aplikasi belum dikonfigurasi, jadi scaffold awal dapat dijalankan tanpa kredensial. Saat integrasi backend dimulai, isi `.env.local` berdasarkan `.env.example`; jangan commit `.env.local` atau kredensial.

## Scope implementasi

MVP mencakup autentikasi, onboarding, interface Bahasa Indonesia/English, discovery feed, Goal Card, visibilitas public/university-only, dan PWA yang installable dengan offline shell/fallback yang tidak menyimpan data privat. Terjemahan Gemini bersifat opsional; teks asli selalu tersedia.

Join/matching adalah P1. Group chat/Realtime, report/block, push notification, background sync, dan offline writes ditunda sampai scope dan kontrak keamanan disepakati.

## Pembagian kerja

- **Teman Anda — Developer A (frontend):** halaman, komponen UI, onboarding, feed, Goal Card UI, i18n, responsive design, PWA experience, serta integrasi API.
- **Anda — Developer B (backend):** Supabase, Auth/session server, database/migrations/RLS, API, validasi, dan translation service opsional.
- **Bersama:** persetujuan kontrak API/schema, perubahan konfigurasi bersama, integrasi, review, dan tes end-to-end.

Ikuti [peta ownership, aturan branch/worktree, handoff task, dan alur integrasi](./docs/DEVELOPMENT_WORKFLOW.md). Jangan menjalankan dua coding agent pada checkout atau file yang sama.

## Dokumen proyek

- [PRD](./PRD.md)
- [Instruksi agent](./AGENTS.md)
- [Arsitektur](./docs/ARCHITECTURE.md)
- [Skema database dan RLS](./docs/DATABASE_SCHEMA.md)
- [Kontrak API](./docs/API_CONTRACTS.md)
- [Design system](./docs/DESIGN_SYSTEM.md)
- [Workflow development](./docs/DEVELOPMENT_WORKFLOW.md)
- [Instruksi frontend](./agent-instructions/FRONTEND_AGENT.md)
- [Instruksi backend](./agent-instructions/BACKEND_AGENT.md)

Implementasi harus mengikuti scope MVP dan urutan kerja pada [workflow development](./docs/DEVELOPMENT_WORKFLOW.md). Dokumen ini belum menyatakan aplikasi sudah dapat dijalankan.
