import * as React from "react"
import { signOut } from "firebase/auth"
import { LogOut, Users } from "lucide-react"
import { auth } from "@/lib/firebase"
import {
  acceptHouseholdInvite,
  createAccount,
  createHouseholdWithDefaults,
  getHousehold,
  syncUserHouseholdName,
} from "@/lib/firestore-repo"
import type { AccountType } from "@/lib/models"
import { parseRupiahInput } from "@/lib/summary"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ThemeToggle, type ThemeMode } from "./ThemeToggle"

const ACCOUNT_TYPE_LABELS: Record<AccountType, string> = {
  cash: "Tunai / Dompet",
  bank: "Rekening Bank",
  ewallet: "E-Wallet",
  other: "Lainnya",
}

export function HouseholdOnboarding({
  defaultDisplayName,
  theme,
  onThemeChange,
  onCompleted,
}: {
  defaultDisplayName: string
  theme: ThemeMode
  onThemeChange: (next: ThemeMode) => void
  onCompleted: (householdId: string) => Promise<void>
}) {
  const [householdName, setHouseholdName] = React.useState("")
  const [ownerName, setOwnerName] = React.useState(defaultDisplayName || "")
  const [accountName, setAccountName] = React.useState("Dompet Utama")
  const [accountType, setAccountType] = React.useState<AccountType>("cash")
  const [openingBalanceRaw, setOpeningBalanceRaw] = React.useState("0")

  const [inviteCodeRaw, setInviteCodeRaw] = React.useState("")
  const [joinName, setJoinName] = React.useState(defaultDisplayName || "")

  const [submitting, setSubmitting] = React.useState(false)
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null)

  async function handleCreateHousehold(e: React.FormEvent) {
    e.preventDefault()
    setErrorMsg(null)

    const hhTrimmed = householdName.trim()
    const ownTrimmed = ownerName.trim()
    const accTrimmed = accountName.trim()

    if (!hhTrimmed) {
      setErrorMsg("Isi nama keluarga terlebih dahulu.")
      return
    }
    if (!ownTrimmed) {
      setErrorMsg("Isi nama panggilan Anda terlebih dahulu.")
      return
    }
    if (!accTrimmed) {
      setErrorMsg("Isi nama akun atau dompet pertama.")
      return
    }

    const openingBalance =
      openingBalanceRaw.trim() === ""
        ? 0
        : parseRupiahInput(openingBalanceRaw, true)
    if (openingBalance === null) {
      setErrorMsg("Saldo awal harus berupa angka rupiah bulat.")
      return
    }

    setSubmitting(true)
    try {
      const { householdId } = await createHouseholdWithDefaults({
        householdName: hhTrimmed,
        ownerName: ownTrimmed,
      })
      await createAccount({
        householdId,
        name: accTrimmed,
        type: accountType,
        openingBalance,
        sortOrder: 10,
      })
      await onCompleted(householdId)
    } catch (error) {
      setErrorMsg(
        error instanceof Error
          ? error.message
          : "Gagal menyiapkan catatan keluarga. Silakan coba lagi."
      )
    } finally {
      setSubmitting(false)
    }
  }

  async function handleJoinInvite(e: React.FormEvent) {
    e.preventDefault()
    setErrorMsg(null)

    const raw = inviteCodeRaw.trim()
    const parts = raw.split(":")
    if (parts.length !== 2 || !parts[0] || !parts[1]) {
      setErrorMsg("Format kode undangan tidak valid. Contoh format: idRumahTangga:idUndangan")
      return
    }
    if (!joinName.trim()) {
      setErrorMsg("Isi nama panggilan Anda terlebih dahulu.")
      return
    }

    const [householdId, inviteId] = parts
    setSubmitting(true)
    try {
      await acceptHouseholdInvite({
        householdId,
        inviteId,
        householdName: "Kas Keluarga",
        memberName: joinName.trim(),
      })
      try {
        const hh = await getHousehold(householdId)
        if (hh?.name) {
          await syncUserHouseholdName({
            householdId,
            householdName: hh.name,
            role: "member",
          })
        }
      } catch {
        // Non-blocking fallback
      }
      await onCompleted(householdId)
    } catch {
      setErrorMsg(
        "Kode undangan tidak ditemukan, sudah dipakai, atau tidak aktif."
      )
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="flex min-h-svh flex-col bg-background text-foreground">
      <header className="flex items-center justify-between border-b px-4 py-3 md:px-8">
        <span className="text-base font-semibold tracking-tight whitespace-nowrap">
          Kas Keluarga
        </span>
        <div className="flex items-center gap-2">
          <ThemeToggle theme={theme} onThemeChange={onThemeChange} />
          <Button
            type="button"
            variant="ghost"
            onClick={() => void signOut(auth)}
            className="min-h-11 gap-2"
          >
            <LogOut className="size-4" aria-hidden="true" />
            <span>Keluar</span>
          </Button>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-lg flex-1 flex-col justify-center px-4 py-8">
        <Card>
          <CardHeader className="gap-2">
            <div className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <Users className="size-5" aria-hidden="true" />
            </div>
            <CardTitle className="text-xl font-semibold">
              Siapkan catatan keluarga
            </CardTitle>
            <CardDescription>
              Buat catatan baru beserta dompet pertama, atau gabung memakai kode
              undangan dari pasangan.
            </CardDescription>
          </CardHeader>

          <CardContent>
            <Tabs defaultValue="create" className="gap-4">
              <TabsList className="grid h-11 w-full grid-cols-2">
                <TabsTrigger value="create" className="min-h-9">
                  Buat Baru
                </TabsTrigger>
                <TabsTrigger value="join" className="min-h-9">
                  Gabung Undangan
                </TabsTrigger>
              </TabsList>

              {errorMsg ? (
                <div
                  role="alert"
                  className="rounded-lg border border-destructive/30 bg-background px-3 py-2.5 text-sm text-destructive"
                >
                  {errorMsg}
                </div>
              ) : null}

              <TabsContent value="create">
                <form onSubmit={handleCreateHousehold} className="flex flex-col gap-4">
                  <div className="flex flex-col gap-1.5">
                    <Label htmlFor="hh-name">Nama keluarga</Label>
                    <Input
                      id="hh-name"
                      value={householdName}
                      onChange={(e) => setHouseholdName(e.target.value)}
                      placeholder="Contoh: Keluarga Kita"
                      maxLength={80}
                      className="h-11"
                      required
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <Label htmlFor="owner-name">Nama panggilan Anda</Label>
                    <Input
                      id="owner-name"
                      value={ownerName}
                      onChange={(e) => setOwnerName(e.target.value)}
                      placeholder="Nama Anda"
                      maxLength={60}
                      className="h-11"
                      required
                    />
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="flex flex-col gap-1.5">
                      <Label htmlFor="first-account-name">Dompet / rekening pertama</Label>
                      <Input
                        id="first-account-name"
                        value={accountName}
                        onChange={(e) => setAccountName(e.target.value)}
                        placeholder="Dompet Utama"
                        maxLength={60}
                        className="h-11"
                        required
                      />
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <Label htmlFor="first-account-type">Jenis akun</Label>
                      <Select
                        value={accountType}
                        onValueChange={(val) => {
                          if (val) setAccountType(val as AccountType)
                        }}
                      >
                        <SelectTrigger id="first-account-type" className="h-11 w-full">
                          <SelectValue>
                            {ACCOUNT_TYPE_LABELS[accountType]}
                          </SelectValue>
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="cash">Tunai / Dompet</SelectItem>
                          <SelectItem value="bank">Rekening Bank</SelectItem>
                          <SelectItem value="ewallet">E-Wallet</SelectItem>
                          <SelectItem value="other">Lainnya</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <Label htmlFor="first-opening-balance">Saldo awal (Rupiah)</Label>
                    <Input
                      id="first-opening-balance"
                      inputMode="numeric"
                      value={openingBalanceRaw}
                      onChange={(e) => setOpeningBalanceRaw(e.target.value)}
                      placeholder="0"
                      className="h-11 font-mono tabular-nums"
                    />
                    <p className="text-xs text-muted-foreground">
                      Masukkan angka bulat tanpa koma atau desimal.
                    </p>
                  </div>

                  <Button
                    type="submit"
                    disabled={submitting}
                    className="mt-2 min-h-11 w-full"
                  >
                    {submitting ? "Menyiapkan catatan..." : "Mulai Catat Keuangan"}
                  </Button>
                </form>
              </TabsContent>

              <TabsContent value="join">
                <form onSubmit={handleJoinInvite} className="flex flex-col gap-4">
                  <div className="flex flex-col gap-1.5">
                    <Label htmlFor="invite-code">Kode undangan pasangan</Label>
                    <Input
                      id="invite-code"
                      value={inviteCodeRaw}
                      onChange={(e) => setInviteCodeRaw(e.target.value)}
                      placeholder="Tempel kode undangan di sini"
                      className="h-11 font-mono text-sm"
                      required
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <Label htmlFor="join-name">Nama panggilan Anda</Label>
                    <Input
                      id="join-name"
                      value={joinName}
                      onChange={(e) => setJoinName(e.target.value)}
                      placeholder="Nama Anda"
                      maxLength={60}
                      className="h-11"
                      required
                    />
                  </div>

                  <Button
                    type="submit"
                    disabled={submitting}
                    className="mt-2 min-h-11 w-full"
                  >
                    {submitting ? "Memproses undangan..." : "Gabung ke Catatan Keluarga"}
                  </Button>
                </form>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </main>
    </div>
  )
}
