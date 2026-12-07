import { hitungSaldo, type Account, type Transaction } from "./saldo"
import type { AccountDoc, TransactionDoc } from "./models"

export interface MonthlySummary {
  yearMonth: string
  income: number
  expense: number
  net: number
}

export function getCurrentYearMonth(now: Date = new Date()): string {
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, "0")
  return `${year}-${month}`
}

export function getTodayIsoDate(now: Date = new Date()): string {
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, "0")
  const day = String(now.getDate()).padStart(2, "0")
  return `${year}-${month}-${day}`
}

export function hitungRingkasanBulan(
  transaksi: Array<Pick<TransactionDoc, "type" | "amount" | "occurred_on" | "deleted_at">>,
  yearMonth: string
): MonthlySummary {
  let income = 0
  let expense = 0

  for (const t of transaksi) {
    if (t.deleted_at) continue
    if (!t.occurred_on.startsWith(yearMonth)) continue

    if (t.type === "income") {
      income += t.amount
    } else if (t.type === "expense") {
      expense += t.amount
    }
  }

  return {
    yearMonth,
    income,
    expense,
    net: income - expense,
  }
}

export function hitungTotalSaldo(
  accounts: Array<Pick<AccountDoc, "id" | "opening_balance" | "deleted_at">>,
  transaksi: Transaction[]
): number {
  let total = 0
  for (const acc of accounts) {
    if (acc.deleted_at) continue
    const accountInput: Account = {
      id: acc.id,
      opening_balance: acc.opening_balance,
    }
    total += hitungSaldo(accountInput, transaksi)
  }
  return total
}

function createdAtMillis(value: unknown): number {
  if (!value) return 0
  if (typeof value === "number") return value
  if (typeof value === "string") {
    const parsed = Date.parse(value)
    return Number.isNaN(parsed) ? 0 : parsed
  }
  if (
    typeof value === "object" &&
    value !== null &&
    "toMillis" in value &&
    typeof (value as { toMillis: () => number }).toMillis === "function"
  ) {
    return (value as { toMillis: () => number }).toMillis()
  }
  return 0
}

export function urutkanTransaksi<T extends Pick<TransactionDoc, "occurred_on" | "created_at">>(
  transaksi: T[]
): T[] {
  return [...transaksi].sort((a, b) => {
    if (a.occurred_on !== b.occurred_on) {
      return a.occurred_on > b.occurred_on ? -1 : 1
    }
    return createdAtMillis(b.created_at) - createdAtMillis(a.created_at)
  })
}

const dateFormatter = new Intl.DateTimeFormat("id-ID", {
  day: "numeric",
  month: "short",
  year: "numeric",
})

const monthTitleFormatter = new Intl.DateTimeFormat("id-ID", {
  month: "long",
  year: "numeric",
})

export function formatTanggalIndo(occurredOn: string): string {
  const parts = occurredOn.split("-")
  if (parts.length !== 3) return occurredOn
  const year = Number(parts[0])
  const month = Number(parts[1]) - 1
  const day = Number(parts[2])
  const d = new Date(year, month, day)
  if (Number.isNaN(d.getTime())) return occurredOn
  return dateFormatter.format(d)
}

export function formatBulanIndo(yearMonth: string): string {
  const parts = yearMonth.split("-")
  if (parts.length !== 2) return yearMonth
  const year = Number(parts[0])
  const month = Number(parts[1]) - 1
  const d = new Date(year, month, 1)
  if (Number.isNaN(d.getTime())) return yearMonth
  return monthTitleFormatter.format(d)
}

export function parseRupiahInput(raw: string, allowNegative = false): number | null {
  const trimmed = raw.trim()
  if (!trimmed) return null
  const isNegative = allowNegative && trimmed.startsWith("-")
  const digits = trimmed.replace(/\D/g, "")
  if (!digits) return null
  const num = Number(digits)
  if (!Number.isSafeInteger(num)) return null
  return isNegative ? -num : num
}
