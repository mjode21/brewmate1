// src/pages/Analytics.tsx
import { Card } from '../components/UI'
import { useStore } from '../lib/store'

export default function AnalyticsPage() {
  const { store } = useStore()
  const sessions = store.sessions || []

  const rated = sessions.filter(s => typeof s.score === 'number')
  const avg = rated.length ? (rated.reduce((a,s)=>a+(s.score||0),0)/rated.length) : 0
  const lastNotes = sessions
    .filter(s => s.notes)
    .slice(-8)
    .reverse()

  return (
    <div style={{display:'grid', gap:16}}>
      <Card>
        <div className="h1">Analytics</div>
        <div className="sub">Quick snapshot of your brews</div>
      </Card>

      <div className="row" style={{gap:16, flexWrap:'wrap'}}>
        <Card>
          <div className="sub">Average rating</div>
          <div style={{fontSize:28, fontWeight:700}}>{avg ? avg.toFixed(2) : '—'} / 10</div>
          <div className="sub">{rated.length} rated sessions</div>
        </Card>
        <Card>
          <div className="sub">Total sessions</div>
          <div style={{fontSize:28, fontWeight:700}}>{sessions.length}</div>
        </Card>
      </div>

      <Card>
        <div className="h1" style={{marginBottom:8}}>Recent tasting notes</div>
        {lastNotes.length === 0 ? (
          <div className="sub">No notes yet — add some when saving a session.</div>
        ) : (
          <ul style={{margin:'0 0 0 18px'}}>
            {lastNotes.map(s => (
              <li key={s.id} style={{margin:'4px 0'}}>
                <b>{s.date}</b> — {s.notes}
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  )
}