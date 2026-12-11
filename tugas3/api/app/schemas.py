from typing import Literal

from pydantic import BaseModel, ConfigDict, Field

Cahaya = Literal["Teduh", "Sedang", "Penuh"]


class ItemIn(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)

    judul: str = Field(min_length=3, max_length=100)
    kategori: str = Field(min_length=1, max_length=30)
    namaLatin: str = Field(min_length=3, max_length=100)
    frekuensiSiram: str = Field(min_length=1, max_length=40)
    kebutuhanCahaya: Cahaya


class ItemOut(BaseModel):
    id: int
    judul: str
    kategori: str
    namaLatin: str
    frekuensiSiram: str
    kebutuhanCahaya: Cahaya


class KategoriOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    nama: str
