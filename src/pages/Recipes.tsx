// src/pages/Recipes.tsx
import React, { useMemo, useState } from 'react'
import { Card, Button, ButtonPrimary, ButtonOutline } from '../components/UI'
import { useStore } from '../lib/store'
import type { Recipe } from '../lib/store'
import type { Brewer, Grinder } from '../lib/config'

type SortKey = 'name' | 'brewer' | 'mode' | 'dose'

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
function Select({ value, onChangeValue, children, style }:{
  value:any; onChangeValue:(v:any)=>void; children:React.ReactNode; style?:React.CSSProperties
}) {
  return (
    <select className="inp" value={value} onChange={(e)=>onChangeValue(e.target.value)} style={style}>
      {children}
    </select>
  )
}
function Caps({ label, value }:{ label:string; value:string }) {
  return (
    <div className="caps">
      <span className="sub">{label}</span>
      <b>{value}</b>
    </div>
  )
}
function minutesLabel(seconds: number | undefined): string {
  if (!seconds || seconds <= 0) return '—'
  const mins = Math.round((seconds / 60) * 2) / 2
  return mins % 1 === 0 ? `${mins} min` : `${mins.toFixed(1)} min`
}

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

export default function RecipesPage() {
  const { store, addRecipe, updateRecipe, deleteRecipe } = useStore()
  const recipes = store.recipes || []

  const [q, setQ] = useState('')
  const [sortBy, setSortBy] = useState<SortKey>('name')
  const [asc, setAsc] = useState(true)

  const [editing, setEditing] = useState<Recipe | null>(null)
  const [creating, setCreating] = useState<boolean>(false)
  const [toClone, setToClone] = useState<Recipe | null>(null)
  const [toDelete, setToDelete] = useState<Recipe | null>(null)

  const list = useMemo(() => {
    const text = (q||'').trim().toLowerCase()
    let arr = recipes.filter(r => {
      if (!text) return true
      const hay = `${r.name} ${r.brewer} ${r.grinder} ${r.grinder_setting} ${r.ratio||''}`.toLowerCase()
      return hay.includes(text)
    })
    arr.sort((a,b) => {
      const dir = asc ? 1 : -1
      switch (sortBy) {
        case 'brewer': return a.brewer.localeCompare(b.brewer) * dir
        case 'mode': return (Number(a.iced) - Number(b.iced)) * dir
        case 'dose': return (a.dose_g - b.dose_g) * dir
        case 'name':
        default: return a.name.localeCompare(b.name) * dir
      }
    })
    return arr
  }, [recipes, q, sortBy, asc])

  return (
    <div style={{display:'grid', gap:16}}>
      <Card>
        <div className="row" style={{justifyContent:'space-between', alignItems:'center', gap:12, flexWrap:'wrap'}}>
          <div>
            <div className="h1">My Recipes</div>
            <Text>Create your own baselines. These appear in Sessions.</Text>
          </div>
          <div className="row" style={{gap:8}}>
            <Button onClick={()=>{ setCreating(true); setEditing(blankRecipe()) }}>Add Recipe</Button>
          </div>
        </div>
        <div className="row" style={{marginTop:12, gap:8, flexWrap:'wrap'}}>
          <Input placeholder="Search recipes…" value={q} onChangeValue={setQ} />
          <Select value={sortBy} onChangeValue={(v:string)=>setSortBy(v as SortKey)}>
            <option value="name">Sort: Name</option>
            <option value="brewer">Sort: Brewer</option>
            <option value="mode">Sort: Mode</option>
            <option value="dose">Sort: Dose</option>
          </Select>
          <Button onClick={()=>setAsc(a=>!a)}>{asc ? 'Asc' : 'Desc'}</Button>
        </div>
      </Card>

      {list.length === 0 ? (
        <Card><Text>No recipes yet. Click “Add Recipe”.</Text></Card>
      ) : (
        <div className="grid-3">
          {list.map(r => (
            <RecipeCard
              key={r.id}
              r={r}
              onEdit={()=>{ setEditing({...r}); setCreating(false) }}
              onClone={()=>setToClone(r)}
              onDelete={()=>setToDelete(r)}
            />
          ))}
        </div>
      )}

      {/* Create/Edit */}
      <Modal
        open={!!editing}
        title={creating ? 'New Recipe' : 'Edit Recipe'}
        onClose={()=>setEditing(null)}
        footer={
          <div className="row" style={{gap:8, justifyContent:'flex-end'}}>
            <Button onClick={()=>setEditing(null)}>Cancel</Button>
            <ButtonPrimary onClick={()=>{
              if (!editing) return
              const clean = sanitizeRecipe(editing)
              if (!clean.name.trim()) { alert('Name is required'); return }
              if (creating) {
                const { id: _drop, ...payload } = clean
                addRecipe(payload) // id generated in store
              } else {
                updateRecipe(clean.id, clean)
              }
              setEditing(null)
            }}>{creating ? 'Create' : 'Save'}</ButtonPrimary>
          </div>
        }
      >
        {editing ? <RecipeForm value={editing} onChange={setEditing}/> : null}
      </Modal>

      {/* Clone */}
      <Modal
        open={!!toClone}
        title="Clone recipe?"
        onClose={()=>setToClone(null)}
        footer={
          <div className="row" style={{gap:8, justifyContent:'flex-end'}}>
            <Button onClick={()=>setToClone(null)}>Cancel</Button>
            <ButtonPrimary onClick={()=>{
              if (!toClone) return
              const { id: _omit, ...rest } = toClone
              addRecipe({ ...rest, name: rest.name + ' (copy)' })
              setToClone(null)
            }}>Clone</ButtonPrimary>
          </div>
        }
      >
        <Text>“{toClone?.name}” will be duplicated.</Text>
      </Modal>

      {/* Delete */}
      <Modal
        open={!!toDelete}
        title="Delete recipe?"
        onClose={()=>setToDelete(null)}
        footer={
          <div className="row" style={{gap:8, justifyContent:'flex-end'}}>
            <Button onClick={()=>setToDelete(null)}>Cancel</Button>
            <ButtonOutline onClick={()=>{
              if (!toDelete) return
              deleteRecipe(toDelete.id)
              setToDelete(null)
            }}>Delete</ButtonOutline>
          </div>
        }
      >
        <Text>This can’t be undone.</Text>
      </Modal>
    </div>
  )
}

