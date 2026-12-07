import { describe, expect, it } from "vitest"
import {
  formatBulanIndo,
  formatTanggalIndo,
  hitungRingkasanBulan,
  hitungTotalSaldo,
  parseRupiahInput,
  urutkanTransaksi,
} from "./summary"

describe("summary helpers", () => {
  it("computes monthly income and expense while ignoring transfers and soft-deleted items", () => {
    const summary = hitungRingkasanBulan(
      [
        { type: "income", amount: 8_000_000, occurred_on: "2026-12-01", deleted_at: null },
        { type: "expense", amount: 1_250_000, occurred_on: "2026-12-03", deleted_at: null },
        { type: "transfer", amount: 2_000_000, occurred_on: "2026-12-04", deleted_at: null },
        { type: "expense", amount: 500_000, occurred_on: "2026-12-05", deleted_at: "2026-12-05T10:00:00Z" },
        { type: "income", amount: 5_000_000, occurred_on: "2026-11-28", deleted_at: null },
      ],
      "2026-12"
    )

    expect(summary.income).toBe(8_000_000)
    expect(summary.expense).toBe(1_250_000)
    expect(summary.net).toBe(6_750_000)
  })

  it("sums total balance across active accounts only", () => {
    const total = hitungTotalSaldo(
      [
        { id: "acc-1", opening_balance: 1_000_000, deleted_at: null },
        { id: "acc-2", opening_balance: 500_000, deleted_at: null },
        { id: "acc-3", opening_balance: 9_999_999, deleted_at: "2026-12-01T00:00:00Z" },
      ],
      [
        { type: "income", account_id: "acc-1", amount: 200_000, deleted_at: null },
        { type: "transfer", account_id: "acc-1", counter_account_id: "acc-2", amount: 300_000, deleted_at: null },
        { type: "expense", account_id: "acc-2", amount: 100_000, deleted_at: null },
      ]
    )

    expect(total).toBe(1_600_000)
  })

  it("sorts transactions by occurred_on desc then created_at desc", () => {
    const sorted = urutkanTransaksi([
      { occurred_on: "2026-12-01", created_at: 100 },
      { occurred_on: "2026-12-05", created_at: 50 },
      { occurred_on: "2026-12-05", created_at: 200 },
    ])

    expect(sorted).toEqual([
      { occurred_on: "2026-12-05", created_at: 200 },
      { occurred_on: "2026-12-05", created_at: 50 },
      { occurred_on: "2026-12-01", created_at: 100 },
    ])
  })

  it("parses integer Rupiah inputs and formats Indonesian dates", () => {
    expect(parseRupiahInput("150.000")).toBe(150_000)
    expect(parseRupiahInput("Rp 25000")).toBe(25_000)
    expect(parseRupiahInput("-500.000", true)).toBe(-500_000)
    expect(parseRupiahInput("")).toBeNull()
    expect(formatTanggalIndo("2026-12-06")).toContain("2026")
    expect(formatBulanIndo("2026-12")).toContain("2026")
  })
})
