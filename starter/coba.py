from sqlalchemy import select
from sqlalchemy.orm import Session
from app.database import engine
from app.models import Matkul

with Session(engine) as db:
    if not db.scalar(select(Matkul).where(Matkul.kode == "IF25-30002")):
        db.add(Matkul(kode="IF25-30002", nama="Keamanan Web", sks=3))

    hasil = db.scalars(select(Matkul).where(Matkul.sks == 3).order_by(Matkul.nama)).all()
    for m in hasil:
        print(m.kode, m.nama, m.sks)