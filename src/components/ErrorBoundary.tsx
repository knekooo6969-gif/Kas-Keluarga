import * as React from "react"
import { AlertTriangle, RefreshCw } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"

interface ErrorBoundaryState {
  hasError: boolean
  message: string
}

function parseErrorMessage(error: unknown): string {
  if (!(error instanceof Error)) return "Terjadi kesalahan yang tidak terduga."
  try {
    const parsed = JSON.parse(error.message) as { error?: string }
    if (parsed && typeof parsed.error === "string") {
      return parsed.error
    }
  } catch {
    // Plain error message
  }
  return error.message || "Terjadi kesalahan yang tidak terduga."
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false, message: "" }
  }

  static getDerivedStateFromError(error: unknown): ErrorBoundaryState {
    return {
      hasError: true,
      message: parseErrorMessage(error),
    }
  }

  handleReset = () => {
    this.setState({ hasError: false, message: "" })
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-svh items-center justify-center bg-background p-4">
          <Card className="w-full max-w-md">
            <CardHeader>
              <div className="flex items-center gap-2 text-destructive">
                <AlertTriangle className="size-5 shrink-0" aria-hidden="true" />
                <CardTitle>Gagal memuat halaman</CardTitle>
              </div>
              <CardDescription>
                Terjadi kendala saat memproses data aplikasi.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="rounded-md bg-muted p-3 text-sm text-muted-foreground">
                {this.state.message}
              </p>
            </CardContent>
            <CardFooter className="gap-2">
              <Button onClick={this.handleReset} className="min-h-11">
                <RefreshCw className="size-4" aria-hidden="true" />
                Coba lagi
              </Button>
              <Button
                variant="outline"
                onClick={() => window.location.reload()}
                className="min-h-11"
              >
                Muat ulang halaman
              </Button>
            </CardFooter>
          </Card>
        </div>
      )
    }

    return this.props.children
  }
}
