import { serve } from "https://deno.land/std@0.168.0/http/server.ts"

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  const apiKey = Deno.env.get('XAI_API_KEY')

  if (!apiKey) {
    return new Response(
      JSON.stringify({ error: 'XAI_API_KEY is not set' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  }

  return new Response(
    JSON.stringify({
      url: "wss://api.x.ai/v1/realtime",
      apiKey: apiKey,
      model: "grok-4-1-fast-reasoning",
      voice: "eve"
    }),
    { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
  )
})
