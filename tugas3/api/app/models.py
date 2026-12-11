from sqlalchemy import CheckConstraint, ForeignKey, String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base


class Kategori(Base):
    __tablename__ = "kategori"

    id: Mapped[int] = mapped_column(primary_key=True)
    nama: Mapped[str] = mapped_column(String(30), unique=True)

    items: Mapped[list["Item"]] = relationship(back_populates="kategori")


class Item(Base):
    __tablename__ = "item"
    __table_args__ = (
        CheckConstraint("length(judul) >= 3", name="ck_item_judul"),
        CheckConstraint(
            "kebutuhan_cahaya IN ('Teduh', 'Sedang', 'Penuh')", name="ck_item_cahaya"
        ),
    )

    id: Mapped[int] = mapped_column(primary_key=True)
    judul: Mapped[str] = mapped_column(String(100), unique=True)
    nama_latin: Mapped[str] = mapped_column(String(100))
    frekuensi_siram: Mapped[str] = mapped_column(String(40))
    kebutuhan_cahaya: Mapped[str] = mapped_column(String(10))
    kategori_id: Mapped[int] = mapped_column(ForeignKey("kategori.id"))

    kategori: Mapped["Kategori"] = relationship(back_populates="items")
