-- Data awal dari website UTS (koleksi.json)
INSERT INTO kategori (nama) VALUES ('Daun'), ('Bunga'), ('Sukulen'), ('Gantung');

INSERT INTO item (judul, nama_latin, frekuensi_siram, kebutuhan_cahaya, kategori_id) VALUES
  ('Monstera Deliciosa', 'Monstera deliciosa', '2-3 kali seminggu', 'Sedang', (SELECT id FROM kategori WHERE nama = 'Daun')),
  ('Aglaonema Red Sumatra', 'Aglaonema commutatum', '2 kali seminggu', 'Sedang', (SELECT id FROM kategori WHERE nama = 'Daun')),
  ('Lidah Mertua', 'Dracena trifasciata', '1 kali setiap 2 minggu', 'Sedang', (SELECT id FROM kategori WHERE nama = 'Gantung')),
  ('Janda Bolong', 'Monstera adansoli', '2-3 kali seminggu', 'Teduh', (SELECT id FROM kategori WHERE nama = 'Gantung')),
  ('Sirih Gading', 'Epipremnum aureum', '2 kali seminggu', 'Sedang', (SELECT id FROM kategori WHERE nama = 'Gantung')),
  ('Kuping Gajah', 'Anthurium crystallinum', '2-3 kali seminggu', 'Teduh', (SELECT id FROM kategori WHERE nama = 'Daun')),
  ('Peace Lily', 'Spathiphyllum wallisii', '2-3 kali seminggu', 'Teduh', (SELECT id FROM kategori WHERE nama = 'Bunga')),
  ('Calathea Orbifolia', 'Geoppertia orbifolia', '2-3 kali seminggu', 'Teduh', (SELECT id FROM kategori WHERE nama = 'Daun')),
  ('Kaktus Mini', 'Cactaceae', '1 kali setiap 2-3 minggu', 'Penuh', (SELECT id FROM kategori WHERE nama = 'Sukulen')),
  ('Mawar Mini', 'Rosa chinesis', '3-4 kali seminggu', 'Penuh', (SELECT id FROM kategori WHERE nama = 'Bunga'));
