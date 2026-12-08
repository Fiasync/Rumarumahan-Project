# Rumarumahan

Simulator ukuran dan tata letak furnitur untuk memeriksa apakah sebuah perabot benar-benar muat di ruangan, lewat denah 2D dan lewat kamera AR. Proyek Tugas Besar Sistem Multimedia (CBK2CAB3).

## Latar masalah

Pembeli furnitur sering salah memperkirakan apakah barang akan muat. Aplikasi belanja AR seperti IKEA Place juga masih bisa salah skala atau salah menempatkan objek. RoomFit membantu mengecek ukuran secara terukur dan membandingkan hasil AR dengan ukuran asli.

## Fitur

**Denah 2D (`planner.html`)**
- Input ukuran ruangan (lebar, panjang, tinggi plafon, lebar pintu) dalam cm.
- Furnitur contoh atau ukuran sendiri, bisa digeser dan diputar 90 derajat di denah.
- Pengecekan otomatis: keluar ruangan, lebih tinggi dari plafon, bertabrakan, dan tidak bisa lewat pintu (tinggi pintu diasumsikan 200 cm).
- Simulasi galat skala AR (-15% sampai +15%) untuk melihat efeknya pada hasil muat atau tidak.

**AR kamera (`ar.html`)**
- Model 3D dibuat di browser sesuai ukuran input (skala 1:1), atau unggah file `.glb` sendiri.
- Tampil di ruangan lewat kamera HP (WebXR di Android Chrome, Quick Look di iPhone Safari).
- Opsi mengunci atau mengizinkan perubahan ukuran saat AR.
- Kalkulator uji akurasi: bandingkan ukuran asli (meteran) dengan ukuran di AR.

## Struktur repo

```
roomfit/
├── index.html          Beranda (menu ke dua halaman)
├── planner.html        Halaman denah 2D
├── ar.html             Halaman AR kamera
├── css/
│   ├── style.css       Gaya beranda dan denah 2D (termasuk mode gelap)
│   └── ar.css          Gaya halaman AR (desain Spatial Studio)
├── js/
│   ├── utils.js        Pembantu kecil ($ = getElementById)
│   ├── presets.js      Daftar furnitur contoh
│   ├── planner.js      Logika denah 2D (muat, tabrakan, pintu, galat AR)
│   ├── glb-builder.js  Pembuat model 3D (GLB) dari balok
│   └── ar.js           Logika halaman AR (pratinjau, unggah .glb, uji akurasi, interaksi UI)
├── README.md
└── .gitignore
```

## Teknologi

- HTML, CSS, dan JavaScript biasa, tanpa framework dan tanpa proses build.
- [`<model-viewer>`](https://modelviewer.dev/) 3.5.0 (Google) dimuat dari CDN jsDelivr untuk tampilan 3D dan AR.
- Model 3D disusun langsung sebagai berkas glTF 2.0 biner (GLB) di browser, lalu dipakai lewat Blob URL.

## Batasan yang diketahui

- Mode AR membutuhkan HP yang mendukung ARCore (Android) atau iPhone, serta izin kamera. Belum diuji di semua perangkat.
- Mode `scene-viewer` Android tidak dipakai karena membutuhkan URL publik untuk berkas model, sedangkan model dibuat di browser.
- Gerakan AR ditentukan oleh `model-viewer`: satu jari menggeser, dua jari memutar, cubit untuk memperbesar atau memperkecil.
- Jika ukuran diubah saat AR, hasilnya tidak lagi 1:1. Matikan opsi ubah ukuran saat melakukan uji akurasi.
- Tombol "Skalakan model" untuk file unggahan mengatur skala per sumbu sehingga bentuk bisa melar. Belum dipastikan skalanya terbawa ke mode AR.
- Bentuk model bawaan sederhana (dari balok).
- Hanya file `.glb` yang didukung, bukan `.gltf` dengan berkas tekstur terpisah.

