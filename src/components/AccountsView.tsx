import * as React from "react"
import { Archive, Pencil, Plus, Wallet } from "lucide-react"
import { toast } from "sonner"
import {
  createAccount,
  softDeleteAccount,
  updateAccount,
} from "@/lib/firestore-repo"
import type { AccountDoc, AccountType, TransactionDoc } from "@/lib/models"
import { formatRupiah } from "@/lib/money"
import { hitungSaldo } from "@/lib/saldo"
import { parseRupiahInput } from "@/lib/summary"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

const ACCOUNT_TYPE_LABELS: Record<AccountType, string> = {
  cash: "Tunai / Dompet",
  bank: "Rekening Bank",
  ewallet: "E-Wallet",
  other: "Lainnya",
}

export function AccountsView({
  householdId,
  memberId,
  accounts,
  transactions,
  onChanged,
}: {
  householdId: string
  memberId: string
  accounts: AccountDoc[]
  transactions: TransactionDoc[]
  onChanged: () => Promise<void>
}) {
  const [dialogOpen, setDialogOpen] = React.useState(false)
  const [editing, setEditing] = React.useState<AccountDoc | null>(null)
  const [name, setName] = React.useState("")
  const [type, setType] = React.useState<AccountType>("bank")
  const [institution, setInstitution] = React.useState("")
  const [openingBalanceRaw, setOpeningBalanceRaw] = React.useState("0")
  const [submitting, setSubmitting] = React.useState(false)
  const [confirmArchive, setConfirmArchive] = React.useState(false)
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null)

  function openCreateDialog() {
    setEditing(null)
    setName("")
    setType("bank")
    setInstitution("")
    setOpeningBalanceRaw("0")
    setConfirmArchive(false)
    setErrorMsg(null)
    setDialogOpen(true)
  }

  function openEditDialog(acc: AccountDoc) {
    setEditing(acc)
    setName(acc.name)
    setType(acc.type)
    setInstitution(acc.institution ?? "")
    setOpeningBalanceRaw(String(acc.opening_balance))
    setConfirmArchive(false)
    setErrorMsg(null)
    setDialogOpen(true)
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault()
    setErrorMsg(null)

    const trimmedName = name.trim()
    if (!trimmedName) {
      setErrorMsg("Isi nama akun terlebih dahulu.")
      return
    }

    const parsedOpening =
      openingBalanceRaw.trim() === ""
        ? 0
        : parseRupiahInput(openingBalanceRaw, true)
    if (parsedOpening === null) {
      setErrorMsg("Saldo awal harus berupa angka rupiah bulat.")
      return
    }

    setSubmitting(true)
    try {
      if (editing) {
        await updateAccount({
          householdId,
          accountId: editing.id,
          updatedByMemberId: memberId,
          name: trimmedName,
          type,
          institution: institution.trim() || null,
          openingBalance: parsedOpening,
        })
        toast.success("Akun berhasil diperbarui")
      } else {
        const nextSort =
          accounts.reduce((max, acc) => Math.max(max, acc.sort_order), 0) + 10
        await createAccount({
          householdId,
          name: trimmedName,
          type,
          institution: institution.trim() || null,
          openingBalance: parsedOpening,
          sortOrder: nextSort,
        })
        toast.success("Akun baru ditambahkan")
      }
      await onChanged()
      setDialogOpen(false)
    } catch (error) {
      setErrorMsg(
        error instanceof Error
          ? error.message
          : "Gagal menyimpan akun. Silakan coba lagi."
      )
    } finally {
      setSubmitting(false)
    }
  }

  async function handleArchive() {
    if (!editing || accounts.length <= 1) return
    setSubmitting(true)
    setErrorMsg(null)
    try {
      await softDeleteAccount({
        householdId,
        accountId: editing.id,
        updatedByMemberId: memberId,
      })
      toast.success("Akun diarsipkan")
      await onChanged()
      setDialogOpen(false)
    } catch (error) {
      setErrorMsg(
        error instanceof Error ? error.message : "Gagal mengarsipkan akun."
      )
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold tracking-tight sm:text-2xl">
            Akun & Dompet
          </h1>
          <p className="text-sm text-muted-foreground">
            Saldo setiap akun dihitung otomatis dari saldo awal dan transaksi.
          </p>
        </div>

        <Button
          type="button"
          onClick={openCreateDialog}
          className="min-h-11 gap-2"
        >
          <Plus className="size-4" aria-hidden="true" />
          <span>Tambah Akun</span>
        </Button>
      </div>

      {accounts.length === 0 ? (
        <Empty className="border bg-card py-12">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <Wallet aria-hidden="true" />
            </EmptyMedia>
            <EmptyTitle>Belum ada akun aktif</EmptyTitle>
            <EmptyDescription>
              Tambahkan dompet tunai, rekening bank, atau e-wallet agar bisa
              mencatat transaksi.
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button
              type="button"
              onClick={openCreateDialog}
              className="min-h-11 gap-2"
            >
              <Plus className="size-4" aria-hidden="true" />
              <span>Tambah Akun Pertama</span>
            </Button>
          </EmptyContent>
        </Empty>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle className="text-base font-medium">Daftar Akun</CardTitle>
            <CardDescription>
              Tambahkan minimal 2 akun untuk bisa mencatat transfer antar akun.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="divide-y">
              {accounts.map((acc) => {
                const liveBalance = hitungSaldo(
                  { id: acc.id, opening_balance: acc.opening_balance },
                  transactions
                )
                return (
                  <li
                    key={acc.id}
                    className="flex items-center justify-between gap-3 py-3"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="truncate text-sm font-medium text-foreground sm:text-base">
                          {acc.name}
                        </span>
                        <Badge variant="secondary">
                          {ACCOUNT_TYPE_LABELS[acc.type]}
                        </Badge>
                      </div>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        {acc.institution ? `${acc.institution} · ` : ""}
                        Saldo awal: {formatRupiah(acc.opening_balance)}
                      </p>
                    </div>

                    <div className="flex shrink-0 items-center gap-2">
                      <span
                        className={
                          liveBalance < 0
                            ? "font-mono text-sm font-medium text-expense tabular-nums sm:text-base"
                            : "font-mono text-sm font-medium text-foreground tabular-nums sm:text-base"
                        }
                      >
                        {formatRupiah(liveBalance)}
                      </span>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        aria-label={`Ubah akun ${acc.name}`}
                        onClick={() => openEditDialog(acc)}
                        className="min-h-10 min-w-10"
                      >
                        <Pencil className="size-4" aria-hidden="true" />
                      </Button>
                    </div>
                  </li>
                )
              })}
            </ul>
          </CardContent>
        </Card>
      )}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{editing ? "Ubah Akun" : "Tambah Akun"}</DialogTitle>
            <DialogDescription>
              {editing
                ? "Sesuaikan nama, jenis, atau saldo awal akun ini."
                : "Tambahkan dompet tunai, rekening bank, atau e-wallet baru."}
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSave} className="flex flex-col gap-4">
            {errorMsg ? (
              <div
                role="alert"
                className="rounded-lg border border-destructive/30 bg-background px-3 py-2.5 text-sm text-destructive"
              >
                {errorMsg}
              </div>
            ) : null}

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="acc-name">Nama akun</Label>
              <Input
                id="acc-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Contoh: BCA Bersama"
                maxLength={60}
                className="h-11"
                required
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="acc-type">Jenis akun</Label>
              <Select
                value={type}
                onValueChange={(val) => {
                  if (val) setType(val as AccountType)
                }}
              >
                <SelectTrigger id="acc-type" className="h-11 w-full">
                  <SelectValue>{ACCOUNT_TYPE_LABELS[type]}</SelectValue>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="cash">Tunai / Dompet</SelectItem>
                  <SelectItem value="bank">Rekening Bank</SelectItem>
                  <SelectItem value="ewallet">E-Wallet</SelectItem>
                  <SelectItem value="other">Lainnya</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="acc-institution">Bank / penyedia (opsional)</Label>
              <Input
                id="acc-institution"
                value={institution}
                onChange={(e) => setInstitution(e.target.value)}
                placeholder="Contoh: BCA, Mandiri, GoPay"
                maxLength={60}
                className="h-11"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="acc-opening">Saldo awal (Rupiah)</Label>
              <Input
                id="acc-opening"
                inputMode="numeric"
                value={openingBalanceRaw}
                onChange={(e) => setOpeningBalanceRaw(e.target.value)}
                placeholder="0"
                className="h-11 font-mono tabular-nums"
              />
            </div>

            <DialogFooter className="flex-col gap-2 sm:flex-col">
              <Button
                type="submit"
                disabled={submitting}
                className="min-h-11 w-full"
              >
                {submitting
                  ? "Menyimpan..."
                  : editing
                    ? "Simpan Perubahan"
                    : "Tambah Akun"}
              </Button>

              {editing ? (
                accounts.length <= 1 ? (
                  <p className="text-center text-xs text-muted-foreground">
                    Akun terakhir tidak bisa diarsipkan.
                  </p>
                ) : confirmArchive ? (
                  <div className="flex flex-col gap-2 rounded-lg border border-destructive/30 bg-background p-3">
                    <p className="text-xs font-medium text-destructive">
                      Arsipkan akun ini? Riwayat transaksi lama tetap tersimpan.
                    </p>
                    <div className="flex gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        disabled={submitting}
                        onClick={() => setConfirmArchive(false)}
                        className="min-h-11 flex-1"
                      >
                        Batal
                      </Button>
                      <Button
                        type="button"
                        variant="destructive"
                        disabled={submitting}
                        onClick={() => void handleArchive()}
                        className="min-h-11 flex-1"
                      >
                        Ya, Arsipkan
                      </Button>
                    </div>
                  </div>
                ) : (
                  <Button
                    type="button"
                    variant="outline"
                    disabled={submitting}
                    onClick={() => setConfirmArchive(true)}
                    className="min-h-11 w-full gap-2 text-destructive hover:text-destructive"
                  >
                    <Archive className="size-4" aria-hidden="true" />
                    <span>Arsipkan Akun</span>
                  </Button>
                )
              ) : null}
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
