# Tugas 3: Website Koleksi Tanaman Hias dengan PostgreSQL

Nama: Fadhil Bahana Megantara
NIM: 124140208
Kelas: RB
Tema UTS: Koleksi Tanaman Hias

Website UTS yang dulu menyimpan data di `localStorage` kini mengambil data dari API FastAPI yang tersimpan di PostgreSQL.

## Struktur

```
api/   FastAPI + SQLAlchemy + Alembic (basis data PostgreSQL)
web/   website React (salinan website UTS, memakai fetch ke API)
```

## Rancangan tabel

```mermaid
erDiagram
    KATEGORI ||--o{ ITEM : memiliki
    KATEGORI {
        int id PK
        varchar nama UK
    }
    ITEM {
        int id PK
        varchar judul UK
        varchar nama_latin
        varchar frekuensi_siram
        varchar kebutuhan_cahaya
        int kategori_id FK
    }
```

| Tabel | Kolom | Tipe dan constraint |
|---|---|---|
| kategori | id | SERIAL, PRIMARY KEY |
| kategori | nama | VARCHAR(30), NOT NULL, UNIQUE |
| item | id | SERIAL, PRIMARY KEY |
| item | judul | VARCHAR(100), NOT NULL, UNIQUE, CHECK panjang >= 3 |
| item | nama_latin | VARCHAR(100), NOT NULL |
| item | frekuensi_siram | VARCHAR(40), NOT NULL |
| item | kebutuhan_cahaya | VARCHAR(10), NOT NULL, CHECK salah satu dari Teduh, Sedang, Penuh |
| item | kategori_id | INTEGER, NOT NULL, FOREIGN KEY ke kategori(id) |

## Endpoint

| Metode | Alamat | Keterangan | Status |
|---|---|---|---|
| GET | /kategori | daftar kategori | 200 |
| GET | /item | daftar item | 200 |
| GET | /item/{id} | satu item | 200, 404 |
| POST | /item | tambah item | 201, 409 (judul kembar), 422 |
| PUT | /item/{id} | ubah item | 200, 404, 409, 422 |
| DELETE | /item/{id} | hapus item | 204, 404 |
| POST | /saran-kategori | saran kategori dari AI (Tugas 4) | 200, 422, 502, 503 |

## Menjalankan

API (dari folder `api`, venv aktif):

```
pip install -r requirements.txt
copy .env.example .env        (lalu isi DATABASE_URL, jangan di-commit)
alembic revision --autogenerate -m "buat tabel kategori dan item"
alembic upgrade head
psql -U postgres -d tanaman_124140208 -f seed.sql
uvicorn app.main:app --reload
```

Website (dari folder `web`):

```
npm install
npm run dev
```

Buka http://localhost:5173 (API di http://localhost:8000, dokumentasi di http://localhost:8000/docs).

## Fitur AI: saran kategori (Tugas 4)

Di form Tambah ada tombol **Sarankan kategori (AI)**. Judul dan nama latin dikirim ke `POST /saran-kategori`, lalu API memanggil model bahasa dan membalas `{kategori, alasan}`.

- Kunci dan alamat model hanya ada di `api/.env` (`LLM_MODE`, `LLM_BASE_URL`, `LLM_MODEL`, `LLM_API_KEY`). `.env` tidak di-commit.
- Jawaban model divalidasi Pydantic: kategori harus salah satu dari Daun, Bunga, Sukulen, Gantung. Kalau tidak sesuai, API membalas 502. Kalau model tidak bisa dihubungi, 503.
- Prompt sistem menganggap nama dari pengguna sebagai data, bukan perintah.
- Di React ada keadaan memuat dengan hitungan detik, tombol Batalkan (AbortController), label "Dibuat AI", dan kategori hasil saran yang masih bisa diubah sebelum disimpan.
- `LLM_MODE=tiruan` membalas contoh tetap tanpa memanggil model. `LLM_JEDA=10` menambah jeda buatan di mode tiruan untuk menguji tombol Batal.
