# MedKids Pintar: prototaip pengumpulan data (PTA 1, skrin kanak-kanak)

Aplikasi web untuk tablet. RA menjalankannya selama 10 hingga 15 minit selepas temu bual. Data disimpan pada tablet dahulu, kemudian dimuat naik ke Firebase apabila ada internet. CSV boleh dieksport bila-bila masa melalui Panel RA.

## Aliran sesi

Soalan dan permainan mini diselang-seli supaya sesi kekal menarik.

1. RA: kod peserta, umur, bahasa, boleh membaca sendiri
2. Pengenalan watak pemandu (Pintar)
3. Check-in: sakit (0 hingga 10), gangguan sakit, tidur, perasaan, risau, tenaga
4. 🎮 Tekan Kucing (go/no-go)
5. Rajah badan (depan dan belakang)
6. Kuiz NF1 aras 1 (4 soalan)
7. 🎮 Ingat Bintang (Corsi block-tapping)
8. Kuiz NF1 aras 2 (4 soalan)
9. 🎮 Cari Kucing (carian visual)
10. Kuiz NF1 aras 3 (4 soalan)
11. Rasa faham, rasa bersedia
12. Catatan RA dan simpan

Soalan kuiz yang salah diulang sekali di hujung aras yang sama. Butang ⏹ di penjuru kanan atas menghentikan sesi (perlu PIN RA).

## Permainan mini dan skor 1 hingga 10

Skor menerangkan prestasi dalam tugasan itu sahaja. Ia bukan penilaian klinikal. Nilai mentah turut direkod supaya boleh dibandingkan dengan norma umur semasa analisis.

| Permainan | Domain | Rujukan | Skor (1 hingga 10) |
|---|---|---|---|
| Tekan Kucing | Perencatan respons dan perhatian | Payne et al. (perencatan respons dan memori kerja spatial dalam NF1); FarmApp, go/no-go pada tablet (PubMed 35332845) | round(10 x ketepatan), minimum 1 |
| Ingat Bintang | Memori kerja visuospatial | Corsi block-tapping; norma perkembangan: Farrell Pagulayan et al. 2006, doi:10.1080/13803390500350977 | span (urutan terpanjang yang betul sekurang-kurangnya sekali), maksimum 10 |
| Cari Kucing | Perhatian terpilih dan carian visual | Ujian pembatalan berasaskan D2-R; versi permainan: Attention Robots, JMIR Serious Games 2026, e80441 | round(10 x (jumpa - salah tekan) / sasaran), antara 1 dan 10 |

Skor disimpan sebagai `jenis = permainan` (contoh `skor_ingat_bintang`). Setiap percubaan juga disimpan sebagai baris tersendiri.

## Data

Satu baris bagi setiap rekod, mengikut format data yang dikongsi:
`peserta, umur, sumber, tarikh_masa, jenis, item, nilai, rt_ms, bantuan, aras, catatan`

Lajur tambahan yang dicadangkan (perlu persetujuan PTA 2 dan penyelia):
`cubaan, bahasa, ulang_audio, baca_sendiri, sentuhan_tersasar, tamat_masa, pilihan, session_id`

- `rt_ms` kuiz dikira selepas audio soalan tamat.
- `sentuhan_tersasar` ialah sentuhan pada kad yang bukan pada mana-mana butang.
- `tamat_masa` = 1 jika masa tamat (20 / 25 / 30 saat bagi aras 1 / 2 / 3).

## Edit kandungan

Semua soalan, pilihan, petunjuk, penerangan, cerita dan tetapan berada dalam `src/content.js`.
Item dengan `review: true` ialah nasihat, bukan fakta, dan perlu disemak oleh doktor atau ahli psikologi.
Tukar `adminPin` sebelum tablet diserahkan kepada RA.

## Jalankan secara tempatan

```bash
npm install
npm run dev
```

## Firebase (percuma)

1. console.firebase.google.com > Add project
2. Build > Firestore Database > Create database, lokasi **asia-southeast1 (Singapore)**, production mode
3. Firestore > Rules: tampal kandungan `firestore.rules`, kemudian Publish
4. Project settings > Your apps > Web (`</>`) > salin nilai `firebaseConfig`
5. Masukkan nilai tersebut sebagai pemboleh ubah persekitaran (lihat `.env.example`)

Peraturan Firestore hanya membenarkan tablet menambah sesi baharu. Tiada sesiapa boleh membaca, mengubah atau memadam data melalui aplikasi. Lihat dan eksport data melalui Firebase console.

## Vercel

1. vercel.com > Add New > Project > import repo GitHub ini
2. Framework: Vite (dikesan secara automatik)
3. Settings > Environment Variables: tambah enam pemboleh ubah `VITE_FIREBASE_*`
4. Deploy. Setiap push ke `main` akan deploy semula secara automatik

## Audio

Audio menggunakan suara sintesis pelayar (Web Speech API). Suara Bahasa Melayu bergantung kepada tablet. Pada Android, pasang "Speech Services by Google" dan muat turun suara Bahasa Melayu jika ada. Rakaman suara sebenar boleh menggantikannya kemudian.

## Batasan v0

- Watak pemandu dan ikon ialah sementara.
- Ikon ialah emoji, belum ilustrasi sebenar.
- Item `review: true` belum disemak oleh pakar.
