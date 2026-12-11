from sqlalchemy import select
from sqlalchemy.orm import Session
from app.database import engine
from app.models import Matkul

with Session(engine) as db:
    # Soal 3: tambah satu mata kuliah (hanya jika belum ada)
    if not db.scalar(select(Matkul).where(Matkul.kode == "IF25-30001")):
        db.add(Matkul(kode="IF25-30001", nama="Web Lanjut", sks=3))
        db.commit()

    # Soal 2: cetak mata kuliah ber-SKS 3 urut nama
    hasil = db.scalars(select(Matkul).where(Matkul.sks == 3).order_by(Matkul.nama)).all()
    for m in hasil:
        print(m.kode, m.nama, m.sks)