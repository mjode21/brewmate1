/*
  # Coffee Tracker Database Schema

  1. New Tables
    - `beans`
      - `id` (uuid, primary key)
      - `user_id` (uuid, references auth.users)
      - `name` (text)
      - `roaster` (text)
      - `origin` (text)
      - `process` (text)
      - `roast_date` (date)
      - `notes` (text)
      - `weight_g` (numeric)
      - `is_active` (boolean, default true)
      - `created_at` (timestamptz)
    
    - `grinders`
      - `id` (uuid, primary key)
      - `user_id` (uuid, references auth.users)
      - `name` (text)
      - `model` (text)
      - `notes` (text)
      - `settings_json` (jsonb)
      - `created_at` (timestamptz)
    
    - `brewers`
      - `id` (uuid, primary key)
      - `user_id` (uuid, references auth.users)
      - `type` (text)
      - `brand` (text)
      - `notes` (text)
      - `created_at` (timestamptz)
    
    - `recipes`
      - `id` (uuid, primary key)
      - `user_id` (uuid, references auth.users)
      - `name` (text)
      - `brewer_type` (text)
      - `iced` (boolean)
      - `dose_g` (numeric)
      - `water_g` (numeric)
      - `ratio` (text)
      - `steps_json` (jsonb)
      - `created_at` (timestamptz)
    
    - `sessions`
      - `id` (uuid, primary key)
      - `user_id` (uuid, references auth.users)
      - `bean_id` (uuid, references beans)
      - `recipe_id` (uuid, references recipes)
      - `brewed_at` (timestamptz)
      - `rating` (numeric)
      - `tds` (numeric)
      - `water_profile` (text)
      - `notes` (text)
    
    - `inventory_events`
      - `id` (uuid, primary key)
      - `user_id` (uuid, references auth.users)
      - `bean_id` (uuid, references beans)
      - `delta_g` (numeric)
      - `created_at` (timestamptz)
    
    - `bean_inventory` (view)
      - Computed view showing current inventory per bean

  2. Security
    - Enable RLS on all tables
    - Add policies for authenticated users to access only their own data
*/

-- Create beans table
CREATE TABLE IF NOT EXISTS beans (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name text NOT NULL,
  roaster text DEFAULT '',
  origin text DEFAULT '',
  process text DEFAULT '',
  roast_date date,
  notes text DEFAULT '',
  weight_g numeric DEFAULT 0,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE beans ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own beans"
  ON beans FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own beans"
  ON beans FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own beans"
  ON beans FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own beans"
  ON beans FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Create grinders table
CREATE TABLE IF NOT EXISTS grinders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name text NOT NULL,
  model text DEFAULT '',
  notes text DEFAULT '',
  settings_json jsonb DEFAULT '{}',
  created_at timestamptz DEFAULT now()
);

ALTER TABLE grinders ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own grinders"
  ON grinders FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own grinders"
  ON grinders FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own grinders"
  ON grinders FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own grinders"
  ON grinders FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Create brewers table
CREATE TABLE IF NOT EXISTS brewers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  type text NOT NULL,
  brand text DEFAULT '',
  notes text DEFAULT '',
  created_at timestamptz DEFAULT now()
);

ALTER TABLE brewers ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own brewers"
  ON brewers FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own brewers"
  ON brewers FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own brewers"
  ON brewers FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own brewers"
  ON brewers FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Create recipes table
CREATE TABLE IF NOT EXISTS recipes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name text NOT NULL,
  brewer_type text NOT NULL,
  iced boolean DEFAULT false,
  dose_g numeric NOT NULL,
  water_g numeric NOT NULL,
  ratio text DEFAULT '',
  steps_json jsonb DEFAULT '[]',
  created_at timestamptz DEFAULT now()
);

ALTER TABLE recipes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own recipes"
  ON recipes FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own recipes"
  ON recipes FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own recipes"
  ON recipes FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own recipes"
  ON recipes FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Create sessions table
CREATE TABLE IF NOT EXISTS sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  bean_id uuid REFERENCES beans(id) ON DELETE SET NULL,
  recipe_id uuid REFERENCES recipes(id) ON DELETE SET NULL,
  brewed_at timestamptz DEFAULT now(),
  rating numeric,
  tds numeric,
  water_profile text DEFAULT '',
  notes text DEFAULT ''
);

ALTER TABLE sessions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own sessions"
  ON sessions FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own sessions"
  ON sessions FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own sessions"
  ON sessions FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own sessions"
  ON sessions FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Create inventory_events table
CREATE TABLE IF NOT EXISTS inventory_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  bean_id uuid NOT NULL REFERENCES beans(id) ON DELETE CASCADE,
  delta_g numeric NOT NULL,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE inventory_events ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own inventory events"
  ON inventory_events FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own inventory events"
  ON inventory_events FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- Create bean_inventory view
CREATE OR REPLACE VIEW bean_inventory AS
SELECT 
  user_id,
  bean_id,
  SUM(delta_g) as current_inventory_g,
  MAX(created_at) as last_updated
FROM inventory_events
GROUP BY user_id, bean_id;

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS beans_user_id_idx ON beans(user_id);
CREATE INDEX IF NOT EXISTS grinders_user_id_idx ON grinders(user_id);
CREATE INDEX IF NOT EXISTS brewers_user_id_idx ON brewers(user_id);
CREATE INDEX IF NOT EXISTS recipes_user_id_idx ON recipes(user_id);
CREATE INDEX IF NOT EXISTS sessions_user_id_idx ON sessions(user_id);
CREATE INDEX IF NOT EXISTS sessions_bean_id_idx ON sessions(bean_id);
CREATE INDEX IF NOT EXISTS sessions_recipe_id_idx ON sessions(recipe_id);
CREATE INDEX IF NOT EXISTS inventory_events_user_id_idx ON inventory_events(user_id);
CREATE INDEX IF NOT EXISTS inventory_events_bean_id_idx ON inventory_events(bean_id);