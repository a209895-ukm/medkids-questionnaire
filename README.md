# MedKids Pintar: prototaip pengumpulan data (PTA 1, skrin kanak-kanak)

Aplikasi web untuk tablet. RA menjalankannya selama 10 hingga 15 minit selepas temu bual. Data disimpan pada tablet dahulu, kemudian dimuat naik ke Firebase apabila ada internet. CSV boleh dieksport bila-bila masa melalui Panel RA.

## Aliran sesi

1. RA: kod peserta, umur, bahasa, boleh membaca sendiri
2. Pengenalan watak (Aina)
3. Check-in: sakit (0 hingga 10), gangguan sakit, tidur, perasaan, risau, tenaga
4. Rajah badan (depan dan belakang)
5. Permainan tekan (go/no-go): kelajuan asas tekanan, bukan ujian klinikal
6. Kuiz NF1: 12 soalan, 4 bagi setiap aras. Soalan yang salah diulang sekali di hujung aras
7. Cerita (selepas kuiz supaya tidak memberi jawapan kuiz) + 2 soalan + "Adakah Aina sama seperti kamu?"
8. Rasa faham, rasa bersedia
9. Catatan RA dan simpan

Butang ⏹ di penjuru kanan atas menghentikan sesi (perlu PIN RA).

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

- Cerita dan watak ialah contoh sementara.
- Ikon ialah emoji, belum ilustrasi sebenar.
- Item `review: true` belum disemak oleh pakar.
