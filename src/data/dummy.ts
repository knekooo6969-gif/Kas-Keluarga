import type { TransactionType } from "@/lib/saldo"

export type AccountType = "cash" | "bank" | "ewallet" | "other"
export type CategoryType = "income" | "expense"
export type MemberRole = "owner" | "member"

export interface Household {
  id: string
  name: string
  timezone: string
  created_at: string
  updated_at: string
  deleted_at?: string | null
}

export interface Member {
  id: string
  household_id: string
  name: string
  role: MemberRole
  user_id: string | null
  updated_by: string | null
  created_at: string
  updated_at: string
  deleted_at?: string | null
}

export interface Account {
  id: string
  household_id: string
  name: string
  type: AccountType
  institution: string | null
  opening_balance: number
  sort_order: number
  updated_by: string | null
  created_at: string
  updated_at: string
  deleted_at?: string | null
}

export interface Category {
  id: string
  household_id: string
  name: string
  type: CategoryType
  icon: string | null
  color_token: string | null
  sort_order: number
  updated_by: string | null
  created_at: string
  updated_at: string
  deleted_at?: string | null
}

export interface Transaction {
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
  created_at: string
  updated_at: string
  deleted_at?: string | null
}

export interface DummyDataset {
  household: Household
  members: Member[]
  accounts: Account[]
  categories: Category[]
  transactions: Transaction[]
}

export type ScenarioId = "normal" | "besar" | "panjang" | "kosong"

const now = new Date()
const year = now.getFullYear()
const month = now.getMonth()

function pad(value: number): string {
  return String(value).padStart(2, "0")
}

function dateThisMonth(daysBeforeToday: number): string {
  const day = Math.max(1, now.getDate() - daysBeforeToday)
  return `${year}-${pad(month + 1)}-${pad(day)}`
}

function timeThisMonth(daysBeforeToday: number, hour: number): string {
  const day = Math.max(1, now.getDate() - daysBeforeToday)
  return new Date(Date.UTC(year, month, day, hour)).toISOString()
}

const householdId = "hh-1"

const household: Household = {
  id: householdId,
  name: "Keluarga Budi",
  timezone: "Asia/Jakarta",
  created_at: timeThisMonth(30, 8),
  updated_at: timeThisMonth(30, 8),
  deleted_at: null,
}

const members: Member[] = [
  {
    id: "mem-1",
    household_id: householdId,
    name: "Budi",
    role: "owner",
    user_id: null,
    updated_by: null,
    created_at: timeThisMonth(30, 8),
    updated_at: timeThisMonth(30, 8),
    deleted_at: null,
  },
  {
    id: "mem-2",
    household_id: householdId,
    name: "Sari",
    role: "member",
    user_id: null,
    updated_by: null,
    created_at: timeThisMonth(30, 8),
    updated_at: timeThisMonth(30, 8),
    deleted_at: null,
  },
]

const accounts: Account[] = [
  {
    id: "acc-bca",
    household_id: householdId,
    name: "BCA",
    type: "bank",
    institution: "BCA",
    opening_balance: 5_000_000,
    sort_order: 1,
    updated_by: null,
    created_at: timeThisMonth(30, 8),
    updated_at: timeThisMonth(30, 8),
    deleted_at: null,
  },
  {
    id: "acc-tunai",
    household_id: householdId,
    name: "Dompet tunai",
    type: "cash",
    institution: null,
    opening_balance: 750_000,
    sort_order: 2,
    updated_by: null,
    created_at: timeThisMonth(30, 8),
    updated_at: timeThisMonth(30, 8),
    deleted_at: null,
  },
  {
    id: "acc-gopay",
    household_id: householdId,
    name: "GoPay",
    type: "ewallet",
    institution: "Gojek",
    opening_balance: 250_000,
    sort_order: 3,
    updated_by: null,
    created_at: timeThisMonth(30, 8),
    updated_at: timeThisMonth(30, 8),
    deleted_at: null,
  },
]

