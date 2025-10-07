import { useMemo } from 'react'
import { Card } from '../components/UI'
import { useSessions, useBeans } from '../lib/hooks'

export default function AnalyticsDBPage() {
  const { sessions } = useSessions()
  const { beans } = useBeans()

  const beanStats = useMemo(() => {
    const stats = new Map<string, {
      beanId: string
      beanName: string
      brewCount: number
      avgRating: number
      lastBrewed: string
      totalRatings: number
    }>()

    sessions.forEach(session => {
      if (!session.bean_id) return

      const bean = beans.find(b => b.id === session.bean_id)
      if (!bean) return

      const existing = stats.get(session.bean_id)

      if (existing) {
        existing.brewCount++
        if (session.rating) {
          existing.avgRating = (existing.avgRating * existing.totalRatings + session.rating) / (existing.totalRatings + 1)
          existing.totalRatings++
        }
        if (session.brewed_at > existing.lastBrewed) {
          existing.lastBrewed = session.brewed_at
        }
      } else {
        stats.set(session.bean_id, {
          beanId: session.bean_id,
          beanName: bean.name,
          brewCount: 1,
          avgRating: session.rating || 0,
          lastBrewed: session.brewed_at,
          totalRatings: session.rating ? 1 : 0
        })
      }
    })

    return Array.from(stats.values()).sort((a, b) => b.brewCount - a.brewCount)
  }, [sessions, beans])

  const overallStats = useMemo(() => {
    const totalSessions = sessions.length
    const ratedSessions = sessions.filter(s => s.rating !== null)
    const avgRating = ratedSessions.length > 0
      ? ratedSessions.reduce((sum, s) => sum + (s.rating || 0), 0) / ratedSessions.length
      : 0

    const recentSessions = [...sessions]
      .sort((a, b) => b.brewed_at.localeCompare(a.brewed_at))
      .slice(0, 5)

    return {
      totalSessions,
      ratedCount: ratedSessions.length,
      avgRating: avgRating.toFixed(2),
      recentSessions
    }
  }, [sessions])

  return (
    <div style={{ display: 'grid', gap: 16 }}>
      <Card>
        <div className="h1">Analytics</div>
        <div className="sub">Your brewing insights</div>
      </Card>

      <div className="row" style={{ gap: 16, flexWrap: 'wrap' }}>
        <Card style={{ flex: 1, minWidth: 200 }}>
          <div className="sub">Total Sessions</div>
          <div style={{ fontSize: 32, fontWeight: 700, marginTop: 8 }}>
            {overallStats.totalSessions}
          </div>
        </Card>

        <Card style={{ flex: 1, minWidth: 200 }}>
          <div className="sub">Average Rating</div>
          <div style={{ fontSize: 32, fontWeight: 700, marginTop: 8 }}>
            {overallStats.avgRating} / 10
          </div>
          <div className="sub" style={{ marginTop: 4 }}>
            {overallStats.ratedCount} rated
          </div>
        </Card>

        <Card style={{ flex: 1, minWidth: 200 }}>
          <div className="sub">Active Beans</div>
          <div style={{ fontSize: 32, fontWeight: 700, marginTop: 8 }}>
            {beans.filter(b => b.is_active).length}
          </div>
        </Card>
      </div>

      <Card>
        <div className="h1" style={{ marginBottom: 12 }}>Bean Performance</div>

        {beanStats.length === 0 ? (
          <div className="sub">No sessions yet. Start brewing to see insights!</div>
        ) : (
          <div style={{ display: 'grid', gap: 12 }}>
            {beanStats.map((stat) => (
              <div
                key={stat.beanId}
                style={{
                  padding: 16,
                  background: 'var(--bg)',
                  borderRadius: 8,
                  border: '1px solid var(--line)'
                }}
              >
                <div className="row" style={{ justifyContent: 'space-between', alignItems: 'start', marginBottom: 8 }}>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: 16 }}>{stat.beanName}</div>
                    <div className="sub" style={{ fontSize: 13, marginTop: 2 }}>
                      Last brewed: {new Date(stat.lastBrewed).toLocaleDateString()}
                    </div>
                  </div>
                  <div style={{
                    background: 'var(--primary)',
                    color: 'white',
                    padding: '4px 12px',
                    borderRadius: 12,
                    fontSize: 13,
                    fontWeight: 600
                  }}>
                    {stat.brewCount} {stat.brewCount === 1 ? 'brew' : 'brews'}
                  </div>
                </div>

                {stat.totalRatings > 0 && (
                  <div className="row" style={{ gap: 16, marginTop: 8 }}>
                    <div>
                      <div className="sub" style={{ fontSize: 12 }}>Avg Rating</div>
                      <div style={{ fontWeight: 600, fontSize: 18, marginTop: 2 }}>
                        {stat.avgRating.toFixed(1)} / 10
                      </div>
                    </div>
                    <div>
                      <div className="sub" style={{ fontSize: 12 }}>Rated Sessions</div>
                      <div style={{ fontWeight: 600, fontSize: 18, marginTop: 2 }}>
                        {stat.totalRatings}
                      </div>
                    </div>
                  </div>
                )}

                <div style={{
                  marginTop: 12,
                  height: 8,
                  background: '#e0e0e0',
                  borderRadius: 4,
                  overflow: 'hidden'
                }}>
                  <div style={{
                    height: '100%',
                    width: stat.totalRatings > 0 ? `${(stat.avgRating / 10) * 100}%` : '0%',
                    background: 'var(--primary)',
                    transition: 'width 0.3s ease'
                  }} />
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      <Card>
        <div className="h1" style={{ marginBottom: 12 }}>Recent Activity</div>

        {overallStats.recentSessions.length === 0 ? (
          <div className="sub">No recent sessions</div>
        ) : (
          <div style={{ display: 'grid', gap: 8 }}>
            {overallStats.recentSessions.map((session) => {
              const bean = beans.find(b => b.id === session.bean_id)
              return (
                <div
                  key={session.id}
                  style={{
                    padding: 12,
                    background: 'var(--bg)',
                    borderRadius: 8,
                    border: '1px solid var(--line)'
                  }}
                >
                  <div className="row" style={{ justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <div style={{ fontWeight: 600 }}>
                        {bean?.name || 'Unknown Bean'}
                      </div>
                      <div className="sub" style={{ fontSize: 13, marginTop: 2 }}>
                        {new Date(session.brewed_at).toLocaleString()}
                      </div>
                    </div>
                    {session.rating && (
                      <div style={{
                        background: 'var(--primary)',
                        color: 'white',
                        padding: '4px 10px',
                        borderRadius: 8,
                        fontSize: 13,
                        fontWeight: 600
                      }}>
                        ⭐ {session.rating}/10
                      </div>
                    )}
                  </div>
                  {session.notes && (
                    <div className="sub" style={{ marginTop: 8, fontSize: 13 }}>
                      {session.notes}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        )}
      </Card>
    </div>
  )
}
