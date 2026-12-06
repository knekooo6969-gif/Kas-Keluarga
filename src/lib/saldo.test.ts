import { describe, expect, it } from "vitest"

import { hitungSaldo, type Transaction } from "./saldo"

const account = { id: "acc-1", opening_balance: 100_000 }

function tx(overrides: Partial<Transaction>): Transaction {
  return {
    type: "income",
    account_id: "acc-1",
    amount: 0,
    ...overrides,
  }
}

describe("hitungSaldo", () => {
  it("mengembalikan opening balance saat daftar kosong", () => {
    expect(hitungSaldo(account, [])).toBe(100_000)
  })

  it("menambah income dan mengurangi expense untuk account terkait", () => {
    const transaksi = [
      tx({ type: "income", amount: 500_000 }),
      tx({ type: "expense", amount: 200_000 }),
    ]

    expect(hitungSaldo(account, transaksi)).toBe(400_000)
  })

  it("mengabaikan transaksi milik account lain", () => {
    const transaksi = [
      tx({ type: "income", account_id: "acc-2", amount: 500_000 }),
      tx({ type: "expense", account_id: "acc-2", amount: 200_000 }),
    ]

    expect(hitungSaldo(account, transaksi)).toBe(100_000)
  })

  it("mengurangi saldo saat transfer keluar", () => {
    const transaksi = [
      tx({ type: "transfer", account_id: "acc-1", counter_account_id: "acc-2", amount: 75_000 }),
    ]

    expect(hitungSaldo(account, transaksi)).toBe(25_000)
  })

  it("menambah saldo saat transfer masuk", () => {
    const transaksi = [
      tx({ type: "transfer", account_id: "acc-2", counter_account_id: "acc-1", amount: 75_000 }),
    ]

    expect(hitungSaldo(account, transaksi)).toBe(175_000)
  })

  it("mengabaikan transaksi soft-deleted", () => {
    const transaksi = [
      tx({ type: "income", amount: 500_000, deleted_at: "2026-01-01T00:00:00Z" }),
      tx({ type: "expense", amount: 200_000, deleted_at: "2026-01-01T00:00:00Z" }),
      tx({
        type: "transfer",
        account_id: "acc-2",
        counter_account_id: "acc-1",
        amount: 75_000,
        deleted_at: "2026-01-01T00:00:00Z",
      }),
    ]

    expect(hitungSaldo(account, transaksi)).toBe(100_000)
  })

  it("menghitung angka besar tanpa kehilangan presisi", () => {
    const transaksi = [
      tx({ type: "income", amount: 900_000_000_000 }),
      tx({ type: "expense", amount: 100_000_000_000 }),
    ]

    expect(hitungSaldo({ id: "acc-1", opening_balance: 1_000_000_000_000 }, transaksi)).toBe(
      1_800_000_000_000
    )
  })
})
