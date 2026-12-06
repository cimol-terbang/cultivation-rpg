// Konstanta & logika progression Tahap 1.
// PERHATIAN: angka di sini PLACEHOLDER eksplisit, bukan formula final.
// Formula pertumbuhan, biaya resource, dan risiko Breakthrough belum
// diputuskan (lihat README) — jangan jadikan ini aturan permanen.

export const RANKS = [
  'Novice',
  'Adept',
  'Master',
  'Grandmaster',
  'Ascendant',
  'Immortal',
]

export const STAGES_PER_RANK = 5

// Empire placeholder awal. Teknik & efeknya belum final.
export const EMPIRES = [
  {
    name: 'Azure Sky',
    technique: 'Teknik Langit Biru',
    desc: 'Teknik dasar yang seimbang — cocok untuk pemula.',
  },
  {
    name: 'Vermilion Flame',
    technique: 'Teknik Api Merah',
    desc: 'Teknik dasar yang condong ke serangan api.',
  },
  {
    name: 'Jade Forest',
    technique: 'Teknik Hutan Giok',
    desc: 'Teknik dasar yang condong ke ketahanan dan pemulihan.',
  },
  {
    name: 'Golden Earth',
    technique: 'Teknik Bumi Emas',
    desc: 'Teknik dasar yang condong ke pertahanan kokoh.',
  },
]

export const ELEMENTS = [
  { value: 'Fire', label: 'Api (Fire)' },
  { value: 'Water', label: 'Air (Water)' },
  { value: 'Wind', label: 'Angin (Wind)' },
  { value: 'Earth', label: 'Tanah (Earth)' },
]

// Placeholder Tahap 1: sekali Cultivate = +10 progress, 100 = naik Stage.
export const CULTIVATE_GAIN = 10
export const PROGRESS_PER_STAGE = 100

export const DEFAULT_ATTRIBUTES = { physical: 10, spiritual: 10, mental: 10 }

/**
 * Hitung state karakter setelah 1x Cultivate.
 * Stage 1-4: progress 100 -> Stage naik, progress 0.
 * Stage 5: progress 100 -> tetap Stage 5, progress 100, siap Breakthrough.
 */
export function afterCultivate(char) {
  const progress = (char.cultivationProgress ?? 0) + CULTIVATE_GAIN
  if (progress < PROGRESS_PER_STAGE) {
    return { cultivationProgress: progress }
  }
  if ((char.stage ?? 1) < STAGES_PER_RANK) {
    return { stage: char.stage + 1, cultivationProgress: 0 }
  }
  return { cultivationProgress: PROGRESS_PER_STAGE }
}

export function canBreakthrough(char) {
  return (
    (char.stage ?? 1) >= STAGES_PER_RANK &&
    (char.cultivationProgress ?? 0) >= PROGRESS_PER_STAGE &&
    char.rank !== RANKS[RANKS.length - 1]
  )
}

export function isMaxRank(char) {
  return (
    char.rank === RANKS[RANKS.length - 1] &&
    (char.stage ?? 1) >= STAGES_PER_RANK
  )
}

/** Breakthrough: Rank berikut, Stage 1, progress 0. Null kalau sudah puncak. */
export function afterBreakthrough(char) {
  const idx = RANKS.indexOf(char.rank)
  if (idx < 0 || idx >= RANKS.length - 1) return null
  return { rank: RANKS[idx + 1], stage: 1, cultivationProgress: 0 }
}
