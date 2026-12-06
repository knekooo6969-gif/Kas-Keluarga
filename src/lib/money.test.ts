import { describe, expect, it } from "vitest"

import { formatRupiah } from "./money"

describe("formatRupiah", () => {
  it("memformat rupiah dengan pemisah ribuan id-ID", () => {
    expect(formatRupiah(1_250_000)).toBe("Rp 1.250.000")
  })

  it("memformat nol", () => {
    expect(formatRupiah(0)).toBe("Rp 0")
  })

  it("memformat angka besar", () => {
    expect(formatRupiah(999_999_999_999)).toBe("Rp 999.999.999.999")
  })

  it("menaruh tanda minus di depan Rp untuk nilai negatif", () => {
    expect(formatRupiah(-1_250_000)).toBe("-Rp 1.250.000")
  })

  it.each([1.5, 0.1, NaN, Infinity, -Infinity])(
    "menolak nilai non-integer: %s",
    (amount) => {
      expect(() => formatRupiah(amount)).toThrow(TypeError)
    }
  )
})
