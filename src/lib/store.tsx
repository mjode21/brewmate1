// src/lib/store.tsx
import React, { createContext, useContext, useEffect, useMemo, useState } from 'react'
import type { Brewer, Grinder } from './config'

const LS_KEY = 'brewmate_store_v1'

// ---------- Types ----------
export type Bean = {
  id: string
  name: string
  roaster: string
  roast_date: string
  origin?: string
  process?: string
  level?: string
  notes?: string
  tags?: string[]
  recommended_brewer?: 'V60' | 'AeroPress'
  weight_g?: number
  remaining_g?: number
}

export type Recipe = {
  id: string
  name: string
  brewer: Brewer
  iced: boolean
  dose_g: number
  water_g: number
  temp_c: number
  grinder: Grinder
  grinder_setting: string
  ratio?: string
  schedule: Array<{ t: number; g?: number; phase: string }>
  ice_g?: number
  tip?: string
}

// NEW: feedback type
export type Feedback = 'balanced' | 'sour' | 'bitter' | 'weak' | 'strong'

export type Session = {
  id: string
  date: string
  bean_id: string
  brewer: Brewer
  iced: boolean
  grinder: Grinder
  plan_name: string
  dose_g: number
  water_g: number
  temp_c: number
  grinder_setting_used: string
  schedule_used: Array<{ t: number; g?: number; phase: string }>
  ice_g?: number
  notes?: string
  score?: number
  // NEW: store taste feedback for Smart Coach
  feedback?: Feedback
}

// Equipment (unchanged)
export type Equipment = {
  id: string
  kind: 'Grinder' | 'Kettle' | 'Scale' | 'Brewer' | 'Other'
  name: string
  brand?: string
  model?: string
  specs?: string
  grinder_range_label?: string
  grinder_min?: number
  grinder_max?: number
  grinder_step?: number
  last_maintenance_date?: string
  notes?: string
}

export type Store = {
  beans: Bean[]
  recipes: Recipe[]
  sessions: Session[]
  equipment: Equipment[]
}

// ---------- SafeStorage ----------
const SafeStorage = {
  get(): string | null {
    try { return localStorage.getItem(LS_KEY) } catch { return null }
  },
  set(json: string) {
    try { localStorage.setItem(LS_KEY, json) } catch {}
  }
}

// ---------- Seed ----------
function seed(): Store {
  return {
    beans: [],
    recipes: [],
    sessions: [],
    equipment: []
  }
}

