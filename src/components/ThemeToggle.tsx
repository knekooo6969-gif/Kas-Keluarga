import * as React from "react"
import { Moon, Sun } from "lucide-react"
import { Button } from "@/components/ui/button"

export type ThemeMode = "light" | "dark"

export const THEME_STORAGE_KEY = "kas-keluarga-theme"

const themeListeners = new Set<() => void>()

export function subscribeTheme(listener: () => void): () => void {
  themeListeners.add(listener)
  return () => {
    themeListeners.delete(listener)
  }
}

export function readInitialTheme(): ThemeMode {
  if (typeof document === "undefined") return "light"
  return document.documentElement.classList.contains("dark") ? "dark" : "light"
}

export function getServerTheme(): ThemeMode {
  return "light"
}

export function applyTheme(mode: ThemeMode): void {
  if (typeof document === "undefined") return
  document.documentElement.classList.toggle("dark", mode === "dark")
  try {
    localStorage.setItem(THEME_STORAGE_KEY, mode)
  } catch {
    // Ignore storage restriction
  }
  for (const listener of themeListeners) {
    listener()
  }
}

export function useAppTheme(): ThemeMode {
  return React.useSyncExternalStore(
    subscribeTheme,
    readInitialTheme,
    getServerTheme
  )
}

export function ThemeToggle({
  theme,
  onThemeChange,
  showLabel = false,
}: {
  theme: ThemeMode
  onThemeChange?: (next: ThemeMode) => void
  showLabel?: boolean
}) {
  const isDark = theme === "dark"
  const nextMode: ThemeMode = isDark ? "light" : "dark"
  const label = isDark ? "Ganti ke mode terang" : "Ganti ke mode gelap"

  return (
    <Button
      type="button"
      variant="outline"
      size={showLabel ? "default" : "icon"}
      onClick={() => {
        applyTheme(nextMode)
        onThemeChange?.(nextMode)
      }}
      aria-label={label}
      className="min-h-11 min-w-11 shrink-0 whitespace-nowrap"
    >
      {isDark ? (
        <Sun className="size-4" aria-hidden="true" />
      ) : (
        <Moon className="size-4" aria-hidden="true" />
      )}
      {showLabel ? <span>{isDark ? "Mode Terang" : "Mode Gelap"}</span> : null}
    </Button>
  )
}
