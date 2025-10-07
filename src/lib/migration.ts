import { supabase } from './supabase'

const MIGRATION_KEY = 'brewmate_migration_done'
const OLD_STORAGE_KEY = 'brewmate_store_v1'

type OldBean = {
  id: string
  name: string
  roaster: string
  roast_date: string
  origin?: string
  process?: string
  level?: string
  notes?: string
  weight_g?: number
  remaining_g?: number
}

type OldRecipe = {
  id: string
  name: string
  brewer: string
  iced: boolean
  dose_g: number
  water_g: number
  temp_c: number
  grinder: string
  grinder_setting: string
  ratio?: string
  schedule: Array<{ t: number; g?: number; phase: string }>
  ice_g?: number
  tip?: string
}

type OldSession = {
  id: string
  date: string
  bean_id: string
  brewer: string
  iced: boolean
  grinder: string
  plan_name: string
  dose_g: number
  water_g: number
  temp_c: number
  grinder_setting_used: string
  schedule_used: Array<{ t: number; g?: number; phase: string }>
  ice_g?: number
  notes?: string
  score?: number
  feedback?: string
}

type OldEquipment = {
  id: string
  kind: string
  name: string
  brand?: string
  model?: string
  specs?: string
  notes?: string
}

type OldStore = {
  beans: OldBean[]
  recipes: OldRecipe[]
  sessions: OldSession[]
  equipment: OldEquipment[]
}

export async function checkMigrationStatus(): Promise<boolean> {
  try {
    return localStorage.getItem(MIGRATION_KEY) === 'true'
  } catch {
    return false
  }
}

export async function migrateLocalStorageToSupabase(): Promise<{
  success: boolean
  error?: string
  stats?: {
    beans: number
    grinders: number
    brewers: number
    recipes: number
    sessions: number
  }
}> {
  try {
    const alreadyMigrated = await checkMigrationStatus()
    if (alreadyMigrated) {
      return { success: true, stats: { beans: 0, grinders: 0, brewers: 0, recipes: 0, sessions: 0 } }
    }

    const oldData = localStorage.getItem(OLD_STORAGE_KEY)
    if (!oldData) {
      localStorage.setItem(MIGRATION_KEY, 'true')
      return { success: true, stats: { beans: 0, grinders: 0, brewers: 0, recipes: 0, sessions: 0 } }
    }

    const store: OldStore = JSON.parse(oldData)
    const stats = { beans: 0, grinders: 0, brewers: 0, recipes: 0, sessions: 0 }

    const beanIdMap = new Map<string, string>()
    const recipeIdMap = new Map<string, string>()

    if (store.beans && Array.isArray(store.beans)) {
      for (const bean of store.beans) {
        const { data, error } = await supabase
          .from('beans')
          .insert({
            name: bean.name || 'Unknown',
            roaster: bean.roaster || '',
            origin: bean.origin || '',
            process: bean.process || '',
            roast_date: bean.roast_date || null,
            notes: bean.notes || '',
            weight_g: bean.weight_g || 0,
            is_active: true
          })
          .select()
          .single()

        if (!error && data) {
          beanIdMap.set(bean.id, data.id)
          stats.beans++

          if (bean.remaining_g && bean.remaining_g > 0) {
            await supabase.from('inventory_events').insert({
              bean_id: data.id,
              delta_g: bean.remaining_g
            })
          }
        }
      }
    }

    if (store.equipment && Array.isArray(store.equipment)) {
      for (const eq of store.equipment) {
        if (eq.kind === 'Grinder') {
          const { error } = await supabase
            .from('grinders')
            .insert({
              name: eq.name || 'Unknown',
              model: eq.model || '',
              notes: eq.notes || '',
              settings_json: {}
            })

          if (!error) {
            stats.grinders++
          }
        } else if (eq.kind === 'Brewer') {
          const { error } = await supabase
            .from('brewers')
            .insert({
              type: eq.name || 'Unknown',
              brand: eq.brand || '',
              notes: eq.notes || ''
            })

          if (!error) {
            stats.brewers++
          }
        }
      }
    }

    if (store.recipes && Array.isArray(store.recipes)) {
      for (const recipe of store.recipes) {
        const { data, error } = await supabase
          .from('recipes')
          .insert({
            name: recipe.name || 'Unknown',
            brewer_type: recipe.brewer || 'V60',
            iced: recipe.iced || false,
            dose_g: recipe.dose_g || 0,
            water_g: recipe.water_g || 0,
            ratio: recipe.ratio || '',
            steps_json: recipe.schedule || []
          })
          .select()
          .single()

        if (!error && data) {
          recipeIdMap.set(recipe.id, data.id)
          stats.recipes++
        }
      }
    }

    if (store.sessions && Array.isArray(store.sessions)) {
      for (const session of store.sessions) {
        const newBeanId = beanIdMap.get(session.bean_id) || null

        const { error } = await supabase
          .from('sessions')
          .insert({
            bean_id: newBeanId,
            recipe_id: null,
            brewed_at: session.date || new Date().toISOString(),
            rating: session.score || null,
            notes: session.notes || ''
          })

        if (!error) {
          stats.sessions++
        }
      }
    }

    localStorage.setItem(MIGRATION_KEY, 'true')

    return { success: true, stats }
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error'
    }
  }
}
