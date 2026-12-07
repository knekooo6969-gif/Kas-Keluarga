import * as React from "react"
import { signOut } from "firebase/auth"
import { Copy, LogOut, UserPlus, Users } from "lucide-react"
import { toast } from "sonner"
import { auth } from "@/lib/firebase"
import { createHouseholdInvite, listOpenInvites } from "@/lib/firestore-repo"
import type { MemberDoc, MemberRole } from "@/lib/models"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { ThemeToggle, type ThemeMode } from "./ThemeToggle"

export function SettingsView({
  householdId,
  householdName,
  userRole,
  userEmail,
  userName,
  members,
  theme,
  onThemeChange,
}: {
  householdId: string
  householdName: string
  userRole: MemberRole
  userEmail: string
  userName: string
  members: MemberDoc[]
  theme: ThemeMode
  onThemeChange?: (next: ThemeMode) => void
}) {
  const [invites, setInvites] = React.useState<Array<{ id: string; status: string }>>([])
  const [loadingInvites, setLoadingInvites] = React.useState(userRole === "owner")
  const [creatingInvite, setCreatingInvite] = React.useState(false)

  React.useEffect(() => {
    if (userRole !== "owner") return
    let cancelled = false
    listOpenInvites(householdId)
      .then((rows) => {
        if (!cancelled) setInvites(rows)
      })
      .catch(() => {
        // Handled silently; user can create a fresh invite
      })
      .finally(() => {
        if (!cancelled) setLoadingInvites(false)
      })
    return () => {
      cancelled = true
    }
  }, [householdId, userRole])

  async function handleCreateInvite() {
    setCreatingInvite(true)
    try {
      const inviteId = await createHouseholdInvite(householdId)
      setInvites((prev) => [{ id: inviteId, status: "open" }, ...prev])
      toast.success("Kode undangan berhasil dibuat")
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Gagal membuat kode undangan."
      )
    } finally {
      setCreatingInvite(false)
    }
  }

  async function handleCopyInvite(inviteId: string) {
    const code = `${householdId}:${inviteId}`
    try {
      await navigator.clipboard.writeText(code)
      toast.success("Kode undangan disalin")
    } catch {
      toast.error("Gagal menyalin otomatis. Silakan salin kode secara manual.")
    }
  }

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h1 className="text-xl font-semibold tracking-tight sm:text-2xl">
          Pengaturan
        </h1>
        <p className="text-sm text-muted-foreground">
          Kelola anggota keluarga, undangan pasangan, dan tampilan aplikasi.
        </p>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Users className="size-4 text-primary" aria-hidden="true" />
            <CardTitle className="text-base font-medium">{householdName}</CardTitle>
          </div>
          <CardDescription>
            Anggota aktif yang terhubung ke catatan keuangan ini.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ul className="divide-y">
            {members.map((m) => (
              <li
                key={m.id}
                className="flex items-center justify-between gap-3 py-2.5"
              >
                <span className="text-sm font-medium text-foreground">
                  {m.name}
                </span>
                <Badge variant={m.role === "owner" ? "default" : "secondary"}>
                  {m.role === "owner" ? "Pemilik" : "Anggota"}
                </Badge>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <UserPlus className="size-4 text-primary" aria-hidden="true" />
            <CardTitle className="text-base font-medium">
              Undang Pasangan
            </CardTitle>
          </div>
          <CardDescription>
            Bagikan kode undangan agar pasangan bisa mencatat dan memantau kas
            keluarga yang sama.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          {userRole !== "owner" ? (
            <p className="text-sm text-muted-foreground">
              Hanya pemilik catatan keluarga yang dapat membuat kode undangan baru.
            </p>
          ) : (
            <>
              <Button
                type="button"
                onClick={() => void handleCreateInvite()}
                disabled={creatingInvite}
                className="min-h-11 w-full gap-2 sm:w-auto sm:self-start"
              >
                <UserPlus className="size-4" aria-hidden="true" />
                <span>
                  {creatingInvite ? "Membuat kode..." : "Buat Kode Undangan"}
                </span>
              </Button>

              {loadingInvites ? (
                <p className="text-xs text-muted-foreground">
                  Memuat daftar undangan aktif...
                </p>
              ) : invites.length > 0 ? (
                <div className="flex flex-col gap-2">
                  <p className="text-xs font-medium text-muted-foreground">
                    Undangan aktif (berlaku satu kali pakai):
                  </p>
                  {invites.map((inv) => {
                    const code = `${householdId}:${inv.id}`
                    return (
                      <div
                        key={inv.id}
                        className="flex items-center justify-between gap-2 rounded-lg border bg-background p-2.5"
                      >
                        <code className="min-w-0 flex-1 truncate font-mono text-xs text-foreground">
                          {code}
                        </code>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => void handleCopyInvite(inv.id)}
                          className="min-h-9 shrink-0 gap-1.5"
                        >
                          <Copy className="size-3.5" aria-hidden="true" />
                          <span>Salin</span>
                        </Button>
                      </div>
                    )
                  })}
                </div>
              ) : null}
            </>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base font-medium">Tampilan</CardTitle>
          <CardDescription>
            Pilih mode terang atau mode gelap sesuai kenyamanan mata Anda.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex items-center justify-between gap-3">
          <span className="text-sm font-medium text-foreground">
            Tema saat ini: {theme === "dark" ? "Gelap" : "Terang"}
          </span>
          <ThemeToggle theme={theme} onThemeChange={onThemeChange} showLabel />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base font-medium">Akun Google</CardTitle>
          <CardDescription>
            Masuk sebagai {userName} ({userEmail})
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button
            type="button"
            variant="outline"
            onClick={() => void signOut(auth)}
            className="min-h-11 gap-2"
          >
            <LogOut className="size-4" aria-hidden="true" />
            <span>Keluar dari Aplikasi</span>
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}
