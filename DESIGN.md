---
version: alpha
name: Kas Keluarga
description: Sistem desain aplikasi keuangan keluarga, mobile-first, dengan angka uang sebagai fokus.
colors:
  background: "oklch(1 0 0)"
  foreground: "oklch(0.148 0.004 228.8)"
  card: "oklch(1 0 0)"
  card-foreground: "oklch(0.148 0.004 228.8)"
  popover: "oklch(1 0 0)"
  popover-foreground: "oklch(0.148 0.004 228.8)"
  primary: "oklch(0.5 0.134 242.749)"
  primary-foreground: "oklch(0.977 0.013 236.62)"
  secondary: "oklch(0.967 0.001 286.375)"
  secondary-foreground: "oklch(0.21 0.006 285.885)"
  muted: "oklch(0.963 0.002 197.1)"
  muted-foreground: "oklch(0.56 0.021 213.5)"
  accent: "oklch(0.963 0.002 197.1)"
  accent-foreground: "oklch(0.218 0.008 223.9)"
  destructive: "oklch(0.577 0.245 27.325)"
  on-destructive: "#FFFFFF"
  border: "oklch(0.925 0.005 214.3)"
  input: "oklch(0.925 0.005 214.3)"
  ring: "oklch(0.62 0.014 214.4)"
  chart-1: "oklch(0.828 0.111 230.318)"
  chart-2: "oklch(0.685 0.169 237.323)"
  chart-3: "oklch(0.588 0.158 241.966)"
  chart-4: "oklch(0.5 0.134 242.749)"
  chart-5: "oklch(0.443 0.11 240.79)"
  income: "#15803D"
  income-soft: "#DCFCE7"
  expense: "#B91C1C"
  expense-soft: "#FEE2E2"
  warning: "#B45309"
  warning-soft: "#FEF3C7"
  neutral: "#475569"
  neutral-soft: "#E2E8F0"
typography:
  headline-lg:
    fontFamily: Roboto Variable
    fontSize: 30px
    fontWeight: 600
    lineHeight: 1.2
    letterSpacing: -0.01em
  headline:
    fontFamily: Roboto Variable
    fontSize: 24px
    fontWeight: 600
    lineHeight: 1.3
  body:
    fontFamily: Roboto Variable
    fontSize: 16px
    fontWeight: 400
    lineHeight: 1.5
  body-sm:
    fontFamily: Roboto Variable
    fontSize: 14px
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: Roboto Variable
    fontSize: 12px
    fontWeight: 500
    lineHeight: 1.4
    letterSpacing: 0.01em
  money:
    fontFamily: ui-monospace
    fontSize: 18px
    fontWeight: 500
    lineHeight: 1.2
    fontFeature: "tnum"
  money-lg:
    fontFamily: ui-monospace
    fontSize: 30px
    fontWeight: 600
    lineHeight: 1.1
    fontFeature: "tnum"
rounded:
  sm: 0.27rem
  md: 0.36rem
  lg: 0.45rem
  xl: 0.63rem
  2xl: 0.81rem
  surface: 1.17rem
  full: 9999px
