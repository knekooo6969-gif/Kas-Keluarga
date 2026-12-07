import type { TransactionType } from "./saldo"

export type MemberRole = "owner" | "member"
export type AccountType = "cash" | "bank" | "ewallet" | "other"
export type CategoryType = "income" | "expense"
export type ColorToken = "income" | "expense" | "warning" | "neutral" | "primary"

export const MAX_RUPIAH_AMOUNT = 1_000_000_000_000
export const ID_PATTERN = /^[a-zA-Z0-9_-]+$/
export const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/

export interface HouseholdDoc {
  id: string
  name: string
  timezone: string
  owner_uid: string
  created_at: unknown
  updated_at: unknown
  deleted_at: unknown | null
}

export interface MemberDoc {
  id: string
  household_id: string
  name: string
  role: MemberRole
  user_id: string | null
  updated_by: string | null
  created_at: unknown
  updated_at: unknown
  deleted_at: unknown | null
}

export interface AccountDoc {
  id: string
  household_id: string
  name: string
  type: AccountType
  institution: string | null
  opening_balance: number
  sort_order: number
  updated_by: string | null
  created_at: unknown
  updated_at: unknown
  deleted_at: unknown | null
}

export interface CategoryDoc {
  id: string
  household_id: string
  name: string
  type: CategoryType
  icon: string | null
  color_token: ColorToken | null
  sort_order: number
  updated_by: string | null
  created_at: unknown
  updated_at: unknown
  deleted_at: unknown | null
}

export interface TransactionDoc {
  id: string
  household_id: string
  type: TransactionType
  account_id: string
  counter_account_id: string | null
  category_id: string | null
  amount: number
  occurred_on: string
  note: string | null
  created_by: string
  updated_by: string | null
  created_at: unknown
  updated_at: unknown
  deleted_at: string | null
}

export interface DefaultCategorySeed {
  id: string
  name: string
  type: CategoryType
  icon: string
  color_token: ColorToken
  sort_order: number
}

export const DEFAULT_CATEGORIES: readonly DefaultCategorySeed[] = [
  { id: "cat-gaji", name: "Gaji", type: "income", icon: "wallet", color_token: "income", sort_order: 10 },
  { id: "cat-bonus", name: "Bonus", type: "income", icon: "sparkles", color_token: "income", sort_order: 20 },
  { id: "cat-makan", name: "Makan & Minum", type: "expense", icon: "utensils", color_token: "expense", sort_order: 30 },
  { id: "cat-transport", name: "Transportasi", type: "expense", icon: "car", color_token: "expense", sort_order: 40 },
  { id: "cat-rumah", name: "Belanja Rumah", type: "expense", icon: "shopping-bag", color_token: "expense", sort_order: 50 },
  { id: "cat-tagihan", name: "Listrik & Air", type: "expense", icon: "zap", color_token: "warning", sort_order: 60 },
  { id: "cat-kesehatan", name: "Kesehatan", type: "expense", icon: "heart-pulse", color_token: "expense", sort_order: 70 },
  { id: "cat-biaya-admin", name: "Biaya admin", type: "expense", icon: "receipt", color_token: "neutral", sort_order: 80 },
]

export function assertValidId(value: string, fieldName: string): string {
  const trimmed = value.trim()
  if (trimmed.length < 1 || trimmed.length > 128 || !ID_PATTERN.test(trimmed)) {
    throw new Error(`${fieldName}: invalid identifier`)
  }
  return trimmed
}

export function assertBoundedText(
  value: string,
  fieldName: string,
  minLen: number,
  maxLen: number
): string {
  const trimmed = value.trim()
  if (trimmed.length < minLen || trimmed.length > maxLen) {
    throw new Error(`${fieldName}: length must be between ${minLen} and ${maxLen}`)
  }
  return trimmed
}

export function assertIntegerRupiah(
  value: number,
  fieldName: string,
  options: { allowNegative?: boolean; allowZero?: boolean } = {}
): number {
  if (!Number.isInteger(value)) {
    throw new TypeError(`${fieldName}: amount must be an integer rupiah`)
  }
  if (!options.allowNegative && value < 0) {
    throw new RangeError(`${fieldName}: amount cannot be negative`)
  }
  if (!options.allowZero && value === 0) {
    throw new RangeError(`${fieldName}: amount must be greater than zero`)
  }
  if (Math.abs(value) > MAX_RUPIAH_AMOUNT) {
    throw new RangeError(`${fieldName}: amount exceeds safe range`)
  }
  return value
}

export function assertOccurredOn(value: string): string {
  const trimmed = value.trim()
  if (!DATE_PATTERN.test(trimmed)) {
    throw new Error("occurred_on: must match YYYY-MM-DD")
  }
  return trimmed
}

export interface TransactionInput {
  type: TransactionType
  account_id: string
  counter_account_id?: string | null
  category_id?: string | null
  amount: number
  occurred_on: string
  note?: string | null
  category_type?: CategoryType
}

export function validateTransactionInput(input: TransactionInput): {
  type: TransactionType
  account_id: string
  counter_account_id: string | null
  category_id: string | null
  amount: number
  occurred_on: string
  note: string | null
} {
  const accountId = assertValidId(input.account_id, "account_id")
  const amount = assertIntegerRupiah(input.amount, "amount", {
    allowNegative: false,
    allowZero: false,
  })
  const occurredOn = assertOccurredOn(input.occurred_on)
  const note =
    input.note && input.note.trim().length > 0
      ? assertBoundedText(input.note, "note", 1, 500)
      : null

  if (input.type === "transfer") {
    if (!input.counter_account_id) {
      throw new Error("counter_account_id: required for transfer")
    }
    const counterAccountId = assertValidId(
      input.counter_account_id,
      "counter_account_id"
    )
    if (counterAccountId === accountId) {
      throw new Error("counter_account_id: must differ from account_id")
    }
    if (input.category_id != null) {
      throw new Error("category_id: must be null for transfer")
    }
    return {
      type: "transfer",
      account_id: accountId,
      counter_account_id: counterAccountId,
      category_id: null,
      amount,
      occurred_on: occurredOn,
      note,
    }
  }

  if (input.counter_account_id != null) {
    throw new Error("counter_account_id: must be null for income/expense")
  }
  if (!input.category_id) {
    throw new Error("category_id: required for income/expense")
  }
  const categoryId = assertValidId(input.category_id, "category_id")
  if (input.category_type && input.category_type !== input.type) {
    throw new Error("category_id: category type must match transaction type")
  }

  return {
    type: input.type,
    account_id: accountId,
    counter_account_id: null,
    category_id: categoryId,
    amount,
    occurred_on: occurredOn,
    note,
  }
}
