// src/pages/Sessions.tsx
import { useEffect, useMemo, useState } from 'react'
import { Button, ButtonPrimary, ButtonOutline, Card } from '../components/UI'
import { buildPlanOptions } from '../lib/coach'
import type { Brewer, Grinder, Plan } from '../lib/config'
import type { Recipe, Feedback } from '../lib/store'
import { useStore } from '../lib/store'

function minutesLabel(seconds: number | undefined): string {
  if (!seconds || seconds <= 0) return '—'
  const mins = Math.round((seconds / 60) * 2) / 2
  return mins % 1 === 0 ? `${mins} min` : `${mins.toFixed(1)} min`
}
type Step = 1 | 2 | 3

export default function SessionsPage(){
  // Plan source: Baseline Coach, Smart Coach (feedback-aware), or My Recipes
  const [planSource, setPlanSource] = useState<'coach' | 'smart' | 'mine'>('coach')
  const [myRecipeId, setMyRecipeId] = useState<string>('')

  // flow state + remember last choices
  const [step, setStep] = useState<Step>(1)
  const [iced, setIced] = useState<boolean>(() => {
    try { return JSON.parse(localStorage.getItem('bm_last_iced') || 'false') } catch { return false }
  })
  const [brewer, setBrewer] = useState<Brewer>(() => {
    const v = localStorage.getItem('bm_last_brewer') as Brewer | null
    return v === 'AeroPress' || v === 'V60' ? v : 'AeroPress'
  })

  const [grinderSource, setGrinderSource] = useState<'baseline'|'equipment'>(() => {
    const v = localStorage.getItem('bm_last_grinder_src')
    return v === 'equipment' ? 'equipment' : 'baseline'
  })
  const [grinderBaseline, setGrinderBaseline] = useState<Grinder>(() => {
    const v = localStorage.getItem('bm_last_grinder') as Grinder | null
    return v === 'C40' || v === 'JX' || v === 'Ode' ? v : 'C40'
  })
  const [grinderLabel, setGrinderLabel] = useState<string>(() => localStorage.getItem('bm_last_grinder_label') || '')

  useEffect(() => {
    try {
      localStorage.setItem('bm_last_iced', JSON.stringify(iced))
      localStorage.setItem('bm_last_brewer', brewer)
      localStorage.setItem('bm_last_grinder_src', grinderSource)
      localStorage.setItem('bm_last_grinder', grinderBaseline)
      localStorage.setItem('bm_last_grinder_label', grinderLabel)
    } catch {}
  }, [iced, brewer, grinderSource, grinderBaseline, grinderLabel])

  const { store, addSession } = useStore()
  const beans = store.beans
  const eqGrinders = (store.equipment || []).filter(e => e.kind === 'Grinder')
  const grinderNames = eqGrinders.map(e => e.name).filter(Boolean)

  // bean selection
  const [beanId, setBeanId] = useState<string>('')

  // my recipes filtered
  const myRecipesForChoice: Recipe[] = useMemo(
    () => store.recipes.filter(r => r.brewer === brewer && r.iced === iced),
    [store.recipes, brewer, iced]
  )
  const chosenRecipe = myRecipesForChoice.find(r => r.id === myRecipeId)

  // selected bean meta for coach
  const selectedBean = beans.find(b => b.id === beanId)
  const beanMeta = selectedBean ? {
    process: (selectedBean.process as any) || undefined,
    roast: (selectedBean.level as any) || undefined,
  } : undefined

  // find last feedback for this bean/brewer/mode
  const lastFeedback: Feedback | undefined = useMemo(() => {
    const relevant = (store.sessions || [])
      .filter(s => s.bean_id === beanId && s.brewer === brewer && s.iced === iced)
      .sort((a,b) => (a.date < b.date ? 1 : -1))
    return relevant[0]?.feedback
  }, [store.sessions, beanId, brewer, iced])

  // plans
  const coachPlans = useMemo(
    () => buildPlanOptions({ iced, brewer, grinder: grinderBaseline, beanMeta }),
    [iced, brewer, grinderBaseline, beanId]
  )
  const smartPlans = useMemo(
    () => buildPlanOptions({ iced, brewer, grinder: grinderBaseline, beanMeta, lastFeedback }),
    [iced, brewer, grinderBaseline, beanId, lastFeedback]
  )

  // capture notes/rating/feedback on save
  const [notes, setNotes] = useState<string>('')
  const [score, setScore] = useState<number | undefined>(undefined)
  const [feedback, setFeedback] = useState<Feedback | undefined>(undefined)

  const today = new Date().toISOString().slice(0,10)

  return (
    <div className="stack" style={{display:'grid', gap:16}}>
      <div className="row" style={{display:'flex', gap:8, alignItems:'center'}}>
        <div className="h1">New Session</div>
        <div className="sub">Step {step} of 3</div>
      </div>

      {/* STEP 1 — Mode, Brewer, Grinder */}
      {step === 1 && (
        <Card>
          <div className="h1" style={{marginBottom:12}}>How are we brewing today?</div>

          <div className="sub">Temperature</div>
          <div className="row" style={{display:'flex', gap:8, marginBottom:8}}>
            <Button className={!iced ? 'btn-primary' : ''} onClick={()=>setIced(false)}>Hot</Button>
            <Button className={iced ? 'btn-primary' : ''} onClick={()=>setIced(true)}>Iced</Button>
          </div>

          <div className="sub">Brewer</div>
          <div className="row" style={{display:'flex', gap:8, marginBottom:8}}>
            <Button className={brewer==='AeroPress' ? 'btn-primary' : ''} onClick={()=>setBrewer('AeroPress')}>AeroPress</Button>
            <Button className={brewer==='V60' ? 'btn-primary' : ''} onClick={()=>setBrewer('V60')}>V60</Button>
          </div>

          <div className="sub">Grinder</div>
          <div className="row" style={{display:'flex', gap:8, marginBottom:8}}>
            <Button className={grinderSource==='baseline' ? 'btn-primary' : ''} onClick={()=>setGrinderSource('baseline')}>Baselines</Button>
            <Button className={grinderSource==='equipment' ? 'btn-primary' : ''} onClick={()=>setGrinderSource('equipment')}>My gear</Button>
          </div>

          {grinderSource === 'baseline' ? (
            <div className="row" style={{display:'flex', gap:8}}>
              <Button className={grinderBaseline==='C40' ? 'btn-primary' : ''} onClick={()=>setGrinderBaseline('C40')}>C40</Button>
              <Button className={grinderBaseline==='JX' ? 'btn-primary' : ''} onClick={()=>setGrinderBaseline('JX')}>JX</Button>
              <Button className={grinderBaseline==='Ode' ? 'btn-primary' : ''} onClick={()=>setGrinderBaseline('Ode')}>Ode</Button>
            </div>
          ) : (
            <>
              {grinderNames.length === 0 ? (
                <div className="sub">No grinders in Equipment → add one or switch to Baselines.</div>
              ) : (
                <>
                  <select
                    className="btn"
                    style={{width:'100%', marginBottom:8}}
                    value={grinderLabel}
                    onChange={e=>setGrinderLabel(e.target.value)}
                  >
                    <option value="">-- Select your grinder --</option>
                    {grinderNames.map(n => <option key={n} value={n}>{n}</option>)}
                  </select>
                  <div className="sub" style={{marginBottom:6}}>Baseline for recipe math:</div>
                  <div className="row" style={{display:'flex', gap:8}}>
                    <Button className={grinderBaseline==='C40' ? 'btn-primary' : ''} onClick={()=>setGrinderBaseline('C40')}>C40</Button>
                    <Button className={grinderBaseline==='JX' ? 'btn-primary' : ''} onClick={()=>setGrinderBaseline('JX')}>JX</Button>
                    <Button className={grinderBaseline==='Ode' ? 'btn-primary' : ''} onClick={()=>setGrinderBaseline('Ode')}>Ode</Button>
                  </div>
                </>
              )}
            </>
          )}

          <div style={{height:16}} />
          <ButtonPrimary onClick={()=>setStep(2)}>Next</ButtonPrimary>
        </Card>
      )}

      {/* STEP 2 — Choose Bean */}
      {step === 2 && (
        <Card>
          <div className="h1" style={{marginBottom:12}}>Which beans?</div>

          {beans.length === 0 ? (
            <>
              <div className="sub" style={{marginBottom:8}}>
                No beans yet. Go to <b>Beans</b> and add one, then come back.
              </div>
              <div className="row" style={{display:'flex', gap:8}}>
                <Button onClick={()=>setStep(1)}>Back</Button>
                <ButtonPrimary disabled>Next</ButtonPrimary>
              </div>
            </>
          ) : (
            <>
              <select
                value={beanId}
                onChange={e=>setBeanId(e.target.value)}
                className="btn" style={{width:'100%'}}
              >
                <option value="">-- Select a bean --</option>
                {beans.map(b => (
                  <option key={b.id} value={b.id}>
                    {b.name}{b.roaster ? ` — ${b.roaster}` : ''}
                  </option>
                ))}
              </select>

              <div style={{height:6}} />
              {beanId ? (
                <div className="sub">
                  Roast: {selectedBean?.roast_date || '—'} • {selectedBean?.origin || '—'} {selectedBean?.process ? `(${selectedBean.process})` : ''}
                </div>
              ) : (
                <div className="sub">Roast date appears after selection.</div>
              )}

              <div style={{height:16}} />
              <div className="row" style={{display:'flex', gap:8}}>
                <Button onClick={()=>setStep(1)}>Back</Button>
                <ButtonPrimary onClick={()=>setStep(3)} disabled={!beanId}>Next</ButtonPrimary>
              </div>
            </>
          )}
        </Card>
      )}

      {/* STEP 3 — Plan + Save */}
      {step === 3 && (
        <Card>
          <div className="h1" style={{marginBottom:12}}>Here’s your plan</div>
          <div className="sub" style={{marginBottom:8}}>
            {iced ? 'Iced' : 'Hot'} • {brewer} • {selectedBean ? selectedBean.name : 'Bean'}
          </div>

          <div className="row" style={{display:'flex', gap:8, marginBottom:12}}>
            <Button className={planSource==='coach' ? 'btn-primary' : ''} onClick={()=>setPlanSource('coach')}>Coach plans</Button>
            <Button className={planSource==='smart' ? 'btn-primary' : ''} onClick={()=>setPlanSource('smart')} disabled={!lastFeedback}>Smart Coach</Button>
            <Button className={planSource==='mine' ? 'btn-primary' : ''} onClick={()=>setPlanSource('mine')}>My recipes</Button>
          </div>

          {planSource === 'coach' && (
            <div style={{display:'grid', gap:12, gridTemplateColumns:'repeat(auto-fit, minmax(280px, 1fr))'}}>
              {coachPlans.map((p)=> <PlanCard key={`c-${p.name}`} plan={p} grinderLabel={grinderLabel} />)}
            </div>
          )}
          {planSource === 'smart' && (
            <>
              {!lastFeedback ? (
                <div className="sub">No feedback yet — save a session with feedback to enable Smart Coach.</div>
              ) : (
                <div style={{display:'grid', gap:12, gridTemplateColumns:'repeat(auto-fit, minmax(280px, 1fr))'}}>
                  {smartPlans.map((p)=> <PlanCard key={`s-${p.name}`} plan={p} grinderLabel={grinderLabel} />)}
                </div>
              )}
            </>
          )}
          {planSource === 'mine' && (
            <>
              {myRecipesForChoice.length === 0 ? (
                <div className="sub" style={{marginBottom:8}}>
                  No matching recipes for {iced ? 'Iced' : 'Hot'} {brewer}. Add one in <b>Recipes → My Recipes</b>.
                </div>
              ) : (
                <>
                  <select
                    value={myRecipeId}
                    onChange={e=>setMyRecipeId(e.target.value)}
                    className="btn"
                    style={{width:'100%', marginBottom:12}}
                  >
                    <option value="">-- Select one of my recipes --</option>
                    {myRecipesForChoice.map(r => (
                      <option key={r.id} value={r.id}>
                        {r.name} — {r.dose_g}g / {r.water_g}g @ {r.temp_c}°C • {r.grinder} • {r.grinder_setting}
                      </option>
                    ))}
                  </select>

                  {chosenRecipe ? <MyRecipeCard recipe={chosenRecipe} grinderLabel={grinderLabel} /> : null}
                </>
              )}
            </>
          )}

          {/* Notes / Score / Feedback */}
          <div className="card" style={{marginTop:12}}>
            <div className="row" style={{gap:12, alignItems:'center', flexWrap:'wrap'}}>
              <div>
                <div className="sub">Rating</div>
                <select className="btn" value={String(score ?? '')} onChange={(e)=>setScore(e.target.value ? Number(e.target.value) : undefined)}>
                  <option value="">—</option>
                  <option value="1">1 ★</option>
                  <option value="2">2 ★★</option>
                  <option value="3">3 ★★★</option>
                  <option value="4">4 ★★★★</option>
                  <option value="5">5 ★★★★★</option>
                </select>
              </div>
              <div>
                <div className="sub">Feedback (helps Smart Coach)</div>
                <select className="btn" value={feedback || ''} onChange={(e)=>setFeedback((e.target.value || undefined) as Feedback|undefined)}>
                  <option value="">—</option>
                  <option value="balanced">Balanced</option>
                  <option value="sour">Sour</option>
                  <option value="bitter">Bitter</option>
                  <option value="weak">Weak</option>
                  <option value="strong">Strong</option>
                </select>
              </div>
              <div style={{flex:1, minWidth:220}}>
                <div className="sub">Notes</div>
                <input className="inp" placeholder="Peachy, a bit thin…" value={notes} onChange={(e)=>setNotes(e.target.value)} />
              </div>
            </div>
          </div>

          <div style={{height:16}} />
          <div className="row" style={{display:'flex', gap:8}}>
            <Button onClick={()=>setStep(2)}>Back</Button>
            <ButtonPrimary
              onClick={()=>{
                if (!selectedBean) return
                const chosen =
                  planSource === 'mine' ? undefined :
                  (planSource === 'smart' ? smartPlans[0] : coachPlans[0])

                if (planSource !== 'mine') {
                  if (!chosen) return
                  addSession({
                    date: today,
                    bean_id: selectedBean.id,
                    brewer,
                    iced,
                    grinder: grinderBaseline,
                    plan_name: chosen.name,
                    dose_g: chosen.dose_g,
                    water_g: chosen.water_g,
                    temp_c: chosen.temp_c,
                    grinder_setting_used: chosen.grinder_setting,
                    schedule_used: chosen.schedule,
                    ice_g: chosen.ice_g,
                    notes,
                    score,
                    feedback,
                  })
                  alert(`Saved (${planSource === 'smart' ? 'Smart Coach' : 'Coach'}) ✅`)
                } else {
                  if (!chosenRecipe) return
                  const r = chosenRecipe
                  addSession({
                    date: today,
                    bean_id: selectedBean.id,
                    brewer: r.brewer,
                    iced: r.iced,
                    grinder: grinderBaseline,
                    plan_name: r.name,
                    dose_g: r.dose_g,
                    water_g: r.water_g,
                    temp_c: r.temp_c,
                    grinder_setting_used: r.grinder_setting,
                    schedule_used: r.schedule,
                    ice_g: r.ice_g,
                    notes,
                    score,
                    feedback,
                  })
                  alert('Saved (My Recipe) ✅')
                }
                // reset
                setStep(1)
                setBeanId('')
                setPlanSource('coach')
                setMyRecipeId('')
                setNotes('')
                setScore(undefined)
                setFeedback(undefined)
              }}
              disabled={planSource==='mine' && !chosenRecipe}
            >
              Save
            </ButtonPrimary>
            <ButtonOutline onClick={()=>alert('Guide skipped (no live timer per your preference).')}>Skip Guide</ButtonOutline>
          </div>
        </Card>
      )}
    </div>
  )
}

