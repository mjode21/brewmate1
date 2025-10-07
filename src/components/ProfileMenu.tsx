import { useState, useRef, useEffect } from 'react'
import { useAuth } from '../lib/auth'
import { Button, ButtonOutline } from './UI'
import { migrateLocalStorageToSupabase, checkMigrationStatus } from '../lib/migration'

export function ProfileMenu() {
  const { user, signOut } = useAuth()
  const [isOpen, setIsOpen] = useState(false)
  const [syncing, setSyncing] = useState(false)
  const [migrated, setMigrated] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    checkMigrationStatus().then(setMigrated)
  }, [])

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setIsOpen(false)
      }
    }

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside)
      return () => document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [isOpen])

  const handleMigrate = async () => {
    setSyncing(true)
    const result = await migrateLocalStorageToSupabase()
    setSyncing(false)

    if (result.success) {
      setMigrated(true)
      alert(`Migration complete! Imported: ${result.stats?.beans || 0} beans, ${result.stats?.recipes || 0} recipes, ${result.stats?.sessions || 0} sessions`)
    } else {
      alert(`Migration failed: ${result.error}`)
    }
  }

  if (!user) return null

  return (
    <div style={{ position: 'relative' }} ref={menuRef}>
      <Button
        onClick={() => setIsOpen(!isOpen)}
        style={{ display: 'flex', alignItems: 'center', gap: 8 }}
      >
        <span>👤</span>
        <span style={{ fontSize: '14px' }}>{user.email?.split('@')[0]}</span>
      </Button>

      {isOpen && (
        <div style={{
          position: 'absolute',
          right: 0,
          top: '100%',
          marginTop: 8,
          background: 'var(--card-bg)',
          border: '1px solid var(--line)',
          borderRadius: 12,
          boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
          minWidth: 220,
          padding: 12,
          zIndex: 1000,
          display: 'grid',
          gap: 8
        }}>
          <div style={{
            paddingBottom: 8,
            borderBottom: '1px solid var(--line)',
            fontSize: 14
          }}>
            <div style={{ fontWeight: 600 }}>{user.email}</div>
            <div className="sub" style={{ fontSize: 12 }}>
              {migrated ? '✓ Synced' : '⚠ Not synced'}
            </div>
          </div>

          {!migrated && (
            <ButtonOutline
              onClick={handleMigrate}
              disabled={syncing}
              style={{ width: '100%', fontSize: 14 }}
            >
              {syncing ? 'Migrating...' : 'Migrate Local Data'}
            </ButtonOutline>
          )}

          <ButtonOutline
            onClick={() => {
              if (confirm('Are you sure you want to sign out?')) {
                signOut()
                setIsOpen(false)
              }
            }}
            style={{ width: '100%', fontSize: 14 }}
          >
            Sign Out
          </ButtonOutline>
        </div>
      )}
    </div>
  )
}
