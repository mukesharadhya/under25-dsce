import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { DEFAULT_SETTINGS } from '../config/site'
import { getSettings } from '../services/content'
import { getAuthState, onAuthChange, type AuthState } from '../services/auth'
import type { SiteSettings } from '../types'

// ── Site settings ────────────────────────────────────────────
type SettingsCtx = { settings: SiteSettings; loaded: boolean; refresh: () => Promise<void> }
const SettingsContext = createContext<SettingsCtx>({ settings: DEFAULT_SETTINGS, loaded: false, refresh: async () => {} })

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SETTINGS)
  const [loaded, setLoaded] = useState(false)
  const refresh = useCallback(async () => {
    try {
      setSettings(await getSettings())
    } catch {
      // Keep defaults if the settings can't load. The site still works.
    } finally {
      setLoaded(true)
    }
  }, [])
  useEffect(() => {
    void refresh()
  }, [refresh])
  const value = useMemo(() => ({ settings, loaded, refresh }), [settings, loaded, refresh])
  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>
}
export const useSettings = () => useContext(SettingsContext)

// ── Auth ─────────────────────────────────────────────────────
type AuthCtx = { auth: AuthState; refresh: () => Promise<void> }
const AuthContext = createContext<AuthCtx>({ auth: { status: 'loading' }, refresh: async () => {} })

export function AuthProvider({ children }: { children: ReactNode }) {
  const [auth, setAuth] = useState<AuthState>({ status: 'loading' })
  const refresh = useCallback(async () => {
    try {
      setAuth(await getAuthState())
    } catch {
      setAuth({ status: 'signed_out' })
    }
  }, [])
  useEffect(() => {
    void refresh()
    return onAuthChange(() => void refresh())
  }, [refresh])
  const value = useMemo(() => ({ auth, refresh }), [auth, refresh])
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
export const useAuth = () => useContext(AuthContext)

// ── Toasts ───────────────────────────────────────────────────
type Toast = { id: number; text: string; tone: 'info' | 'error' | 'success' }
const ToastContext = createContext<(text: string, tone?: Toast['tone']) => void>(() => {})

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([])
  const next = useRef(0)
  const push = useCallback((text: string, tone: Toast['tone'] = 'info') => {
    const id = ++next.current
    setToasts((t) => [...t, { id, text, tone }])
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 4200)
  }, [])
  return (
    <ToastContext.Provider value={push}>
      {children}
      {/* Live region so screen readers announce toasts */}
      <div aria-live="polite" role="status" className="pointer-events-none fixed bottom-4 left-1/2 z-[100] flex w-[min(92vw,420px)] -translate-x-1/2 flex-col gap-2">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`brut pointer-events-auto px-4 py-3 font-bold ${t.tone === 'error' ? 'bg-flare text-ink' : t.tone === 'success' ? 'bg-acid text-ink' : 'bg-ink text-paper'}`}
          >
            {t.text}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  )
}
export const useToast = () => useContext(ToastContext)
