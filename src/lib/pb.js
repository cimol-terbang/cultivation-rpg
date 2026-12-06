import PocketBase from 'pocketbase'

// URL PocketBase dari env. Default ke server milik user kalau env kosong.
// Jangan taruh kredensial/superuser di sini — auth selalu pakai akun user biasa.
export const pb = new PocketBase(
  import.meta.env.VITE_POCKETBASE_URL || 'https://db.haotian.my.id',
)