// ---------- Migration ----------
function migrate(raw: any): Store {
  const s: Store = {
    beans: Array.isArray(raw?.beans) ? raw.beans : [],
    recipes: Array.isArray(raw?.recipes) ? raw.recipes : [],
    sessions: Array.isArray(raw?.sessions) ? raw.sessions : [],
    equipment: Array.isArray(raw?.equipment) ? raw.equipment : [],
  }

  const migrateGrinder = (old: any): Grinder => {
    const grinderMap: Record<string, Grinder> = { 'K6': 'C40', 'E55': 'JX', 'S3': 'Ode' }
    return grinderMap[old] || 'C40'
  }

  s.beans = s.beans.map((b: any, i: number) => {
    const weight = b?.weight_g != null ? Number(b.weight_g) : undefined
    const remaining = b?.remaining_g != null
      ? Number(b.remaining_g)
      : (weight != null ? Number(weight) : undefined)
    return {
      id: b?.id || `bean-${i+1}`,
      name: String(b?.name || ''),
      roaster: String(b?.roaster || ''),
      roast_date: String(b?.roast_date || ''),
      origin: b?.origin || '',
      process: b?.process || '',
      level: b?.level || '',
      notes: b?.notes || '',
      tags: Array.isArray(b?.tags) ? b.tags : [],
      recommended_brewer: b?.recommended_brewer === 'AeroPress' ? 'AeroPress' : 'V60',
      weight_g: weight,
      remaining_g: remaining,
    } as Bean
  })

  s.recipes = s.recipes.map((r: any, i: number) => {
    const schedule = Array.isArray(r?.schedule) ? r.schedule.map((x:any)=> ({
      t: Number(x?.t ?? 0),
      g: typeof x?.g === 'number' ? x.g : (x?.g != null ? Number(x.g) : undefined),
      phase: String(x?.phase || '')
    })) : []
    return {
      id: r?.id || `rec-${i+1}`,
      name: String(r?.name || `Recipe ${i+1}`),
      brewer: r?.brewer === 'AeroPress' ? 'AeroPress' : 'V60',
      iced: !!r?.iced,
      dose_g: Number(r?.dose_g ?? 0),
      water_g: Number(r?.water_g ?? 0),
      temp_c: Number(r?.temp_c ?? 0),
      grinder: migrateGrinder(r?.grinder),
      grinder_setting: String(r?.grinder_setting || ''),
      ratio: r?.ratio ? String(r.ratio) : undefined,
      schedule,
      ice_g: typeof r?.ice_g === 'number' ? r.ice_g : undefined,
      tip: r?.tip ? String(r.tip) : undefined
    } as Recipe
  })

  s.sessions = s.sessions.map((x: any, i: number) => ({
    id: x?.id || `sess-${i+1}`,
    date: x?.date || new Date().toISOString().slice(0,10),
    bean_id: String(x?.bean_id || ''),
    brewer: x?.brewer === 'AeroPress' ? 'AeroPress' : 'V60',
    iced: !!x?.iced,
    grinder: migrateGrinder(x?.grinder),
    plan_name: x?.plan_name === 'Bold' ? 'Bold' : 'Balanced',
    dose_g: Number(x?.dose_g ?? 0),
    water_g: Number(x?.water_g ?? 0),
    temp_c: Number(x?.temp_c ?? 0),
    grinder_setting_used: String(x?.grinder_setting_used || ''),
    schedule_used: Array.isArray(x?.schedule_used) ? x.schedule_used : [],
    ice_g: typeof x?.ice_g === 'number' ? x.ice_g : undefined,
    notes: String(x?.notes || ''),
    score: typeof x?.score === 'number' ? x.score : undefined,
    feedback: ((): Feedback | undefined => {
      const f = x?.feedback
      if (f === 'balanced' || f === 'sour' || f === 'bitter' || f === 'weak' || f === 'strong') return f
      return undefined
    })(),
  }))

  s.equipment = s.equipment.map((e:any, i:number) => ({
    id: e?.id || `eq-${i+1}`,
    kind: (['Grinder','Kettle','Scale','Brewer','Other'] as const).includes(e?.kind) ? e.kind : 'Other',
    name: String(e?.name || ''),
    brand: e?.brand ? String(e.brand) : undefined,
    model: e?.model ? String(e.model) : undefined,
    specs: e?.specs ? String(e.specs) : undefined,
    grinder_range_label: e?.grinder_range_label ? String(e.grinder_range_label) : undefined,
    grinder_min: typeof e?.grinder_min === 'number' ? e.grinder_min : (e?.grinder_min != null ? Number(e.grinder_min) : undefined),
    grinder_max: typeof e?.grinder_max === 'number' ? e.grinder_max : (e?.grinder_max != null ? Number(e.grinder_max) : undefined),
    grinder_step: typeof e?.grinder_step === 'number' ? e.grinder_step : (e?.grinder_step != null ? Number(e.grinder_step) : undefined),
    last_maintenance_date: e?.last_maintenance_date ? String(e.last_maintenance_date) : undefined,
    notes: e?.notes ? String(e.notes) : undefined,
  }))

  return s
}

// ---------- Load/Save ----------
function load(): Store {
  const json = SafeStorage.get()
  if (!json) { const s = seed(); SafeStorage.set(JSON.stringify(s)); return s }
  try { return migrate(JSON.parse(json)) }
  catch { const s = seed(); SafeStorage.set(JSON.stringify(s)); return s }
}
function save(s: Store) { SafeStorage.set(JSON.stringify(s)); return s }

