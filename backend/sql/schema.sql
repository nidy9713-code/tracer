-- 1. Profiles table
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  gender TEXT CHECK (gender IN ('male', 'female', 'other')),
  height_cm NUMERIC,
  weight_kg NUMERIC,
  age INTEGER,
  name TEXT,
  daily_calorie_goal INTEGER DEFAULT 2000,
  telegram_chat_id TEXT,
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- RLS for profiles
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own profile" 
  ON public.profiles FOR SELECT 
  USING (auth.uid() = id);

CREATE POLICY "Users can update their own profile" 
  ON public.profiles FOR UPDATE 
  USING (auth.uid() = id);

CREATE POLICY "Users can insert their own profile" 
  ON public.profiles FOR INSERT 
  WITH CHECK (auth.uid() = id);

-- 2. Nutrition entries table
CREATE TABLE IF NOT EXISTS public.nutrition_entries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  logged_at TIMESTAMPTZ DEFAULT NOW(),
  name TEXT NOT NULL,
  calories INTEGER NOT NULL,
  protein NUMERIC DEFAULT 0,
  fat NUMERIC DEFAULT 0,
  carbs NUMERIC DEFAULT 0,
  meal_type TEXT, -- breakfast, lunch, dinner, snack
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- RLS for nutrition_entries
ALTER TABLE public.nutrition_entries ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage their own nutrition entries" 
  ON public.nutrition_entries FOR ALL 
  USING (auth.uid() = user_id);

-- 3. Workout entries table
CREATE TABLE IF NOT EXISTS public.workout_entries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  logged_at TIMESTAMPTZ DEFAULT NOW(),
  type TEXT NOT NULL,
  duration_min INTEGER NOT NULL,
  notes TEXT,
  completed BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- RLS for workout_entries
ALTER TABLE public.workout_entries ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage their own workout entries" 
  ON public.workout_entries FOR ALL 
  USING (auth.uid() = user_id);

-- 4. Habits table (from validation requirements)
CREATE TABLE IF NOT EXISTS public.habits (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  title TEXT NOT NULL,
  frequency TEXT CHECK (frequency IN ('daily', 'weekly')),
  target INTEGER NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- RLS for habits
ALTER TABLE public.habits ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage their own habits" 
  ON public.habits FOR ALL 
  USING (auth.uid() = user_id);

-- 5. Progress/Body measurements table
CREATE TABLE IF NOT EXISTS public.progress_entries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  logged_at TIMESTAMPTZ DEFAULT NOW(),
  weight_kg NUMERIC NOT NULL,
  body_fat_percent NUMERIC,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- RLS for progress_entries
ALTER TABLE public.progress_entries ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage their own progress" 
  ON public.progress_entries FOR ALL 
  USING (auth.uid() = user_id);

-- 6. Trigger for profile creation on signup
CREATE OR REPLACE FUNCTION public.handle_new_user() 
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, name)
  VALUES (new.id, new.raw_user_meta_data->>'name');
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();

-- 7. Admin role logic (Simplified for V1)
-- Add is_admin to profiles or use a separate table
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS is_admin BOOLEAN DEFAULT FALSE;

-- Admin policies (Example for profiles)
CREATE POLICY "Admins can view all profiles" 
  ON public.profiles FOR SELECT 
  USING ( (SELECT is_admin FROM public.profiles WHERE id = auth.uid()) = TRUE );
