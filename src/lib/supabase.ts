import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables')
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

export type Database = {
  public: {
    Tables: {
      beans: {
        Row: {
          id: string
          user_id: string
          name: string
          roaster: string
          origin: string
          process: string
          roast_date: string | null
          notes: string
          weight_g: number
          is_active: boolean
          created_at: string
        }
        Insert: {
          id?: string
          user_id?: string
          name: string
          roaster?: string
          origin?: string
          process?: string
          roast_date?: string | null
          notes?: string
          weight_g?: number
          is_active?: boolean
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          name?: string
          roaster?: string
          origin?: string
          process?: string
          roast_date?: string | null
          notes?: string
          weight_g?: number
          is_active?: boolean
          created_at?: string
        }
      }
      grinders: {
        Row: {
          id: string
          user_id: string
          name: string
          model: string
          notes: string
          settings_json: Record<string, unknown>
          created_at: string
        }
        Insert: {
          id?: string
          user_id?: string
          name: string
          model?: string
          notes?: string
          settings_json?: Record<string, unknown>
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          name?: string
          model?: string
          notes?: string
          settings_json?: Record<string, unknown>
          created_at?: string
        }
      }
      brewers: {
        Row: {
          id: string
          user_id: string
          type: string
          brand: string
          notes: string
          created_at: string
        }
        Insert: {
          id?: string
          user_id?: string
          type: string
          brand?: string
          notes?: string
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          type?: string
          brand?: string
          notes?: string
          created_at?: string
        }
      }
      recipes: {
        Row: {
          id: string
          user_id: string
          name: string
          brewer_type: string
          iced: boolean
          dose_g: number
          water_g: number
          ratio: string
          steps_json: unknown[]
          created_at: string
        }
        Insert: {
          id?: string
          user_id?: string
          name: string
          brewer_type: string
          iced?: boolean
          dose_g: number
          water_g: number
          ratio?: string
          steps_json?: unknown[]
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          name?: string
          brewer_type?: string
          iced?: boolean
          dose_g?: number
          water_g?: number
          ratio?: string
          steps_json?: unknown[]
          created_at?: string
        }
      }
      sessions: {
        Row: {
          id: string
          user_id: string
          bean_id: string | null
          recipe_id: string | null
          brewed_at: string
          rating: number | null
          tds: number | null
          water_profile: string
          notes: string
        }
        Insert: {
          id?: string
          user_id?: string
          bean_id?: string | null
          recipe_id?: string | null
          brewed_at?: string
          rating?: number | null
          tds?: number | null
          water_profile?: string
          notes?: string
        }
        Update: {
          id?: string
          user_id?: string
          bean_id?: string | null
          recipe_id?: string | null
          brewed_at?: string
          rating?: number | null
          tds?: number | null
          water_profile?: string
          notes?: string
        }
      }
      inventory_events: {
        Row: {
          id: string
          user_id: string
          bean_id: string
          delta_g: number
          created_at: string
        }
        Insert: {
          id?: string
          user_id?: string
          bean_id: string
          delta_g: number
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          bean_id?: string
          delta_g?: number
          created_at?: string
        }
      }
    }
    Views: {
      bean_inventory: {
        Row: {
          user_id: string
          bean_id: string
          current_inventory_g: number
          last_updated: string
        }
      }
    }
  }
}
