import { describe, expect, it } from "vitest"

import { hitungRingkasanBulan, type MonthlyTransaction } from "./summary"

const month = "2026-12"

function tx(overrides: Partial<MonthlyTransaction>): MonthlyTransaction {
  return {
    type: "expense",
    amount: 0,
    occurred_on: `${month}-01`,
    ...overrides,
  }
}

describe("hitungRingkasanBulan", () => {
  it("menjumlahkan income dan expense pada bulan yang diminta", () => {
    const transaksi = [
      tx({ type: "income", amount: 8_500_000 }),
      tx({ type: "expense", amount: 350_000 }),
      tx({ type: "expense", amount: 150_000, occurred_on: "2026-11-30" }),
    ]

    expect(hitungRingkasanBulan(transaksi, month)).toEqual({
      income: 8_500_000,
      expense: 350_000,
    })
  })

  it("tidak menghitung transfer sebagai income atau expense", () => {
    const transaksi = [tx({ type: "transfer", amount: 500_000 })]

    expect(hitungRingkasanBulan(transaksi, month)).toEqual({ income: 0, expense: 0 })
  })

  it("mengabaikan transaksi soft-deleted", () => {
    const transaksi = [
      tx({ type: "income", amount: 8_500_000, deleted_at: "2026-12-02T00:00:00Z" }),
      tx({ type: "expense", amount: 350_000, deleted_at: "2026-12-02T00:00:00Z" }),
    ]

    expect(hitungRingkasanBulan(transaksi, month)).toEqual({ income: 0, expense: 0 })
  })

  it("mengembalikan nol untuk daftar kosong", () => {
    expect(hitungRingkasanBulan([], month)).toEqual({ income: 0, expense: 0 })
  })
})
