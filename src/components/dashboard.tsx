import { useState } from "react"
import { cn } from "cn"

import { Badge } from "@/components/ui/badge"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@/components/ui/empty"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import {
  dummyScenarios,
  scenarioLabels,
  type Account,
  type Category,
  type ScenarioId,
  type Transaction,
} from "@/data/dummy"
import { formatRupiah } from "@/lib/money"
import { hitungSaldo } from "@/lib/saldo"
import { hitungRingkasanBulan } from "@/lib/summary"

const scenarioOrder: ScenarioId[] = ["normal", "besar", "panjang", "kosong"]

const dateFormatter = new Intl.DateTimeFormat("id-ID", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
})

const monthFormatter = new Intl.DateTimeFormat("id-ID", {
  month: "long",
  year: "numeric",
})

function formatTanggal(isoDate: string): string {
  return dateFormatter.format(new Date(`${isoDate}T00:00:00Z`))
}

interface TransactionRowProps {
  item: Transaction
  accounts: Map<string, Account>
  categories: Map<string, Category>
}

function TransactionRow({ item, accounts, categories }: TransactionRowProps) {
  const account = accounts.get(item.account_id)
  const counterAccount = item.counter_account_id
    ? accounts.get(item.counter_account_id)
    : undefined
  const category = item.category_id ? categories.get(item.category_id) : undefined
  const isTransfer = item.type === "transfer"

  const title = isTransfer ? "Transfer" : (category?.name ?? "Tanpa kategori")
  const detail = isTransfer
    ? `${account?.name ?? "Akun"} → ${counterAccount?.name ?? "Akun"}`
    : `${account?.name ?? "Akun"} · ${formatTanggal(item.occurred_on)}`

  return (
    <li className="flex min-h-14 items-center gap-3 px-4 py-3">
      <div className="min-w-0 flex-1">
        <p className="break-words text-sm font-medium leading-snug">{title}</p>
        <p className="truncate text-xs text-muted-foreground">{detail}</p>
      </div>
      <p
        className={cn(
          "shrink-0 whitespace-nowrap font-mono text-sm font-medium tabular-nums",
          item.type === "income" && "text-income",
          item.type === "expense" && "text-expense",
          isTransfer && "text-neutral"
        )}
      >
        {item.type === "income" && `+${formatRupiah(item.amount)}`}
        {item.type === "expense" && formatRupiah(-item.amount)}
        {isTransfer && formatRupiah(item.amount)}
      </p>
    </li>
  )
}

export default function Dashboard() {
  const [scenario, setScenario] = useState<ScenarioId>("normal")
  const data = dummyScenarios[scenario]

  const totalSaldo = data.accounts.reduce(
    (total, account) => total + hitungSaldo(account, data.transactions),
    0
  )

  const now = new Date()
  const monthKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`
  const summary = hitungRingkasanBulan(data.transactions, monthKey)

  const activeTransactions = data.transactions
    .filter((item) => !item.deleted_at)
    .sort(
      (a, b) =>
        b.occurred_on.localeCompare(a.occurred_on) ||
        b.created_at.localeCompare(a.created_at)
    )

  const accounts = new Map(data.accounts.map((account) => [account.id, account]))
  const categories = new Map(
    data.categories.map((category) => [category.id, category])
  )

  return (
    <main className="mx-auto flex w-full max-w-2xl flex-col gap-6 px-4 py-6 sm:px-6">
      <header className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm text-muted-foreground">{data.household.name}</p>
          <h1 className="font-heading text-2xl font-semibold tracking-tight">
            Kas Keluarga
          </h1>
        </div>
        <Badge variant="secondary" className="shrink-0">
          Data contoh
        </Badge>
      </header>

      <p className="text-sm text-muted-foreground">
        Halaman acuan tampilan dengan data dummy. Angka di sini bukan data nyata.
      </p>

      <section aria-labelledby="skenario-heading" className="flex flex-col gap-2">
        <h2 id="skenario-heading" className="text-sm font-medium">
          Kasus uji tampilan
        </h2>
        <ToggleGroup
          aria-label="Pilih kasus uji tampilan"
          variant="outline"
          value={[scenario]}
          onValueChange={(value) => {
            const next = value[0] as ScenarioId | undefined
            if (next) setScenario(next)
          }}
          className="grid w-full grid-cols-2 gap-2"
        >
          {scenarioOrder.map((id) => (
            <ToggleGroupItem
              key={id}
              value={id}
              className="min-h-11 w-full px-3"
            >
              {scenarioLabels[id]}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </section>

      <Card>
        <CardHeader>
          <CardDescription>Saldo total</CardDescription>
          <CardTitle className="font-mono text-2xl font-semibold tabular-nums sm:text-3xl">
            {formatRupiah(totalSaldo)}
          </CardTitle>
          <CardDescription>
            Dihitung dari saldo awal dan transaksi aktif di {data.accounts.length}{" "}
            akun.
          </CardDescription>
        </CardHeader>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Ringkasan bulan ini</CardTitle>
          <CardDescription>{monthFormatter.format(now)}</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-4">
            <div className="min-w-0">
              <p className="text-sm text-muted-foreground">Pemasukan</p>
              <p className="font-mono text-base font-medium tabular-nums text-income sm:text-lg">
                {formatRupiah(summary.income)}
              </p>
            </div>
            <div className="min-w-0">
              <p className="text-sm text-muted-foreground">Pengeluaran</p>
              <p className="font-mono text-base font-medium tabular-nums text-expense sm:text-lg">
                {formatRupiah(summary.expense)}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Transaksi terbaru</CardTitle>
          <CardDescription>
            {activeTransactions.length} transaksi aktif, terbaru di atas.
          </CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          {activeTransactions.length === 0 ? (
            <Empty className="p-8">
              <EmptyHeader>
                <EmptyTitle>Belum ada transaksi</EmptyTitle>
                <EmptyDescription>
                  Transaksi yang dicatat akan muncul di sini.
                </EmptyDescription>
              </EmptyHeader>
            </Empty>
          ) : (
            <ul className="divide-y divide-border">
              {activeTransactions.map((item) => (
                <TransactionRow
                  key={item.id}
                  item={item}
                  accounts={accounts}
                  categories={categories}
                />
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </main>
  )
}
