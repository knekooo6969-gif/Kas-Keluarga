# Model Data — Kas Keluarga

Rancangan ini konseptual: **belum ada database, migrasi, atau kode.** Tujuannya
mengunci bentuk data dan keputusan penting sebelum backend dipilih.

## Prinsip

- **Satu household, data dipakai bersama.** Semua tabel operasional membawa
  `household_id`; tidak ada data yang berdiri sendiri di luar household.
- **IDR saja.** Tidak ada kolom mata uang dan tidak ada konversi. Semua nominal
  dalam rupiah.
- **Uang selalu integer rupiah.** Tidak ada kolom desimal, float, atau tipe uang
  bawaan database.
- **Saldo dihitung.** Tidak ada kolom `balance`. Saldo = `opening_balance`
  account + agregasi transaksi, sehingga tidak bisa basi atau beda dengan riwayat.
- **Transfer bukan pemasukan/pengeluaran.** Transfer hanya memindahkan saldo
  antar `account` dan tidak masuk total income/expense.
- **Soft delete.** Penghapusan mengisi `deleted_at`; tidak ada hard delete dari
  aplikasi. Semua query wajib menyaring `deleted_at IS NULL`.
- **Semua anggota setara.** Anggota mana pun boleh menambah, mengedit, dan
  menghapus (soft) data. `updated_by` mencatat siapa yang terakhir mengubah.

## Ringkasan keputusan

| #  | Topik                | Keputusan                                                        | Status |
| -- | -------------------- | ---------------------------------------------------------------- | ------ |
| 1  | Auth                 | Email/password nanti; `member.user_id` nullable, tidak dipakai di MVP | Tunda  |
| 2  | Kepemilikan account  | Semua account milik bersama; akun pribadi nanti lewat kolom visibilitas | Skema  |
| 3  | Izin                 | Semua anggota boleh edit/hapus; catat `updated_by`               | Skema  |
| 4  | Saldo awal           | Kolom `opening_balance` di `account`, bukan transaksi            | Skema  |
| 5  | Kategori             | Set bawaan yang bisa diedit/ditambah per household; tanpa subkategori | Skema  |
| 6  | Waktu                | Tanggal saja (`occurred_on`); urutan dalam hari pakai `created_at`; backdate bebas | Skema  |
| 7  | Biaya admin transfer | Tanpa kolom khusus; biaya dicatat sebagai `expense` terpisah      | Skema  |
| 8  | Transaksi berulang   | Fase 2, input manual dulu                                        | Tunda  |
| 9  | Anggaran             | Fase 3, tabel baru; skema sekarang tidak berubah                 | Tunda  |
| 10 | Lampiran struk       | Menunggu keputusan penyimpanan file/backend                      | Tunda  |
| 11 | Multi-currency       | IDR saja                                                         | Skema  |
| 12 | Ekspor/backup        | JSON (utuh, bisa diimpor) + CSV; semua anggota boleh             | MVP    |
| 13 | Audit                | Cukup `created_by`, `updated_by`, `created_at`, `updated_at`; audit trail penuh nanti | Tunda |
| 14 | Hapus household      | Soft delete saja; hapus permanen tidak ada di MVP                | Tunda  |

## Entitas

### `household`

Akar dari semua data. Satu baris mewakili satu keluarga.

| Kolom        | Tipe          | Catatan                                     |
| ------------ | ------------- | ------------------------------------------- |
| `id`         | UUID (PK)     | Rekomendasi UUID; backend belum dipilih     |
| `name`       | text          | Nama keluarga, mis. "Keluarga Budi"         |
| `timezone`   | text          | Default `Asia/Jakarta`, untuk tampilan tanggal |
| `created_at` | timestamptz   | UTC                                         |
| `updated_at` | timestamptz   | UTC                                         |
| `deleted_at` | timestamptz?  | Soft delete seluruh household               |

> Pengecualian: tabel `household` tidak punya kolom `household_id` karena ia
> adalah akarnya. Semua tabel lain wajib punya. Tidak ada kolom `currency`;
> seluruh sistem IDR.

### `member`

Orang yang tergabung dalam household. Autentikasi ditunda, jadi `user_id`
disiapkan tetapi belum diikat ke provider mana pun.

