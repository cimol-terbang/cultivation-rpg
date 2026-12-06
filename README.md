# Cultivation RPG — Turn-based (Vue + PocketBase)

Browser-based cultivation RPG, dibangun bertahap (incremental). Repo ini adalah
**Tahap 1** saja.

## Tahap 1 — yang sudah dibuat

- Auth: daftar / masuk / keluar pakai PocketBase auth collection `users`.
- Buat karakter: nama, Empire (placeholder), Primary Element
  (Fire / Water / Wind / Earth).
- Status karakter: Rank + Stage, Empire, Primary Element, atribut
  Physical / Spiritual / Mental (Power & Defense), progress bar kultivasi.
- Cultivation sederhana: tombol **Cultivate (+10)**. Progress 100 = naik Stage.
  Stage 5 yang penuh membuka tombol **Breakthrough** ke Rank berikut
  (Stage 1, progress 0).
- Semua data karakter tersimpan di PocketBase, bukan localStorage.

Rank: Novice → Adept → Master → Grandmaster → Ascendant → Immortal.
Tiap Rank 5 Stage.

## Yang BELUM dibuat (jangan dianggap ada)

Battle / boss / PvP, inventory, item, resource kultivasi, formula damage,
secondary element (baru di Rank Master), Yin / Yang, dan sistem lainnya.

**Aturan sementara Tahap 1 ini placeholder, bukan formula final:**
Cultivate +10, 100 progress = naik Stage, Breakthrough tanpa biaya/risiko.
Formula pertumbuhan, biaya resource, dan risiko Breakthrough belum diputuskan.

## Cara jalanin lokal

```bash
npm install
cp .env.example .env   # opsional, default sudah ke https://db.haotian.my.id
npm run dev            # buka http://localhost:5173
npm run build          # build production ke dist/
npm run preview        # cek hasil build
```

## Env

| Variabel | Isi |
| --- | --- |
| `VITE_POCKETBASE_URL` | URL PocketBase, default `https://db.haotian.my.id` |

Jangan taruh kredensial superuser / secret di frontend atau di `.env` yang
di-commit. Auth selalu pakai akun user biasa.

## Setup PocketBase

Collection sudah dibuat di https://db.haotian.my.id (lihat
[pocketbase-setup.md](pocketbase-setup.md) untuk daftar lengkap field dan
API Rules). Ringkasnya:

- `users` (auth, sudah ada): dipakai register/login. `createRule` kosong
  (boleh daftar), `list/view/update/delete` hanya diri sendiri.
- `characters` (base, sudah dibuat): field `user` (relation ke users, single,
  required), `name`, `empire`, `primaryElement`, `rank`, `stage`,
  `cultivationProgress`, `physical`, `spiritual`, `mental`. Semua API Rules
  hanya untuk owner (`user = @request.auth.id`).

Kalau deploy ke PocketBase lain, buat ulang kedua collection itu mengikuti
`pocketbase-setup.md`.

## Struktur file

- `src/App.vue` — seluruh UI Tahap 1 (auth, buat karakter, status, cultivate)
- `src/lib/pb.js` — client PocketBase
- `src/lib/game.js` — konstanta Rank/Empire/Element + logika cultivate & breakthrough
- `src/style.css` — tema fantasy sederhana, mobile-friendly
- `src/main.js` — entry point Vue

## Deploy

Project ini di-deploy ke Vercel (framework preset Vite). Env
`VITE_POCKETBASE_URL=https://db.haotian.my.id` di-set di project Vercel
untuk production / preview / development.
