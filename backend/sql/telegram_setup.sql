-- Telegram Integration Setup

-- Table to log telegram notifications
CREATE TABLE IF NOT EXISTS public.telegram_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id),
  message TEXT,
  status TEXT,
  response_body JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Function to check calorie goal and notify (Placeholder for Edge Function logic)
-- In a real Supabase setup, we'd use a Webhook or an Edge Function.
-- This SQL just sets up the structure.

-- View for daily calorie summary
CREATE OR REPLACE VIEW public.daily_calorie_summary AS
SELECT 
  user_id,
  logged_at::date as day,
  SUM(calories) as total_calories
FROM 
  public.nutrition_entries
GROUP BY 
  user_id, 
  logged_at::date;
