# Setup PocketBase — Cultivation RPG Tahap 1 (revisi 2026-12-07)

Server: https://db.haotian.my.id

Collection di bawah **sudah dibuat / sudah diubah** (via Admin API superuser).
Dokumen ini adalah catatan + panduan kalau perlu dibuat ulang di PocketBase lain.

## 1. `users` (auth — sudah ada sebelumnya)

- Type: `auth`
- Field tambahan (revisi 2026-12-07): `username` — text, min 3, max 30,
  pola `^[a-zA-Z0-9_]+$`, required, presentable. Unique index:
  `CREATE UNIQUE INDEX idx_username__pb_users_auth_ ON users (username) WHERE username != ''`
- `passwordAuth.identityFields`: `["email", "username"]` — ini yang membuat
  login bisa pakai username, bukan cuma email. Tanpa ini, login username
  gagal 400 walau field-nya sudah ada (sudah dibuktikan lewat test).
- Field `email` tetap required di skema PocketBase, jadi app memakai
  placeholder `<username>@noemail.local` (emailVisibility false) kalau user
  mengosongkan email saat daftar. Email asli dipakai kalau user mengisinya.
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

- Unique index (revisi 2026-12-07 — satu user, satu karakter):
  `CREATE UNIQUE INDEX idx_characters_user_unique ON characters (user)`
  Karakter kedua dari user yang sama ditolak server dengan 400.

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

- `users`: tambah field text `username` seperti di atas + unique index, lalu
  di Settings collection → Password auth → Identity fields, centang `email`
  dan `username`. Isi username untuk akun lama yang sudah ada sebelum field
  ini dibuat, supaya mereka tetap bisa login pakai username.
- `characters`: Settings → Collections → New collection → type `base`, nama
  `characters`, tambah field sesuai tabel di atas, isi API Rules seperti di
  atas, tambah unique index di field `user`.
- Jangan aktifkan "Allow" publik.

## 4. Verifikasi (revisi 2026-12-07, akun user biasa)

Daftar tanpa email asli → login pakai username OK → login pakai email
placeholder OK → buat karakter OK → buat karakter kedua DITOLAK 400 (unique
index) → 10x cultivate naik Stage 2 → Breakthrough Novice Stage 5 ke Adept
Stage 1 OK → akun + karakter test dihapus. Akun lama Cimol (username
ter-backfill dari namanya) dan karakternya tidak disentuh dan tetap utuh.
