INSERT INTO mahasiswa (nim, nama) VALUES ('124140208', 'Fadhil Bahana Megantara');

INSERT INTO krs (mahasiswa_id, matkul_id, semester)
SELECT (SELECT id FROM mahasiswa WHERE nim = '124140208'), id, 3
FROM matkul
WHERE kode IN ('IF25-22014', 'IF25-22017', 'IF25-21012');

-- No 3: KRS lengkap semester 3 (JOIN tiga tabel)
SELECT m.nama AS mahasiswa, k.nama AS matkul, k.sks
FROM krs
JOIN mahasiswa m ON m.id = krs.mahasiswa_id
JOIN matkul k ON k.id = krs.matkul_id
WHERE krs.semester = 3
ORDER BY m.nama, k.nama;

-- No 4: total SKS per mahasiswa yang di atas 6
SELECT m.nama, SUM(k.sks) AS total_sks
FROM krs
JOIN mahasiswa m ON m.id = krs.mahasiswa_id
JOIN matkul k ON k.id = krs.matkul_id
GROUP BY m.id, m.nama
HAVING SUM(k.sks) > 6
ORDER BY total_sks DESC;