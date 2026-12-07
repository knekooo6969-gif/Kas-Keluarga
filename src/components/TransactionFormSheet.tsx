import * as React from "react"
import { Trash2 } from "lucide-react"
import { toast } from "sonner"
import {
  createTransaction,
  softDeleteTransaction,
  updateTransaction,
} from "@/lib/firestore-repo"
import type { AccountDoc, CategoryDoc, TransactionDoc } from "@/lib/models"
import type { TransactionType } from "@/lib/saldo"
import { getTodayIsoDate, parseRupiahInput } from "@/lib/summary"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import { Textarea } from "@/components/ui/textarea"

const TYPE_OPTIONS: Array<{ value: TransactionType; label: string }> = [
  { value: "expense", label: "Pengeluaran" },
  { value: "income", label: "Pemasukan" },
  { value: "transfer", label: "Transfer" },
]

function TransactionFormBody({
  onClose,
  householdId,
  memberId,
  accounts,
  categories,
  editingTransaction,
  defaultType,
  onSaved,
}: {
  onClose: () => void
  householdId: string
  memberId: string
  accounts: AccountDoc[]
  categories: CategoryDoc[]
  editingTransaction: TransactionDoc | null
  defaultType: TransactionType
  onSaved: () => Promise<void>
}) {
  const initialType: TransactionType = editingTransaction
    ? editingTransaction.type
    : defaultType
  const firstAccount = accounts[0]?.id ?? ""
  const secondAccount =
    accounts.find((a) => a.id !== firstAccount)?.id ?? ""
  const initialCategories =
    initialType === "transfer"
      ? []
      : categories.filter((c) => c.type === initialType)

  const [type, setType] = React.useState<TransactionType>(initialType)
  const [amountRaw, setAmountRaw] = React.useState(
    editingTransaction ? String(editingTransaction.amount) : ""
  )
  const [accountId, setAccountId] = React.useState(
    editingTransaction ? editingTransaction.account_id : firstAccount
  )
  const [counterAccountId, setCounterAccountId] = React.useState(
    editingTransaction
      ? editingTransaction.counter_account_id ?? ""
      : initialType === "transfer"
        ? secondAccount
        : ""
  )
  const [categoryId, setCategoryId] = React.useState(
    editingTransaction
      ? editingTransaction.category_id ?? ""
      : initialCategories[0]?.id ?? ""
  )
  const [occurredOn, setOccurredOn] = React.useState(
    editingTransaction ? editingTransaction.occurred_on : getTodayIsoDate()
  )
  const [note, setNote] = React.useState(
    editingTransaction ? editingTransaction.note ?? "" : ""
  )
  const [submitting, setSubmitting] = React.useState(false)
  const [confirmDelete, setConfirmDelete] = React.useState(false)
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null)

  const filteredCategories = React.useMemo(
    () =>
      type === "transfer"
        ? []
        : categories.filter((c) => c.type === type),
    [categories, type]
  )

  function handleTypeChange(nextType: TransactionType) {
    setType(nextType)
    setErrorMsg(null)

    if (nextType === "transfer") {
      setCategoryId("")
      if (!counterAccountId || counterAccountId === accountId) {
        const alt = accounts.find((a) => a.id !== accountId)?.id ?? ""
        setCounterAccountId(alt)
      }
    } else {
      setCounterAccountId("")
      const matchingCats = categories.filter((c) => c.type === nextType)
      const currentValid = matchingCats.some((c) => c.id === categoryId)
      if (!currentValid) {
        setCategoryId(matchingCats[0]?.id ?? "")
      }
    }
  }

  function handleSourceAccountChange(nextId: string) {
    setAccountId(nextId)
    if (type === "transfer" && counterAccountId === nextId) {
      const alt = accounts.find((a) => a.id !== nextId)?.id ?? ""
      setCounterAccountId(alt)
    }
  }

  const transferUnavailable = type === "transfer" && accounts.length < 2
  const selectedAccountName =
    accounts.find((a) => a.id === accountId)?.name ?? "Pilih akun"
  const selectedCounterName =
    accounts.find((a) => a.id === counterAccountId)?.name ?? "Pilih akun tujuan"
  const selectedCategoryName =
    filteredCategories.find((c) => c.id === categoryId)?.name ?? "Pilih kategori"

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setErrorMsg(null)

    const parsedAmount = parseRupiahInput(amountRaw, false)
    if (parsedAmount === null || parsedAmount <= 0) {
      setErrorMsg("Masukkan nominal rupiah bulat lebih dari 0.")
      return
    }
    if (!accountId) {
      setErrorMsg("Pilih akun terlebih dahulu.")
      return
    }
    if (!occurredOn) {
      setErrorMsg("Pilih tanggal transaksi.")
      return
    }

    if (type === "transfer") {
      if (accounts.length < 2) {
        setErrorMsg("Tambahkan minimal 2 akun untuk mencatat transfer.")
        return
      }
      if (!counterAccountId || counterAccountId === accountId) {
        setErrorMsg("Akun tujuan transfer harus berbeda dari akun asal.")
        return
      }
    } else if (!categoryId) {
      setErrorMsg("Pilih kategori transaksi terlebih dahulu.")
      return
    }

    const selectedCategory = filteredCategories.find((c) => c.id === categoryId)

    setSubmitting(true)
    try {
      const input =
        type === "transfer"
          ? {
              type: "transfer" as const,
              account_id: accountId,
              counter_account_id: counterAccountId,
              category_id: null,
              amount: parsedAmount,
              occurred_on: occurredOn,
              note: note.trim() || null,
            }
          : {
              type,
              account_id: accountId,
              counter_account_id: null,
              category_id: categoryId,
              category_type: selectedCategory?.type,
              amount: parsedAmount,
              occurred_on: occurredOn,
              note: note.trim() || null,
            }

      if (editingTransaction) {
        await updateTransaction({
          householdId,
          transactionId: editingTransaction.id,
          updatedByMemberId: memberId,
          input,
        })
        toast.success("Transaksi berhasil diperbarui")
      } else {
        await createTransaction({
          householdId,
          createdByMemberId: memberId,
          input,
        })
        toast.success("Transaksi berhasil disimpan")
      }

      await onSaved()
      onClose()
    } catch (error) {
      setErrorMsg(
        error instanceof Error
          ? error.message
          : "Gagal menyimpan transaksi. Silakan coba lagi."
      )
    } finally {
      setSubmitting(false)
    }
  }

  async function handleDelete() {
    if (!editingTransaction) return
    setSubmitting(true)
    setErrorMsg(null)
    try {
      await softDeleteTransaction({
        householdId,
        transactionId: editingTransaction.id,
        updatedByMemberId: memberId,
      })
      toast.success("Transaksi berhasil dihapus")
      await onSaved()
      onClose()
    } catch (error) {
      setErrorMsg(
        error instanceof Error
          ? error.message
          : "Gagal menghapus transaksi."
      )
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-1 flex-col gap-5 p-6">
      <div className="flex flex-col gap-2">
        <Label>Jenis transaksi</Label>
        <div
          role="group"
          aria-label="Jenis transaksi"
          className="grid grid-cols-3 gap-2 rounded-lg bg-muted p-1"
        >
          {TYPE_OPTIONS.map((opt) => {
            const active = type === opt.value
            return (
              <button
                key={opt.value}
                type="button"
                aria-pressed={active}
                onClick={() => handleTypeChange(opt.value)}
                className={
                  active
                    ? "min-h-10 rounded-md bg-background px-2 text-sm font-medium text-foreground shadow-xs transition-colors"
                    : "min-h-10 rounded-md px-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
                }
              >
                {opt.label}
              </button>
            )
          })}
        </div>
      </div>

      {errorMsg ? (
        <div
          role="alert"
          className="rounded-lg border border-destructive/30 bg-background px-3 py-2.5 text-sm text-destructive"
        >
          {errorMsg}
        </div>
      ) : null}

      {transferUnavailable ? (
        <div className="rounded-lg bg-warning-soft px-3 py-2.5 text-sm text-warning">
          Anda baru memiliki 1 akun aktif. Tambahkan akun kedua di tab Akun untuk
          mencatat transfer.
        </div>
      ) : null}

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="tx-amount">Nominal (Rupiah)</Label>
        <Input
          id="tx-amount"
          inputMode="numeric"
          value={amountRaw}
          onChange={(e) => setAmountRaw(e.target.value)}
          placeholder="Contoh: 50000"
          className="h-12 font-mono text-lg font-medium tabular-nums"
          required
        />
        <p className="text-xs text-muted-foreground">
          Angka bulat rupiah tanpa titik atau desimal.
        </p>
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="tx-account">
          {type === "transfer" ? "Dari akun" : "Akun"}
        </Label>
        <Select
          value={accountId}
          onValueChange={(val) => {
            if (val) handleSourceAccountChange(val)
          }}
        >
          <SelectTrigger id="tx-account" className="h-11 w-full">
            <SelectValue>{selectedAccountName}</SelectValue>
          </SelectTrigger>
          <SelectContent>
            {accounts.map((acc) => (
              <SelectItem key={acc.id} value={acc.id}>
                {acc.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {type === "transfer" ? (
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="tx-counter-account">Ke akun tujuan</Label>
          <Select
            value={counterAccountId}
            onValueChange={(val) => {
              if (val) setCounterAccountId(val)
            }}
            disabled={transferUnavailable}
          >
            <SelectTrigger id="tx-counter-account" className="h-11 w-full">
              <SelectValue>{selectedCounterName}</SelectValue>
            </SelectTrigger>
            <SelectContent>
              {accounts
                .filter((acc) => acc.id !== accountId)
                .map((acc) => (
                  <SelectItem key={acc.id} value={acc.id}>
                    {acc.name}
                  </SelectItem>
                ))}
            </SelectContent>
          </Select>
        </div>
      ) : (
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="tx-category">Kategori</Label>
          <Select
            value={categoryId}
            onValueChange={(val) => {
              if (val) setCategoryId(val)
            }}
          >
            <SelectTrigger id="tx-category" className="h-11 w-full">
              <SelectValue>{selectedCategoryName}</SelectValue>
            </SelectTrigger>
            <SelectContent>
              {filteredCategories.map((cat) => (
                <SelectItem key={cat.id} value={cat.id}>
                  {cat.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )}

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="tx-date">Tanggal</Label>
        <Input
          id="tx-date"
          type="date"
          value={occurredOn}
          onChange={(e) => setOccurredOn(e.target.value)}
          className="h-11"
          required
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="tx-note">Catatan (opsional)</Label>
        <Textarea
          id="tx-note"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Contoh: Belanja sayur mingguan"
          maxLength={500}
          rows={2}
        />
      </div>

      <SheetFooter className="mt-auto border-t px-0 pt-4 pb-0">
        <Button
          type="submit"
          disabled={submitting || transferUnavailable}
          className="min-h-11 w-full"
        >
          {submitting
            ? "Menyimpan..."
            : editingTransaction
              ? "Simpan Perubahan"
              : "Simpan Transaksi"}
        </Button>

        {editingTransaction ? (
          confirmDelete ? (
            <div className="mt-1 flex flex-col gap-2 rounded-lg border border-destructive/30 bg-background p-3">
              <p className="text-xs font-medium text-destructive">
                Hapus transaksi ini dari ringkasan dan saldo?
              </p>
              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="outline"
                  disabled={submitting}
                  onClick={() => setConfirmDelete(false)}
                  className="min-h-11 flex-1"
                >
                  Batal
                </Button>
                <Button
                  type="button"
                  variant="destructive"
                  disabled={submitting}
                  onClick={() => void handleDelete()}
                  className="min-h-11 flex-1"
                >
                  Ya, Hapus
                </Button>
              </div>
            </div>
          ) : (
            <Button
              type="button"
              variant="outline"
              disabled={submitting}
              onClick={() => setConfirmDelete(true)}
              className="min-h-11 w-full gap-2 text-destructive hover:text-destructive"
            >
              <Trash2 className="size-4" aria-hidden="true" />
              <span>Hapus Transaksi</span>
            </Button>
          )
        ) : null}
      </SheetFooter>
    </form>
  )
}

export function TransactionFormSheet({
  open,
  onOpenChange,
  householdId,
  memberId,
  accounts,
  categories,
  editingTransaction,
  defaultType = "expense",
  onSaved,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  householdId: string
  memberId: string
  accounts: AccountDoc[]
  categories: CategoryDoc[]
  editingTransaction: TransactionDoc | null
  defaultType?: TransactionType
  onSaved: () => Promise<void>
}) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-full overflow-y-auto sm:max-w-md">
        <SheetHeader className="border-b pb-4">
          <SheetTitle>
            {editingTransaction ? "Ubah Transaksi" : "Catat Transaksi"}
          </SheetTitle>
          <SheetDescription>
            {editingTransaction
              ? "Perbarui detail transaksi atau hapus bila tidak diperlukan."
              : "Catat pemasukan, pengeluaran, atau transfer antar akun."}
          </SheetDescription>
        </SheetHeader>

        {open ? (
          <TransactionFormBody
            key={`${editingTransaction?.id ?? "new"}-${defaultType}`}
            onClose={() => onOpenChange(false)}
            householdId={householdId}
            memberId={memberId}
            accounts={accounts}
            categories={categories}
            editingTransaction={editingTransaction}
            defaultType={defaultType}
            onSaved={onSaved}
          />
        ) : null}
      </SheetContent>
    </Sheet>
  )
}