| Kolom        | Tipe         | Catatan                                        |
| ------------ | ------------ | ---------------------------------------------- |
| `id`         | UUID (PK)    |                                                |
| `household_id` | UUID (FK)  | Wajib                                          |
| `name`       | text         | Nama tampilan, mis. "Budi" atau "Anak"         |
| `role`       | text         | `owner` atau `member`                          |
| `user_id`    | text?        | Nullable; anak boleh tanpa akun, dan MVP belum pakai auth |
| `updated_by` | UUID? (FK)   | `member.id` yang terakhir mengubah              |
| `created_at` | timestamptz  |                                                |
| `updated_at` | timestamptz  |                                                |
| `deleted_at` | timestamptz? | Member nonaktif tidak menghapus transaksinya   |

### `account`

Dompet, rekening bank, atau e-wallet. Semua account milik bersama di MVP.

| Kolom            | Tipe         | Catatan                                     |
| ---------------- | ------------ | ------------------------------------------- |
| `id`             | UUID (PK)    |                                             |
| `household_id`   | UUID (FK)    | Wajib                                       |
| `name`           | text         | Mis. "BCA", "Dompet tunai", "GoPay"         |
| `type`           | text         | `cash`, `bank`, `ewallet`, `other`          |
| `institution`    | text?        | Nama bank/penyedia, opsional                |
| `opening_balance`| integer      | Rupiah penuh, default 0; boleh negatif (mis. kartu kredit) |
| `sort_order`     | integer      | Urutan tampil; default 0                    |
| `updated_by`     | UUID? (FK)   | `member.id` yang terakhir mengubah           |
| `created_at`     | timestamptz  |                                             |
| `updated_at`     | timestamptz  |                                             |
| `deleted_at`     | timestamptz? | Arsip account = soft delete                 |

`opening_balance` adalah saldo saat account mulai dipakai. Ia **bukan**
transaksi income, supaya tidak menggelembungkan total pemasukan. Tidak ada
kolom `balance`; saldo berjalan dihitung dari opening + transaksi.

Akun pribadi belum ada. Jika nanti dibutuhkan, tambahkan kolom visibilitas
(mis. `visibility` = `shared`/`private`) beserta aturan aksesnya di roadmap.

### `category`

Kategori pemasukan/pengeluaran. Transfer tidak punya kategori.

| Kolom         | Tipe         | Catatan                                        |
| ------------- | ------------ | ---------------------------------------------- |
| `id`          | UUID (PK)    |                                                |
| `household_id`| UUID (FK)    | Wajib                                          |
| `name`        | text         | Mis. "Makan", "Gaji", "Listrik"                |
| `type`        | text         | `income` atau `expense`                        |
| `icon`        | text?        | Nama ikon lucide, bukan path file              |
| `color_token` | text?        | Nama token (`income`, `warning`, dst.), bukan hex |
| `sort_order`  | integer      |                                                |
| `updated_by`  | UUID? (FK)   | `member.id` yang terakhir mengubah              |
| `created_at`  | timestamptz  |                                                |
| `updated_at`  | timestamptz  |                                                |
| `deleted_at`  | timestamptz? | Kategori dihapus tetap terbaca di transaksi lama |

Saat household dibuat, aplikasi menyalin satu set kategori bawaan (mis. Gaji,
Makan, Transportasi, Listrik, Biaya admin). Setelah itu kategori milik household
dan bebas diedit/ditambah. Tidak ada subkategori.

### `transaction`

Satu baris = satu kejadian uang. Tipe menentukan kolom mana yang wajib.

| Kolom               | Tipe         | Catatan                                       |
| ------------------- | ------------ | --------------------------------------------- |
| `id`                | UUID (PK)    |                                               |
| `household_id`      | UUID (FK)    | Wajib                                         |
| `type`              | text         | `income`, `expense`, atau `transfer`           |
| `account_id`        | UUID (FK)    | Account sumber; untuk income/expense = account terkait |
| `counter_account_id`| UUID? (FK)   | Tujuan transfer; wajib hanya untuk `transfer`  |
| `category_id`       | UUID? (FK)   | Wajib untuk income/expense; null untuk transfer |
| `amount`            | integer      | Rupiah penuh, selalu > 0                      |
| `occurred_on`       | date         | Tanggal uang berpindah; tanpa jam              |
| `note`              | text?        | Catatan bebas                                  |
| `created_by`        | UUID (FK)    | `member.id` pembuat transaksi                  |
| `updated_by`        | UUID? (FK)   | `member.id` yang terakhir mengubah             |
| `created_at`        | timestamptz  | UTC; dipakai untuk urutan dalam hari yang sama |
| `updated_at`        | timestamptz  | UTC                                            |
| `deleted_at`        | timestamptz? | Soft delete                                   |

