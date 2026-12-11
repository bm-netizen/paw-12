from typing import Annotated

from fastapi import Depends, FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.ai import router as ai_router
from app.database import get_db
from app.models import Item, Kategori
from app.schemas import ItemIn, ItemOut, KategoriOut

app = FastAPI(title="API Koleksi Tanaman Hias")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(ai_router)  # POST /saran-kategori

DB = Annotated[Session, Depends(get_db)]


def cari_item(db: Session, id: int) -> Item:
    item = db.get(Item, id)
    if item is None:
        raise HTTPException(status_code=404, detail=f"Item {id} tidak ditemukan")
    return item


def cari_kategori(db: Session, nama: str) -> Kategori:
    kategori = db.scalar(select(Kategori).where(Kategori.nama == nama))
    if kategori is None:
        raise HTTPException(status_code=422, detail=f"Kategori '{nama}' tidak ada")
    return kategori


def cek_kembar(db: Session, judul: str, kecuali_id: int | None = None) -> None:
    lama = db.scalar(select(Item).where(Item.judul == judul))
    if lama is not None and lama.id != kecuali_id:
        raise HTTPException(status_code=409, detail=f"Judul '{judul}' sudah ada")


def ke_out(item: Item) -> ItemOut:
    return ItemOut(
        id=item.id,
        judul=item.judul,
        kategori=item.kategori.nama,
        namaLatin=item.nama_latin,
        frekuensiSiram=item.frekuensi_siram,
        kebutuhanCahaya=item.kebutuhan_cahaya,
    )


@app.get("/kategori", response_model=list[KategoriOut])
def daftar_kategori(db: DB):
    return db.scalars(select(Kategori).order_by(Kategori.id)).all()


@app.get("/item", response_model=list[ItemOut])
def daftar_item(db: DB):
    return [ke_out(i) for i in db.scalars(select(Item).order_by(Item.id)).all()]


@app.get("/item/{id}", response_model=ItemOut)
def ambil_item(id: int, db: DB):
    return ke_out(cari_item(db, id))


@app.post("/item", status_code=201, response_model=ItemOut)
def tambah_item(data: ItemIn, db: DB):
    kategori = cari_kategori(db, data.kategori)
    cek_kembar(db, data.judul)
    item = Item(
        judul=data.judul,
        nama_latin=data.namaLatin,
        frekuensi_siram=data.frekuensiSiram,
        kebutuhan_cahaya=data.kebutuhanCahaya,
        kategori_id=kategori.id,
    )
    db.add(item)
    db.commit()
    db.refresh(item)
    return ke_out(item)


@app.put("/item/{id}", response_model=ItemOut)
def ubah_item(id: int, data: ItemIn, db: DB):
    item = cari_item(db, id)
    kategori = cari_kategori(db, data.kategori)
    cek_kembar(db, data.judul, kecuali_id=id)
    item.judul = data.judul
    item.nama_latin = data.namaLatin
    item.frekuensi_siram = data.frekuensiSiram
    item.kebutuhan_cahaya = data.kebutuhanCahaya
    item.kategori_id = kategori.id
    db.commit()
    db.refresh(item)
    return ke_out(item)


@app.delete("/item/{id}", status_code=204)
def hapus_item(id: int, db: DB):
    db.delete(cari_item(db, id))
    db.commit()