// ---------- Context ----------
type StoreCtx = {
  store: Store
  setStore: React.Dispatch<React.SetStateAction<Store>>
  addBean: (b: Omit<Bean, 'id' | 'remaining_g'> & { remaining_g?: number }) => void
  updateBean: (id: string, patch: Partial<Bean>) => void
  addSession: (s: Omit<Session, 'id'>) => void
  updateSession: (id: string, patch: Partial<Session>) => void

  addRecipe: (r: Omit<Recipe, 'id'>) => void
  updateRecipe: (id: string, patch: Partial<Recipe>) => void
  deleteRecipe: (id: string) => void

  addEquipment: (e: Omit<Equipment, 'id'>) => void
  updateEquipment: (id: string, patch: Partial<Equipment>) => void
  deleteEquipment: (id: string) => void
  importEquipmentMerge: (items: Omit<Equipment,'id'>[]) => { added:number; updated:number }
}
const Ctx = createContext<StoreCtx | null>(null)

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [store, setStore] = useState<Store>(() => load())

  useEffect(() => { save(store) }, [store])

  // Beans
  const addBean = (b: Omit<Bean, 'id' | 'remaining_g'> & { remaining_g?: number }) => {
    setStore(s => {
      const id = `bean-${s.beans.length + 1}`
      const weight = b.weight_g
      const nextBean: Bean = {
        id,
        ...b,
        remaining_g: b.remaining_g != null
          ? Number(b.remaining_g)
          : (weight != null ? Number(weight) : undefined)
      }
      return save({ ...s, beans: [...s.beans, nextBean] })
    })
  }
  const updateBean = (id: string, patch: Partial<Bean>) => {
    setStore(s => save({
      ...s,
      beans: s.beans.map(x => {
        if (x.id !== id) return x
        const merged: Bean = { ...x, ...patch }
        if (patch.weight_g != null && merged.remaining_g == null) {
          merged.remaining_g = Number(patch.weight_g)
        }
        return merged
      })
    }))
  }

  // Sessions (+ safe depletion)
  const addSession = (sNew: Omit<Session, 'id'>) => {
    setStore(prev => {
      const id = `sess-${(prev.sessions?.length || 0) + 1}`
      const beans = prev.beans.map(b => {
        if (b.id !== sNew.bean_id) return b
        if (typeof b.remaining_g !== 'number') return b
        const next = Math.max(0, b.remaining_g - (Number(sNew.dose_g) || 0))
        return { ...b, remaining_g: next }
      })
      const next: Store = { ...prev, beans, sessions: [...prev.sessions, { id, ...sNew }] }
      return save(next)
    })
  }
  const updateSession = (id: string, patch: Partial<Session>) => setStore(s => save({
    ...s, sessions: s.sessions.map(x => x.id === id ? { ...x, ...patch } : x)
  }))

  // Recipes
  const addRecipe = (r: Omit<Recipe, 'id'>) => {
    setStore(s => {
      const id = `rec-${(s.recipes?.length || 0) + 1}`
      const rec: Recipe = { id, ...r }
      return save({ ...s, recipes: [...s.recipes, rec] })
    })
  }
  const updateRecipe = (id: string, patch: Partial<Recipe>) => setStore(s => save({
    ...s, recipes: s.recipes.map(x => x.id === id ? { ...x, ...patch } : x)
  }))
  const deleteRecipe = (id: string) => setStore(s => save({
    ...s, recipes: s.recipes.filter(x => x.id !== id)
  }))

  // Equipment
  const addEquipment = (e: Omit<Equipment, 'id'>) => {
    setStore(s => {
      const id = `eq-${(s.equipment?.length || 0) + 1}`
      const eq: Equipment = { id, ...e }
      return save({ ...s, equipment: [...s.equipment, eq] })
    })
  }
  const updateEquipment = (id: string, patch: Partial<Equipment>) => setStore(s => save({
    ...s, equipment: s.equipment.map(x => x.id === id ? { ...x, ...patch } : x)
  }))
  const deleteEquipment = (id: string) => setStore(s => save({
    ...s, equipment: s.equipment.filter(x => x.id !== id)
  }))
  const importEquipmentMerge = (items: Omit<Equipment,'id'>[]) => {
    let added = 0, updated = 0
    setStore(s => {
      const cur = [...(s.equipment || [])]
      for (const incoming of items) {
        const key = (incoming.name || '').trim().toLowerCase()
        const brand = (incoming.brand || '').trim().toLowerCase()
        const model = (incoming.model || '').trim().toLowerCase()
        const idx = cur.findIndex(e => {
          const k2 = (e.name || '').trim().toLowerCase()
          const b2 = (e.brand || '').trim().toLowerCase()
          const m2 = (e.model || '').trim().toLowerCase()
          return (key && key === k2) || ((brand && model) && brand === b2 && model === m2)
        })
        if (idx >= 0) {
          cur[idx] = { ...cur[idx], ...incoming }
          updated++
        } else {
          cur.push({ id: `eq-${cur.length + 1}`, ...incoming })
          added++
        }
      }
      return save({ ...s, equipment: cur })
    })
    return { added, updated }
  }

  const value = useMemo(
    () => ({
      store, setStore,
      addBean, updateBean, addSession, updateSession,
      addRecipe, updateRecipe, deleteRecipe,
      addEquipment, updateEquipment, deleteEquipment, importEquipmentMerge,
    }),
    [store]
  )

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useStore() {
  const ctx = useContext(Ctx)
  if (!ctx) throw new Error('useStore must be used inside <StoreProvider>')
  return ctx
}