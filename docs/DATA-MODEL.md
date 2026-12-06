# Model Data — Kas Keluarga

Rancangan ini konseptual: **belum ada database, migrasi, atau kode.** Tujuannya
mengunci bentuk data dan keputusan penting sebelum backend dipilih.

## Prinsip

- **Satu household, data dipakai bersama.** Semua tabel operasional membawa
  `household_id`; tidak ada data yang berdiri sendiri di luar household.
- **Uang selalu integer rupiah.** Tidak ada kolom desimal, float, atau tipe uang
  bawaan database. Nominal disimpan dalam satuan rupiah penuh.
- **Saldo dihitung, bukan disimpan.** Tidak ada kolom `balance` di `account`.
  Saldo adalah hasil agregasi transaksi, sehingga tidak bisa basi atau beda
  dengan riwayat.
- **Transfer bukan pemasukan/pengeluaran.** Transfer hanya memindahkan saldo
  antar `account` dan tidak masuk total income/expense.
- **Soft delete.** Penghapusan mengisi `deleted_at`; tidak ada hard delete dari
  aplikasi. Semua query wajib menyaring `deleted_at IS NULL`.
- **Riwayat tidak diubah diam-diam.** Koreksi transaksi mengubah baris yang sama
  dan menyimpan `updated_at`; audit trail penuh bisa ditambah nanti.

## Entitas

### `household`

Akar dari semua data. Satu baris mewakili satu keluarga.

| Kolom        | Tipe          | Catatan                                  |
| ------------ | ------------- | ---------------------------------------- |
| `id`         | UUID (PK)     | Rekomendasi UUID; backend belum dipilih  |
| `name`       | text          | Nama keluarga, mis. "Keluarga Budi"      |
| `currency`   | text          | Default `IDR`; satu mata uang untuk sekarang |
| `timezone`   | text          | Default `Asia/Jakarta` untuk tampilan tanggal |
| `created_at` | timestamptz   | UTC                                      |
| `updated_at` | timestamptz   | UTC                                      |
| `deleted_at` | timestamptz?  | Soft delete seluruh household            |

> Pengecualian: tabel `household` tidak punya kolom `household_id` karena ia
> adalah akarnya. Semua tabel lain wajib punya.

### `member`

Orang yang tergabung dalam household. Autentikasi belum diputuskan, jadi
`user_id` disiapkan tetapi belum diikat ke provider mana pun.

| Kolom        | Tipe         | Catatan                                       |
| ------------ | ------------ | --------------------------------------------- |
| `id`         | UUID (PK)    |                                               |
| `household_id` | UUID (FK)  | Wajib                                         |
| `name`       | text         | Nama tampilan, mis. "Budi" atau "Istri"       |
| `role`       | text         | `owner` atau `member`                         |
| `user_id`    | text?        | ID user dari auth nanti; null selama belum ada |
| `created_at` | timestamptz  |                                               |
| `updated_at` | timestamptz  |                                               |
| `deleted_at` | timestamptz? | Member nonaktif tidak menghapus transaksinya  |

### `account`

Dompet, rekening bank, atau e-wallet. Satu household bisa punya banyak account.

| Kolom        | Tipe         | Catatan                                        |
| ------------ | ------------ | ---------------------------------------------- |
| `id`         | UUID (PK)    |                                                |
| `household_id` | UUID (FK)  | Wajib                                          |
| `name`       | text         | Mis. "BCA", "Dompet tunai", "GoPay"            |
| `type`       | text         | `cash`, `bank`, `ewallet`, `other`             |
| `institution`| text?        | Nama bank/penyedia, opsional                   |
| `sort_order` | integer      | Urutan tampil; default 0                       |
| `created_at` | timestamptz  |                                                |
| `updated_at` | timestamptz  |                                                |
| `deleted_at` | timestamptz? | Arsip account = soft delete                    |

Tidak ada kolom saldo. Saldo awal dicatat sebagai transaksi `income` dengan
kategori "Saldo awal", bukan angka yang ditanam di account.

### `category`

Kategori pemasukan/pengeluaran. Transfer tidak punya kategori.

| Kolom        | Tipe         | Catatan                                       |
| ------------ | ------------ | --------------------------------------------- |
| `id`         | UUID (PK)    |                                               |
| `household_id` | UUID (FK)  | Wajib                                         |
| `name`       | text         | Mis. "Makan", "Gaji", "Listrik"               |
| `type`       | text         | `income` atau `expense`                       |
| `icon`       | text?        | Nama ikon lucide, bukan path file             |
| `color_token`| text?        | Nama token (`income`, `warning`, dst.), bukan hex |
| `sort_order` | integer      |                                               |
| `created_at` | timestamptz  |                                               |
| `updated_at` | timestamptz  |                                               |
| `deleted_at` | timestamptz? | Kategori dihapus tetap terbaca di transaksi lama |

### `transaction`

Satu baris = satu kejadian uang. Tipe menentukan kolom mana yang wajib.

| Kolom              | Tipe         | Catatan                                        |
| ------------------ | ------------ | ---------------------------------------------- |
| `id`               | UUID (PK)    |                                                |
| `household_id`     | UUID (FK)    | Wajib                                          |
| `type`             | text         | `income`, `expense`, atau `transfer`            |
| `account_id`       | UUID (FK)    | Account sumber; untuk income/expense = account terkait |
| `counter_account_id`| UUID (FK)?  | Tujuan transfer; wajib hanya untuk `transfer`   |
| `category_id`      | UUID (FK)?   | Wajib untuk income/expense; null untuk transfer |
| `amount`           | integer      | Rupiah penuh, selalu > 0                       |
| `occurred_at`      | timestamptz  | Kapan uang berpindah, bukan kapan diinput      |
| `note`             | text?        | Catatan bebas                                  |
| `created_by`       | UUID (FK)    | `member.id` pembuat transaksi                  |
| `created_at`       | timestamptz  |                                                |
| `updated_at`       | timestamptz  |                                                |
| `deleted_at`       | timestamptz? | Soft delete                                    |