spacing:
  base: 4px
  xs: 4px
  sm: 8px
  md: 16px
  lg: 24px
  xl: 32px
  2xl: 48px
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.primary-foreground}"
    rounded: "{rounded.2xl}"
    padding: "{spacing.md}"
  card:
    backgroundColor: "{colors.card}"
    textColor: "{colors.card-foreground}"
    rounded: "{rounded.surface}"
    padding: "{spacing.md}"
  input:
    backgroundColor: "{colors.background}"
    textColor: "{colors.foreground}"
    rounded: "{rounded.2xl}"
    height: 44px
  badge-income:
    backgroundColor: "{colors.income-soft}"
    textColor: "{colors.income}"
    rounded: "{rounded.full}"
    typography: "{typography.label}"
  badge-expense:
    backgroundColor: "{colors.expense-soft}"
    textColor: "{colors.expense}"
    rounded: "{rounded.full}"
    typography: "{typography.label}"
  badge-warning:
    backgroundColor: "{colors.warning-soft}"
    textColor: "{colors.warning}"
    rounded: "{rounded.full}"
    typography: "{typography.label}"
  badge-transfer:
    backgroundColor: "{colors.neutral-soft}"
    textColor: "{colors.neutral}"
    rounded: "{rounded.full}"
    typography: "{typography.label}"
  money-amount:
    textColor: "{colors.foreground}"
    typography: "{typography.money-lg}"
  transaction-row:
    backgroundColor: "{colors.card}"
    textColor: "{colors.card-foreground}"
    padding: "{spacing.md}"
    rounded: "{rounded.lg}"
  button-secondary:
    backgroundColor: "{colors.secondary}"
    textColor: "{colors.secondary-foreground}"
    rounded: "{rounded.2xl}"
    padding: "{spacing.md}"
  button-destructive:
    backgroundColor: "{colors.destructive}"
    textColor: "{colors.on-destructive}"
    rounded: "{rounded.2xl}"
    padding: "{spacing.md}"
  text-muted:
    backgroundColor: "{colors.background}"
    textColor: "{colors.muted-foreground}"
    typography: "{typography.body-sm}"
  skeleton:
    backgroundColor: "{colors.muted}"
    rounded: "{rounded.xl}"
  menu-item-active:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.accent-foreground}"
    rounded: "{rounded.lg}"
    padding: "{spacing.sm}"
  popover:
    backgroundColor: "{colors.popover}"
    textColor: "{colors.popover-foreground}"
    rounded: "{rounded.surface}"
    padding: "{spacing.md}"
  input-border:
    backgroundColor: "{colors.input}"
    rounded: "{rounded.2xl}"
  focus-ring:
    backgroundColor: "{colors.ring}"
    rounded: "{rounded.full}"
  separator:
    backgroundColor: "{colors.border}"
  chart-1:
    backgroundColor: "{colors.chart-1}"
  chart-2:
    backgroundColor: "{colors.chart-2}"
  chart-3:
    backgroundColor: "{colors.chart-3}"
  chart-4:
    backgroundColor: "{colors.chart-4}"
  chart-5:
    backgroundColor: "{colors.chart-5}"
---

# Kas Keluarga

## Overview

Kas Keluarga adalah aplikasi pencatatan keuangan keluarga untuk dipakai berdua
oleh pasangan. Suasananya tenang, jujur, dan tidak menghakimi: pengguna membuka
aplikasi sebentar untuk mencatat atau mengecek uang, lalu kembali ke hidupnya.

Desainnya **mobile-first** dan berorientasi angka. Satu layar menampilkan satu
tugas utama, tanpa dasbor penuh sesak. Angka uang adalah bintang: besar, rata,
mudah dibandingkan. Warna dipakai untuk memberi makna (masuk, keluar, transfer,
peringatan), bukan untuk dekorasi.

Prinsip utama:

- **Mobile-first.** Rancang untuk layar 360px lebih dulu; desktop hanya melebarkan.
- **Angka uang fokus.** Nominal memakai font mono dengan `tabular-nums` agar digit sejajar.
- **Warna = makna.** Hijau uang masuk, merah uang keluar, slate untuk transfer, amber untuk peringatan.
- **Tenang dan jelas.** Ruang kosong cukup, kontras tinggi, tanpa animasi berlebihan.

## Dial & motif

`Dial: ENERGY 1 / RHYTHM 1 / MOTION 1`. Tenang, satu tugas per layar, gerak
hanya sebagai umpan balik.

- **Motif identitas:** angka uang sebagai fokus. Satu angka besar per layar,
  mono dengan `tabular-nums`, elemen lain meredup ke sekitarnya.
- **Satu aksen:** primary biru hanya untuk aksi utama dan penanda aktif, tidak
  untuk dekorasi.
- **Satu titik fokus per layar:** total saldo atau tombol simpan, bukan keduanya
  berebut perhatian.
- **Ruang sebagai struktur:** jarak memisahkan kelompok, bukan sisa tata letak.
- **Gerak:** transisi hover/focus dan masuknya dialog atau sheet saja, tanpa
  animasi berulang.

## Colors

Palet dasar berasal dari preset shadcn `base-rhea` dengan base color `mist`:
latar netral putih, teks hampir hitam, dan biru tenang sebagai warna aksi utama.
Warna keuangan ditambahkan sebagai token semantik terpisah dan tidak boleh
dipakai untuk dekorasi.

