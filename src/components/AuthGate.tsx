import * as React from "react"
import { signInWithPopup } from "firebase/auth"
import { LogIn, Wallet } from "lucide-react"
import { auth, googleAuthProvider } from "@/lib/firebase"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { ThemeToggle, type ThemeMode } from "./ThemeToggle"

export function AuthGate({
  theme,
  onThemeChange,
}: {
  theme: ThemeMode
  onThemeChange: (next: ThemeMode) => void
}) {
  const [signingIn, setSigningIn] = React.useState(false)
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null)

  async function handleGoogleSignIn() {
    setSigningIn(true)
    setErrorMsg(null)
    try {
      await signInWithPopup(auth, googleAuthProvider)
    } catch (error) {
      const code = (error as { code?: string }).code ?? ""
      const raw = error instanceof Error ? error.message : String(error)
      console.error("Google sign-in failed:", code, raw, error)
      const msg =
        code === "auth/popup-closed-by-user" ||
        code === "auth/cancelled-popup-request"
          ? "Jendela masuk Google ditutup sebelum selesai. Silakan coba lagi."
          : `Gagal masuk dengan Google (${code || "tanpa kode"}). ${raw}`
      setErrorMsg(msg)
    } finally {
      setSigningIn(false)
    }
  }

  return (
    <div className="flex min-h-svh flex-col bg-background text-foreground">
      <header className="flex items-center justify-between px-4 py-3 md:px-8">
        <span className="text-base font-semibold tracking-tight whitespace-nowrap">
          Kas Keluarga
        </span>
        <ThemeToggle theme={theme} onThemeChange={onThemeChange} />
      </header>

      <main className="flex flex-1 items-center justify-center px-4 pb-12">
        <Card className="w-full max-w-md">
          <CardHeader className="gap-3">
            <div className="flex size-11 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <Wallet className="size-5" aria-hidden="true" />
            </div>
            <div className="flex flex-col gap-1.5">
              <CardTitle className="text-xl font-semibold">
                Catatan kas keluarga bersama pasangan
              </CardTitle>
              <CardDescription>
                Catat pemasukan, pengeluaran, dan transfer antar dompet dalam
                satu catatan bersama yang tersinkron di Firestore.
              </CardDescription>
            </div>
          </CardHeader>

          <CardContent className="flex flex-col gap-3">
            {errorMsg ? (
              <div
                role="alert"
                className="rounded-lg border border-destructive/30 bg-background px-3 py-2.5 text-sm text-destructive"
              >
                {errorMsg}
              </div>
            ) : null}
          </CardContent>

          <CardFooter>
            <Button
              type="button"
              onClick={handleGoogleSignIn}
              disabled={signingIn}
              className="min-h-11 w-full"
            >
              <LogIn className="size-4" aria-hidden="true" />
              {signingIn ? "Membuka Google..." : "Masuk dengan Google"}
            </Button>
          </CardFooter>
        </Card>
      </main>
    </div>
  )
}
