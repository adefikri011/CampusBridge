# CampusBridge

Platform komunitas mahasiswa lintas negara. Status repository saat ini: fondasi dokumentasi; implementasi aplikasi belum dimulai.

## Scope implementasi

MVP mencakup autentikasi, onboarding, interface Bahasa Indonesia/English, discovery feed, Goal Card, visibilitas public/university-only, dan PWA yang installable dengan offline shell/fallback yang tidak menyimpan data privat. Terjemahan Gemini bersifat opsional; teks asli selalu tersedia.

Join/matching adalah P1. Group chat/Realtime, report/block, push notification, background sync, dan offline writes ditunda sampai scope dan kontrak keamanan disepakati.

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
