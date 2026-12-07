# AGENTS.md

Panduan kerja untuk agen di proyek **Kas Keluarga** — aplikasi keuangan keluarga
yang dipakai bersama pasangan.

## Stack

- **Astro 7** (output statis) + **React 19** (`.tsx`, integrasi `@astrojs/react`)
- **Tailwind CSS v4** lewat `@tailwindcss/vite`; token di `src/styles/global.css`
- **shadcn/ui** preset `base-rhea` (base color `mist`) di atas **Base UI**, bukan Radix
  - `base: base` — gunakan `render`, bukan `asChild`, untuk trigger kustom
  - Ikon: `lucide-react`
- TypeScript strict, alias import `@/*` → `src/*`

## Perintah

| Perintah            | Fungsi                          |
| ------------------- | ------------------------------- |
| `npm run dev`       | Jalankan dev server             |
| `npm run build`     | Build produksi ke `dist/`       |
| `npm run preview`   | Pratinjau hasil build           |
| `npm run typecheck` | `astro check` (tipe + diagnostik)|
| `npm run test`      | Vitest (unit test logika di `src/lib/`) |
| `npm run lint`      | ESLint                          |
| `npm run format`    | Prettier untuk ts/tsx/astro     |

Sebelum menutup tugas: `npm run typecheck`, `npm run test`, dan `npm run build`
harus lolos.

## Perintah "zip"

Saat pengguna bilang **"zip"**, buat ulang `/sdcard/Download/kas-keluarga.zip`
(timpa file lama) berisi file yang di-track git saja — otomatis tanpa
`node_modules`, `dist`, `.astro`, dan `.git`:

```bash
git ls-files -z | python3 -c "
import sys, zipfile, os
files=[f for f in sys.stdin.buffer.read().split(b'\0') if f]
out='/sdcard/Download/kas-keluarga.zip'
if os.path.exists(out): os.remove(out)
with zipfile.ZipFile(out,'w',zipfile.ZIP_DEFLATED) as z:
    for f in files:
        p=f.decode()
        z.write(p, 'kas-keluarga/'+p)
"
```

## Struktur

```
src/
  pages/            # route Astro (file-based)
  layouts/          # layout halaman (main.astro)
  components/
    ui/             # komponen shadcn — jangan diedit manual tanpa alasan
  lib/
    utils.ts        # cn()
  styles/
    global.css      # token tema (@theme inline, :root, .dark)
docs/
  DATA-MODEL.md     # rancangan entitas dan aturan data (belum ada kode DB)
DESIGN.md           # sumber kebenaran desain + token
components.json     # konfigurasi shadcn
astro.config.mjs
```

Tambah komponen shadcn dengan `npx shadcn@latest add <nama>`, bukan menulis ulang.

## UI

Baca `DESIGN.md` sebelum menyentuh tampilan. Ringkasnya: mobile-first, angka uang
jadi fokus (font mono + `tabular-nums`), warna hanya untuk makna.

## Data

Baca `docs/DATA-MODEL.md` sebelum menyentuh data atau backend. Ringkasnya: semua
tabel terikat `household_id`, uang integer rupiah, soft delete, transfer bukan
income/expense, dan saldo dihitung dari opening balance + transaksi.

## Aturan wajib

1. **Uang = integer rupiah.** Simpan nominal sebagai bilangan bulat rupiah,
   dilarang `float`/desimal. Tampilkan hanya lewat satu helper `formatRupiah`
   (locale `id-ID`) — jangan format manual di komponen.
2. **Tanpa hardcode.** Jangan tulis warna, radius, font, atau ukuran langsung di
   komponen. Pakai token (`bg-income`, `text-expense`, `rounded-lg`, dst.).
3. **Komponen dulu.** Cek dan pakai komponen shadcn yang sudah ada sebelum
   membuat markup atau komponen baru.
4. **Soft delete.** Data tidak dihapus permanen; tandai nonaktif. Migrasi
   destruktif (drop/rename kolom, hapus data) wajib konfirmasi pengguna dulu.
5. **Transfer bukan pemasukan/pengeluaran.** Perpindahan antar akun dicatat
   sebagai transfer dengan warna netral; jangan masuk total income/expense.
6. **Semua data per `household_id`.** Data dipakai bersama pasangan; setiap
   query dan skema data harus terikat ke household.
7. **Backend belum diputuskan.** Jangan menambah database, auth, API, atau
   penyimpanan sebelum diminta.
8. **Satu tugas kecil per sesi.** Tanya dulu kalau ambigu. Jangan menambah
   dependensi tanpa izin.

<!-- antislop:start -->
## antislop
For UI, copy, people, mobile layout, code comments, or a pixel clone from a reference, read these installed skill files directly (use these paths even if a same-named global skill exists):
- Core filter, UI, copy, or code comments: `antislop`: `.opencode/skills/antislop/SKILL.md`
- UI / visual: `antislop-ui`: `.opencode/skills/antislop-ui/SKILL.md`
- Copy & text: `antislop-copywriting`: `.opencode/skills/antislop-copywriting/SKILL.md`
- Code comments: `antislop-code`: `.opencode/skills/antislop-code/SKILL.md`
- Pixel clone or measured design spec: `antislop-pixel`: `.opencode/skills/antislop-pixel/SKILL.md`
Before starting UI, web, copy, or code comment work, follow the core's "Two Usage Modes" section in strict order: explicit session instruction first, then global preference, then ask. A session instruction always wins. For a resolved mode, say `antislop active: <mode> (session override).` or `antislop active: <mode> (global preference).` once before presenting findings or making edits, using the actual mode and source. Acknowledging the user's request without naming the source does not replace this notice. For a task with no UI, copy, interface, or comment surface, do not load or apply antislop and do not ask the mode question.
Only an explicit choice of antislop during or after selects a session mode. A request to review, audit, or avoid file edits does not select a mode; read the global preference in that case. Another skill's mode does not select antislop's mode.
If the mode is unresolved, ask during/after and end the response; wait for the answer before any UI review, planning, or concept. For read-only tasks, put the active-mode notice only at the start of the final answer, never in progress messages. For editing tasks, announce before the first edit and omit it from the final answer.
To update antislop later: `npx antislop-ai --update`, or run `npx antislop-ai` and pick Overwrite them.
<!-- antislop:end -->
