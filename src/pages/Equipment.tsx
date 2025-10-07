// src/pages/Equipment.tsx
import React, { useMemo, useState } from 'react'
import { Card, Button, ButtonPrimary, ButtonOutline } from '../components/UI'
import { useStore } from '../lib/store'
import type { Equipment } from '../lib/store'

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
function Select({ value, onChangeValue, children }:{
  value:any; onChangeValue:(v:any)=>void; children:React.ReactNode
}) {
  return <select className="inp" value={value} onChange={(e)=>onChangeValue(e.target.value)}>{children}</select>
}
function TextArea({ value, onChangeValue, placeholder }:{
  value:string; onChangeValue:(v:string)=>void; placeholder?:string
}) {
  return <textarea className="inp" value={value} onChange={e=>onChangeValue(e.target.value)} placeholder={placeholder} rows={8} />
}

export default function EquipmentPage() {
  const { store, addEquipment, updateEquipment, deleteEquipment, importEquipmentMerge } = useStore()
  const items = store.equipment || []

  const [q, setQ] = useState('')
  const [adding, setAdding] = useState<Equipment | null>(null)
  const [editing, setEditing] = useState<Equipment | null>(null)
  const [toDelete, setToDelete] = useState<Equipment | null>(null)

  // bulk import
  const [importOpen, setImportOpen] = useState(false)
  const [importText, setImportText] = useState('')

  const list = useMemo(() => {
    const t = q.trim().toLowerCase()
    if (!t) return items
    return items.filter(e => {
      const hay = `${e.kind} ${e.name} ${e.brand||''} ${e.model||''} ${e.specs||''}`.toLowerCase()
      return hay.includes(t)
    })
  }, [items, q])

  return (
    <div style={{display:'grid', gap:16}}>
      <Card>
        <div className="row" style={{justifyContent:'space-between', alignItems:'center', gap:12, flexWrap:'wrap'}}>
          <div>
            <div className="h1">Equipment</div>
            <Text>Add your grinders/kettle/scale/etc. Sessions can reference your grinder name.</Text>
          </div>
          <div className="row" style={{gap:8}}>
            <Input placeholder="Search equipment…" value={q} onChangeValue={setQ} />
            <Button onClick={()=>setImportOpen(true)}>Import JSON</Button>
            <ButtonPrimary onClick={()=>setAdding(blankEq())}>Add Item</ButtonPrimary>
          </div>
        </div>
      </Card>

      {importOpen && (
        <Card>
          <div className="h1" style={{marginBottom:8}}>Bulk Import (merge/update)</div>
          <Text>Paste an array of equipment objects (name/brand/model/kind/specs, and grinder fields if applicable). Same-name or same brand+model will be <b>updated in place</b>, not duplicated.</Text>
          <TextArea value={importText} onChangeValue={setImportText} placeholder={`[\n  {\n    "kind":"Grinder","name":"Kingrinder K6","brand":"Kingrinder","grinder_range_label":"clicks","grinder_min":0,"grinder_max":90,"grinder_step":1\n  }\n]`} />
          <div className="row" style={{gap:8, marginTop:8}}>
            <Button onClick={()=>{ setImportOpen(false); setImportText('') }}>Cancel</Button>
            <ButtonPrimary onClick={()=>{
              try {
                const data = JSON.parse(importText)
                if (!Array.isArray(data)) { alert('JSON must be an array'); return }
                const payload = data.map(sanitizeEqNoId)
                const { added, updated } = importEquipmentMerge(payload)
                alert(`Imported: ${added} added, ${updated} updated`)
                setImportOpen(false); setImportText('')
              } catch (e:any) {
                alert('Invalid JSON: ' + e?.message)
              }
            }}>Import</ButtonPrimary>
          </div>
        </Card>
      )}

      {adding && (
        <Card>
          <div className="h1" style={{marginBottom:8}}>New Item</div>
          <EqForm
            value={adding}
            onChange={setAdding}
            onCancel={()=>setAdding(null)}
            onSave={()=>{
              const clean = sanitizeEqNoId(adding)
              addEquipment(clean)
              setAdding(null)
            }}
          />
        </Card>
      )}

      {editing && (
        <Card>
          <div className="h1" style={{marginBottom:8}}>Edit Item</div>
          <EqForm
            value={editing}
            onChange={setEditing}
            onCancel={()=>setEditing(null)}
            onSave={()=>{
              const clean = sanitizeEq(editing)
              updateEquipment(clean.id, clean)
              setEditing(null)
            }}
          />
        </Card>
      )}

      {list.length === 0 ? (
        <Card><Text>No equipment yet. Click “Add Item”.</Text></Card>
      ) : (
        <Card>
          <div className="h1" style={{marginBottom:8}}>Your Gear</div>
          <table>
            <thead>
              <tr>
                <th>Kind</th>
                <th>Name</th>
                <th>Brand/Model</th>
                <th>Specs</th>
                <th>Grinder Range</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {list.map(e => (
                <tr key={e.id}>
                  <td>{e.kind}</td>
                  <td>{e.name}</td>
                  <td>{[e.brand, e.model].filter(Boolean).join(' ') || '—'}</td>
                  <td>{e.specs || '—'}</td>
                  <td>
                    {e.kind==='Grinder'
                      ? `${e.grinder_range_label || '—'} ${e.grinder_min ?? '—'}–${e.grinder_max ?? '—'} step ${e.grinder_step ?? '—'}`
                      : '—'}
                  </td>
                  <td>
                    <div className="row" style={{gap:6}}>
                      <Button onClick={()=>setEditing(e)}>Edit</Button>
                      <ButtonOutline onClick={()=>setToDelete(e)}>Delete</ButtonOutline>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}

      {toDelete && (
        <Card>
          <div className="row" style={{justifyContent:'space-between', alignItems:'center'}}>
            <b>Delete “{toDelete.name}”?</b>
            <div className="row" style={{gap:8}}>
              <Button onClick={()=>setToDelete(null)}>Cancel</Button>
              <ButtonOutline onClick={()=>{ deleteEquipment(toDelete.id); setToDelete(null) }}>Delete</ButtonOutline>
            </div>
          </div>
        </Card>
      )}
    </div>
  )
}

function EqForm({ value, onChange, onCancel, onSave }:{
  value:Equipment; onChange:(e:Equipment)=>void; onCancel:()=>void; onSave:()=>void
}) {
  const set = (patch: Partial<Equipment>) => onChange({ ...value, ...patch })
  return (
    <div className="grid-3" style={{gap:8}}>
      <div>
        <Text>Kind</Text>
        <Select value={value.kind} onChangeValue={(v)=>set({kind: v as Equipment['kind']})}>
          <option value="Grinder">Grinder</option>
          <option value="Kettle">Kettle</option>
          <option value="Scale">Scale</option>
          <option value="Brewer">Brewer</option>
          <option value="Other">Other</option>
        </Select>
      </div>
      <div><Text>Name</Text><Input value={value.name} onChangeValue={(v)=>set({name:String(v)})} /></div>
      <div><Text>Brand</Text><Input value={value.brand||''} onChangeValue={(v)=>set({brand:String(v)})} /></div>
      <div><Text>Model</Text><Input value={value.model||''} onChangeValue={(v)=>set({model:String(v)})} /></div>
      <div><Text>Specs</Text><Input value={value.specs||''} onChangeValue={(v)=>set({specs:String(v)})} /></div>

      {value.kind === 'Grinder' && (
        <>
          <div><Text>Range label</Text><Input placeholder="clicks / steps / grid" value={value.grinder_range_label||''} onChangeValue={(v)=>set({grinder_range_label:String(v)})} /></div>
          <div><Text>Min</Text><Input type="number" value={value.grinder_min ?? ''} onChangeValue={(v)=>set({grinder_min: v===''? undefined : Number(v)})} /></div>
          <div><Text>Max</Text><Input type="number" value={value.grinder_max ?? ''} onChangeValue={(v)=>set({grinder_max: v===''? undefined : Number(v)})} /></div>
          <div><Text>Step</Text><Input type="number" value={value.grinder_step ?? ''} onChangeValue={(v)=>set({grinder_step: v===''? undefined : Number(v)})} /></div>
        </>
      )}

      <div className="row" style={{gap:8, alignItems:'end'}}>
        <Button onClick={onCancel}>Cancel</Button>
        <ButtonPrimary onClick={onSave}>Save</ButtonPrimary>
      </div>
    </div>
  )
}

function blankEq(): Equipment {
  return {
    id: 'new',
    kind: 'Grinder',
    name: '',
    brand: '',
    model: '',
    specs: '',
    grinder_range_label: 'clicks',
    grinder_min: undefined,
    grinder_max: undefined,
    grinder_step: 1,
    last_maintenance_date: new Date().toISOString().slice(0,10),
    notes: ''
  }
}
function sanitizeEqNoId(e: any): Omit<Equipment,'id'> {
  return {
    kind: (['Grinder','Kettle','Scale','Brewer','Other'] as const).includes(e?.kind) ? e.kind : 'Other',
    name: String(e?.name || ''),
    brand: e?.brand ? String(e.brand) : undefined,
    model: e?.model ? String(e.model) : undefined,
    specs: e?.specs ? String(e.specs) : undefined,
    grinder_range_label: e?.grinder_range_label ? String(e.grinder_range_label) : undefined,
    grinder_min: e?.grinder_min==null ? undefined : Number(e.grinder_min),
    grinder_max: e?.grinder_max==null ? undefined : Number(e.grinder_max),
    grinder_step: e?.grinder_step==null ? undefined : Number(e.grinder_step),
    last_maintenance_date: e?.last_maintenance_date ? String(e.last_maintenance_date) : undefined,
    notes: e?.notes ? String(e.notes) : undefined,
  }
}
function sanitizeEq(e: Equipment): Equipment {
  return { id: e.id, ...sanitizeEqNoId(e) }
}