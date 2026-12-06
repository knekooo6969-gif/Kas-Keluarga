import { describe, expect, it } from "vitest"

import { dummyData, dummyScenarios, type DummyDataset } from "./dummy"
import { hitungSaldo } from "../lib/saldo"

function totalSaldo(data: DummyDataset): number {
  return data.accounts.reduce(
    (total, account) => total + hitungSaldo(account, data.transactions),
    0
  )
}

describe("data dummy", () => {
  it("berisi 3 account, 8 kategori, dan 20 transaksi", () => {
    expect(dummyData.accounts).toHaveLength(3)
    expect(dummyData.categories).toHaveLength(8)
    expect(dummyData.transactions).toHaveLength(20)
  })

  it("memuat satu transfer dan satu transaksi soft-deleted", () => {
    expect(dummyData.transactions.filter((t) => t.type === "transfer")).toHaveLength(1)
    expect(dummyData.transactions.filter((t) => t.deleted_at)).toHaveLength(1)
  })

  it("memakai nominal integer positif dan relasi dalam household yang sama", () => {
    const accountIds = new Set(dummyData.accounts.map((account) => account.id))
    const categoryIds = new Set(dummyData.categories.map((category) => category.id))

    for (const item of dummyData.transactions) {
      expect(Number.isInteger(item.amount)).toBe(true)
      expect(item.amount).toBeGreaterThan(0)
      expect(item.household_id).toBe(dummyData.household.id)
      expect(accountIds.has(item.account_id)).toBe(true)
      if (item.counter_account_id) expect(accountIds.has(item.counter_account_id)).toBe(true)
      if (item.category_id) expect(categoryIds.has(item.category_id)).toBe(true)
    }
  })

  it("menyediakan kasus saldo sangat besar", () => {
    expect(totalSaldo(dummyScenarios.besar)).toBeGreaterThan(totalSaldo(dummyScenarios.normal))
    expect(totalSaldo(dummyScenarios.besar)).toBeGreaterThan(900_000_000_000)
  })

  it("menyediakan kasus nama kategori sangat panjang", () => {
    const longCategory = dummyScenarios.panjang.categories.find(
      (category) => category.id === "cat-rumah"
    )

    expect(longCategory?.name.length).toBeGreaterThan(60)
  })

  it("menyediakan kasus daftar transaksi kosong", () => {
    expect(dummyScenarios.kosong.transactions).toHaveLength(0)
  })
})
