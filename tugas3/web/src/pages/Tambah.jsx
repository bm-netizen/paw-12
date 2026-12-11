import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import useKoleksi from '../hooks/useKoleksi.js'
import { ambilKategori, sarankanKategori } from '../api.js'
import './Tambah.css'

const AWAL = { judul: '', kategori: '', namaLatin: '', frekuensiSiram: '', kebutuhanCahaya: 'Sedang' }

export default function Tambah() {
  const { tambah } = useKoleksi()
  const navigate = useNavigate()
  const [form, setForm] = useState(AWAL)
  const [galat, setGalat] = useState('')
  const [daftarKategori, setDaftarKategori] = useState([])

  // saran kategori dari AI
  const [saran, setSaran] = useState(null)
  const [memuatSaran, setMemuatSaran] = useState(false)
  const [detik, setDetik] = useState(0)
  const [galatAi, setGalatAi] = useState('')
  const kontrol = useRef(null)

  // Pilihan kategori diambil dari tabel kategori lewat API.
  useEffect(() => {
    ambilKategori()
      .then((data) => {
        setDaftarKategori(data)
        setForm((f) => ({ ...f, kategori: data[0]?.nama ?? '' }))
      })
      .catch((err) => setGalat(err.message))
  }, [])

  // hitung detik selama menunggu AI
  useEffect(() => {
    if (!memuatSaran) return
    setDetik(0)
    const t = setInterval(() => setDetik((d) => d + 1), 1000)
    return () => clearInterval(t)
  }, [memuatSaran])

  // kalau halaman ditutup, permintaan yang masih jalan dibatalkan
  useEffect(() => () => kontrol.current?.abort(), [])

  const ubah = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const sarankan = async () => {
    const k = new AbortController()
    kontrol.current = k
    setMemuatSaran(true)
    setGalatAi('')
    setSaran(null)
    try {
      const hasil = await sarankanKategori(
        { judul: form.judul.trim(), namaLatin: form.namaLatin.trim() },
        k.signal,
      )
      setSaran(hasil)
      // isi dropdown dengan saran AI; pengguna masih bisa mengubahnya
      if (daftarKategori.some((x) => x.nama === hasil.kategori)) {
        setForm((f) => ({ ...f, kategori: hasil.kategori }))
      }
    } catch (err) {
      if (err.name === 'AbortError') return // dibatalkan pengguna, tanpa pesan galat
      setGalatAi(err.message)
    } finally {
      if (kontrol.current === k) setMemuatSaran(false)
    }
  }

  const batalkanSaran = () => {
    kontrol.current?.abort()
    setMemuatSaran(false)
  }

  const simpan = async (e) => {
    e.preventDefault()
    if (form.judul.trim().length < 3) {
      setGalat('Judul wajib diisi, minimal 3 karakter.')
      return
    }
    try {
      setGalat('')
      await tambah({ ...form, judul: form.judul.trim() })
      navigate('/koleksi')
    } catch (err) {
      setGalat(err.message)
    }
  }

  return (
    <form className="formulir" onSubmit={simpan} noValidate>
      <h1>Tambah Tanaman</h1>

      <label htmlFor="judul">Judul</label>
      <input id="judul" name="judul" value={form.judul} onChange={ubah} />
      {galat && <p role="alert">{galat}</p>}

      <label htmlFor="kategori">Kategori</label>
      <select id="kategori" name="kategori" value={form.kategori} onChange={ubah}>
        {daftarKategori.map((k) => (
          <option key={k.id}>{k.nama}</option>
        ))}
      </select>

      <div className="saran-ai">
        <div className="baris-saran">
          <button
            type="button"
            onClick={sarankan}
            disabled={memuatSaran || form.judul.trim().length < 3}
          >
            {memuatSaran ? 'Meminta saran...' : 'Sarankan kategori (AI)'}
          </button>
          {memuatSaran && (
            <button type="button" onClick={batalkanSaran}>
              Batalkan
            </button>
          )}
        </div>
        {memuatSaran && (
          <p role="status">Meminta saran ke AI, sudah {detik} detik. Biasanya sekitar 3 sampai 15 detik.</p>
        )}
        {galatAi && <p role="alert">{galatAi}</p>}
        {saran && (
          <div className="hasil-ai">
            <span className="label-ai">Dibuat AI</span> Saran: <strong>{saran.kategori}</strong>
            {form.kategori !== saran.kategori && ' (sudah kamu ubah)'}
            <br />
            <small>{saran.alasan}</small>
            <br />
            <small>AI bisa salah, cek lagi. Kategori di atas boleh kamu ubah.</small>
          </div>
        )}
      </div>

      <label htmlFor="latin">Nama Latin</label>
      <input id="latin" name="namaLatin" value={form.namaLatin} onChange={ubah} />

      <label htmlFor="siram">Frekuensi Siram</label>
      <input id="siram" name="frekuensiSiram" value={form.frekuensiSiram} onChange={ubah} placeholder='2x seminggu'/>

      <label htmlFor="cahaya">Kebutuhan Cahaya</label>
      <select id="cahaya" name="kebutuhanCahaya" value={form.kebutuhanCahaya} onChange={ubah}>
        <option>Teduh</option>
        <option>Sedang</option>
        <option>Penuh</option>
      </select>

      <button type="submit">Simpan</button>
    </form>
  )
}