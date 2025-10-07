import React, { useState } from 'react'
import { Card, Button, ButtonPrimary, ButtonOutline } from '../components/UI'
import { useRecipes } from '../lib/hooks'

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

export default function RecipesDBPage() {
  const { recipes, loading, addRecipe, updateRecipe, deleteRecipe, duplicateRecipe } = useRecipes()
  const [adding, setAdding] = useState(false)
  const [editing, setEditing] = useState<string | null>(null)

  const [form, setForm] = useState<{
    name: string
    brewer_type: string
    iced: boolean
    dose_g: number
    water_g: number
    ratio: string
    steps_json: unknown[]
  }>({
    name: '',
    brewer_type: 'V60',
    iced: false,
    dose_g: 20,
    water_g: 300,
    ratio: '1:15',
    steps_json: []
  })

  const resetForm = () => {
    setForm({
      name: '',
      brewer_type: 'V60',
      iced: false,
      dose_g: 20,
      water_g: 300,
      ratio: '1:15',
      steps_json: []
    })
    setAdding(false)
    setEditing(null)
  }

  const handleAdd = async () => {
    if (!form.name.trim()) {
      alert('Recipe name is required')
      return
    }

    await addRecipe({
      name: form.name,
      brewer_type: form.brewer_type,
      iced: form.iced,
      dose_g: form.dose_g,
      water_g: form.water_g,
      ratio: form.ratio,
      steps_json: form.steps_json
    })

    resetForm()
  }

  const handleUpdate = async () => {
    if (!editing) return

    await updateRecipe(editing, {
      name: form.name,
      brewer_type: form.brewer_type,
      iced: form.iced,
      dose_g: form.dose_g,
      water_g: form.water_g,
      ratio: form.ratio,
      steps_json: form.steps_json
    })

    resetForm()
  }

  const startEdit = (recipe: typeof recipes[0]) => {
    setForm({
      name: recipe.name,
      brewer_type: recipe.brewer_type,
      iced: recipe.iced,
      dose_g: recipe.dose_g,
      water_g: recipe.water_g,
      ratio: recipe.ratio,
      steps_json: recipe.steps_json
    })
    setEditing(recipe.id)
  }

  const handleDuplicate = async (id: string) => {
    const result = await duplicateRecipe(id)
    if (result?.data) {
      alert('Recipe duplicated!')
    }
  }

  if (loading) {
    return <Card><div className="h1">Loading recipes...</div></Card>
  }

  return (
    <div style={{ display: 'grid', gap: 16 }}>
      <Card>
        <div className="row" style={{ justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <div className="h1">Recipes</div>
            <div className="sub">{recipes.length} recipes saved</div>
          </div>
          <ButtonPrimary onClick={() => setAdding(true)}>+ Add Recipe</ButtonPrimary>
        </div>
      </Card>

      {(adding || editing) && (
        <Card>
          <div className="h1" style={{ marginBottom: 12 }}>
            {editing ? 'Edit Recipe' : 'Add New Recipe'}
          </div>

          <div style={{ display: 'grid', gap: 12 }}>
            <div>
              <label className="sub">Name *</label>
              <Input
                type="text"
                value={form.name}
                onChangeValue={(v) => setForm({ ...form, name: String(v) })}
                placeholder="Morning V60"
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div>
                <label className="sub">Brewer</label>
                <select
                  className="inp"
                  value={form.brewer_type}
                  onChange={(e) => setForm({ ...form, brewer_type: e.target.value })}
                >
                  <option value="V60">V60</option>
                  <option value="AeroPress">AeroPress</option>
                  <option value="Chemex">Chemex</option>
                  <option value="French Press">French Press</option>
                  <option value="Espresso">Espresso</option>
                </select>
              </div>
              <div>
                <label className="sub">Type</label>
                <div className="row" style={{ gap: 8, marginTop: 4 }}>
                  <Button
                    className={!form.iced ? 'btn-primary' : ''}
                    onClick={() => setForm({ ...form, iced: false })}
                  >
                    Hot
                  </Button>
                  <Button
                    className={form.iced ? 'btn-primary' : ''}
                    onClick={() => setForm({ ...form, iced: true })}
                  >
                    Iced
                  </Button>
                </div>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12 }}>
              <div>
                <label className="sub">Dose (g)</label>
                <Input
                  type="number"
                  value={form.dose_g}
                  onChangeValue={(v) => setForm({ ...form, dose_g: Number(v) })}
                />
              </div>
              <div>
                <label className="sub">Water (g)</label>
                <Input
                  type="number"
                  value={form.water_g}
                  onChangeValue={(v) => setForm({ ...form, water_g: Number(v) })}
                />
              </div>
              <div>
                <label className="sub">Ratio</label>
                <Input
                  type="text"
                  value={form.ratio}
                  onChangeValue={(v) => setForm({ ...form, ratio: String(v) })}
                  placeholder="1:15"
                />
              </div>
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
        {recipes.map((recipe) => (
          <Card key={recipe.id}>
            <div className="row" style={{ justifyContent: 'space-between', alignItems: 'start' }}>
              <div style={{ flex: 1 }}>
                <div className="h1" style={{ fontSize: 18, marginBottom: 4 }}>
                  {recipe.name}
                </div>

                <div className="sub" style={{ marginBottom: 8 }}>
                  {recipe.brewer_type} • {recipe.iced ? 'Iced' : 'Hot'}
                </div>

                <div style={{ fontSize: 14, display: 'grid', gap: 4 }}>
                  <div>☕ Dose: {recipe.dose_g}g</div>
                  <div>💧 Water: {recipe.water_g}g</div>
                  <div>📊 Ratio: {recipe.ratio}</div>
                </div>
              </div>

              <div className="row" style={{ gap: 6, flexWrap: 'wrap' }}>
                <ButtonOutline onClick={() => handleDuplicate(recipe.id)}>
                  Duplicate
                </ButtonOutline>
                <Button onClick={() => startEdit(recipe)}>Edit</Button>
                <Button
                  onClick={() => {
                    if (confirm(`Delete "${recipe.name}"?`)) {
                      deleteRecipe(recipe.id)
                    }
                  }}
                >
                  Delete
                </Button>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {recipes.length === 0 && !adding && (
        <Card>
          <div className="sub">No recipes yet. Create your first one!</div>
        </Card>
      )}
    </div>
  )
}
