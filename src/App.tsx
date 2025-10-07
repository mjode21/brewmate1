// src/App.tsx
import { useEffect, useMemo, useState } from 'react'
import { Button, ButtonPrimary } from './components/UI'
import DashboardPage from './pages/Dashboard'
import BeansDBPage from './pages/BeansDB'
import RecipesDBPage from './pages/RecipesDB'
import SessionsPage from './pages/Sessions'
import EquipmentPage from './pages/Equipment'
import AnalyticsDBPage from './pages/AnalyticsDB'
import { StoreProvider } from './lib/store'
import { AuthProvider, useAuth } from './lib/auth'
import { AuthForm } from './components/AuthForm'
import { ProfileMenu } from './components/ProfileMenu'

type Page =
  | '/dashboard'
  | '/beans'
  | '/recipes'
  | '/sessions'
  | '/equipment'
  | '/analytics'

function useHashRoute(): [Page, (p: Page) => void] {
  const get = () =>
    ((window.location.hash?.slice(1) as Page) || '/dashboard') as Page
  const [route, setRoute] = useState<Page>(get)

  useEffect(() => {
    const onHash = () => setRoute(get())
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  const goto = (p: Page) => {
    if (window.location.hash.slice(1) !== p) {
      window.location.hash = p
    } else {
      setRoute(p)
    }
  }
  return [route, goto]
}

function useTheme() {
  const init = () => {
    try {
      const saved = localStorage.getItem('bm_theme')
      if (saved === 'dark' || saved === 'light') return saved
    } catch {}
    // default to system preference
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches
      ? 'dark'
      : 'light'
  }
  const [theme, setTheme] = useState<'light' | 'dark'>(init)

  useEffect(() => {
    try { localStorage.setItem('bm_theme', theme) } catch {}
    // put on <html data-theme="...">
    document.documentElement.setAttribute('data-theme', theme)
  }, [theme])

  const toggle = () => setTheme(t => (t === 'dark' ? 'light' : 'dark'))
  return { theme, toggle }
}

function AppContent() {
  const [route, goto] = useHashRoute()
  const { theme, toggle } = useTheme()
  const { user, loading } = useAuth()

  const Nav = useMemo(
    () => (
      <nav className="nav">
        <Button onClick={() => goto('/dashboard')}>Dashboard</Button>
        <Button onClick={() => goto('/beans')}>Beans</Button>
        <Button onClick={() => goto('/recipes')}>Recipes</Button>
        <Button onClick={() => goto('/equipment')}>Equipment</Button>
        <Button onClick={() => goto('/analytics')}>Analytics</Button>
        <ButtonPrimary onClick={() => goto('/sessions')}>Start Session</ButtonPrimary>
      </nav>
    ),
    [goto]
  )

  if (loading) {
    return (
      <div style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'var(--bg)'
      }}>
        <div className="h1">Loading...</div>
      </div>
    )
  }

  if (!user) {
    return <AuthForm />
  }

  return (
    <StoreProvider>
      <div className="app">
        <header className="header">
          <div className="container row">
            <div>
              <div className="h1">BrewMate</div>
              <div className="sub">Your coffee coach — simple and fast</div>
            </div>
            <div className="row" style={{ gap: 8, alignItems: 'center' }}>
              <button className="btn" onClick={toggle} aria-label="Toggle theme">
                {theme === 'dark' ? '☀️ Light' : '🌙 Dark'}
              </button>
              <ProfileMenu />
              {Nav}
            </div>
          </div>
        </header>

        <main className="container page">
          {route === '/dashboard' && <DashboardPage />}
          {route === '/beans' && <BeansDBPage />}
          {route === '/recipes' && <RecipesDBPage />}
          {route === '/sessions' && <SessionsPage />}
          {route === '/equipment' && <EquipmentPage />}
          {route === '/analytics' && <AnalyticsDBPage />}
        </main>
      </div>
    </StoreProvider>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  )
}