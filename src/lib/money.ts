const formatter = new Intl.NumberFormat("id-ID", {
  maximumFractionDigits: 0,
})

export function formatRupiah(amount: number): string {
  if (!Number.isInteger(amount)) {
    throw new TypeError("formatRupiah: amount must be an integer")
  }

  const sign = amount < 0 ? "-" : ""
  return `${sign}Rp ${formatter.format(Math.abs(amount))}`
}
