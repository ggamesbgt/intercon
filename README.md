# Intercon | Intelligence Revenue Assurance (IRA)

[Halaman interaktif](https://ggamesbgt.github.io/intercon/)

Situs statis dalam bahasa Indonesia. Gunakan GitHub Pages dari root cabang main atau buka index.html secara lokal. Tidak memerlukan API, pelacakan pengguna, atau server aplikasi.

Dashboard IRA memakai transaksi sintetis untuk tiga depo. Pengguna dapat menelusuri selisih, meninjau bukti simulasi, menguji skenario pembayaran, dan mengekspor CSV. Riwayat disimpan di peramban pengguna. File dashboard berada di folder `ira/`.

## Modul AI terminal

Buka [halaman literasi AI](terminal.html) atau pilih menu **Modul AI** di header IRA. Seluruh demo lama tetap tersedia, termasuk [verifikasi foto dan 3D](verifikasi.html).

## Lima latihan

1. Tampilkan atau sembunyikan contoh peti kemas, gantry crane, dan truk. Algoritme Lucas–Kanade mengikuti titik visual dari kotak acuan yang dipilih terlebih dahulu. Ini demonstrasi pelacakan dengan label awal, bukan detektor otomatis untuk video baru.
2. Hitung ID sampel per bingkai, koreksi ID, lalu simpan CSV. Satu ID menandai satu contoh visual selama rentang terbatas. Pergantian sampel dan pergerakan kamera memengaruhi hitungan. Hasil tidak mewakili inventaris terminal.
3. Putar model 3D konseptual yang mengikuti pola blok, lajur, dan crane dalam rekaman. Geometri dan dimensi tidak diukur dari survei.
4. Ubah keterisian enam blok pada simulasi digital twin. Data tidak terhubung ke TOS. Muat ulang halaman untuk memulihkan data awal.
5. Bandingkan persentase slot dasar terisi dari skenario modul 4. Ambang warna hanya untuk latihan. Angka tersebut tidak mengukur YOR resmi atau TEU.

## Data dan aset

- Cuplikan video dari pengguna, bersumber dari YouTube dengan judul “Jakarta International Container Terminal ( JICT ) Tanjung Priok, Drone View !”. Durasi 6,9 detik, 640 × 360 pada 30 fps. Audio dihapus. Hak cipta tetap pada pemegang hak masing-masing. Intercon adalah prototipe edukasi independen.
- Ilustrasi utama dibuat dengan AI. Gambar modul 1–2 diambil dari cuplikan dan diberi contoh anotasi. Gambar modul 3–5 dirender dari model contoh.
- Plus Jakarta Sans, lisensi SIL Open Font License di assets/OFL.txt.

## Pengembangan

Gunakan Python dengan NumPy dan opencv-python-headless untuk membuat ulang tracks.js melalui perintah `python tools/track.py` dari root proyek. Koordinat awal khusus untuk cuplikan ini. Antarmuka menghitung dan menampilkan data lokal tanpa mengirim data ke layanan lain. Ekspor CSV memakai pemisah titik koma.

### Membandingkan prediksi dengan acuan

Jalankan `python tools/classify.py` setelah membuat tracks.js, dengan scikit-learn terpasang. Model Extra Trees mempelajari ciri warna, tepi, dan rasio sisi dari potongan kotak. Setiap kali satu ID diprediksi, seluruh bingkai dari ID itu dikeluarkan dari pelatihan. Sampel latih diambil dengan penyeimbangan kelas. Hasil disimpan dalam classes.js dan dicocokkan dengan kotak terdekat dalam waktu. Model hanya mengklasifikasikan kotak yang sudah dilacak. Perbandingan menggunakan acuan visual dalam satu klip yang sama, termasuk dua contoh dugaan truk beresolusi rendah. Ini latihan pemeriksaan kesalahan klasifikasi, bukan validasi akurasi lapangan. Modul hitung memakai label acuan agar prediksi yang keliru tidak otomatis mengubah sampel.

## Verifikasi foto pada 3,400 detik

[Buka pemeriksa garis dan model putar](https://ggamesbgt.github.io/intercon/verifikasi.html)

Gambar assets/audit.png merupakan bingkai indeks 102 pada video 30 fps. Kecocokan diperiksa dengan membandingkan selisih piksel dari beberapa bingkai sekitar waktu pada tangkapan layar. Beralih ke tampilan lama menampilkan 17 kotak sampel peti kemas tanpa dua crane.

Data awal di outlines.js memuat empat titik per bidang dalam piksel sumber. Tanda tanya menunjukkan batas yang belum pasti, S menandai sisi tanpa bukti atap terpisah. Hanya 45 bidang atap dengan dua ujung yang cukup jelas masuk hitungan awal. Ada 86 calon bidang yang perlu ditinjau dan 19 bidang samping. Keseluruhan 150 ID adalah penanda, bukan jumlah peti kemas. Bidang samping tidak ikut dihitung. Pilihan pengguna disimpan di peramban dan diekspor sebagai CSV. Nomor koreksi adalah ID lokal di foto ini.

Tampilan 3D memproyeksikan batas ke bidang atap bersama dan menambahkan ketebalan ilustratif. Bentuk terpotong tetap terpotong. Tidak ada dugaan peti kemas tambahan di bawah tumpukan. Gunakan tombol Fokus pilihan untuk kembali ke bukti visual. Model simulasi enam blok tetap terpisah di modul 3–5.

