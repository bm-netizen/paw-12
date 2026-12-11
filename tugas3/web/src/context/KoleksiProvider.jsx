import { useEffect, useState } from "react";
import { KoleksiContext } from "./koleksiContext.js";
import { ambilItem, hapusItem, kirimItem } from "../api.js";

export function KoleksiProvider({ children }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function muat() {
      try {
        setItems(await ambilItem());
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    muat();
  }, []);

  // Data disimpan di PostgreSQL lewat API, state hanya salinan untuk tampilan.
  const tambah = async (data) => {
    const baru = await kirimItem(data);
    setItems((lama) => [...lama, baru]);
  };
  const hapus = async (id) => {
    await hapusItem(id);
    setItems((lama) => lama.filter((item) => item.id !== id));
  };

  return (
    <KoleksiContext.Provider
      value={{ items, loading, error, tambah, hapus }}
    >
      {children}
    </KoleksiContext.Provider>
  );
}
