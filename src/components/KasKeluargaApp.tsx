import * as React from "react"
import { onAuthStateChanged, type User } from "firebase/auth"
import { Home, Plus, Settings, Wallet } from "lucide-react"
import { auth } from "@/lib/firebase"
import {
  getHousehold,
  getHouseholdAccess,
  listActiveAccounts,
  listActiveCategories,
  listActiveMembers,
  listActiveTransactions,
  listUserHouseholds,
  syncUserProfile,
} from "@/lib/firestore-repo"
import type {
  AccountDoc,
  CategoryDoc,
  MemberDoc,
  MemberRole,
  TransactionDoc,
} from "@/lib/models"
import type { TransactionType } from "@/lib/saldo"
import { getCurrentYearMonth } from "@/lib/summary"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { Toaster } from "@/components/ui/sonner"
import { AccountsView } from "./AccountsView"
import { AuthGate } from "./AuthGate"
import { BerandaView } from "./BerandaView"
import { ErrorBoundary } from "./ErrorBoundary"
import { HouseholdOnboarding } from "./HouseholdOnboarding"
import { SettingsView } from "./SettingsView"
import { ThemeToggle, useAppTheme } from "./ThemeToggle"
import { TransactionFormSheet } from "./TransactionFormSheet"

type AppTab = "beranda" | "akun" | "pengaturan"

