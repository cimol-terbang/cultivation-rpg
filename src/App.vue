<script setup>
import { computed, onMounted, ref } from 'vue'
import { pb } from './lib/pb.js'
import {
  RANKS,
  EMPIRES,
  ELEMENTS,
  DEFAULT_ATTRIBUTES,
  afterCultivate,
  afterBreakthrough,
  canBreakthrough,
  isMaxRank,
} from './lib/game.js'

// ---------- state ----------
const user = ref(pb.authStore.record)
const authMode = ref('login') // 'login' | 'register'
const identity = ref('') // username atau email (login)
const username = ref('')
const email = ref('') // opsional saat daftar
const password = ref('')
const error = ref('')
const info = ref('')
const loading = ref(false)

const character = ref(null)
const loadingChar = ref(false)

// form karakter (dipakai saat daftar & fallback akun lama)
const charName = ref('')
const empire = ref(EMPIRES[0].name)
const primaryElement = ref('Fire')

const selectedEmpire = computed(
  () => EMPIRES.find((e) => e.name === empire.value) ?? EMPIRES[0],
)
const characterEmpire = computed(
  () => EMPIRES.find((e) => e.name === character.value?.empire) ?? null,
)

// Warna tiap elemen (tampilan saja, bukan aturan damage).
const ELEMENT_STYLE = {
  Fire: { color: '#e0655a', label: 'Api' },
  Water: { color: '#5aa9e6', label: 'Air' },
  Wind: { color: '#7bc47f', label: 'Angin' },
  Earth: { color: '#c08a4e', label: 'Tanah' },
}
const elementOf = (value) =>
  ELEMENT_STYLE[value] ?? { color: '#d4af37', label: value }

function friendlyError(err) {
  const data = err?.data?.data
  if (data) {
    if (data.username) return 'Username sudah dipakai, coba yang lain.'
    if (data.email) return 'Email sudah terdaftar, coba masuk.'
    if (data.password) return 'Password minimal 8 karakter.'
    if (data.name) return 'Nama karakter harus 2–30 karakter.'
    const first = Object.values(data)[0]
    if (first?.message) return first.message
  }
  const msg = err?.data?.message || err?.message || 'Terjadi kesalahan.'
  if (/failed to authenticate/i.test(msg))
    return 'Username/email atau password salah.'
  if (/already exists|already registered/i.test(msg))
    return 'Akun sudah terdaftar, coba masuk.'
  return msg
}

// ---------- auth ----------
async function handleLogin() {
  error.value = ''
  info.value = ''
  loading.value = true
  try {
    await pb
      .collection('users')
      .authWithPassword(identity.value.trim(), password.value)
    user.value = pb.authStore.record
    await loadCharacter()
    info.value = `Selamat datang kembali, ${user.value.username || user.value.name}.`
  } catch (err) {
    error.value = friendlyError(err)
  } finally {
    loading.value = false
  }
}

async function handleRegister() {
  error.value = ''
  info.value = ''
  const name = username.value.trim()
  if (!/^[a-zA-Z0-9_]{3,30}$/.test(name)) {
    error.value =
      'Username harus 3–30 karakter, hanya huruf, angka, dan garis bawah (_).'
    return
  }
  if (!charName.value.trim() || charName.value.trim().length < 2) {
    error.value = 'Nama karakter harus 2–30 karakter.'
    return
  }
  loading.value = true
  try {
    // Email opsional: kalau kosong, pakai placeholder unik dari username.
    const emailToUse = email.value.trim() || `${name}@noemail.local`
    await pb.collection('users').create({
      username: name,
      email: emailToUse,
      emailVisibility: Boolean(email.value.trim()),
      password: password.value,
      passwordConfirm: password.value,
      name: charName.value.trim(),
    })
    await pb.collection('users').authWithPassword(name, password.value)
    user.value = pb.authStore.record
    // Buat karakter langsung — satu user hanya boleh punya satu karakter
    // (dijaga juga oleh unique index di collection `characters`).
    try {
      await createCharacter()
    } catch (charErr) {
      await loadCharacter()
      if (!character.value) throw charErr
    }
    if (character.value) {
      info.value = `Selamat datang, ${character.value.name}. Jalan kultivasimu dimulai.`
    }
  } catch (err) {
    error.value = friendlyError(err)
    // Kalau akun terlanjur dibuat tapi karakter gagal, biarkan user tetap login
    // supaya bisa melengkapi karakter lewat layar fallback.
    if (pb.authStore.isValid) user.value = pb.authStore.record
  } finally {
    loading.value = false
  }
}

