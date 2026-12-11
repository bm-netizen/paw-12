// Semua permintaan ke API FastAPI lewat sini.
const API = import.meta.env.VITE_API_URL ?? 'http://localhost:8000'

// FastAPI mengirim `detail` berupa teks (404, 409) atau daftar galat validasi (422).
function pesanGalat(detail) {
  if (typeof detail === 'string') return detail
  if (Array.isArray(detail)) {
    return detail.map((d) => `${d.loc[d.loc.length - 1]}: ${d.msg}`).join('; ')
  }
  return 'Terjadi kesalahan pada server.'
}

async function minta(path, opsi) {
  let res
  try {
    res = await fetch(`${API}${path}`, opsi)
  } catch (err) {
    if (err.name === 'AbortError') throw err // dibatalkan pengguna, bukan galat
    throw new Error('API tidak bisa dihubungi. Pastikan server FastAPI sedang berjalan.')
  }
  if (!res.ok) {
    const data = await res.json().catch(() => ({}))
    throw new Error(pesanGalat(data.detail))
  }
  return res.status === 204 ? null : res.json()
}

export const ambilItem = () => minta('/item')
export const ambilKategori = () => minta('/kategori')
export const kirimItem = (data) =>
  minta('/item', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  })
export const hapusItem = (id) => minta(`/item/${id}`, { method: 'DELETE' })
export const sarankanKategori = (data, signal) =>
  minta('/saran-kategori', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
    signal,
  })