const categories: Category[] = [
  {
    id: "cat-gaji",
    household_id: householdId,
    name: "Gaji",
    type: "income",
    icon: "wallet",
    color_token: "income",
    sort_order: 1,
    updated_by: null,
    created_at: timeThisMonth(30, 8),
    updated_at: timeThisMonth(30, 8),
    deleted_at: null,
  },
  {
    id: "cat-bonus",
    household_id: householdId,
    name: "Bonus",
    type: "income",
    icon: "gift",
    color_token: "income",
    sort_order: 2,
    updated_by: null,
    created_at: timeThisMonth(30, 8),
    updated_at: timeThisMonth(30, 8),
    deleted_at: null,
  },
  {
    id: "cat-makan",
    household_id: householdId,
    name: "Makan & Minum",
    type: "expense",
    icon: "utensils",
    color_token: "expense",
    sort_order: 3,
    updated_by: null,
    created_at: timeThisMonth(30, 8),
    updated_at: timeThisMonth(30, 8),
    deleted_at: null,
  },
  {
    id: "cat-transport",
    household_id: householdId,
    name: "Transportasi",
    type: "expense",
    icon: "bus",
    color_token: "expense",
    sort_order: 4,
    updated_by: null,
    created_at: timeThisMonth(30, 8),
    updated_at: timeThisMonth(30, 8),
    deleted_at: null,
  },
  {
    id: "cat-belanja",
    household_id: householdId,
    name: "Belanja Rumah Tangga",
    type: "expense",
    icon: "shopping-basket",
    color_token: "expense",
    sort_order: 5,
    updated_by: null,
    created_at: timeThisMonth(30, 8),
    updated_at: timeThisMonth(30, 8),
    deleted_at: null,
  },
  {
    id: "cat-listrik",
    household_id: householdId,
    name: "Listrik & Internet",
    type: "expense",
    icon: "plug",
    color_token: "expense",
    sort_order: 6,
    updated_by: null,
    created_at: timeThisMonth(30, 8),
    updated_at: timeThisMonth(30, 8),
    deleted_at: null,
  },
  {
    id: "cat-admin",
    household_id: householdId,
    name: "Biaya Admin",
    type: "expense",
    icon: "receipt",
    color_token: "warning",
    sort_order: 7,
    updated_by: null,
    created_at: timeThisMonth(30, 8),
    updated_at: timeThisMonth(30, 8),
    deleted_at: null,
  },
  {
    id: "cat-rumah",
    household_id: householdId,
    name: "Perawatan Rumah dan Perbaikan",
    type: "expense",
    icon: "hammer",
    color_token: "expense",
    sort_order: 8,
    updated_by: null,
    created_at: timeThisMonth(30, 8),
    updated_at: timeThisMonth(30, 8),
    deleted_at: null,
  },
]

function transaction(
  input: Omit<
    Transaction,
    "household_id" | "counter_account_id" | "category_id" | "note" | "updated_by" | "updated_at" | "deleted_at"
  > & {
    counter_account_id?: string | null
    category_id?: string | null
    note?: string | null
    deleted_at?: string | null
  }
): Transaction {
  return {
    household_id: householdId,
    counter_account_id: null,
    category_id: null,
    note: null,
    updated_by: null,
    updated_at: input.created_at,
    deleted_at: null,
    ...input,
  }
}

