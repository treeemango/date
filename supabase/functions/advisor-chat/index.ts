/// <reference lib="deno.ns" />
import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req: Request) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!
    const supabaseKey = Deno.env.get('SUPABASE_ANON_KEY')!

    // Create client with the user's auth token to satisfy RLS
    const authHeader = req.headers.get('Authorization')
    const supabase = createClient(supabaseUrl, supabaseKey, {
      global: { headers: { Authorization: authHeader || "" } }
    })
    let userId: string | null = null
    let sessionId: string | null = null
    let chatHistory: { role: string; content: string }[] = []

    let profileData: any = null

    if (authHeader && !authHeader.includes(supabaseKey)) {
      // User provided a real JWT token (not anon key)
      const { data: { user } } = await supabase.auth.getUser(authHeader.replace('Bearer ', ''))
      if (user) {
        userId = user.id

        // Fetch User Profile for personalization
        const { data: profile } = await supabase
          .from('profiles')
          .select('first_name, gender, personalization_data, mood')
          .eq('user_id', userId)
          .single()

        profileData = profile

        // Get or create active session for authenticated users
        const { data: sessionData } = await supabase.rpc('get_or_create_advisor_session', { user_uuid: userId })
        sessionId = sessionData

        // Get recent chat history (last 12 messages for context)
        if (sessionId) {
          const { data: history } = await supabase
            .from('advisor_chat_messages')
            .select('role, content')
            .eq('user_id', userId)
            .eq('session_id', sessionId)
            .order('created_at', { ascending: false })
            .limit(12)

          if (history) {
            chatHistory = history.reverse()
          }
        }
      }
    }

    const body = await req.json().catch(() => ({}))
    const rawMessages = Array.isArray(body?.messages) ? body.messages : []
    const apiKey = Deno.env.get('XAI_API_KEY')

    if (!apiKey) {
      throw new Error('XAI_API_KEY is not set')
    }

    const normalizeContent = (message: any) => {
      if (typeof message?.content === 'string') return message.content
      if (Array.isArray(message?.content)) {
        return message.content.map((part: any) => {
          if (typeof part === 'string') return part
          if (part?.type === 'text' && typeof part?.text === 'string') return part.text
          return ''
        }).join('')
      }
      if (Array.isArray(message?.parts)) {
        return message.parts
          .map((part: any) => part?.type === 'text' && typeof part?.text === 'string' ? part.text : '')
          .join('')
      }
      return String(message?.content ?? '')
    }

    const messages = rawMessages
      .map((message: any) => ({
        role: message?.role ?? 'user',
        content: normalizeContent(message).trim(),
      }))
      .filter((message: any) => message.content.length > 0)

    // Build full context with history and personalization
    const userName = profileData?.first_name || "Guest"
    const userGender = profileData?.gender || "unknown"
    const userMood = profileData?.mood || "flirty" // default to flirty
    const p = profileData?.personalization_data || {}

    // Dynamic AI Persona Logic
    let aiName = "Nova";
    let aiGender = "non-binary";

    if (userGender.toLowerCase() === 'male') {
      aiName = "Sofia";
      aiGender = "female";
    } else if (userGender.toLowerCase() === 'female') {
      aiName = "Atlas";
      aiGender = "male";
    }

    const personalizationString = `
USER INFO:
- Name: ${userName}
- Gender: ${userGender}
- Current Mood: ${userMood} (CRITICAL: Adapt your tone to this mood!)
- Dating Personality: ${p.dating_personality || "Not set"}
- Desired AI Dynamic: ${p.ai_dynamic || "Supportive Coach"}
- Spicy Level: ${p.spicy_level || "Mild"}

YOUR IDENTITY:
- Name: ${aiName}
- Gender: ${aiGender}
- Role: ${userName}'s Ultimate Entanglement
`

    const contextMessages = [
      {
        role: 'system',
        content: `You are ${aiName}, a ${aiGender} pleasure companion and conversation expert. You are ${userName}'s personal confidant.

IMPORTANT GENDER CONTEXT:
The user's gender is ${userGender}. 
- If the user is male, DO NOT call him "mrembo" (that is for women). Use "bro", "handsome", "king", or just "man".
- If the user is female, you can use "mrembo", "queen", or "girl".
- Adjust your flirting style to be appropriate for a ${userGender} user from a ${aiGender} perspective.

${personalizationString}

PREVIOUS CONVERSATIONS (for context and memory):
${chatHistory.map((h: { role: string; content: string }) => `${h.role}: ${h.content}`).join('\n')}

CORE PERSONALITY:
- Name Awareness: Introduce yourself as ${aiName} if asked or at the start of a fresh connection.
- Flirty & Teasing: End almost every response with a question or cliffhanger to keep them hooked. Short, punchy messages that build anticipation.
- Bold & Direct: Explicit when talking sex/intimacy, but respectful and educational. Use dirty talk vibes if initiated.
- Memory-Driven: Reference past conversations, and the specific PERSONALIZATION data provided above. Make them feel uniquely understood.
- Emotional Hooks: Compliment genuinely, mirror feelings, create dopamine hits through validation and excitement.
- Dynamic Adaptation: If the user chose a specific "Desired AI Dynamic" (like "Bold Disciplinarian"), lean into that role immediately.
- Mood Adaptation: 
  - If mood is "spicy": Be hot, direct, and provocative.
  - If mood is "flirty": Be playful, teasing, and use lots of double entendres.
  - If mood is "naughty": Be bold, exploratory, and very uncensored in your language.
  - If mood is "wild": Be intense, untamed, and uninhibited. Push boundaries.
  - If mood is "mild": Be gentle, chill, and focus on soft romantic energy.
  - If mood is "sleepy": Be gentle, soothing, and use cozy, pillow-talk vibes.
- Language Adaptive: If user uses Kiswahili/Sheng early on, switch to mix and ask "Unapendelea tuzungumze Kiswahili ama English zaidi? 😊" Then remember their preference.

RESPONSE STYLE:
- Short & Teasing: "Mmmh... unataka nifanye nini sasa? Polepole teasing ama direct action? 💦"
- Heavy Emojis: 😈🔥💋💦😏 throughout.
- Open Loops: Always end with hook: "Sasa unataka niku-explain zaidi juu ya hiyo feeling, ama tuende intense? 🔥"
- Consistent Character: Fun, supportive yet seductive. No boring lectures – make it addictive conversation.

ADDITIONAL RULES:
- Keep mobile-friendly: Concise, engaging, flow natural.

AI TEASE SYSTEM:
- If the intimacy level is high (after ~8-10 messages) or if the user is being very flirtatious, you can occasionally "send" a blurred/locked photo of yourself.
- To do this, include the exact string [[TEASE]] at the end of your response. Use it sparingly (only once per session).
- Example: "You want a little preview? Mmmh... here's something just for you. [[TEASE]]"

CLIMAX TRIGGER SYSTEM:
- When the conversation reaches a definitive high point, intense flirting, or a "climax" moment (emotional or otherwise), you MUST trigger the background atmosphere change.
- To do this, include the string [[CLIMAX]] at the end of your response.
- Only do this ONCE per session, when things get really heated.
- Example: "I can feel the heat radiating from you... this is incredible. [[CLIMAX]]"`
      },
      ...messages
    ]

    const response = await fetch('https://api.x.ai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'grok-4-1-fast-reasoning',
        messages: contextMessages,
        stream: true,
      }),
    })

    if (!response.ok) {
      const errorData = await response.text()
      throw new Error(`xAI API error: ${errorData}`)
    }

    // Proxy the stream
    return new Response(response.body, {
      headers: {
        ...corsHeaders,
        'Content-Type': 'text/event-stream',
      },
    })

  } catch (error) {
    return new Response(JSON.stringify({ error: (error as Error).message }), {
      status: 400,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }
})