Aturan yang harus dijaga (constraint database bila memungkinkan):

- `amount > 0`. Arah uang ditentukan oleh `type`, bukan tanda plus/minus.
- `income`/`expense`: `counter_account_id` null, `category_id` tidak null, dan
  `category.type` harus sama dengan `transaction.type`.
- `transfer`: `counter_account_id` tidak null dan berbeda dari `account_id`,
  `category_id` null.
- Kedua account pada transfer harus milik household yang sama. Semua relasi
  lintas tabel diverifikasi dengan `household_id`, bukan hanya `id`, agar data
  tidak bocor antar household.
- Backdate tanpa batas. Urutan tampilan: `occurred_on` menurun, lalu
  `created_at` menurun untuk tanggal yang sama.
- Biaya admin transfer dicatat sebagai transaksi `expense` terpisah dengan
  kategori "Biaya admin". Tidak ada kolom biaya di transaksi transfer.

Transfer disimpan sebagai **satu baris** dengan dua account (sumber dan tujuan).
"Dua sisi" dihitung saat saldo: `account_id` berkurang, `counter_account_id`
bertambah. Nominal kedua sisi selalu sama. Ini menghindari dua baris kembar
yang bisa terhapus/teredit salah satu dan merusak keseimbangan.

## Saldo

Saldo dihitung dari opening balance dan transaksi yang tidak dihapus:

```
balance(account) =
    opening_balance
  + sum(income   where account_id = account)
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

## Izin dan audit

- MVP belum punya login. Semua data dianggap diakses oleh anggota household.
- Setiap anggota boleh membuat, mengedit, dan menghapus (soft) transaksi,
  account, dan kategori milik household-nya.
- `created_by` hanya ada di `transaction` (sesuai kebutuhan awal). `updated_by`
  ada di `member`, `account`, `category`, dan `transaction`; null jika belum
  pernah diubah setelah dibuat.
- Tidak ada tabel riwayat perubahan penuh. Itu ditunda ke roadmap.

## Ekspor dan backup (MVP)

- **JSON:** cadangan utuh seluruh household yang bisa diimpor kembali.
- **CSV:** untuk dibuka di spreadsheet.
- Semua anggota boleh mengekspor.
- Ekspor mengikuti aturan soft delete: data yang sudah dihapus tidak ikut.
- Impor JSON memerlukan aturan konflik (timpa atau buat household baru); detail
  teknis menyusul saat backend dipilih.

## Relasi

```
household 1─n member
household 1─n account
household 1─n category
household 1─n transaction
member    1─n transaction (created_by, updated_by)
account   1─n transaction (account_id, counter_account_id)
category  1─n transaction (category_id)
```

## Indeks dan konvensi

- `id` memakai UUID; jika backend mendukung, UUID v7 agar urut waktu.
- Semua timestamp disimpan UTC; tampilan memakai `household.timezone`.
- Indeks awal: `(household_id, occurred_on)`, `(account_id, occurred_on)`,
  `(household_id, deleted_at)` pada tabel besar.
- Kolom uang memakai integer 64-bit; validasi batas aman di aplikasi.
- Nama tabel dan kolom `snake_case`.
- Nama kategori sebaiknya unik per `(household_id, type)` di antara yang belum
  dihapus, agar laporan tidak terpecah.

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
  kemungkinan dicatat sebagai transaksi `expense` ke account terkait, bukan
  kolom saldo yang diedit langsung.
- Jangan memakai tabel `transaction` untuk menampung aset. Aset bukan arus kas.

Bentuk finalnya ditentukan saat modul itu dikerjakan.

## Roadmap

Hal-hal berikut sengaja **tidak** masuk MVP.

- **Fase 2 — Auth email/password.** `member.user_id` sudah nullable, jadi anak
  bisa ada tanpa akun. Provider email/password paling sederhana untuk dua orang.
  Aktifkan juga pembatasan akses setelah auth ada.
- **Fase 2 — Transaksi berulang.** Input manual dulu.
- **Fase 3 — Anggaran.** Tabel baru (mis. `budget` per kategori/bulan); skema
  sekarang tidak perlu berubah.
- **Nanti — Lampiran struk.** Butuh penyimpanan file; diputuskan bersama backend.
- **Nanti — Audit trail penuh.** Cukup `created_by`/`updated_by`/timestamp dulu.
- **Nanti — Hapus permanen household.** MVP hanya soft delete.
- **Nanti — Akun pribadi.** Tambah kolom visibilitas + aturan akses; MVP semua
  account milik bersama.
