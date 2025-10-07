import { useMemo, useRef, useState } from 'react'
import { Button, ButtonPrimary, ButtonOutline, Card } from '../components/UI'
import { useStore } from '../lib/store'

export default function Dashboard() {
  const { store, updateSession } = useStore()
  const sessions = store.sessions || []
  const recent = useMemo(
    () => [...sessions].sort((a, b) => (a.date < b.date ? 1 : -1)).slice(0, 8),
    [sessions]
  )

  const totalBeans = store.beans?.length || 0
  const totalRecipes = store.recipes?.length || 0
  const totalSessions = sessions.length

  const go = (hash: string) => { window.location.hash = hash }

  // --- Notes/Rating modal state ---
  const [editingId, setEditingId] = useState<string | null>(null)
  const editing = useMemo(() => sessions.find(s => s.id === editingId) || null, [sessions, editingId])
  const [notes, setNotes] = useState<string>('')
  const [score, setScore] = useState<number | ''>('')

  const openEdit = (id: string) => {
    setEditingId(id)
    const s = sessions.find(x => x.id === id)
    setNotes(s?.notes || '')
    setScore(typeof s?.score === 'number' ? s!.score : '')
  }
  const closeEdit = () => { setEditingId(null) }

  // --- Export / Import ---
  const fileRef = useRef<HTMLInputElement>(null)
  const exportJSON = () => {
    const data = JSON.stringify(store, null, 2)
    const blob = new Blob([data], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    const stamp = new Date().toISOString().slice(0,19).replace(/[:T]/g,'-')
    a.href = url
    a.download = `brewmate-backup-${stamp}.json`
    a.click()
    URL.revokeObjectURL(url)
  }
  const importJSON = (file: File) => {
    const reader = new FileReader()
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || '{}'))
        if (!parsed || typeof parsed !== 'object') throw new Error('Invalid JSON')
        // basic shape check
        const next = {
          beans: Array.isArray(parsed.beans) ? parsed.beans : [],
          recipes: Array.isArray(parsed.recipes) ? parsed.recipes : [],
          sessions: Array.isArray(parsed.sessions) ? parsed.sessions : [],
          equipment: Array.isArray(parsed.equipment) ? parsed.equipment : [],
        }
        // save raw then reload (store has its own migrate on boot)
        localStorage.setItem('brewmate_store_v1', JSON.stringify(next))
        window.location.reload()
      } catch (e:any) {
        alert('Import failed: ' + (e?.message || e))
      }
    }
    reader.readAsText(file)
  }

  return (
    <div style={{display:'grid', gap:16}}>
      <Card>
        <div className="row" style={{justifyContent:'space-between', alignItems:'center'}}>
          <div>
            <div className="h1">Welcome back 👋</div>
            <div className="sub">BrewMate • Coffee coach, simple and fast</div>
          </div>
          <div className="row" style={{gap:8, flexWrap:'wrap'}}>
            <Button onClick={()=>go('/beans')}>Manage Beans</Button>
            <Button onClick={()=>go('/recipes')}>My Recipes</Button>
            <Button onClick={()=>go('/analytics')}>Analytics</Button>
            <ButtonPrimary onClick={()=>go('/sessions')}>Start New Session</ButtonPrimary>
          </div>
        </div>

        {/* Backup/Restore */}
        <div className="row" style={{marginTop:12, gap:8, flexWrap:'wrap'}}>
          <Button onClick={exportJSON}>Export backup (.json)</Button>
          <input
            ref={fileRef}
            type="file" accept="application/json" style={{display:'none'}}
            onChange={(e) => {
              const f = e.target.files?.[0]
              if (f) importJSON(f)
              if (fileRef.current) fileRef.current.value = ''
            }}
          />
          <ButtonOutline onClick={()=>fileRef.current?.click()}>Import backup</ButtonOutline>
        </div>
      </Card>

      <div className="row" style={{gap:16, flexWrap:'wrap'}}>
        <StatCard label="Beans" value={totalBeans} />
        <StatCard label="Recipes" value={totalRecipes} />
        <StatCard label="Sessions" value={totalSessions} />
      </div>

      <Card>
        <div className="h1" style={{marginBottom:8}}>Recent Sessions</div>
        {recent.length === 0 ? (
          <div className="sub">No sessions yet. Hit <b>Start New Session</b> to brew your first one.</div>
        ) : (
          <div style={{overflowX:'auto'}}>
            <table>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Bean</th>
                  <th>Brewer</th>
                  <th>Mode</th>
                  <th>Dose / Water</th>
                  <th>Temp</th>
                  <th>Score</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {recent.map(s => (
                  <tr key={s.id}>
                    <td>{s.date}</td>
                    <td>{nameOfBean(store, s.bean_id)}</td>
                    <td>{s.brewer}</td>
                    <td>{s.iced ? 'Iced' : 'Hot'}</td>
                    <td>{s.dose_g}g / {s.water_g}g{typeof s.ice_g === 'number' ? ` + ${s.ice_g}g ice` : ''}</td>
                    <td>{s.temp_c}°C</td>
                    <td>{typeof s.score === 'number' ? s.score : '—'}</td>
                    <td>
                      <div className="row" style={{gap:6}}>
                        <Button onClick={()=>openEdit(s.id)}>Notes / Rating</Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <Card>
        <div className="h1" style={{marginBottom:8}}>Tips</div>
        <ul style={{margin:'0 0 0 18px'}}>
          <li>Use the header toggle (🌙 / ☀️) to switch light/dark coffee theme.</li>
          <li>Add beans and recipes; Sessions can save using either <b>Coach</b> or <b>My Recipe</b>.</li>
          <li>Export a backup from Dashboard before clearing your browser.</li>
        </ul>
      </Card>

      {/* Minimal Modal */}
      <Modal
        open={!!editing}
        title="Notes & Rating"
        onClose={closeEdit}
        footer={
          <div className="row" style={{gap:8, justifyContent:'flex-end'}}>
            <Button onClick={closeEdit}>Cancel</Button>
            <ButtonPrimary onClick={()=>{
              if (!editing) return
              const payload: any = { notes: String(notes || '') }
              if (score !== '') payload.score = Number(score)
              updateSession(editing.id, payload)
              closeEdit()
            }}>Save</ButtonPrimary>
          </div>
        }
      >
        <div style={{display:'grid', gap:10}}>
          <div>
            <div className="sub">Notes</div>
            <textarea
              value={notes}
              onChange={(e)=>setNotes(e.target.value)}
              className="inp"
              rows={4}
              placeholder="What did you taste? Sweetness, acidity, body, finish…"
            />
          </div>
          <div style={{maxWidth:200}}>
            <div className="sub">Score (0–10)</div>
            <input
              type="number"
              className="inp"
              min={0} max={10} step={0.5}
              value={score}
              onChange={(e)=>{
                const v = e.target.value
                setScore(v === '' ? '' : Number(v))
              }}
              placeholder="e.g., 7.5"
            />
          </div>
        </div>
      </Modal>
    </div>
  )
}

function StatCard({ label, value }: { label: string; value: number }) {
  return (
    <Card>
      <div className="sub">{label}</div>
      <div style={{fontSize:28, fontWeight:700}}>{value}</div>
    </Card>
  )
}

function nameOfBean(store: any, beanId: string) {
  const b = (store.beans || []).find((x: any) => x.id === beanId)
  return b ? b.name : beanId || '—'
}

/* ---------- tiny Modal (kept local to avoid new files) ---------- */
function Modal({ open, title, onClose, children, footer }:{
  open:boolean; title:string; onClose:()=>void; children:React.ReactNode; footer?:React.ReactNode
}) {
  if (!open) return null
  return (
    <div className="modal">
      <div className="modal-card">
        <div className="row" style={{justifyContent:'space-between', alignItems:'center'}}>
          <b>{title}</b>
          <button className="btn" onClick={onClose}>Close</button>
        </div>
        <div style={{marginTop:10}}>{children}</div>
        {footer ? <div style={{marginTop:12}}>{footer}</div> : null}
      </div>
    </div>
  )
}