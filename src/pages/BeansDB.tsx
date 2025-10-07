import React, { useState } from 'react'
import { Card, Button, ButtonPrimary } from '../components/UI'
import { useBeans, useInventory } from '../lib/hooks'

function Input(props: React.InputHTMLAttributes<HTMLInputElement> & { onChangeValue?:(v:string|number)=>void }) {
  const { onChangeValue, ...rest } = props
  return (
    <input
      {...rest}
      className={`inp ${rest.className||''}`}
      onChange={(e)=> onChangeValue ? onChangeValue(rest.type==='number' ? Number(e.target.value) : e.target.value) : undefined}
    />
  )
}

export default function BeansDBPage() {
  const { beans, loading, addBean, updateBean, deleteBean } = useBeans()
  const { inventory } = useInventory()
  const [adding, setAdding] = useState(false)
  const [editing, setEditing] = useState<string | null>(null)

  const [form, setForm] = useState({
    name: '',
    roaster: '',
    origin: '',
    process: '',
    roast_date: '',
    notes: '',
    weight_g: 0
  })

  const resetForm = () => {
    setForm({
      name: '',
      roaster: '',
      origin: '',
      process: '',
      roast_date: '',
      notes: '',
      weight_g: 0
    })
    setAdding(false)
    setEditing(null)
  }

  const handleAdd = async () => {
    if (!form.name.trim()) {
      alert('Bean name is required')
      return
    }

    await addBean({
      name: form.name,
      roaster: form.roaster,
      origin: form.origin,
      process: form.process,
      roast_date: form.roast_date || null,
      notes: form.notes,
      weight_g: form.weight_g
    })

    resetForm()
  }

  const handleUpdate = async () => {
    if (!editing) return

    await updateBean(editing, {
      name: form.name,
      roaster: form.roaster,
      origin: form.origin,
      process: form.process,
      roast_date: form.roast_date || null,
      notes: form.notes
    })

    resetForm()
  }

  const startEdit = (bean: typeof beans[0]) => {
    setForm({
      name: bean.name,
      roaster: bean.roaster,
      origin: bean.origin,
      process: bean.process,
      roast_date: bean.roast_date || '',
      notes: bean.notes,
      weight_g: 0
    })
    setEditing(bean.id)
  }

  const getBeanInventory = (beanId: string) => {
    return inventory[beanId] || 0
  }

  if (loading) {
    return <Card><div className="h1">Loading beans...</div></Card>
  }

  return (
    <div style={{ display: 'grid', gap: 16 }}>
      <Card>
        <div className="row" style={{ justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <div className="h1">Beans</div>
            <div className="sub">{beans.length} beans in collection</div>
          </div>
          <ButtonPrimary onClick={() => setAdding(true)}>+ Add Bean</ButtonPrimary>
        </div>
      </Card>

      {(adding || editing) && (
        <Card>
          <div className="h1" style={{ marginBottom: 12 }}>
            {editing ? 'Edit Bean' : 'Add New Bean'}
          </div>

          <div style={{ display: 'grid', gap: 12 }}>
            <div>
              <label className="sub">Name *</label>
              <Input
                type="text"
                value={form.name}
                onChangeValue={(v) => setForm({ ...form, name: String(v) })}
                placeholder="Ethiopian Guji"
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div>
                <label className="sub">Roaster</label>
                <Input
                  type="text"
                  value={form.roaster}
                  onChangeValue={(v) => setForm({ ...form, roaster: String(v) })}
                  placeholder="Local Roaster"
                />
              </div>
              <div>
                <label className="sub">Roast Date</label>
                <Input
                  type="date"
                  value={form.roast_date}
                  onChangeValue={(v) => setForm({ ...form, roast_date: String(v) })}
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div>
                <label className="sub">Origin</label>
                <Input
                  type="text"
                  value={form.origin}
                  onChangeValue={(v) => setForm({ ...form, origin: String(v) })}
                  placeholder="Ethiopia"
                />
              </div>
              <div>
                <label className="sub">Process</label>
                <Input
                  type="text"
                  value={form.process}
                  onChangeValue={(v) => setForm({ ...form, process: String(v) })}
                  placeholder="Washed"
                />
              </div>
            </div>

            {!editing && (
              <div>
                <label className="sub">Initial Weight (g)</label>
                <Input
                  type="number"
                  value={form.weight_g}
                  onChangeValue={(v) => setForm({ ...form, weight_g: Number(v) })}
                  placeholder="250"
                />
              </div>
            )}

            <div>
              <label className="sub">Notes</label>
              <textarea
                className="inp"
                rows={3}
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                placeholder="Tasting notes, brewing tips..."
              />
            </div>

            <div className="row" style={{ gap: 8 }}>
              <Button onClick={resetForm}>Cancel</Button>
              <ButtonPrimary onClick={editing ? handleUpdate : handleAdd}>
                {editing ? 'Update' : 'Add'}
              </ButtonPrimary>
            </div>
          </div>
        </Card>
      )}

      <div style={{ display: 'grid', gap: 12 }}>
        {beans.map((bean) => {
          const currentInventory = getBeanInventory(bean.id)
          const lowStock = currentInventory < 50 && currentInventory > 0

          return (
            <Card key={bean.id}>
              <div className="row" style={{ justifyContent: 'space-between', alignItems: 'start' }}>
                <div style={{ flex: 1 }}>
                  <div className="row" style={{ alignItems: 'center', gap: 8, marginBottom: 4 }}>
                    <div className="h1" style={{ fontSize: 18 }}>{bean.name}</div>
                    {lowStock && (
                      <span style={{
                        fontSize: 11,
                        padding: '2px 8px',
                        background: '#ff9800',
                        color: 'white',
                        borderRadius: 12,
                        fontWeight: 600
                      }}>
                        LOW STOCK
                      </span>
                    )}
                  </div>

                  <div className="sub" style={{ marginBottom: 8 }}>
                    {bean.roaster && `${bean.roaster} • `}
                    {bean.origin && `${bean.origin} • `}
                    {bean.process}
                  </div>

                  <div style={{ fontSize: 14, marginBottom: 8 }}>
                    <div>📅 Roasted: {bean.roast_date || 'Unknown'}</div>
                    <div>⚖️ Inventory: {currentInventory.toFixed(0)}g</div>
                  </div>

                  {bean.notes && (
                    <div className="sub" style={{ fontSize: 13, marginTop: 6 }}>
                      {bean.notes}
                    </div>
                  )}
                </div>

                <div className="row" style={{ gap: 6 }}>
                  <Button onClick={() => startEdit(bean)}>Edit</Button>
                  <Button
                    onClick={() => {
                      if (confirm(`Delete "${bean.name}"?`)) {
                        deleteBean(bean.id)
                      }
                    }}
                  >
                    Delete
                  </Button>
                </div>
              </div>
            </Card>
          )
        })}
      </div>

      {beans.length === 0 && !adding && (
        <Card>
          <div className="sub">No beans yet. Add your first bag!</div>
        </Card>
      )}
    </div>
  )
}