- **Primary (oklch(0.5 0.134 242.749)):** biru tenang untuk aksi utama dan tautan.
- **Income (#15803D):** hijau tua untuk pemasukan dan saldo positif.
- **Expense (#B91C1C):** merah tua untuk pengeluaran dan saldo negatif.
- **Warning (#B45309):** amber tua untuk anggaran hampir habis dan hal yang perlu dicek.
- **Neutral (#475569):** slate untuk transfer antar akun, karena transfer bukan pemasukan maupun pengeluaran.
- **Soft variants:** `income-soft`, `expense-soft`, `warning-soft`, dan `neutral-soft` hanya untuk latar badge atau baris status, selalu dipasangkan dengan warna teks solid yang sama.
- **Destructive:** token merah khusus untuk aksi merusak data dan pesan error, bukan untuk nominal. Gunakan `destructive` untuk tombol hapus/arsip dan kotak error, dan jangan gunakan `expense` untuk keduanya. Sebaliknya, `expense` hanya untuk angka uang keluar.

Mode gelap memakai varian lebih terang (`#4ADE80`, `#F87171`, `#FBBF24`,
`#94A3B8`) dengan latar soft yang lebih gelap. Semua warna diambil dari token,
tidak pernah ditulis langsung di komponen.

## Typography

Seluruh teks memakai **Roboto Variable**. Angka uang memakai **mono** sistem
dengan `tabular-nums` agar kolom nominal sejajar dan mudah dipindai.

| Token | Kelas Tailwind | px | Dipakai untuk |
|---|---|---|---|
| `label` | `text-xs` | 12 | badge, kategori, metadata, helper |
| `body-sm` | `text-sm` | 14 | keterangan sekunder, isi baris |
| `body` | `text-base` | 16 | teks isi dan form |
| `money` | `text-lg font-mono tabular-nums` | 18 | nominal di daftar |
| `headline` | `text-xl` atau `text-2xl` | 20/24 | judul layar dan sub-bagian |
| `money-lg` | `text-3xl sm:text-4xl font-mono tabular-nums` | 30/36 | total utama |

- **Aturan:** nominal selalu rata kanan di daftar, tanpa singkatan seperti "rb" atau "jt".
- Jangan memakai ukuran di luar tabel ini; kalau butuh ukuran baru, tambahkan ke
  tabel dulu supaya tidak ada ukuran liar.

## Layout

Layout **mobile-first satu kolom** dengan padding aman 16px. Lebar konten
dibatasi sekitar 640px di desktop dan dipusatkan. Skala spasi berbasis 4px:
4, 8, 16, 24, 32, 48.

Navigasi utama berada di bawah layar pada ponsel (jangkauan jempol) dan berubah
menjadi sidebar di layar lebar. Daftar transaksi adalah pola utama: satu baris
per transaksi, nominal di kanan, kategori dan tanggal di kiri. Formulir memakai
satu kolom penuh dengan tombol simpan yang selalu terlihat.

Breakpoint mengikuti Tailwind: `sm` 640px, `md` 768px, `lg` 1024px. Peralihan
navigasi bawah ke sidebar terjadi di `md`.

## Tap targets

Ukuran target sentuh ditentukan oleh biaya salah tekan, bukan seberapa sering
tombol dipakai.

- **44px minimum** untuk aksi utama, aksi destruktif (hapus atau arsipkan data),
  input, select, textarea, dan navigasi utama.
- **36px minimum** untuk kontrol sekunder yang tidak destruktif dan berjarak,
  seperti stepper bulan, ikon edit, dan tab filter.
- **24px adalah lantai absolut** untuk semua kontrol interaktif, mengikuti
  WCAG 2.2 AA (SC 2.5.8). Tidak ada target klik di bawah 24px.

Tombol yang jarang dipakai tetapi merusak data tetap besar, karena salah tekan
di sana paling mahal. Jangan mengecilkan target hanya untuk merapatkan tata
letak. Kebijakan ini lebih longgar daripada Apple HIG dan lebih ketat daripada
WCAG AA; ini keputusan sadar, bukan kelalaian.

## Elevation & Depth

Kedalaman dibuat dengan **lapisan tonal dan garis tipis**, bukan bayangan
tebal. Kartu memakai `bg-card` di atas `bg-background` dengan `border` 1px.
Bayangan hanya untuk elemen mengambang seperti dialog, sheet, dan popover.
Jangan menumpuk bayangan pada konten yang bisa digulir.

## Shapes

Semua radius berasal dari satu skala (`--radius` 0.45rem dikali faktor): `sm`
0.27rem, `md` 0.36rem, `lg` 0.45rem, `xl` 0.63rem, `2xl` 0.81rem, dan `full`
untuk badge serta avatar. Yang berbeda adalah peran, bukan bahasa:

- **Kontrol** (`Button`, `Input`, `Select`, `Textarea`): `rounded-2xl` (0.81rem).
- **Permukaan** (`Card`, `Dialog`, `Sheet`, `Popover`): radius preset
  `min(--radius-4xl, 24px)`, jangan ditimpa per komponen.
- **Baris, kotak inline, highlight**: `rounded-lg` (0.45rem).
- **Skeleton**: `rounded-xl` (0.63rem).
- **Badge dan avatar**: `rounded-full`.

Jangan menulis nilai radius langsung dalam px, dan jangan menambah langkah baru
di luar skala ini.

## Ikon

Ikon dipakai untuk mempercepat pemindaian, bukan hiasan.

- Sumber tunggal: `lucide-react`. Jangan mencampur set ikon lain.
- Ukuran `size-4` (16px) untuk inline dan tombol; `size-5` hanya untuk penanda
  navigasi bila perlu.
- Ikon yang berpasangan dengan teks selalu `aria-hidden="true"`; tombol ikon
  tanpa teks wajib punya `aria-label`.
- Panah hanya untuk arah transfer (makna nyata), bukan untuk semua tombol.
- Hindari ikon generik tanpa makna (sparkle, magic, rocket).

## Motion

`MOTION 1`: gerak dipakai untuk umpan balik, bukan pertunjukan.

- Transisi `150-200ms` untuk hover, focus, dan perubahan warna.
- Dialog dan sheet boleh masuk/keluar dengan fade dan skala kecil; tidak ada
  animasi berulang, parallax, atau elemen yang bergerak tanpa interaksi.
- `prefers-reduced-motion: reduce` mematikan animasi dan transisi (sudah ada di
  `global.css`).
- Satu elemen bergerak per aksi; jangan menumpuk beberapa animasi sekaligus.

## Components

- **Buttons:** `Button` shadcn. Varian `default` untuk aksi utama, `outline` untuk aksi sekunder, `ghost` untuk aksi dalam baris. Satu aksi utama per layar.
- **Cards:** `Card` lengkap dengan header, content, dan footer. Dipakai untuk ringkasan saldo dan grup transaksi.
- **Inputs:** `Input`, `Select`, `Textarea` dengan label di atas. Nominal memakai input teks/angka dengan font mono.
- **Badges:** `Badge` untuk kategori dan status. Pemasukan memakai `badge-income`, pengeluaran `badge-expense`, transfer `badge-transfer`, peringatan `badge-warning`. Jangan membuat span berwarna sendiri.
- **Transaction row:** satu baris menampilkan deskripsi, tanggal, kategori, dan nominal rata kanan. Transfer ditandai ikon panah dan warna netral.
- **Empty states:** `Empty` shadcn, dengan satu kalimat jelas dan satu aksi.
- **Charts:** `Chart` shadcn hanya jika diminta; sumbu dan legenda memakai token, bukan warna chart acak.

## States

Setiap layar yang menampilkan data punya empat keadaan, dan tidak ada yang boleh
diwakili teks kosong seperti "No data".

- **Loading:** `Skeleton` yang meniru bentuk konten aslinya, bukan spinner. Pakai
  `rounded-xl` dan tinggi yang mendekati isi nyata (mis. total 36, ringkasan 28,
  daftar 64).
- **Empty:** `Empty` shadcn, satu kalimat sebab dan satu aksi yang mengisi layar.
  Contoh: "Belum ada akun. Tambah akun pertama." Bukan "Tidak ada data".
- **Error:** sebut apa yang gagal dan beri tombol coba lagi (`RefreshCw`). Error
  form tampil inline di bawah field, bukan lewat toast. Kotak error memakai border
  `destructive/30` dan teks `destructive` di atas `background`, tanpa latar tint,
  supaya kontras tetap di atas 4.5:1.
- **Sukses:** toast sonner satu baris, `position="top-center"`, tanpa detail
  berlebihan. Contoh: "Akun baru ditambahkan".

## Form

- Satu kolom penuh; label di atas field, bukan placeholder sebagai label.
- Setiap field memakai `Label` dengan `htmlFor` dan input dengan `id` yang sama.
- Input uang: `inputMode="numeric"`, hanya digit bulat, tanpa titik atau desimal
  saat mengetik, font mono `tabular-nums`, tinggi minimal 44px. Helper text
  menjelaskan format, mis. "Angka bulat rupiah tanpa titik atau desimal."
- Error validasi tampil inline tepat di bawah field, satu kalimat, memakai
  `text-destructive`. Error field tidak lewat toast.
- Satu aksi utama per layar; tombol simpan selalu terlihat. Saat submit, nonaktifkan
  tombol dan tampilkan status proses.

## Navigasi

- Tiga tujuan tetap: Beranda, Akun, Pengaturan. Jangan menambah item sebelum
  layarnya ada.
- Mobile: navigasi bawah `min-h-12` (48px), jangkauan jempol, `aria-current="page"`
  pada item aktif.
- Desktop (`md` ke atas): sidebar `w-64` (256px).
- Status aktif memakai warna **dan** berat atau latar, tidak pernah warna saja.
- Item tanpa teks wajib punya `aria-label`; item dengan teks memakai ikon
  `aria-hidden="true"`.

## Aksi destruktif

- Penghapusan adalah **soft delete atau arsip**, tidak pernah hapus permanen di
  MVP. Data lama tetap tersimpan.
- Konfirmasi tampil **inline** di dalam dialog atau sheet, bukan modal terpisah.
- Kalimat konfirmasi menyebut konsekuensinya, mis. "Riwayat transaksi lama tetap
  tersimpan."
- Tombol destruktif memakai `variant="destructive"`, sejajar dengan "Batal", dan
  memenuhi target sentuh 44px.
- Setelah berhasil, tampilkan toast sukses.

## Format

- **Uang:** hanya lewat `formatRupiah` (locale `id-ID`, integer, negatif `-Rp`).
  Tidak ada desimal, singkatan, atau pemisah buatan sendiri.
- **Tanggal:** hanya lewat `formatTanggalIndo` ("7 Des 2026"), dan
  `monthTitleFormatter` untuk judul bulan ("Desember 2026").
- Jangan memanggil `toLocaleString` atau menyusun format manual di komponen.
- Nominal rata kanan dengan `tabular-nums`; transfer memakai warna netral.

## Copy

Suara: tenang, jujur, tidak menghakimi. Kalimat pendek, tanpa drama.

- Sentence case, bukan Title Case. Tanpa tanda seru.
- Sapaan memakai "Anda", konsisten di seluruh aplikasi.
- Tombol = kata kerja + objek: "Simpan transaksi", "Tambah akun", bukan "OK"
  atau "Submit".
- Empty state menyebut sebab dan aksi tanpa menyalahkan pengguna: "Belum ada
  transaksi bulan ini", bukan "Kamu belum mencatat apa pun".
- Error menyebut apa yang gagal dan langkah berikutnya, tanpa kode internal.
- Uang dan tanggal mengikuti aturan di bagian Format.

## Aksesibilitas

- Fokus terlihat di semua kontrol (`focus-visible` ring dari token `ring`).
  Jangan mematikan outline tanpa pengganti yang lebih jelas.
- Semua kontrol terjangkau keyboard; dialog dan sheet ditutup dengan Escape.
- Tombol ikon punya `aria-label`; ikon dekoratif `aria-hidden="true"`.
- Gambar punya `alt`; gambar dekoratif `alt=""`.
- Kontras teks minimal WCAG AA: 4.5:1 normal dan 3:1 besar; indikator fokus
  minimal 3:1 terhadap sekitarnya.
- Hormati `prefers-reduced-motion`.
- `lang="id"`, satu `h1` per layar, heading tidak melompat.

## Do's and Don'ts

- Do pakai `formatRupiah` untuk semua tampilan nominal; jangan format manual di komponen.
- Do pakai font mono dan `tabular-nums` untuk angka uang.
- Do pakai warna income/expense/warning/neutral hanya sesuai maknanya.
- Do pisahkan makna merah: `expense` untuk nominal keluar, `destructive` untuk
  aksi merusak data dan pesan error.
- Do jaga kontras WCAG AA (4.5:1 untuk teks normal, 3:1 untuk teks besar).
- Do uji di lebar 360px sebelum desktop.
- Do patuhi ukuran target sentuh: 44px untuk aksi utama dan destruktif, minimal
  36px untuk kontrol sekunder, tidak pernah di bawah 24px.
- Don't memakai warna mentah seperti `text-green-600` atau `bg-red-50`.
- Don't memakai warna keuangan sebagai dekorasi, ilustrasi, atau aksen merek.
- Don't memakai `expense` untuk pesan error atau tombol hapus.
- Don't menampilkan nominal dengan desimal, singkatan, atau pemisah yang tidak konsisten.
- Don't menaruh lebih dari satu aksi utama dalam satu layar.
- Don't mengecilkan tombol destruktif hanya karena jarang dipakai.
- Don't memakai bayangan tebal atau gradien untuk menyampaikan hierarki.
