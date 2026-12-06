# Setup PocketBase — Cultivation RPG Tahap 1

Server: https://db.haotian.my.id

Collection di bawah **sudah dibuat** (via Admin API superuser, 2026-12-06).
Dokumen ini adalah catatan + panduan kalau perlu dibuat ulang di PocketBase lain.

## 1. `users` (auth — sudah ada sebelumnya)

- Type: `auth`
- Rules:
  - `listRule`: `id = @request.auth.id`
  - `viewRule`: `id = @request.auth.id`
  - `createRule`: `` (kosong — siapa pun boleh daftar)
  - `updateRule`: `id = @request.auth.id`
  - `deleteRule`: `id = @request.auth.id`
- Dipakai untuk register/login. Jangan ubah tanpa memeriksa dampak ke app lain
  yang memakai collection ini.

## 2. `characters` (base — dibuat untuk project ini)

- Collection ID: `pbc_3298390430`
- Type: `base`

| Field | Type | Keterangan |
| --- | --- | --- |
| `user` | relation → `users`, maxSelect 1, required, cascadeDelete | Pemilik karakter |
| `name` | text, min 2, max 30, required | Nama karakter |
| `empire` | select, required | `Azure Sky`, `Vermilion Flame`, `Jade Forest`, `Golden Earth` |
| `primaryElement` | select, required | `Fire`, `Water`, `Wind`, `Earth` |
| `rank` | select | `Novice`, `Adept`, `Master`, `Grandmaster`, `Ascendant`, `Immortal` |
| `stage` | number, min 1, max 5, noDecimal | Stage dalam Rank (1–5) |
| `cultivationProgress` | number, min 0, max 100, noDecimal | Progress menuju Stage berikut |
| `physical` | number, noDecimal | Atribut dasar (default 10) |
| `spiritual` | number, noDecimal | Atribut dasar (default 10) |
| `mental` | number, noDecimal | Atribut dasar (default 10) |

API Rules (hanya owner, tidak ada akses publik):

- `listRule`: `user = @request.auth.id`
- `viewRule`: `user = @request.auth.id`
- `createRule`: `@request.auth.id != '' && user = @request.auth.id`
- `updateRule`: `user = @request.auth.id`
- `deleteRule`: `user = @request.auth.id`

Catatan: unauthenticated `list` mengembalikan daftar kosong (200, 0 item),
bukan error — itu perilaku PocketBase saat rule memakai `@request.auth.id`
tanpa auth. Data orang lain tidak bocor.

## 3. Membuat ulang via Admin UI

Settings → Collections → New collection → type `base`, nama `characters`,
tambah field sesuai tabel di atas, lalu isi API Rules seperti di atas.
Jangan aktifkan "Allow" publik.

## 4. Verifikasi (sudah dilakukan 2026-12-06)

Dengan akun user biasa (bukan superuser): register 200, login 200, buat
karakter 200, list milik sendiri 1 item, update progress 200, hapus karakter
204. Akun + karakter test sudah dihapus setelah verifikasi.