function logout() {
  pb.authStore.clear()
  user.value = null
  character.value = null
  identity.value = ''
  username.value = ''
  email.value = ''
  password.value = ''
  charName.value = ''
  error.value = ''
  info.value = ''
}

// ---------- karakter ----------
async function loadCharacter() {
  if (!pb.authStore.isValid) return
  loadingChar.value = true
  error.value = ''
  try {
    // getList polos (tanpa sort) — sesuai pola yang terbukti jalan di server ini.
    const res = await pb.collection('characters').getList(1, 10, {
      filter: `user = "${pb.authStore.record.id}"`,
    })
    character.value = res.items[0] ?? null
  } catch (err) {
    error.value =
      'Gagal memuat karakter: ' +
      friendlyError(err) +
      ' (pastikan collection "characters" sudah dibuat di PocketBase)'
  } finally {
    loadingChar.value = false
  }
}

async function createCharacter() {
  const created = await pb.collection('characters').create({
    user: pb.authStore.record.id,
    name: charName.value.trim(),
    empire: empire.value,
    primaryElement: primaryElement.value,
    rank: 'Novice',
    stage: 1,
    cultivationProgress: 0,
    ...DEFAULT_ATTRIBUTES,
  })
  character.value = created
  return created
}

// Fallback untuk akun lama yang login tapi belum punya karakter.
async function handleCreateCharacterLegacy() {
  error.value = ''
  info.value = ''
  loading.value = true
  try {
    const created = await createCharacter()
    info.value = `Karakter ${created.name} berhasil dibuat. Selamat berkultivasi!`
  } catch (err) {
    error.value = friendlyError(err)
  } finally {
    loading.value = false
  }
}

// ---------- cultivation (placeholder Tahap 1) ----------
async function cultivate() {
  if (!character.value) return
  error.value = ''
  loading.value = true
  try {
    const patch = afterCultivate(character.value)
    const updated = await pb
      .collection('characters')
      .update(character.value.id, patch)
    const leveled = patch.stage && patch.stage !== character.value.stage
    character.value = updated
    info.value = leveled
      ? `Naik ke Stage ${updated.stage}!`
      : patch.cultivationProgress >= 100
        ? 'Progress penuh — kamu bisa Breakthrough!'
        : `Kultivasi +10 (progress ${updated.cultivationProgress}/100).`
  } catch (err) {
    error.value = friendlyError(err)
  } finally {
    loading.value = false
  }
}

async function breakthrough() {
  if (!character.value) return
  error.value = ''
  loading.value = true
  try {
    const patch = afterBreakthrough(character.value)
    if (!patch) {
      info.value = 'Kamu sudah mencapai puncak Immortal.'
      return
    }
    const updated = await pb
      .collection('characters')
      .update(character.value.id, patch)
    character.value = updated
    info.value = `Breakthrough berhasil! Kamu sekarang ${updated.rank} Stage 1.`
  } catch (err) {
    error.value = friendlyError(err)
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  if (pb.authStore.isValid) loadCharacter()
})
</script>

