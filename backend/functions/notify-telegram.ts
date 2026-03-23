import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from "https://esm.sh/@supabase/supabase-js@2"

const BOT_TOKEN = "8622340151:AAGBM692hzJi2EnsXId3jGWJONl35XxpOmI"

serve(async (req) => {
  try {
    const { user_id, current_calories, calorie_goal, chat_id } = await req.json()

    if (!chat_id) {
      return new Response(JSON.stringify({ error: 'No chat_id provided' }), { status: 400 })
    }

    if (current_calories >= calorie_goal) {
      const message = `🎉 Внимание! Вы достигли своей цели по калориям!\nТекущее: ${current_calories} ккал\nЦель: ${calorie_goal} ккал`
      
      const response = await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_id: chat_id,
          text: message
        })
      })

      const result = await response.json()
      
      // Log to DB (optional, but requested)
      const supabase = createClient(
        Deno.env.get('SUPABASE_URL') ?? '',
        Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
      )
      
      await supabase.from('telegram_logs').insert({
        user_id,
        message,
        status: result.ok ? 'success' : 'failed',
        response_body: result
      })

      return new Response(JSON.stringify({ success: true, result }), { status: 200 })
    }

    return new Response(JSON.stringify({ success: true, message: 'Goal not reached yet' }), { status: 200 })
  } catch (err) {
    return new Response(JSON.stringify({ error: err.message }), { status: 500 })
  }
})