function RecipeCard({ r, onEdit, onClone, onDelete }:{
  r:Recipe; onEdit:()=>void; onClone:()=>void; onDelete:()=>void
}) {
  const estSec = r.schedule.length ? r.schedule[r.schedule.length - 1].t : 0
  return (
    <Card>
      <div className="row" style={{justifyContent:'space-between', alignItems:'center'}}>
        <b>{r.name}</b>
        <div className="row" style={{gap:6}}>
          <Button onClick={onEdit}>Edit</Button>
          <Button onClick={onClone}>Clone</Button>
          <ButtonOutline onClick={onDelete}>Delete</ButtonOutline>
        </div>
      </div>
      <div className="sub" style={{marginTop:2}}>
        {r.iced ? 'Iced' : 'Hot'} • {r.brewer} • {r.grinder} • {r.grinder_setting}
      </div>
      <div style={{marginTop:8, display:'grid', gap:6}}>
        <Caps label="Dose" value={`${r.dose_g} g`} />
        <Caps label={r.iced ? 'Hot water' : 'Water'} value={`${r.water_g} g`} />
        {r.iced && typeof r.ice_g === 'number' ? <Caps label="Ice" value={`${r.ice_g} g`} /> : null}
        <Caps label="Temp" value={`${r.temp_c} °C`} />
        {r.ratio ? <Caps label="Ratio" value={r.ratio} /> : null}
        <Caps label="Est. time" value={minutesLabel(estSec)} />
      </div>
      <div style={{marginTop:10}}>
        <div className="sub">Schedule</div>
        <ul style={{margin:'6px 0 0 18px'}}>
          {r.schedule.map((s, i)=> (
            <li key={i} style={{margin:'4px 0'}}>
              <code>{s.t}s</code> → {typeof s.g === 'number' ? `+${s.g} g` : ''} <i>({s.phase})</i>
            </li>
          ))}
        </ul>
      </div>
    </Card>
  )
}

