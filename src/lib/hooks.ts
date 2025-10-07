import { useEffect, useState } from 'react'
import { supabase, type Database } from './supabase'
import { useAuth } from './auth'

type Bean = Database['public']['Tables']['beans']['Row']
type BeanInsert = Database['public']['Tables']['beans']['Insert']
type BeanUpdate = Database['public']['Tables']['beans']['Update']

type Grinder = Database['public']['Tables']['grinders']['Row']
type GrinderInsert = Database['public']['Tables']['grinders']['Insert']

type Brewer = Database['public']['Tables']['brewers']['Row']
type BrewerInsert = Database['public']['Tables']['brewers']['Insert']

type Recipe = Database['public']['Tables']['recipes']['Row']
type RecipeInsert = Database['public']['Tables']['recipes']['Insert']
type RecipeUpdate = Database['public']['Tables']['recipes']['Update']

type Session = Database['public']['Tables']['sessions']['Row']
type SessionInsert = Database['public']['Tables']['sessions']['Insert']

type InventoryEvent = Database['public']['Tables']['inventory_events']['Insert']

export function useBeans() {
  const { user } = useAuth()
  const [beans, setBeans] = useState<Bean[]>([])
  const [loading, setLoading] = useState(true)

  const fetchBeans = async () => {
    if (!user) {
      setBeans([])
      setLoading(false)
      return
    }

    const { data, error } = await supabase
      .from('beans')
      .select('*')
      .order('created_at', { ascending: false })

    if (!error && data) {
      setBeans(data)
    }
    setLoading(false)
  }

  useEffect(() => {
    fetchBeans()
  }, [user])

  const addBean = async (bean: BeanInsert) => {
    if (!user) return null

    const { data, error } = await supabase
      .from('beans')
      .insert(bean)
      .select()
      .single()

    if (!error && data) {
      setBeans(prev => [data, ...prev])

      if (bean.weight_g && bean.weight_g > 0) {
        await supabase.from('inventory_events').insert({
          bean_id: data.id,
          delta_g: bean.weight_g
        })
      }
    }

    return { data, error }
  }

  const updateBean = async (id: string, updates: BeanUpdate) => {
    if (!user) return null

    const { data, error } = await supabase
      .from('beans')
      .update(updates)
      .eq('id', id)
      .select()
      .single()

    if (!error && data) {
      setBeans(prev => prev.map(b => b.id === id ? data : b))
    }

    return { data, error }
  }

  const deleteBean = async (id: string) => {
    if (!user) return null

    const { error } = await supabase
      .from('beans')
      .delete()
      .eq('id', id)

    if (!error) {
      setBeans(prev => prev.filter(b => b.id !== id))
    }

    return { error }
  }

  return { beans, loading, addBean, updateBean, deleteBean, refetch: fetchBeans }
}

export function useGrinders() {
  const { user } = useAuth()
  const [grinders, setGrinders] = useState<Grinder[]>([])
  const [loading, setLoading] = useState(true)

  const fetchGrinders = async () => {
    if (!user) {
      setGrinders([])
      setLoading(false)
      return
    }

    const { data, error } = await supabase
      .from('grinders')
      .select('*')
      .order('created_at', { ascending: false })

    if (!error && data) {
      setGrinders(data)
    }
    setLoading(false)
  }

  useEffect(() => {
    fetchGrinders()
  }, [user])

  const addGrinder = async (grinder: GrinderInsert) => {
    if (!user) return null

    const { data, error } = await supabase
      .from('grinders')
      .insert(grinder)
      .select()
      .single()

    if (!error && data) {
      setGrinders(prev => [data, ...prev])
    }

    return { data, error }
  }

  const deleteGrinder = async (id: string) => {
    if (!user) return null

    const { error } = await supabase
      .from('grinders')
      .delete()
      .eq('id', id)

    if (!error) {
      setGrinders(prev => prev.filter(g => g.id !== id))
    }

    return { error }
  }

  return { grinders, loading, addGrinder, deleteGrinder, refetch: fetchGrinders }
}

export function useBrewers() {
  const { user } = useAuth()
  const [brewers, setBrewers] = useState<Brewer[]>([])
  const [loading, setLoading] = useState(true)

  const fetchBrewers = async () => {
    if (!user) {
      setBrewers([])
      setLoading(false)
      return
    }

    const { data, error } = await supabase
      .from('brewers')
      .select('*')
      .order('created_at', { ascending: false })

    if (!error && data) {
      setBrewers(data)
    }
    setLoading(false)
  }

  useEffect(() => {
    fetchBrewers()
  }, [user])

  const addBrewer = async (brewer: BrewerInsert) => {
    if (!user) return null

    const { data, error } = await supabase
      .from('brewers')
      .insert(brewer)
      .select()
      .single()

    if (!error && data) {
      setBrewers(prev => [data, ...prev])
    }

    return { data, error }
  }

  const deleteBrewer = async (id: string) => {
    if (!user) return null

    const { error } = await supabase
      .from('brewers')
      .delete()
      .eq('id', id)

    if (!error) {
      setBrewers(prev => prev.filter(b => b.id !== id))
    }

    return { error }
  }

  return { brewers, loading, addBrewer, deleteBrewer, refetch: fetchBrewers }
}

