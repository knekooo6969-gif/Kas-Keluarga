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
  ring: "oklch(0.723 0.014 214.4)"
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
    fontSize: 28px
    fontWeight: 600
    lineHeight: 1.2
    letterSpacing: -0.01em
  headline:
    fontFamily: Roboto Variable
    fontSize: 22px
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
    fontSize: 32px
    fontWeight: 600
    lineHeight: 1.1
    fontFeature: "tnum"
rounded:
  sm: 0.27rem
  md: 0.36rem
  lg: 0.45rem
  xl: 0.63rem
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
    rounded: "{rounded.lg}"
    padding: "{spacing.md}"
  card:
    backgroundColor: "{colors.card}"
    textColor: "{colors.card-foreground}"
    rounded: "{rounded.lg}"
    padding: "{spacing.md}"
  input:
    backgroundColor: "{colors.background}"
    textColor: "{colors.foreground}"
    rounded: "{rounded.md}"
    height: 40px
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
    rounded: "{rounded.lg}"
    padding: "{spacing.md}"
  button-destructive:
    backgroundColor: "{colors.destructive}"
    textColor: "{colors.on-destructive}"
    rounded: "{rounded.lg}"
    padding: "{spacing.md}"
  text-muted:
    backgroundColor: "{colors.background}"
    textColor: "{colors.muted-foreground}"
    typography: "{typography.body-sm}"
  skeleton:
    backgroundColor: "{colors.muted}"
    rounded: "{rounded.md}"
  menu-item-active:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.accent-foreground}"
    rounded: "{rounded.md}"
    padding: "{spacing.sm}"
  popover:
    backgroundColor: "{colors.popover}"
    textColor: "{colors.popover-foreground}"
    rounded: "{rounded.lg}"
    padding: "{spacing.md}"
  input-border:
    backgroundColor: "{colors.input}"
    rounded: "{rounded.md}"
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

Mode gelap memakai varian lebih terang (`#4ADE80`, `#F87171`, `#FBBF24`,
`#94A3B8`) dengan latar soft yang lebih gelap. Semua warna diambil dari token,
tidak pernah ditulis langsung di komponen.

## Typography

Seluruh teks memakai **Roboto Variable**. Angka uang memakai **mono** sistem
dengan `tnum` agar kolom nominal sejajar dan mudah dipindai.

- **Headline:** 22–28px, semibold, untuk judul layar dan total utama.
- **Body:** 16px regular; 14px untuk keterangan sekunder.
- **Label:** 12px medium untuk badge, kategori, dan metadata.
- **Money:** mono 18px medium untuk nominal di daftar; 32px semibold untuk total.
- **Aturan:** nominal selalu rata kanan di daftar, tanpa singkatan seperti "rb" atau "jt".

## Layout

Layout **mobile-first satu kolom** dengan padding aman 16px. Lebar konten
dibatasi sekitar 640px di desktop dan dipusatkan. Skala spasi berbasis 4px:
4, 8, 16, 24, 32, 48.

Navigasi utama berada di bawah layar pada ponsel (jangkauan jempol) dan berubah
menjadi sidebar di layar lebar. Daftar transaksi adalah pola utama: satu baris
per transaksi, nominal di kanan, kategori dan tanggal di kiri. Formulir memakai
satu kolom penuh dengan tombol simpan yang selalu terlihat.

## Elevation & Depth

Kedalaman dibuat dengan **lapisan tonal dan garis tipis**, bukan bayangan
tebal. Kartu memakai `bg-card` di atas `bg-background` dengan `border` 1px.
Bayangan hanya untuk elemen mengambang seperti dialog, sheet, dan popover.
Jangan menumpuk bayangan pada konten yang bisa digulir.

## Shapes

Sudut membulat halus dengan radius dasar 0.45rem: `sm` 0.27rem, `md` 0.36rem,
`lg` 0.45rem, `xl` 0.63rem, dan `full` untuk badge serta avatar. Tombol, kartu,
input, dan baris transaksi memakai keluarga radius yang sama. Jangan mencampur
sudut tajam dan membulat dalam satu layar.

## Components

- **Buttons:** `Button` shadcn. Varian `default` untuk aksi utama, `outline` untuk aksi sekunder, `ghost` untuk aksi dalam baris. Satu aksi utama per layar.
- **Cards:** `Card` lengkap dengan header, content, dan footer. Dipakai untuk ringkasan saldo dan grup transaksi.
- **Inputs:** `Input`, `Select`, `Textarea` dengan label di atas. Nominal memakai input teks/angka dengan font mono.
- **Badges:** `Badge` untuk kategori dan status. Pemasukan memakai `badge-income`, pengeluaran `badge-expense`, transfer `badge-transfer`, peringatan `badge-warning`. Jangan membuat span berwarna sendiri.
- **Transaction row:** satu baris menampilkan deskripsi, tanggal, kategori, dan nominal rata kanan. Transfer ditandai ikon panah dan warna netral.
- **Empty states:** `Empty` shadcn, dengan satu kalimat jelas dan satu aksi.
- **Charts:** `Chart` shadcn hanya jika diminta; sumbu dan legenda memakai token, bukan warna chart acak.

## Do's and Don'ts

- Do pakai `formatRupiah` untuk semua tampilan nominal; jangan format manual di komponen.
- Do pakai font mono dan `tabular-nums` untuk angka uang.
- Do pakai warna income/expense/warning/neutral hanya sesuai maknanya.
- Do jaga kontras WCAG AA (4.5:1 untuk teks normal, 3:1 untuk teks besar).
- Do uji di lebar 360px sebelum desktop.
- Don't memakai warna mentah seperti `text-green-600` atau `bg-red-50`.
- Don't memakai warna keuangan sebagai dekorasi, ilustrasi, atau aksen merek.
- Don't menampilkan nominal dengan desimal, singkatan, atau pemisah yang tidak konsisten.
- Don't menaruh lebih dari satu aksi utama dalam satu layar.
- Don't memakai bayangan tebal atau gradien untuk menyampaikan hierarki.
