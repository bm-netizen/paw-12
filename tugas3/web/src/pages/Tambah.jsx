import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import useKoleksi from '../hooks/useKoleksi.js'
import { ambilKategori } from '../api.js'
import './Tambah.css'

const AWAL = { judul: '', kategori: '', namaLatin: '', frekuensiSiram: '', kebutuhanCahaya: 'Sedang' }

export default function Tambah() {
  const { tambah } = useKoleksi()
  const navigate = useNavigate()
  const [form, setForm] = useState(AWAL)
  const [galat, setGalat] = useState('')
  const [daftarKategori, setDaftarKategori] = useState([])

  // Pilihan kategori diambil dari tabel kategori lewat API.
  useEffect(() => {
    ambilKategori()
      .then((data) => {
        setDaftarKategori(data)
        setForm((f) => ({ ...f, kategori: data[0]?.nama ?? '' }))
      })
      .catch((err) => setGalat(err.message))
  }, [])

  const ubah = (e) => setForm({ ...form, [e.target.name]: e.target.value })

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