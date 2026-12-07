import * as React from "react"
import {
  ArrowDownLeft,
  ArrowLeftRight,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Plus,
  ReceiptText,
} from "lucide-react"
import type { AccountDoc, CategoryDoc, TransactionDoc } from "@/lib/models"
import { formatRupiah } from "@/lib/money"
import type { TransactionType } from "@/lib/saldo"
import {
  formatBulanIndo,
  formatTanggalIndo,
  hitungRingkasanBulan,
  hitungTotalSaldo,
  urutkanTransaksi,
} from "@/lib/summary"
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
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"
import { Skeleton } from "@/components/ui/skeleton"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"

type FilterKind = "all" | TransactionType

function shiftYearMonth(yearMonth: string, deltaMonths: number): string {
  const [yStr, mStr] = yearMonth.split("-")
  const y = Number(yStr)
  const m = Number(mStr) - 1
  const next = new Date(y, m + deltaMonths, 1)
  return `${next.getFullYear()}-${String(next.getMonth() + 1).padStart(2, "0")}`
}

export function BerandaView({
  householdName,
  selectedMonth,
  onSelectMonth,
  accounts,
  categories,
  transactions,
  loading,
  errorMsg,
  onRetry,
  onOpenNewTransaction,
  onEditTransaction,
}: {
  householdName: string
  selectedMonth: string
  onSelectMonth: (nextMonth: string) => void
  accounts: AccountDoc[]
  categories: CategoryDoc[]
  transactions: TransactionDoc[]
  loading: boolean
  errorMsg: string | null
  onRetry: () => void
  onOpenNewTransaction: (defaultType?: TransactionType) => void
  onEditTransaction: (tx: TransactionDoc) => void
}) {
  const [filter, setFilter] = React.useState<FilterKind>("all")

  const accountMap = React.useMemo(
    () => new Map(accounts.map((a) => [a.id, a])),
    [accounts]
  )
  const categoryMap = React.useMemo(
    () => new Map(categories.map((c) => [c.id, c])),
    [categories]
  )

  const totalSaldo = React.useMemo(
    () => hitungTotalSaldo(accounts, transactions),
    [accounts, transactions]
  )

  const monthlySummary = React.useMemo(
    () => hitungRingkasanBulan(transactions, selectedMonth),
    [transactions, selectedMonth]
  )

  const monthlyTransactions = React.useMemo(() => {
    const inMonth = transactions.filter(
      (t) => !t.deleted_at && t.occurred_on.startsWith(selectedMonth)
    )
    const sorted = urutkanTransaksi(inMonth)
    if (filter === "all") return sorted
    return sorted.filter((t) => t.type === filter)
  }, [transactions, selectedMonth, filter])

  if (loading) {
    return (
      <div className="flex flex-col gap-4">
        <Skeleton className="h-36 w-full rounded-xl" />
        <Skeleton className="h-28 w-full rounded-xl" />
        <Skeleton className="h-64 w-full rounded-xl" />
      </div>
    )
  }

  if (errorMsg) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Gagal memuat data</CardTitle>
          <CardDescription>{errorMsg}</CardDescription>
        </CardHeader>
        <CardContent>
          <Button type="button" onClick={onRetry} className="min-h-11">
            Coba Lagi
          </Button>
        </CardContent>
      </Card>
    )
  }

  const monthLabel = formatBulanIndo(selectedMonth)

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
            {householdName}
          </p>
          <h1 className="text-xl font-semibold tracking-tight sm:text-2xl">
            Ringkasan Keuangan
          </h1>
        </div>

        <div className="flex items-center gap-1 rounded-lg border bg-card p-1">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="Bulan sebelumnya"
            onClick={() => onSelectMonth(shiftYearMonth(selectedMonth, -1))}
            className="min-h-9 min-w-9"
          >
            <ChevronLeft className="size-4" aria-hidden="true" />
          </Button>
          <span className="min-w-28 px-2 text-center text-sm font-medium whitespace-nowrap">
            {monthLabel}
          </span>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="Bulan berikutnya"
            onClick={() => onSelectMonth(shiftYearMonth(selectedMonth, 1))}
            className="min-h-9 min-w-9"
          >
            <ChevronRight className="size-4" aria-hidden="true" />
          </Button>
        </div>
      </div>

      <Card>
        <CardHeader className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-col gap-1">
            <CardDescription>Total Saldo Keluarga</CardDescription>
            <CardTitle
              className={
                totalSaldo < 0
                  ? "font-mono text-3xl font-semibold tracking-tight text-expense tabular-nums sm:text-4xl"
                  : "font-mono text-3xl font-semibold tracking-tight text-foreground tabular-nums sm:text-4xl"
              }
            >
              {formatRupiah(totalSaldo)}
            </CardTitle>
            <p className="text-xs text-muted-foreground">
              Gabungan dari {accounts.length} akun aktif
            </p>
          </div>

          <Button
            type="button"
            onClick={() => onOpenNewTransaction("expense")}
            disabled={accounts.length === 0}
            className="min-h-11 w-full gap-2 sm:w-auto"
          >
            <Plus className="size-4" aria-hidden="true" />
            <span>Catat Transaksi</span>
          </Button>
        </CardHeader>
      </Card>

      <Card>
        <CardHeader className="pb-2">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <CardTitle className="text-base font-medium">
              Bulan {monthLabel}
            </CardTitle>
            <span className="text-xs text-muted-foreground">
              Selisih:{" "}
              <span
                className={
                  monthlySummary.net < 0
                    ? "font-mono font-medium text-expense tabular-nums"
                    : monthlySummary.net > 0
                      ? "font-mono font-medium text-income tabular-nums"
                      : "font-mono font-medium text-foreground tabular-nums"
                }
              >
                {formatRupiah(monthlySummary.net)}
              </span>
            </span>
          </div>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5 rounded-lg border bg-background p-3">
              <Badge className="bg-income-soft text-income">Pemasukan</Badge>
              <p className="font-mono text-lg font-medium text-income tabular-nums">
                {formatRupiah(monthlySummary.income)}
              </p>
            </div>
            <div className="flex flex-col gap-1.5 rounded-lg border bg-background p-3">
              <Badge className="bg-expense-soft text-expense">Pengeluaran</Badge>
              <p className="font-mono text-lg font-medium text-expense tabular-nums">
                {formatRupiah(monthlySummary.expense)}
              </p>
            </div>
          </div>
          <p className="text-xs text-muted-foreground">
            Transfer antar akun dicatat terpisah dan tidak masuk total pemasukan
            atau pengeluaran.
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <CardTitle className="text-base font-medium">
                Transaksi Terbaru
              </CardTitle>
              <CardDescription>
                Ketuk baris transaksi untuk mengubah atau menghapus.
              </CardDescription>
            </div>
          </div>

          <Tabs
            value={filter}
            onValueChange={(val) => setFilter(val as FilterKind)}
          >
            <TabsList className="grid h-10 w-full grid-cols-4">
              <TabsTrigger value="all">Semua</TabsTrigger>
              <TabsTrigger value="income">Masuk</TabsTrigger>
              <TabsTrigger value="expense">Keluar</TabsTrigger>
              <TabsTrigger value="transfer">Transfer</TabsTrigger>
            </TabsList>
          </Tabs>
        </CardHeader>

        <CardContent>
          {monthlyTransactions.length === 0 ? (
            <Empty className="border py-10">
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <ReceiptText aria-hidden="true" />
                </EmptyMedia>
                <EmptyTitle>Belum ada transaksi</EmptyTitle>
                <EmptyDescription>
                  {filter === "all"
                    ? `Belum ada catatan keuangan untuk ${monthLabel}.`
                    : `Tidak ada transaksi dengan filter ini di ${monthLabel}.`}
                </EmptyDescription>
              </EmptyHeader>
              <EmptyContent>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() =>
                    onOpenNewTransaction(
                      filter === "all" ? "expense" : filter
                    )
                  }
                  disabled={accounts.length === 0}
                  className="min-h-11 gap-2"
                >
                  <Plus className="size-4" aria-hidden="true" />
                  <span>Catat Transaksi</span>
                </Button>
              </EmptyContent>
            </Empty>
          ) : (
            <ul className="divide-y">
              {monthlyTransactions.map((tx) => {
                const account = accountMap.get(tx.account_id)
                const counterAccount = tx.counter_account_id
                  ? accountMap.get(tx.counter_account_id)
                  : undefined
                const category = tx.category_id
                  ? categoryMap.get(tx.category_id)
                  : undefined

                const primaryTitle =
                  tx.type === "transfer"
                    ? `${account?.name ?? "Akun"} -> ${counterAccount?.name ?? "Akun"}`
                    : category?.name ?? "Tanpa kategori"

                const metadataParts = [formatTanggalIndo(tx.occurred_on)]
                if (tx.type !== "transfer" && account) {
                  metadataParts.push(account.name)
                }
                if (tx.note) {
                  metadataParts.push(tx.note)
                }

                return (
                  <li key={tx.id}>
                    <button
                      type="button"
                      onClick={() => onEditTransaction(tx)}
                      className="flex min-h-14 w-full items-center justify-between gap-3 rounded-lg px-2 py-3 text-left transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <span
                          aria-hidden="true"
                          className={
                            tx.type === "income"
                              ? "flex size-9 shrink-0 items-center justify-center rounded-full bg-income-soft text-income"
                              : tx.type === "expense"
                                ? "flex size-9 shrink-0 items-center justify-center rounded-full bg-expense-soft text-expense"
                                : "flex size-9 shrink-0 items-center justify-center rounded-full bg-neutral-soft text-neutral"
                          }
                        >
                          {tx.type === "income" ? (
                            <ArrowDownLeft className="size-4" />
                          ) : tx.type === "expense" ? (
                            <ArrowUpRight className="size-4" />
                          ) : (
                            <ArrowLeftRight className="size-4" />
                          )}
                        </span>

                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium text-foreground">
                            {primaryTitle}
                          </p>
                          <p className="truncate text-xs text-muted-foreground">
                            {metadataParts.join(" · ")}
                          </p>
                        </div>
                      </div>

                      <div className="flex shrink-0 flex-col items-end gap-1">
                        <span
                          className={
                            tx.type === "income"
                              ? "font-mono text-sm font-medium text-income tabular-nums sm:text-base"
                              : tx.type === "expense"
                                ? "font-mono text-sm font-medium text-expense tabular-nums sm:text-base"
                                : "font-mono text-sm font-medium text-neutral tabular-nums sm:text-base"
                          }
                        >
                          {formatRupiah(tx.amount)}
                        </span>
                        <Badge
                          className={
                            tx.type === "income"
                              ? "bg-income-soft text-income"
                              : tx.type === "expense"
                                ? "bg-expense-soft text-expense"
                                : "bg-neutral-soft text-neutral"
                          }
                        >
                          {tx.type === "income"
                            ? "Masuk"
                            : tx.type === "expense"
                              ? "Keluar"
                              : "Transfer"}
                        </Badge>
                      </div>
                    </button>
                  </li>
                )
              })}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
