# Urbania

[**Mainkan URBANIA di browser**](https://urbania-kappa-six.vercel.app/)

Geser pulau dengan satu jari dan cubit layar untuk memperbesar. Progres tersimpan di browser yang kamu pakai.

Bangun kota di pulau isometrik 9 × 9. Pilih alat di bawah, lalu ketuk lahan rumput atau pepohonan. Hubungkan perumahan dan pertokoan ke balai kota dengan jalan. Tekan angka di atas untuk melihat kapasitas, lalu lintas, dan pendapatan. Misi memberi bonus sekali per pencapaian.

## Menjalankan

Gunakan Node.js 22.12+ dan jalankan `npm ci`, lalu `npm run dev`. Produksi memakai `npm run build` dan folder `dist`. Buka `/?fps` untuk menampilkan laju gambar pada judul tab.

## Teknis

Proyeksi isometrik memakai Canvas 2D dan geometri 3D prosedural. Pulau statis disimpan dalam kanvas terpisah. Animasi air, awan, kapal, dan mobil ditargetkan 30 fps. Tersedia mode animasi ringan dan dukungan prefers-reduced-motion.

Simulasi memakai aturan permainan sederhana. Kemacetan bergantung pada populasi dan jumlah jalan yang terhubung. Mobil merupakan ilustrasi lalu lintas di jalur lingkar awal. Waktu berhenti saat tab tidak aktif atau dialog terbuka. Progres lokal memakai localStorage di browser dan alamat yang sama.

