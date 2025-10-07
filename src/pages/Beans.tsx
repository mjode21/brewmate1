// src/pages/Beans.tsx
import React, { useMemo, useState } from 'react'
import { Card, Button, ButtonPrimary } from '../components/UI'
import { useStore } from '../lib/store'
import type { Bean } from '../lib/store'

function Text({ children }:{children:React.ReactNode}) { return <div className="sub">{children}</div> }
function Input(props: React.InputHTMLAttributes<HTMLInputElement> & { onChangeValue?:(v:any)=>void }) {
  const { onChangeValue, ...rest } = props
  return (
    <input
      {...rest}
      className={`inp ${rest.className||''}`}
      onChange={(e)=> onChangeValue ? onChangeValue(rest.type==='number' ? Number(e.target.value) : e.target.value) : undefined}
    />
  )
}

export default function BeansPage() {
  const { store, addBean, updateBean } = useStore()
  const beans = store.beans || []

  const [q, setQ] = useState('')
  const [adding, setAdding] = useState<Bean | null>(null)

  const list = useMemo(() => {
    const t = q.trim().toLowerCase()
    if (!t) return beans
    return beans.filter(b => {
      const hay = `${b.name} ${b.roaster} ${b.origin||''} ${b.process||''} ${b.level||''}`.toLowerCase()
      return hay.includes(t)
    })
  }, [beans, q])

  return (
    <div style={{display:'grid', gap:16}}>
      <Card>
        <div className="row" style={{justifyContent:'space-between', alignItems:'center', gap:12, flexWrap:'wrap'}}>
          <div>
            <div className="h1">Beans</div>
            <Text>Track your coffees. “Remaining” auto-depletes when you save a session.</Text>
          </div>
          <div className="row" style={{gap:8}}>
            <Input placeholder="Search beans…" value={q} onChangeValue={setQ} />
            <ButtonPrimary onClick={()=>setAdding(blankBean())}>Add Bean</ButtonPrimary>
          </div>
        </div>
      </Card>

      {adding && (
        <Card>
          <div className="h1" style={{marginBottom:8}}>New Bean</div>
          <BeanForm
            value={adding}
            onChange={setAdding}
            onCancel={()=>setAdding(null)}
            onSave={()=>{
              const clean = sanitizeBean(adding)
              const { id:_drop, ...payload } = clean
              addBean(payload)
              setAdding(null)
            }}
          />
        </Card>
      )}

      {list.length === 0 ? (
        <Card><Text>No beans yet. Click “Add Bean”.</Text></Card>
      ) : (
        <Card>
          <div className="h1" style={{marginBottom:8}}>Your Beans</div>
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Roaster</th>
                <th>Roast date</th>
                <th>Origin</th>
                <th>Process</th>
                <th>Level</th>
                <th>Weight</th>
                <th>Remaining</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {list.map(b => (
                <BeanRow key={b.id} bean={b} onUpdate={(patch)=>updateBean(b.id, patch)} />
              ))}
            </tbody>
          </table>
        </Card>
      )}
    </div>
  )
}

