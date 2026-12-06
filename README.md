# Cultivation RPG — Turn-based (Vue + PocketBase)

Browser-based cultivation RPG, dibangun bertahap (incremental). Repo ini adalah
**Tahap 1** saja, dengan revisi username + UI Xianxia elegan (2026-12-07).

## Tahap 1 — yang sudah dibuat

- Auth: **username jadi identitas utama**, email opsional. Login bisa pakai
  username atau email. Kalau email dikosongkan saat daftar, app memakai
  placeholder unik `<username>@noemail.local` (tidak terlihat di UI).
- Daftar = buat akun + karakter sekaligus: username, password, email
  (opsional), nama karakter, Empire (placeholder), Primary Element
  (Fire / Water / Wind / Earth). Satu user hanya punya **satu karakter**
  (dijaga unique index di PocketBase, lihat bawah).
- Status karakter: kartu kultivator (nama, badge Rank + Stage, Empire,
  chip elemen, dot Stage 1–5), atribut Physical / Spiritual / Mental
  (Power & Defense), progress bar kultivasi.
- Cultivation sederhana: tombol **Berkultivasi (+10)**. Progress 100 =
  naik Stage. Stage 5 yang penuh membuka tombol **Breakthrough** ke Rank
  berikut (Stage 1, progress 0).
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

- `users` (auth, sudah ada): field tambahan `username` (text, unik,
  required, 3–30 karakter, pola huruf/angka/`_`). `passwordAuth.identityFields`
  = `["email", "username"]` supaya login bisa pakai username. `createRule`
  kosong (boleh daftar), `list/view/update/delete` hanya diri sendiri.
- `characters` (base): field `user` (relation ke users, single, required),
  `name`, `empire`, `primaryElement`, `rank`, `stage`,
  `cultivationProgress`, `physical`, `spiritual`, `mental`. Semua API Rules
  hanya untuk owner (`user = @request.auth.id`). Ada **unique index di
  `user`** sehingga satu user tidak bisa punya dua karakter.

Kalau deploy ke PocketBase lain, buat ulang kedua collection itu mengikuti
`pocketbase-setup.md`.

## Struktur file

- `src/App.vue` — seluruh UI Tahap 1 (auth, daftar akun+karakter, status, cultivate)
- `src/lib/pb.js` — client PocketBase
- `src/lib/game.js` — konstanta Rank/Empire/Element + logika cultivate & breakthrough
- `src/style.css` — tema Xianxia elegan (gelap + emas), mobile-friendly
- `src/main.js` — entry point Vue

## Deploy

Project ini di-deploy ke Vercel (framework preset Vite). Env
`VITE_POCKETBASE_URL=https://db.haotian.my.id` di-set di project Vercel
untuk production / preview / development. Live di
https://cultivation-rpg-nu.vercel.app/ (jangan pakai alias
`-cimolterbangs-projects`, itu halaman SSO Vercel, bukan app).