Aturan yang harus dijaga (constraint database bila memungkinkan):

- `amount > 0`. Arah uang ditentukan oleh `type`, bukan tanda plus/minus.
- `income`/`expense`: `counter_account_id` null, `category_id` tidak null, dan
  `category.type` harus sama dengan `transaction.type`.
- `transfer`: `counter_account_id` tidak null dan berbeda dari `account_id`,
  `category_id` null.
- Kedua account pada transfer harus milik household yang sama. Semua relasi
  lintas tabel diverifikasi dengan `household_id`, bukan hanya `id`, agar data
  tidak bocor antar household.

Transfer disimpan sebagai **satu baris** dengan dua account (sumber dan tujuan).
"Dua sisi" dihitung saat saldo: `account_id` berkurang, `counter_account_id`
bertambah. Ini menghindari dua baris kembar yang bisa terhapus/teredit salah
satu dan merusak keseimbangan.

## Saldo

Saldo dihitung dari transaksi yang tidak dihapus:

```
balance(account) =
    sum(income   where account_id = account)
  - sum(expense  where account_id = account)
  - sum(transfer where account_id = account)
  + sum(transfer where counter_account_id = account)
```

Total income/expense household hanya menjumlahkan `type` yang sesuai dan
**tidak pernah** memasukkan transfer. Saldo household = jumlah saldo semua
account aktif.

Karena dihitung, saldo selalu konsisten dengan riwayat. Jika nanti lambat,
optimasi yang benar adalah materialized view/cache yang bisa dibangun ulang,
bukan kolom saldo manual.

## Relasi

```
household 1─n member
household 1─n account
household 1─n category
household 1─n transaction
member    1─n transaction (created_by)
account   1─n transaction (account_id, counter_account_id)
category  1─n transaction (category_id)
```

## Indeks dan konvensi

- `id` memakai UUID; jika backend mendukung, UUID v7 agar urut waktu.
- Semua timestamp disimpan UTC; tampilan memakai `household.timezone`.
- Indeks awal: `(household_id, occurred_at)`, `(account_id, occurred_at)`,
  `(household_id, deleted_at)` pada tabel besar.
- Kolom uang memakai integer 64-bit; validasi batas aman di aplikasi.
- Nama constraint dan tabel konsisten `snake_case`; tidak ada nama tabel berjamak
  campur aduk.

## Ruang untuk aset & utang (belum dibuat)

Modul ini direncanakan, **bukan bagian implementasi sekarang**. Saat diminta,
tambahkan tabel terpisah yang tetap mengikuti prinsip yang sama: `household_id`,
soft delete, dan uang integer rupiah.

- `asset`: barang bernilai (rumah, kendaraan, emas, investasi). Nilai adalah
  hasil penilaian pada waktu tertentu, bukan saldo yang diperbarui manual.
  Kemungkinan bentuk: `id`, `household_id`, `name`, `type`, `value`,
  `valued_at`, `note`, `deleted_at`.
- `debt`: utang/piutang dengan pihak lain. Pokok, sisa, dan jadwal pembayaran
  perlu dipisah agar tidak ada angka yang saling bertentangan. Pembayaran utang
  kemungkinan dicatat sebagai transaksi `expense` atau transfer ke account
  terkait, bukan kolom saldo yang diedit langsung.
- Jangan memakai tabel `transaction` untuk menampung aset. Aset bukan arus kas.

Bentuk finalnya menunggu jawaban pertanyaan di bawah.

## Pertanyaan yang perlu dijawab

1. **Auth:** pakai provider apa (email/password, Google, magic link)? Apakah
   `member` boleh ada tanpa akun login (mis. anak)?
2. **Kepemilikan account:** semua account milik bersama, atau ada account
   pribadi yang hanya terlihat pemiliknya?
3. **Izin:** apakah pasangan boleh mengedit/menghapus transaksi yang dibuat
   anggota lain, atau hanya pembuat/owner?
4. **Saldo awal:** setuju dicatat sebagai transaksi "Saldo awal", atau ingin
   input saldo awal terpisah saat membuat account?
5. **Kategori:** perlu kategori default bawaan? Boleh kategori custom per
   household? Perlukah subkategori?
6. **Waktu:** transaksi cukup tanggal, atau perlu jam? Backdate sejauh apa yang
   diizinkan?
7. **Transfer:** perlu biaya admin transfer (selisih nominal keluar vs masuk)?
   Jika ya, apakah dicatat sebagai expense terpisah?
8. **Berulang:** perlu transaksi berulang (gaji, sewa, cicilan)?
9. **Anggaran:** perlu fitur budget per kategori/bulan? Jika ya, masuk fase
   berikutnya, bukan model awal.
10. **Lampiran:** perlu unggah foto struk? Jika ya, penyimpanan file diputuskan
    bersama backend.
11. **Multi-currency:** benar-benar hanya IDR, atau perlu catat transaksi valas?
12. **Ekspor/backup:** format apa yang diinginkan (CSV, JSON), dan siapa yang
    boleh mengekspor?
13. **Audit:** perlu riwayat perubahan (siapa mengubah apa) atau cukup
    `updated_at`?
14. **Penghapusan household:** soft delete saja, atau perlu alur hapus permanen
    dengan konfirmasi?