function PlanCard({ plan, grinderLabel }: { plan: Plan; grinderLabel?: string }) {
  const grinderLine = grinderLabel?.trim()
    ? `${grinderLabel} • ${plan.grinder_setting}`
    : `${plan.grinder} • ${plan.grinder_setting}`

  return (
    <div className="card">
      <div className="row" style={{display:'flex', justifyContent:'space-between', alignItems:'center'}}>
        <b>{plan.name}</b>
        <span className="sub">{plan.tip}</span>
      </div>

      <div style={{marginTop:8, display:'grid', gap:6}}>
        <Capsule label="Dose" value={`${plan.dose_g} g`} />
        {plan.iced
          ? <Capsule label="Hot water" value={`${plan.water_g} g`} />
          : <Capsule label="Water" value={`${plan.water_g} g`} />}
        <Capsule label="Temp" value={`${plan.temp_c} °C`} />
        <Capsule label="Est. time" value={minutesLabel((plan as any).estimated_time_s)} />
        <Capsule label="Brewer" value={plan.brewer} />
        <Capsule label="Grinder" value={grinderLine} />
        {plan.iced && plan.ice_g ? <Capsule label="Ice" value={`${plan.ice_g} g`} /> : null}
      </div>

      <div style={{marginTop:10}}>
        <div className="sub">Schedule</div>
        <ul style={{margin:'6px 0 0 18px'}}>
          {plan.schedule.map((s, i)=> (
            <li key={i} style={{margin:'4px 0'}}>
              <code>{s.t}s</code> → {s.g ? `+${s.g} g` : ''} <i>({s.phase})</i>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

function MyRecipeCard({ recipe, grinderLabel }: { recipe: Recipe; grinderLabel?: string }) {
  const sec = recipe.schedule.length ? recipe.schedule[recipe.schedule.length - 1].t : 0
  const grinderLine = grinderLabel?.trim()
    ? `${grinderLabel} • ${recipe.grinder_setting}`
    : `${recipe.grinder} • ${recipe.grinder_setting}`

  return (
    <div className="card">
      <div className="row" style={{display:'flex', justifyContent:'space-between', alignItems:'center'}}>
        <b>{recipe.name}</b>
        <span className="sub">{recipe.tip || ''}</span>
      </div>

      <div style={{marginTop:8, display:'grid', gap:6}}>
        <Capsule label="Brewer" value={recipe.brewer} />
        <Capsule label="Dose" value={`${recipe.dose_g} g`} />
        {recipe.iced
          ? <Capsule label="Hot water" value={`${recipe.water_g} g`} />
          : <Capsule label="Water" value={`${recipe.water_g} g`} />}
        <Capsule label="Temp" value={`${recipe.temp_c} °C`} />
        <Capsule label="Est. time" value={minutesLabel(sec)} />
        <Capsule label="Grinder" value={grinderLine} />
        {recipe.iced && recipe.ice_g ? <Capsule label="Ice" value={`${recipe.ice_g} g`} /> : null}
        {recipe.ratio ? <Capsule label="Ratio" value={recipe.ratio} /> : null}
      </div>

      <div style={{marginTop:10}}>
        <div className="sub">Schedule</div>
        <ul style={{margin:'6px 0 0 18px'}}>
          {recipe.schedule.map((s, i)=> (
            <li key={i} style={{margin:'4px 0'}}>
              <code>{s.t}s</code> → {s.g ? `+${s.g} g` : ''} <i>({s.phase})</i>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

function Capsule({ label, value }: { label:string; value:string }) {
  return (
    <div style={{
      display:'flex', justifyContent:'space-between', alignItems:'center',
      border:'1px solid var(--line)', borderRadius:12, padding:'8px 10px', background:'#fff'
    }}>
      <span className="sub" style={{fontSize:12}}>{label}</span>
      <span style={{fontWeight:600}}>{value}</span>
    </div>
  )
}