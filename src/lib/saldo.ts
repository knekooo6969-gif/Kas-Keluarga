export type TransactionType = "income" | "expense" | "transfer"

export interface Account {
  id: string
  opening_balance: number
}

export interface Transaction {
  type: TransactionType
  account_id: string
  counter_account_id?: string | null
  amount: number
  deleted_at?: string | null
}

export function hitungSaldo(account: Account, transaksi: Transaction[]): number {
  let saldo = account.opening_balance

  for (const t of transaksi) {
    if (t.deleted_at) continue

    if (t.type === "income" && t.account_id === account.id) {
      saldo += t.amount
    } else if (t.type === "expense" && t.account_id === account.id) {
      saldo -= t.amount
    } else if (t.type === "transfer") {
      if (t.account_id === account.id) saldo -= t.amount
      if (t.counter_account_id === account.id) saldo += t.amount
    }
  }

  return saldo
}
