# Ramon

Photobooth berbasis browser dengan Next.js 15, React 19, TypeScript, dan Tailwind CSS 4. Pilih layout, gunakan kamera atau unggah foto, tambahkan bingkai, filter, stiker, dan caption, lalu simpan PNG, JPG, PDF, atau WebP jika browser mendukung encoding-nya.

UI lavender dengan layout yang menyesuaikan perangkat: kamera portrait di HP, area kerja berdampingan di tablet/desktop, serta kontrol warna native. Rincian ada di [catatan desain UI](docs/UI-REDESIGN.md).

Editor menyediakan 25 layout, 8 gaya bingkai, 24 pilihan warna dan warna bebas, 7 pilihan pola termasuk polos, 12 filter dengan penyesuaian foto, caption, serta 84 stiker lokal (Nailong, Stitch/Angel, Twemoji, dan ilustrasi Natal). Stiker bisa digeser, diputar, dibalik, diubah ukurannya, diduplikasi, diatur urutan layer-nya, atau diunggah sendiri. Lihat [catatan kustomisasi](docs/CUSTOMIZATION.md); kredit tersedia di halaman `/sticker-credits`.

## Nuansa Natal

Banner dan salju aktif dari 1 Desember 2026 sampai 5 Januari 2027, berdasarkan waktu Jakarta. Untuk mematikannya lebih awal, ubah `christmasSeason.enabled` menjadi `false` di `src/lib/seasonal.ts`, lalu deploy. Jadwal diperiksa di browser, sehingga berakhir otomatis tanpa build baru. Salju lebih ramai (60 partikel desktop, 40 mobile), bisa dimatikan pengguna, mengikuti reduced motion, dan tidak tampil di area kamera/editor. Topi logo, lampu, ornamen gantung, dan Santa melintas memberi suasana Natal; tombol Animation menjeda gerakan dan menyimpan preferensinya.

Sepuluh frame Natal dan 24 stiker Natal tersedia di editor biasa maupun Together, memakai alur sinkronisasi dan ekspor yang sama. Koleksi ini tetap tersedia setelah dekorasi situs berakhir agar draft dan room lama tetap bisa dibuka dan diedit.

## Menjalankan

Mode dua orang tersedia di `/together`. Room memakai Supabase, preview kamera lokal, satu foto per slot tanpa urutan giliran, dan editor kolaboratif dengan sinkronisasi otomatis melalui Realtime. Setiap foto bisa dihapus, diganti, dipindah, serta di-undo/redo per peserta. Kamera memakai kontrol yang sama dengan mode biasa, termasuk depan/belakang, lensa yang tersedia, wide view, timer, dan filter. Link undangan langsung membuka alur Join. Konfigurasi project, hosting, serta job pembersihan foto dijelaskan di [panduan room](docs/ROOMS.md).

Gunakan Node.js 22 LTS atau versi LTS yang lebih baru dan npm.

```sh
npm ci
npm run dev
```

Buka `http://localhost:3000/photobooth`. Kamera membutuhkan HTTPS pada hosting atau localhost saat pengembangan. Tidak ada environment variable atau backend yang wajib disiapkan. Font dan stiker disimpan lokal; build tidak perlu menghubungi Google Fonts atau sumber stiker.

```sh
npm run build
npm start
```

Di Windows PowerShell yang memblokir skrip `.ps1`, gunakan `npm.cmd` dan `npx.cmd`.

## Pemeriksaan

```sh
npm run lint
npm run typecheck
npm test
npx playwright install chromium webkit
npm run build
npm run test:e2e
npm audit --omit=dev
```

Browser test menjalankan build produksi di `http://127.0.0.1:3100`. Jangan menjalankannya bersamaan dengan build lain pada folder `.next` yang sama. Chromium memakai kamera sintetis; WebKit menggunakan profil iPad mobile dan desktop. Hasil tes ada di `test-results/` dan trace disimpan untuk tes yang gagal.

## Pengelolaan foto dan ekspor

- Foto diproses di browser; kode aplikasi tidak mengunggahnya ke server.
- Satu sesi React menyimpan layout, foto, dan seluruh desain dengan undo/redo hingga 30 langkah. Pindah tab mempertahankan pengaturan; mengganti layout mengosongkan foto dan mempertahankan desain. Mode biasa menyimpan draft terbaru ke IndexedDB pada browser yang sama; draft dapat dilanjutkan setelah refresh. Riwayat undo/redo tidak ikut dipulihkan.
- Foto dinormalisasi ke JPEG kualitas 0.92, sisi terpanjang maksimal 1920 piksel. Foto besar tidak disimpan sebagai base64 di `localStorage`.
- HEIC dicoba melalui decoder native terlebih dahulu; `heic2any` dimuat hanya sebagai fallback.
- Ekspor mengikuti ukuran/crop preview dan dibatasi 4 juta piksel dengan sisi maksimal 4096. PNG/JPG disiapkan sebelum tombol simpan aktif, sehingga native Share dapat dipanggil langsung dari klik.
- iOS/iPadOS menggunakan file sharing jika tersedia; browser lain atau perangkat tanpa dukungan file sharing menggunakan download biasa.
- PDF memakai hasil render JPG pada satu halaman A4, dengan orientasi otomatis dan proporsi desain dipertahankan. WebP mempertahankan transparansi PNG dan hanya ditampilkan setelah encoder browser menghasilkan MIME WebP yang benar. Kedua format disiapkan terpisah sehingga PNG/JPG tetap dapat disimpan saat format tambahan diproses.
- Batal dari native Share tidak memicu download tambahan. Gambar yang gagal diproses tidak diganti file kosong.

Lihat [audit refactor](docs/REFACTOR-AUDIT.md) untuk temuan, arsitektur, riwayat bug, dan checklist pengujian iPad fisik.