function RecipeForm({ value, onChange }:{ value:Recipe; onChange:(r:Recipe)=>void }) {
  const set = (patch: Partial<Recipe>) => onChange({ ...value, ...patch })

  const [newStep, setNewStep] = useState<{t:number; g?:number; phase:string}>({ t:0, g:undefined, phase:'bloom' })
  const addStep = () => {
    if (newStep.t < 0) return
    const schedule = [...value.schedule, { t:Number(newStep.t), g:newStep.g==null?undefined:Number(newStep.g), phase:String(newStep.phase) }]
      .sort((a,b)=>a.t-b.t)
    onChange({ ...value, schedule })
    setNewStep({ t:0, g:undefined, phase:'bloom' })
  }
  const removeStep = (idx:number) => onChange({ ...value, schedule: value.schedule.filter((_,i)=>i!==idx) })

  return (
    <div style={{display:'grid', gap:10}}>
      <div className="grid-3">
        <div><Text>Name</Text><Input value={value.name} onChangeValue={(v)=>set({name:String(v)})} placeholder="My V60 baseline"/></div>
        <div>
          <Text>Brewer</Text>
          <Select value={value.brewer} onChangeValue={(v)=>set({brewer:v as Brewer})}>
            <option value="V60">V60</option>
            <option value="AeroPress">AeroPress</option>
          </Select>
        </div>
        <div>
          <Text>Mode</Text>
          <Select value={String(value.iced)} onChangeValue={(v)=>set({iced: v==='true'})}>
            <option value="false">Hot</option>
            <option value="true">Iced</option>
          </Select>
        </div>
      </div>

      <div className="grid-3">
        <div><Text>Dose (g)</Text><Input type="number" value={value.dose_g} onChangeValue={(v)=>set({dose_g:Number(v)})}/></div>
        <div><Text>{value.iced ? 'Hot water (g)' : 'Water (g)'}</Text><Input type="number" value={value.water_g} onChangeValue={(v)=>set({water_g:Number(v)})}/></div>
        <div><Text>Temp (°C)</Text><Input type="number" value={value.temp_c} onChangeValue={(v)=>set({temp_c:Number(v)})}/></div>
      </div>

      {value.iced ? (
        <div className="grid-3">
          <div><Text>Ice (g)</Text><Input type="number" value={value.ice_g ?? 0} onChangeValue={(v)=>set({ice_g:Number(v)})}/></div>
          <div><Text>Ratio (optional)</Text><Input value={value.ratio || ''} onChangeValue={(v)=>set({ratio:String(v)})}/></div>
        </div>
      ) : (
        <div className="grid-3">
          <div><Text>Ratio (optional)</Text><Input value={value.ratio || ''} onChangeValue={(v)=>set({ratio:String(v)})}/></div>
        </div>
      )}

      <div className="grid-3">
        <div>
          <Text>Grinder</Text>
          <Select value={value.grinder} onChangeValue={(v)=>set({grinder:v as Grinder})}>
            <option value="C40">C40</option>
            <option value="JX">JX</option>
            <option value="Ode">Ode</option>
          </Select>
        </div>
        <div>
          <Text>Setting</Text>
          <Input value={value.grinder_setting} onChangeValue={(v)=>set({grinder_setting:String(v)})} placeholder="e.g. 28 clicks"/>
        </div>
      </div>

      <div>
        <Text>Schedule</Text>
        {value.schedule.length === 0 ? <Text>No steps yet.</Text> : null}
        {value.schedule.map((s, i)=> (
          <div key={i} className="row" style={{gap:6, alignItems:'center', marginTop:6}}>
            <code style={{minWidth:60}}>{s.t}s</code>
            <span style={{minWidth:90}}>{typeof s.g === 'number' ? `+${s.g} g` : '—'}</span>
            <span className="sub" style={{minWidth:90}}>{s.phase}</span>
            <ButtonOutline onClick={()=>removeStep(i)}>Remove</ButtonOutline>
          </div>
        ))}

        <div className="row" style={{gap:6, marginTop:8, flexWrap:'wrap', alignItems:'center'}}>
          <Input type="number" placeholder="t (s)" value={newStep.t} onChangeValue={(v)=>setNewStep({...newStep, t:Number(v)})} style={{width:100}}/>
          <Input type="number" placeholder="+g" value={newStep.g ?? ''} onChangeValue={(v)=>setNewStep({...newStep, g: v===''? undefined : Number(v)})} style={{width:100}}/>
          <Select value={newStep.phase} onChangeValue={(v)=>setNewStep({...newStep, phase:String(v)})} style={{width:140}}>
            <option value="bloom">bloom</option>
            <option value="main">main</option>
            <option value="finish">finish</option>
            <option value="steep">steep</option>
            <option value="press">press</option>
          </Select>
          <Button onClick={addStep}>Add step</Button>
        </div>
      </div>
    </div>
  )
}

function blankRecipe(): Recipe {
  return {
    id: 'new',
    name: '',
    brewer: 'V60',
    iced: false,
    dose_g: 20,
    water_g: 320,
    temp_c: 93,
    grinder: 'C40',
    grinder_setting: '28 clicks',
    ratio: '1:16',
    schedule: [
      { t: 0,  g: 40,  phase: 'bloom' },
      { t: 30, g: 140, phase: 'main' },
      { t: 90, g: 140, phase: 'finish' },
    ],
    ice_g: undefined,
    tip: ''
  }
}
function sanitizeRecipe(r: Recipe): Recipe {
  const s = Array.isArray(r.schedule) ? r.schedule : []
  const schedule = s.map(x => ({ t:Number(x.t||0), g: x.g==null? undefined : Number(x.g), phase:String(x.phase||'') }))
    .sort((a,b)=>a.t-b.t)
  return {
    ...r,
    name: String(r.name||'').trim(),
    grinder_setting: String(r.grinder_setting||'').trim(),
    ratio: r.ratio ? String(r.ratio) : undefined,
    temp_c: Number(r.temp_c||0),
    dose_g: Number(r.dose_g||0),
    water_g: Number(r.water_g||0),
    ice_g: r.ice_g==null ? undefined : Number(r.ice_g),
    schedule
  }
}