const transactions: Transaction[] = [
  transaction({
    id: "tx-01",
    type: "income",
    account_id: "acc-bca",
    category_id: "cat-gaji",
    amount: 8_500_000,
    occurred_on: dateThisMonth(5),
    note: "Gaji bulan ini",
    created_by: "mem-1",
    created_at: timeThisMonth(5, 9),
  }),
  transaction({
    id: "tx-02",
    type: "expense",
    account_id: "acc-tunai",
    category_id: "cat-makan",
    amount: 85_000,
    occurred_on: dateThisMonth(5),
    note: "Makan siang",
    created_by: "mem-2",
    created_at: timeThisMonth(5, 12),
  }),
  transaction({
    id: "tx-03",
    type: "expense",
    account_id: "acc-gopay",
    category_id: "cat-transport",
    amount: 32_000,
    occurred_on: dateThisMonth(4),
    note: "Ojek online",
    created_by: "mem-1",
    created_at: timeThisMonth(4, 8),
  }),
  transaction({
    id: "tx-04",
    type: "expense",
    account_id: "acc-bca",
    category_id: "cat-belanja",
    amount: 425_000,
    occurred_on: dateThisMonth(4),
    note: "Belanja mingguan",
    created_by: "mem-2",
    created_at: timeThisMonth(4, 17),
  }),
  transaction({
    id: "tx-05",
    type: "expense",
    account_id: "acc-bca",
    category_id: "cat-listrik",
    amount: 350_000,
    occurred_on: dateThisMonth(3),
    note: "Tagihan listrik",
    created_by: "mem-1",
    created_at: timeThisMonth(3, 10),
  }),
  transaction({
    id: "tx-06",
    type: "income",
    account_id: "acc-bca",
    category_id: "cat-bonus",
    amount: 1_250_000,
    occurred_on: dateThisMonth(3),
    note: "Bonus proyek",
    created_by: "mem-1",
    created_at: timeThisMonth(3, 14),
  }),
  transaction({
    id: "tx-07",
    type: "expense",
    account_id: "acc-bca",
    category_id: "cat-makan",
    amount: 120_000,
    occurred_on: dateThisMonth(2),
    note: "Makan keluarga",
    created_by: "mem-2",
    created_at: timeThisMonth(2, 12),
  }),
  transaction({
    id: "tx-08",
    type: "transfer",
    account_id: "acc-bca",
    counter_account_id: "acc-tunai",
    amount: 500_000,
    occurred_on: dateThisMonth(2),
    note: "Tarik tunai",
    created_by: "mem-1",
    created_at: timeThisMonth(2, 15),
  }),
  transaction({
    id: "tx-09",
    type: "expense",
    account_id: "acc-tunai",
    category_id: "cat-makan",
    amount: 45_000,
    occurred_on: dateThisMonth(1),
    note: "Sarapan",
    created_by: "mem-2",
    created_at: timeThisMonth(1, 8),
  }),
  transaction({
    id: "tx-10",
    type: "expense",
    account_id: "acc-tunai",
    category_id: "cat-transport",
    amount: 28_000,
    occurred_on: dateThisMonth(1),
    note: "Parkir",
    created_by: "mem-1",
    created_at: timeThisMonth(1, 9),
  }),
  transaction({
    id: "tx-11",
    type: "expense",
    account_id: "acc-gopay",
    category_id: "cat-belanja",
    amount: 210_000,
    occurred_on: dateThisMonth(1),
    note: "Belanja online",
    created_by: "mem-2",
    created_at: timeThisMonth(1, 13),
  }),
  transaction({
    id: "tx-12",
    type: "expense",
    account_id: "acc-bca",
    category_id: "cat-admin",
    amount: 6_500,
    occurred_on: dateThisMonth(1),
    note: "Biaya admin bulanan",
    created_by: "mem-1",
    created_at: timeThisMonth(1, 16),
  }),
  transaction({
    id: "tx-13",
    type: "expense",
    account_id: "acc-bca",
    category_id: "cat-rumah",
    amount: 1_750_000,
    occurred_on: dateThisMonth(2),
    note: "Perbaikan keran dan cat dapur",
    created_by: "mem-1",
    created_at: timeThisMonth(2, 11),
  }),
  transaction({
    id: "tx-14",
    type: "income",
    account_id: "acc-bca",
    category_id: "cat-gaji",
    amount: 6_750_000,
    occurred_on: dateThisMonth(0),
    note: "Gaji pasangan",
    created_by: "mem-2",
    created_at: timeThisMonth(0, 9),
  }),
  transaction({
    id: "tx-15",
    type: "expense",
    account_id: "acc-tunai",
    category_id: "cat-makan",
    amount: 65_000,
    occurred_on: dateThisMonth(0),
    note: "Makan siang",
    created_by: "mem-1",
    created_at: timeThisMonth(0, 12),
  }),
  transaction({
    id: "tx-16",
    type: "expense",
    account_id: "acc-gopay",
    category_id: "cat-transport",
    amount: 35_000,
    occurred_on: dateThisMonth(0),
    note: "Ojek online",
    created_by: "mem-2",
    created_at: timeThisMonth(0, 13),
  }),
  transaction({
    id: "tx-17",
    type: "expense",
    account_id: "acc-bca",
    category_id: "cat-belanja",
    amount: 180_000,
    occurred_on: dateThisMonth(0),
    note: "Belanja sayur",
    created_by: "mem-1",
    created_at: timeThisMonth(0, 14),
  }),
  transaction({
    id: "tx-18",
    type: "expense",
    account_id: "acc-gopay",
    category_id: "cat-listrik",
    amount: 275_000,
    occurred_on: dateThisMonth(0),
    note: "Paket internet",
    created_by: "mem-2",
    created_at: timeThisMonth(0, 15),
  }),
  transaction({
    id: "tx-19",
    type: "expense",
    account_id: "acc-tunai",
    category_id: "cat-rumah",
    amount: 320_000,
    occurred_on: dateThisMonth(0),
    note: "Ganti lampu teras",
    created_by: "mem-1",
    created_at: timeThisMonth(0, 16),
  }),
  transaction({
    id: "tx-20",
    type: "expense",
    account_id: "acc-bca",
    category_id: "cat-belanja",
    amount: 999_000,
    occurred_on: dateThisMonth(0),
    note: "Salah input, sudah dihapus",
    created_by: "mem-2",
    created_at: timeThisMonth(0, 17),
    deleted_at: timeThisMonth(0, 18),
  }),
]

export const dummyData: DummyDataset = {
  household,
  members,
  accounts,
  categories,
  transactions,
}

const hugeAccounts = accounts.map((account) =>
  account.id === "acc-bca" ? { ...account, opening_balance: 987_654_321_000 } : account
)

const longCategoryName =
  "Perawatan rumah, perbaikan kecil, penggantian suku cadang perabot, dan jasa tukang"

const longTransactions = transactions.map((item) =>
  item.category_id === "cat-rumah"
    ? { ...item, note: "Perbaikan beberapa bagian rumah sekaligus oleh tukang langganan" }
    : item
)

export const dummyScenarios: Record<ScenarioId, DummyDataset> = {
  normal: dummyData,
  besar: { ...dummyData, accounts: hugeAccounts },
  panjang: {
    ...dummyData,
    categories: categories.map((category) =>
      category.id === "cat-rumah" ? { ...category, name: longCategoryName } : category
    ),
    transactions: longTransactions,
  },
  kosong: { ...dummyData, transactions: [] },
}

export const scenarioLabels: Record<ScenarioId, string> = {
  normal: "Normal",
  besar: "Saldo besar",
  panjang: "Nama panjang",
  kosong: "Kosong",
}
