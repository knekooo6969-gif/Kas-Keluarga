import type { TransactionType } from "./saldo"

export interface MonthlyTransaction {
  type: TransactionType
  amount: number
  occurred_on: string
  deleted_at?: string | null
}

export interface MonthlySummary {
  income: number
  expense: number
}

export function hitungRingkasanBulan(
  transaksi: MonthlyTransaction[],
  month: string
): MonthlySummary {
  let income = 0
  let expense = 0

  for (const t of transaksi) {
    if (t.deleted_at || !t.occurred_on.startsWith(month)) continue
    if (t.type === "income") income += t.amount
    else if (t.type === "expense") expense += t.amount
  }

  return { income, expense }
}