export function useRecipes() {
  const { user } = useAuth()
  const [recipes, setRecipes] = useState<Recipe[]>([])
  const [loading, setLoading] = useState(true)

  const fetchRecipes = async () => {
    if (!user) {
      setRecipes([])
      setLoading(false)
      return
    }

    const { data, error } = await supabase
      .from('recipes')
      .select('*')
      .order('created_at', { ascending: false })

    if (!error && data) {
      setRecipes(data)
    }
    setLoading(false)
  }

  useEffect(() => {
    fetchRecipes()
  }, [user])

  const addRecipe = async (recipe: RecipeInsert) => {
    if (!user) return null

    const { data, error } = await supabase
      .from('recipes')
      .insert(recipe)
      .select()
      .single()

    if (!error && data) {
      setRecipes(prev => [data, ...prev])
    }

    return { data, error }
  }

  const updateRecipe = async (id: string, updates: RecipeUpdate) => {
    if (!user) return null

    const { data, error } = await supabase
      .from('recipes')
      .update(updates)
      .eq('id', id)
      .select()
      .single()

    if (!error && data) {
      setRecipes(prev => prev.map(r => r.id === id ? data : r))
    }

    return { data, error }
  }

  const deleteRecipe = async (id: string) => {
    if (!user) return null

    const { error } = await supabase
      .from('recipes')
      .delete()
      .eq('id', id)

    if (!error) {
      setRecipes(prev => prev.filter(r => r.id !== id))
    }

    return { error }
  }

  const duplicateRecipe = async (id: string) => {
    if (!user) return null

    const recipe = recipes.find(r => r.id === id)
    if (!recipe) return null

    const { data, error } = await supabase
      .from('recipes')
      .insert({
        name: `${recipe.name} (Copy)`,
        brewer_type: recipe.brewer_type,
        iced: recipe.iced,
        dose_g: recipe.dose_g,
        water_g: recipe.water_g,
        ratio: recipe.ratio,
        steps_json: recipe.steps_json
      })
      .select()
      .single()

    if (!error && data) {
      setRecipes(prev => [data, ...prev])
    }

    return { data, error }
  }

  return { recipes, loading, addRecipe, updateRecipe, deleteRecipe, duplicateRecipe, refetch: fetchRecipes }
}

export function useSessions() {
  const { user } = useAuth()
  const [sessions, setSessions] = useState<Session[]>([])
  const [loading, setLoading] = useState(true)

  const fetchSessions = async () => {
    if (!user) {
      setSessions([])
      setLoading(false)
      return
    }

    const { data, error } = await supabase
      .from('sessions')
      .select('*')
      .order('brewed_at', { ascending: false })

    if (!error && data) {
      setSessions(data)
    }
    setLoading(false)
  }

  useEffect(() => {
    fetchSessions()
  }, [user])

  const addSession = async (session: SessionInsert) => {
    if (!user) return null

    const { data, error } = await supabase
      .from('sessions')
      .insert(session)
      .select()
      .single()

    if (!error && data) {
      setSessions(prev => [data, ...prev])
    }

    return { data, error }
  }

  const updateSession = async (id: string, updates: Partial<SessionInsert>) => {
    if (!user) return null

    const { data, error } = await supabase
      .from('sessions')
      .update(updates)
      .eq('id', id)
      .select()
      .single()

    if (!error && data) {
      setSessions(prev => prev.map(s => s.id === id ? data : s))
    }

    return { data, error }
  }

  return { sessions, loading, addSession, updateSession, refetch: fetchSessions }
}

export function useInventory() {
  const { user } = useAuth()
  const [inventory, setInventory] = useState<Record<string, number>>({})
  const [loading, setLoading] = useState(true)

  const fetchInventory = async () => {
    if (!user) {
      setInventory({})
      setLoading(false)
      return
    }

    const { data, error } = await supabase
      .from('bean_inventory')
      .select('*')

    if (!error && data) {
      const inv = data.reduce((acc, item) => {
        acc[item.bean_id] = item.current_inventory_g
        return acc
      }, {} as Record<string, number>)
      setInventory(inv)
    }
    setLoading(false)
  }

  useEffect(() => {
    fetchInventory()
  }, [user])

  const addInventoryEvent = async (event: InventoryEvent) => {
    if (!user) return null

    const { error } = await supabase
      .from('inventory_events')
      .insert(event)

    if (!error) {
      await fetchInventory()
    }

    return { error }
  }

  return { inventory, loading, addInventoryEvent, refetch: fetchInventory }
}
