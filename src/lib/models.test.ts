import { describe, expect, it } from "vitest"
import {
  assertIntegerRupiah,
  assertOccurredOn,
  assertValidId,
  DEFAULT_CATEGORIES,
  validateTransactionInput,
} from "./models"

describe("models validation (DATA-MODEL.md invariants)", () => {
  it("accepts valid integer Rupiah and rejects floats or zero", () => {
    expect(assertIntegerRupiah(50000, "amount")).toBe(50000)
    expect(() => assertIntegerRupiah(12.5, "amount")).toThrow()
    expect(() => assertIntegerRupiah(0, "amount")).toThrow()
    expect(() => assertIntegerRupiah(-1000, "amount")).toThrow()
    expect(
      assertIntegerRupiah(-500000, "opening_balance", {
        allowNegative: true,
        allowZero: true,
      })
    ).toBe(-500000)
  })

  it("validates identifiers and occurred_on date strings", () => {
    expect(assertValidId("hh-123_abc", "household_id")).toBe("hh-123_abc")
    expect(() => assertValidId("bad/id", "household_id")).toThrow()
    expect(assertOccurredOn("2026-12-06")).toBe("2026-12-06")
    expect(() => assertOccurredOn("06-12-2026")).toThrow()
  })

  it("validates income/expense rules and category type alignment", () => {
    const validIncome = validateTransactionInput({
      type: "income",
      account_id: "acc-bca",
      category_id: "cat-gaji",
      category_type: "income",
      amount: 5_000_000,
      occurred_on: "2026-12-01",
      note: "Gaji bulanan",
    })
    expect(validIncome.counter_account_id).toBeNull()
    expect(validIncome.category_id).toBe("cat-gaji")

    expect(() =>
      validateTransactionInput({
        type: "income",
        account_id: "acc-bca",
        category_id: "cat-makan",
        category_type: "expense",
        amount: 50_000,
        occurred_on: "2026-12-01",
      })
    ).toThrow()

    expect(() =>
      validateTransactionInput({
        type: "expense",
        account_id: "acc-bca",
        counter_account_id: "acc-gopay",
        category_id: "cat-makan",
        amount: 25_000,
        occurred_on: "2026-12-01",
      })
    ).toThrow()
  })

  it("validates transfer rules (two distinct accounts, null category)", () => {
    const validTransfer = validateTransactionInput({
      type: "transfer",
      account_id: "acc-bca",
      counter_account_id: "acc-gopay",
      amount: 200_000,
      occurred_on: "2026-12-02",
    })
    expect(validTransfer.category_id).toBeNull()
    expect(validTransfer.counter_account_id).toBe("acc-gopay")

    expect(() =>
      validateTransactionInput({
        type: "transfer",
        account_id: "acc-bca",
        counter_account_id: "acc-bca",
        amount: 200_000,
        occurred_on: "2026-12-02",
      })
    ).toThrow()

    expect(() =>
      validateTransactionInput({
        type: "transfer",
        account_id: "acc-bca",
        counter_account_id: "acc-gopay",
        category_id: "cat-makan",
        amount: 200_000,
        occurred_on: "2026-12-02",
      })
    ).toThrow()
  })

  it("provides default Indonesian categories including Biaya admin", () => {
    expect(DEFAULT_CATEGORIES.some((c) => c.name === "Gaji" && c.type === "income")).toBe(true)
    expect(DEFAULT_CATEGORIES.some((c) => c.name === "Biaya admin" && c.type === "expense")).toBe(true)
  })
})