function BeanRow({ bean, onUpdate }:{ bean:Bean; onUpdate:(p:Partial<Bean>)=>void }) {
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState<Bean>(bean)
  return (
    <tr>
      <td>{bean.name}</td>
      <td>{bean.roaster}</td>
      <td>{bean.roast_date}</td>
      <td>{bean.origin || '—'}</td>
      <td>{bean.process || '—'}</td>
      <td>{bean.level || '—'}</td>
      <td>{typeof bean.weight_g === 'number' ? `${bean.weight_g} g` : '—'}</td>
      <td>{typeof bean.remaining_g === 'number' ? `${bean.remaining_g} g` : '—'}</td>
      <td>
        {editing ? (
          <div className="row" style={{gap:6, flexWrap:'wrap'}}>
            <Input placeholder="Name" value={draft.name} onChangeValue={(v)=>setDraft({...draft, name:String(v)})} />
            <Input placeholder="Roaster" value={draft.roaster} onChangeValue={(v)=>setDraft({...draft, roaster:String(v)})} />
            <Input placeholder="Roast date" value={draft.roast_date} onChangeValue={(v)=>setDraft({...draft, roast_date:String(v)})} />
            <Input placeholder="Origin" value={draft.origin||''} onChangeValue={(v)=>setDraft({...draft, origin:String(v)})} />
            <Input placeholder="Process" value={draft.process||''} onChangeValue={(v)=>setDraft({...draft, process:String(v)})} />
            <Input placeholder="Level" value={draft.level||''} onChangeValue={(v)=>setDraft({...draft, level:String(v)})} />
            <Input type="number" placeholder="Weight g" value={draft.weight_g ?? ''} onChangeValue={(v)=>setDraft({...draft, weight_g:v===''?undefined:Number(v)})} />
            <Input type="number" placeholder="Remaining g" value={draft.remaining_g ?? ''} onChangeValue={(v)=>setDraft({...draft, remaining_g:v===''?undefined:Number(v)})} />
            <Button onClick={()=>{ setEditing(false); setDraft(bean) }}>Cancel</Button>
            <ButtonPrimary onClick={()=>{ onUpdate(sanitizeBean(draft)); setEditing(false) }}>Save</ButtonPrimary>
          </div>
        ) : (
          <div className="row" style={{gap:6}}>
            <Button onClick={()=>setEditing(true)}>Edit</Button>
          </div>
        )}
      </td>
    </tr>
  )
}

function BeanForm({ value, onChange, onCancel, onSave }:{
  value:Bean; onChange:(b:Bean)=>void; onCancel:()=>void; onSave:()=>void
}) {
  const set = (patch: Partial<Bean>) => onChange({ ...value, ...patch })
  return (
    <div className="grid-3" style={{gap:8}}>
      <div><Text>Name</Text><Input value={value.name} onChangeValue={(v)=>set({name:String(v)})} /></div>
      <div><Text>Roaster</Text><Input value={value.roaster} onChangeValue={(v)=>set({roaster:String(v)})} /></div>
      <div><Text>Roast date</Text><Input value={value.roast_date} onChangeValue={(v)=>set({roast_date:String(v)})} placeholder="YYYY-MM-DD" /></div>
      <div><Text>Origin (optional)</Text><Input value={value.origin||''} onChangeValue={(v)=>set({origin:String(v)})} /></div>
      <div><Text>Process (optional)</Text><Input value={value.process||''} onChangeValue={(v)=>set({process:String(v)})} /></div>
      <div><Text>Level (optional)</Text><Input value={value.level||''} onChangeValue={(v)=>set({level:String(v)})} /></div>
      <div><Text>Bag weight (g)</Text><Input type="number" value={value.weight_g ?? ''} onChangeValue={(v)=>set({weight_g: v===''? undefined : Number(v)})} /></div>
      <div><Text>Remaining (g)</Text><Input type="number" value={value.remaining_g ?? ''} onChangeValue={(v)=>set({remaining_g: v===''? undefined : Number(v)})} /></div>
      <div className="row" style={{gap:8, alignItems:'end'}}>
        <Button onClick={onCancel}>Cancel</Button>
        <ButtonPrimary onClick={onSave}>Save</ButtonPrimary>
      </div>
    </div>
  )
}

function blankBean(): Bean {
  return {
    id: 'new',
    name: '',
    roaster: '',
    roast_date: new Date().toISOString().slice(0,10),
    origin: '',
    process: '',
    level: '',
    notes: '',
    tags: [],
    recommended_brewer: 'V60',
    weight_g: undefined,
    remaining_g: undefined
  }
}
function sanitizeBean(b: Bean): Bean {
  return {
    ...b,
    name: String(b.name||'').trim(),
    roaster: String(b.roaster||'').trim(),
    roast_date: String(b.roast_date||'').trim(),
    origin: b.origin ? String(b.origin) : '',
    process: b.process ? String(b.process) : '',
    level: b.level ? String(b.level) : '',
    notes: b.notes ? String(b.notes) : '',
    tags: Array.isArray(b.tags) ? b.tags : [],
    weight_g: b.weight_g==null ? undefined : Number(b.weight_g),
    remaining_g: b.remaining_g==null ? undefined : Number(b.remaining_g),
  }
}