function AppContent() {
  const theme = useAppTheme()
  const [authReady, setAuthReady] = React.useState(false)
  const [user, setUser] = React.useState<User | null>(null)

  const [resolvingHousehold, setResolvingHousehold] = React.useState(false)
  const [householdId, setHouseholdId] = React.useState<string | null>(null)
  const [householdName, setHouseholdName] = React.useState("Kas Keluarga")
  const [memberId, setMemberId] = React.useState<string | null>(null)
  const [userRole, setUserRole] = React.useState<MemberRole>("member")

  const [activeTab, setActiveTab] = React.useState<AppTab>("beranda")
  const [selectedMonth, setSelectedMonth] = React.useState(() =>
    getCurrentYearMonth()
  )

  const [accounts, setAccounts] = React.useState<AccountDoc[]>([])
  const [categories, setCategories] = React.useState<CategoryDoc[]>([])
  const [members, setMembers] = React.useState<MemberDoc[]>([])
  const [transactions, setTransactions] = React.useState<TransactionDoc[]>([])
  const [loadingData, setLoadingData] = React.useState(false)
  const [dataError, setDataError] = React.useState<string | null>(null)

  const [txSheetOpen, setTxSheetOpen] = React.useState(false)
  const [txDefaultType, setTxDefaultType] =
    React.useState<TransactionType>("expense")
  const [editingTx, setEditingTx] = React.useState<TransactionDoc | null>(null)

  const loadHouseholdData = React.useCallback(async (hhId: string) => {
    setLoadingData(true)
    setDataError(null)
    try {
      const [hh, access, accRows, catRows, memRows, txRows] = await Promise.all([
        getHousehold(hhId),
        getHouseholdAccess(hhId),
        listActiveAccounts(hhId),
        listActiveCategories(hhId),
        listActiveMembers(hhId),
        listActiveTransactions(hhId),
      ])

      if (hh?.name) setHouseholdName(hh.name)
      if (access) {
        setMemberId(access.member_id)
        setUserRole(access.role)
      }
      setAccounts(accRows)
      setCategories(catRows)
      setMembers(memRows)
      setTransactions(txRows)
    } catch (error) {
      setDataError(
        error instanceof Error
          ? error.message
          : "Terjadi kesalahan saat mengambil data rumah tangga."
      )
    } finally {
      setLoadingData(false)
    }
  }, [])

  const resolveUserAndHousehold = React.useCallback(
    async (currentUser: User) => {
      setResolvingHousehold(true)
      setDataError(null)
      try {
        const displayName =
          currentUser.displayName?.trim() ||
          currentUser.email?.split("@")[0] ||
          "Pengguna"
        const email = currentUser.email || `${currentUser.uid}@users.local`

        await syncUserProfile({
          uid: currentUser.uid,
          email,
          displayName,
        })

        const userHouseholds = await listUserHouseholds()
        if (userHouseholds.length === 0) {
          setHouseholdId(null)
          setMemberId(null)
          return
        }

        const primary = userHouseholds[0]
        setHouseholdId(primary.household_id)
        setHouseholdName(primary.household_name)
        setUserRole(primary.role)
        await loadHouseholdData(primary.household_id)
      } catch (error) {
        setDataError(
          error instanceof Error
            ? error.message
            : "Gagal memuat profil akun. Silakan coba lagi."
        )
      } finally {
        setResolvingHousehold(false)
      }
    },
    [loadHouseholdData]
  )

  React.useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser)
      setAuthReady(true)

      if (!nextUser) {
        setHouseholdId(null)
        setMemberId(null)
        setAccounts([])
        setCategories([])
        setMembers([])
        setTransactions([])
        setDataError(null)
        return
      }

      void resolveUserAndHousehold(nextUser)
    })

    return () => unsubscribe()
  }, [resolveUserAndHousehold])

  async function handleOnboardingCompleted(newHouseholdId: string) {
    setHouseholdId(newHouseholdId)
    await loadHouseholdData(newHouseholdId)
  }

  function handleOpenNewTransaction(defaultType: TransactionType = "expense") {
    setEditingTx(null)
    setTxDefaultType(defaultType)
    setTxSheetOpen(true)
  }

  function handleEditTransaction(tx: TransactionDoc) {
    setEditingTx(tx)
    setTxDefaultType(tx.type)
    setTxSheetOpen(true)
  }

  return (
    <>
      <Toaster theme={theme} position="top-center" />

      {!authReady ? (
        <div className="mx-auto flex min-h-svh max-w-2xl flex-col gap-4 px-4 py-8">
          <Skeleton className="h-10 w-40 rounded-lg" />
          <Skeleton className="h-36 w-full rounded-xl" />
          <Skeleton className="h-64 w-full rounded-xl" />
        </div>
      ) : !user ? (
        <AuthGate theme={theme} onThemeChange={() => {}} />
      ) : resolvingHousehold && !householdId ? (
        <div className="mx-auto flex min-h-svh max-w-2xl flex-col gap-4 px-4 py-8">
          <Skeleton className="h-10 w-48 rounded-lg" />
          <Skeleton className="h-36 w-full rounded-xl" />
          <Skeleton className="h-56 w-full rounded-xl" />
        </div>
      ) : !householdId ? (
        dataError ? (
          <div className="mx-auto flex min-h-svh max-w-md flex-col justify-center gap-4 px-4">
            <div
              role="alert"
              className="rounded-lg border border-destructive/30 bg-background p-4 text-sm text-destructive"
            >
              {dataError}
            </div>
            <Button
              type="button"
              onClick={() => void resolveUserAndHousehold(user)}
              className="min-h-11"
            >
              Coba Lagi
            </Button>
          </div>
        ) : (
          <HouseholdOnboarding
            defaultDisplayName={user.displayName ?? ""}
            theme={theme}
            onThemeChange={() => {}}
            onCompleted={handleOnboardingCompleted}
          />
        )
      ) : (
        <div className="flex min-h-svh flex-col bg-background text-foreground md:flex-row">
          <aside className="hidden w-64 shrink-0 flex-col justify-between border-r bg-sidebar px-4 py-6 md:flex">
            <div className="flex flex-col gap-6">
              <div>
                <p className="text-base font-semibold tracking-tight">
                  Kas Keluarga
                </p>
                <p className="truncate text-xs text-muted-foreground">
                  {householdName}
                </p>
              </div>

              <Button
                type="button"
                onClick={() => handleOpenNewTransaction("expense")}
                disabled={accounts.length === 0 || !memberId}
                className="min-h-11 w-full gap-2"
              >
                <Plus className="size-4" aria-hidden="true" />
                <span>Catat Transaksi</span>
              </Button>

              <nav aria-label="Menu utama" className="flex flex-col gap-1">
                <button
                  type="button"
                  onClick={() => setActiveTab("beranda")}
                  aria-current={activeTab === "beranda" ? "page" : undefined}
                  className={
                    activeTab === "beranda"
                      ? "flex min-h-11 items-center gap-2.5 rounded-lg bg-sidebar-accent px-3 text-sm font-medium text-sidebar-accent-foreground"
                      : "flex min-h-11 items-center gap-2.5 rounded-lg px-3 text-sm font-medium text-muted-foreground hover:bg-sidebar-accent/60 hover:text-foreground"
                  }
                >
                  <Home className="size-4" aria-hidden="true" />
                  <span>Beranda</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab("akun")}
                  aria-current={activeTab === "akun" ? "page" : undefined}
                  className={
                    activeTab === "akun"
                      ? "flex min-h-11 items-center gap-2.5 rounded-lg bg-sidebar-accent px-3 text-sm font-medium text-sidebar-accent-foreground"
                      : "flex min-h-11 items-center gap-2.5 rounded-lg px-3 text-sm font-medium text-muted-foreground hover:bg-sidebar-accent/60 hover:text-foreground"
                  }
                >
                  <Wallet className="size-4" aria-hidden="true" />
                  <span>Akun</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab("pengaturan")}
                  aria-current={activeTab === "pengaturan" ? "page" : undefined}
                  className={
                    activeTab === "pengaturan"
                      ? "flex min-h-11 items-center gap-2.5 rounded-lg bg-sidebar-accent px-3 text-sm font-medium text-sidebar-accent-foreground"
                      : "flex min-h-11 items-center gap-2.5 rounded-lg px-3 text-sm font-medium text-muted-foreground hover:bg-sidebar-accent/60 hover:text-foreground"
                  }
                >
                  <Settings className="size-4" aria-hidden="true" />
                  <span>Pengaturan</span>
                </button>
              </nav>
            </div>

            <div className="pt-4">
              <ThemeToggle theme={theme} showLabel />
            </div>
          </aside>

          <div className="flex min-w-0 flex-1 flex-col">
            <header className="sticky top-0 z-30 flex items-center justify-between border-b bg-background/95 px-4 py-2.5 backdrop-blur-xs md:hidden">
              <span className="text-base font-semibold tracking-tight whitespace-nowrap">
                Kas Keluarga
              </span>
              <ThemeToggle theme={theme} />
            </header>

            <main className="mx-auto w-full max-w-3xl flex-1 px-4 pt-5 pb-24 md:px-8 md:py-8">
              {activeTab === "beranda" ? (
                <BerandaView
                  householdName={householdName}
                  selectedMonth={selectedMonth}
                  onSelectMonth={setSelectedMonth}
                  accounts={accounts}
                  categories={categories}
                  transactions={transactions}
                  loading={loadingData}
                  errorMsg={dataError}
                  onRetry={() => void loadHouseholdData(householdId)}
                  onOpenNewTransaction={handleOpenNewTransaction}
                  onEditTransaction={handleEditTransaction}
                />
              ) : activeTab === "akun" ? (
                <AccountsView
                  householdId={householdId}
                  memberId={memberId ?? ""}
                  accounts={accounts}
                  transactions={transactions}
                  onChanged={() => loadHouseholdData(householdId)}
                />
              ) : (
                <SettingsView
                  key={householdId}
                  householdId={householdId}
                  householdName={householdName}
                  userRole={userRole}
                  userEmail={user.email ?? ""}
                  userName={user.displayName ?? "Pengguna"}
                  members={members}
                  theme={theme}
                />
              )}
            </main>
          </div>

          <nav
            aria-label="Navigasi bawah"
            className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-3 border-t bg-background/95 px-2 py-1.5 backdrop-blur-xs md:hidden"
          >
            <button
              type="button"
              onClick={() => setActiveTab("beranda")}
              aria-current={activeTab === "beranda" ? "page" : undefined}
              className={
                activeTab === "beranda"
                  ? "flex min-h-12 flex-col items-center justify-center gap-0.5 rounded-lg text-xs font-semibold text-primary"
                  : "flex min-h-12 flex-col items-center justify-center gap-0.5 rounded-lg text-xs font-medium text-muted-foreground hover:text-foreground"
              }
            >
              <Home className="size-4" aria-hidden="true" />
              <span>Beranda</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("akun")}
              aria-current={activeTab === "akun" ? "page" : undefined}
              className={
                activeTab === "akun"
                  ? "flex min-h-12 flex-col items-center justify-center gap-0.5 rounded-lg text-xs font-semibold text-primary"
                  : "flex min-h-12 flex-col items-center justify-center gap-0.5 rounded-lg text-xs font-medium text-muted-foreground hover:text-foreground"
              }
            >
              <Wallet className="size-4" aria-hidden="true" />
              <span>Akun</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("pengaturan")}
              aria-current={activeTab === "pengaturan" ? "page" : undefined}
              className={
                activeTab === "pengaturan"
                  ? "flex min-h-12 flex-col items-center justify-center gap-0.5 rounded-lg text-xs font-semibold text-primary"
                  : "flex min-h-12 flex-col items-center justify-center gap-0.5 rounded-lg text-xs font-medium text-muted-foreground hover:text-foreground"
              }
            >
              <Settings className="size-4" aria-hidden="true" />
              <span>Pengaturan</span>
            </button>
          </nav>

          {memberId ? (
            <TransactionFormSheet
              open={txSheetOpen}
              onOpenChange={setTxSheetOpen}
              householdId={householdId}
              memberId={memberId}
              accounts={accounts}
              categories={categories}
              editingTransaction={editingTx}
              defaultType={txDefaultType}
              onSaved={() => loadHouseholdData(householdId)}
            />
          ) : null}
        </div>
      )}
    </>
  )
}

export function KasKeluargaApp() {
  return (
    <ErrorBoundary>
      <AppContent />
    </ErrorBoundary>
  )
}
