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
const email = ref('')
const password = ref('')
const displayName = ref('')
const error = ref('')
const info = ref('')
const loading = ref(false)

const character = ref(null)
const loadingChar = ref(false)

// form buat karakter
const charName = ref('')
const empire = ref(EMPIRES[0].name)
const primaryElement = ref('Fire')

const selectedEmpire = computed(
  () => EMPIRES.find((e) => e.name === empire.value) ?? EMPIRES[0],
)

function friendlyError(err) {
  const msg = err?.data?.message || err?.message || 'Terjadi kesalahan.'
  if (/failed to authenticate/i.test(msg)) return 'Email atau password salah.'
  if (/already exists|already registered/i.test(msg)) return 'Email sudah terdaftar, coba login.'
  return msg
}

// ---------- auth ----------
async function handleAuth() {
  error.value = ''
  info.value = ''
  loading.value = true
  try {
    if (authMode.value === 'register') {
      await pb.collection('users').create({
        email: email.value.trim(),
        password: password.value,
        passwordConfirm: password.value,
        name: displayName.value.trim() || email.value.trim(),
      })
    }
    await pb
      .collection('users')
      .authWithPassword(email.value.trim(), password.value)
    user.value = pb.authStore.record
    await loadCharacter()
    info.value = authMode.value === 'register'
      ? 'Akun dibuat dan kamu sudah login.'
      : 'Berhasil login.'
  } catch (err) {
    error.value = friendlyError(err)
  } finally {
    loading.value = false
  }
}

function logout() {
  pb.authStore.clear()
  user.value = null
  character.value = null
  email.value = ''
  password.value = ''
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
  error.value = ''
  info.value = ''
  loading.value = true
  try {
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
      <h1>Cultivation RPG</h1>
      <p class="subtitle">Turn-based &middot; Tahap 1 &mdash; kultivasi dasar</p>
    </header>

    <main class="container">
      <p v-if="error" class="alert error">{{ error }}</p>
      <p v-if="info" class="alert info">{{ info }}</p>

      <!-- ============ BELUM LOGIN ============ -->
      <section v-if="!user" class="card">
        <h2>{{ authMode === 'login' ? 'Masuk' : 'Daftar Akun' }}</h2>
        <form @submit.prevent="handleAuth" class="form">
          <label>
            Email
            <input v-model="email" type="email" required placeholder="nama@email.com" />
          </label>
          <label v-if="authMode === 'register'">
            Nama tampilan
            <input v-model="displayName" type="text" placeholder="Nama kamu (opsional)" />
          </label>
          <label>
            Password
            <input
              v-model="password"
              type="password"
              required
              minlength="8"
              placeholder="Minimal 8 karakter"
            />
          </label>
          <button type="submit" class="btn primary" :disabled="loading">
            {{ loading ? 'Memproses...' : authMode === 'login' ? 'Masuk' : 'Daftar' }}
          </button>
        </form>
        <button
          class="link"
          @click="
            authMode = authMode === 'login' ? 'register' : 'login';
            error = '';
            info = '';
          "
        >
          {{
            authMode === 'login'
              ? 'Belum punya akun? Daftar di sini'
              : 'Sudah punya akun? Masuk di sini'
          }}
        </button>
      </section>

      <!-- ============ SUDAH LOGIN ============ -->
      <template v-else>
        <div class="userbar card">
          <span>
            Masuk sebagai <strong>{{ user.email }}</strong>
          </span>
          <button class="btn small" @click="logout">Keluar</button>
        </div>

        <p v-if="loadingChar" class="muted">Memuat karakter...</p>

        <!-- ---- belum punya karakter: form buat ---- -->
        <section v-if="!loadingChar && !character" class="card">
          <h2>Buat Karakter</h2>
          <p class="muted">
            Empire dan elemen di bawah ini masih <strong>placeholder awal</strong> —
            daftar teknik, rarity, dan efeknya belum final.
          </p>
          <form @submit.prevent="createCharacter" class="form">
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
            <label>
              Empire
              <select v-model="empire">
                <option v-for="e in EMPIRES" :key="e.name" :value="e.name">
                  {{ e.name }} — {{ e.technique }}
                </option>
              </select>
            </label>
            <p class="muted small">{{ selectedEmpire.desc }}</p>
            <label>
              Primary Element
              <select v-model="primaryElement">
                <option
                  v-for="el in ELEMENTS"
                  :key="el.value"
                  :value="el.value"
                >
                  {{ el.label }}
                </option>
              </select>
            </label>
            <p class="muted small">
              Elemen kedua baru didapat saat Rank Master. Yin / Yang hanya dari
              mekanisme langka, bukan pilihan awal.
            </p>
            <button type="submit" class="btn primary" :disabled="loading">
              {{ loading ? 'Membuat...' : 'Buat Karakter' }}
            </button>
          </form>
        </section>

        <!-- ---- sudah punya karakter: status ---- -->
        <section v-if="character" class="card">
          <h2>{{ character.name }}</h2>
          <p class="rankline">
            <strong>{{ character.rank }} Stage {{ character.stage }}</strong>
            &middot; {{ character.empire }} &middot; Elemen:
            {{ character.primaryElement }}
          </p>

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

          <h3>Atribut</h3>
          <table class="attrs">
            <thead>
              <tr>
                <th>Atribut</th>
                <th>Power</th>
                <th>Defense</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Physical</td>
                <td>{{ character.physical }}</td>
                <td>{{ character.physical }}</td>
              </tr>
              <tr>
                <td>Spiritual</td>
                <td>{{ character.spiritual }}</td>
                <td>{{ character.spiritual }}</td>
              </tr>
              <tr>
                <td>Mental</td>
                <td>{{ character.mental }}</td>
                <td>{{ character.mental }}</td>
              </tr>
            </tbody>
          </table>
          <p class="muted small">
            Power / Defense saat ini sama dengan nilai dasar atribut
            (placeholder Tahap 1, belum ada formula).
          </p>

          <div class="actions">
            <button
              class="btn primary"
              :disabled="loading || canBreakthrough(character)"
              @click="cultivate"
            >
              {{ loading ? '...' : 'Cultivate (+10)' }}
            </button>
            <button
              v-if="canBreakthrough(character)"
              class="btn breakthrough"
              :disabled="loading"
              @click="breakthrough"
            >
              Breakthrough ke {{ RANKS[RANKS.indexOf(character.rank) + 1] }}
            </button>
            <p v-if="isMaxRank(character)" class="muted">
              Kamu sudah mencapai puncak: Immortal Stage 5.
            </p>
          </div>
          <p class="muted small">
            Aturan sementara Tahap 1: 100 progress = naik Stage. Stage 5 yang
            penuh harus Breakthrough ke Rank berikut. Bukan formula final.
          </p>
        </section>
      </template>
    </main>

    <footer class="footer">
      Tahap 1: auth, buat karakter, status, dan kultivasi sederhana. Battle,
      boss, dan PvP belum dibuat.
    </footer>
  </div>
</template>