<template>
  <div class="page">
    <header class="hero">
      <div class="ornament">◆ ─── ◆ ─── ◆</div>
      <h1>Cultivation RPG</h1>
      <p class="subtitle">Jalan Kultivasi &middot; Turn-Based</p>
      <div class="ornament">─ ─ ─ ─ ─ ─ ─ ─ ─</div>
    </header>

    <main class="container">
      <p v-if="error" class="alert error">{{ error }}</p>
      <p v-if="info" class="alert info">{{ info }}</p>

      <!-- ============ BELUM LOGIN ============ -->
      <section v-if="!user" class="card">
        <div class="tabs">
          <button
            :class="['tab', { active: authMode === 'login' }]"
            @click="authMode = 'login'; error = ''; info = ''"
          >
            Masuk
          </button>
          <button
            :class="['tab', { active: authMode === 'register' }]"
            @click="authMode = 'register'; error = ''; info = ''"
          >
            Daftar
          </button>
        </div>

        <!-- ---- masuk ---- -->
        <form
          v-if="authMode === 'login'"
          @submit.prevent="handleLogin"
          class="form"
        >
          <h2>Lanjutkan Perjalanan</h2>
          <label>
            Username atau Email
            <input
              v-model="identity"
              type="text"
              required
              placeholder="cth: Cimol"
              autocomplete="username"
            />
          </label>
          <label>
            Password
            <input
              v-model="password"
              type="password"
              required
              placeholder="Password kamu"
              autocomplete="current-password"
            />
          </label>
          <button type="submit" class="btn primary" :disabled="loading">
            {{ loading ? 'Memproses...' : 'Masuk ke Sekte' }}
          </button>
        </form>

        <!-- ---- daftar: akun + karakter dalam satu alur ---- -->
        <form
          v-else
          @submit.prevent="handleRegister"
          class="form"
        >
          <h2>Memulai Jalan Kultivasi</h2>
          <p class="muted">
            Sekali daftar, akun dan karaktermu langsung jadi — satu pengguna,
            satu karakter.
          </p>

          <h3 class="section-title"><span>I</span> · Akun</h3>
          <label>
            Username
            <input
              v-model="username"
              type="text"
              required
              minlength="3"
              maxlength="30"
              pattern="[a-zA-Z0-9_]+"
              placeholder="cth: Cimol"
              autocomplete="username"
            />
            <span class="hint">3–30 karakter, huruf / angka / garis bawah.</span>
          </label>
          <label>
            Password
            <input
              v-model="password"
              type="password"
              required
              minlength="8"
              placeholder="Minimal 8 karakter"
              autocomplete="new-password"
            />
          </label>
          <label>
            Email <span class="optional">(opsional)</span>
            <input
              v-model="email"
              type="email"
              placeholder="nama@email.com — boleh kosong"
              autocomplete="email"
            />
            <span class="hint">
              Kalau kosong, kami buatkan alamat placeholder dari username-mu.
            </span>
          </label>

          <h3 class="section-title"><span>II</span> · Karakter</h3>
          <label>
            Nama Karakter
            <input
              v-model="charName"
              type="text"
              required
              minlength="2"
              maxlength="30"
              placeholder="cth: Xiao Yan"
            />
          </label>
          <div class="field-label">Empire</div>
          <div class="pick-grid">
            <button
              v-for="e in EMPIRES"
              :key="e.name"
              type="button"
              :class="['pick', { selected: empire === e.name }]"
              @click="empire = e.name"
            >
              <strong>{{ e.name }}</strong>
              <span>{{ e.technique }}</span>
            </button>
          </div>
          <p class="muted small">{{ selectedEmpire.desc }}</p>
          <div class="field-label">Primary Element</div>
          <div class="pick-row">
            <button
              v-for="el in ELEMENTS"
              :key="el.value"
              type="button"
              :class="['chip-pick', { selected: primaryElement === el.value }]"
              :style="{
                '--el': elementOf(el.value).color,
              }"
              @click="primaryElement = el.value"
            >
              <span
                class="dot"
                :style="{ background: elementOf(el.value).color }"
              ></span>
              {{ elementOf(el.value).label }}
            </button>
          </div>
          <p class="muted small">
            Elemen kedua baru didapat saat Rank Master. Yin / Yang hanya dari
            mekanisme langka, bukan pilihan awal.
          </p>

          <button type="submit" class="btn primary big" :disabled="loading">
            {{ loading ? 'Memproses...' : 'Mulai Kultivasi' }}
          </button>
        </form>
      </section>

      <!-- ============ SUDAH LOGIN ============ -->
      <template v-else>
        <div class="userbar card">
          <span>
            Masuk sebagai <strong>@{{ user.username || user.name || user.email }}</strong>
          </span>
          <button class="btn small ghost" @click="logout">Keluar</button>
        </div>

        <p v-if="loadingChar" class="muted center">Memuat karakter...</p>

        <!-- ---- fallback akun lama tanpa karakter ---- -->
        <section v-if="!loadingChar && !character" class="card">
          <h2>Lengkapi Karaktermu</h2>
          <p class="muted">
            Akunmu belum punya karakter. Buat satu — setelah ini kamu hanya
            punya karakter ini.
          </p>
          <form @submit.prevent="handleCreateCharacterLegacy" class="form">
            <label>
              Nama Karakter
              <input
                v-model="charName"
                type="text"
                required
                minlength="2"
                maxlength="30"
                placeholder="cth: Xiao Yan"
              />
            </label>
            <div class="field-label">Empire</div>
            <div class="pick-grid">
              <button
                v-for="e in EMPIRES"
                :key="e.name"
                type="button"
                :class="['pick', { selected: empire === e.name }]"
                @click="empire = e.name"
              >
                <strong>{{ e.name }}</strong>
                <span>{{ e.technique }}</span>
              </button>
            </div>
            <div class="field-label">Primary Element</div>
            <div class="pick-row">
              <button
                v-for="el in ELEMENTS"
                :key="el.value"
                type="button"
                :class="['chip-pick', { selected: primaryElement === el.value }]"
                :style="{ '--el': elementOf(el.value).color }"
                @click="primaryElement = el.value"
              >
                <span
                  class="dot"
                  :style="{ background: elementOf(el.value).color }"
                ></span>
                {{ elementOf(el.value).label }}
              </button>
            </div>
            <button type="submit" class="btn primary big" :disabled="loading">
              {{ loading ? 'Membuat...' : 'Buat Karakter' }}
            </button>
          </form>
        </section>

        <!-- ---- kartu karakter ---- -->
        <section v-if="character" class="card character-card">
          <div class="char-head">
            <div>
              <p class="sect-label">Kartu Kultivator</p>
              <h2 class="char-name">{{ character.name }}</h2>
              <p class="char-sect">
                {{ character.empire }}
                <span v-if="characterEmpire">· {{ characterEmpire.technique }}</span>
              </p>
            </div>
            <div class="rank-badge">
              <span class="rank-name">{{ character.rank }}</span>
              <span class="rank-stage">Stage {{ character.stage }}</span>
            </div>
          </div>

          <div class="elem-line">
            <span
              class="elem-chip"
              :style="{
                color: elementOf(character.primaryElement).color,
                borderColor: elementOf(character.primaryElement).color,
              }"
            >
              <span
                class="dot"
                :style="{ background: elementOf(character.primaryElement).color }"
              ></span>
              Elemen {{ elementOf(character.primaryElement).label }}
            </span>
          </div>

          <div class="stage-dots" aria-label="Stage dalam Rank">
            <span
              v-for="n in 5"
              :key="n"
              :class="['stage-dot', { filled: n <= character.stage }]"
            ></span>
            <span class="stage-text">Stage {{ character.stage }} / 5</span>
          </div>

          <div class="progress-wrap">
            <div class="progress-label">
              <span>Progress Kultivasi</span>
              <span>{{ character.cultivationProgress }} / 100</span>
            </div>
            <div class="progress-bar">
              <div
                class="progress-fill"
                :style="{ width: character.cultivationProgress + '%' }"
              ></div>
            </div>
          </div>

          <h3 class="attrs-title">Atribut</h3>
          <div class="attrs">
            <div class="attr-row">
              <span class="attr-name">Physical</span>
              <span class="attr-vals">Power {{ character.physical }} · Defense {{ character.physical }}</span>
            </div>
            <div class="attr-row">
              <span class="attr-name">Spiritual</span>
              <span class="attr-vals">Power {{ character.spiritual }} · Defense {{ character.spiritual }}</span>
            </div>
            <div class="attr-row">
              <span class="attr-name">Mental</span>
              <span class="attr-vals">Power {{ character.mental }} · Defense {{ character.mental }}</span>
            </div>
          </div>
          <p class="muted small">
            Power / Defense saat ini sama dengan nilai dasar atribut
            (placeholder Tahap 1, belum ada formula).
          </p>

          <div class="actions">
            <button
              class="btn primary big"
              :disabled="loading || canBreakthrough(character)"
              @click="cultivate"
            >
              {{ loading ? '...' : '✦ Berkultivasi (+10)' }}
            </button>
            <button
              v-if="canBreakthrough(character)"
              class="btn breakthrough big"
              :disabled="loading"
              @click="breakthrough"
            >
              ✦ Breakthrough ke {{ RANKS[RANKS.indexOf(character.rank) + 1] }}
            </button>
            <p v-if="isMaxRank(character)" class="muted center">
              Kamu sudah mencapai puncak: Immortal Stage 5.
            </p>
          </div>
          <p class="muted small center">
            Aturan sementara Tahap 1: 100 progress = naik Stage. Stage 5 yang
            penuh harus Breakthrough ke Rank berikut. Bukan formula final.
          </p>
        </section>
      </template>
    </main>

    <footer class="footer">
      <div class="ornament">◆</div>
      Tahap 1: akun, karakter, status, dan kultivasi sederhana. Battle, boss,
      dan PvP belum dibuat.
    </footer>
  </div>
</template>
