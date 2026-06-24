/**
 * civicDrum — echo-voice Edge Function
 * Proxies ElevenLabs TTS API so the key never touches the browser
 * Deployed on The African Village Supabase project (vctwodqmyrukatmpexkt)
 *
 * POST /functions/v1/echo-voice
 * Body: { text: string, voiceId?: string }
 * Returns: audio/mpeg stream
 */

import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const ELEVENLABS_API = "https://api.elevenlabs.io/v1";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

serve(async (req: Request) => {
  // Handle CORS preflight
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  if (req.method !== "POST") {
    return new Response(JSON.stringify({ error: "Method not allowed" }), {
      status: 405,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  try {
    const { text, voiceId } = (await req.json()) as {
      text: string;
      voiceId?: string;
    };

    if (!text || typeof text !== "string" || text.trim().length === 0) {
      return new Response(JSON.stringify({ error: "text is required" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (text.length > 5000) {
      return new Response(
        JSON.stringify({ error: "text exceeds 5000 character limit" }),
        {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        },
      );
    }

    // Keys stored in Supabase Vault — never in code
    const elevenLabsKey = Deno.env.get("ELEVENLABS_API_KEY");
    const defaultVoiceId = Deno.env.get("ELEVENLABS_VOICE_ID");

    if (!elevenLabsKey) {
      return new Response(
        JSON.stringify({ error: "ElevenLabs API key not configured" }),
        {
          status: 500,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        },
      );
    }

    const resolvedVoiceId = voiceId || defaultVoiceId;

    if (!resolvedVoiceId) {
      return new Response(
        JSON.stringify({ error: "Voice ID not configured" }),
        {
          status: 500,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        },
      );
    }

    // Call ElevenLabs TTS API
    const elevenRes = await fetch(
      `${ELEVENLABS_API}/text-to-speech/${resolvedVoiceId}`,
      {
        method: "POST",
        headers: {
          Accept: "audio/mpeg",
          "Content-Type": "application/json",
          "xi-api-key": elevenLabsKey,
        },
        body: JSON.stringify({
          text: text.trim(),
          model_id: "eleven_turbo_v2_5", // Fastest model — lowest latency for real-time voter guide
          voice_settings: {
            stability: 0.65, // Consistent but natural
            similarity_boost: 0.8, // Close to cloned voice
            style: 0.2, // Slight expressiveness — warm, not robotic
            use_speaker_boost: true,
          },
        }),
      },
    );

    if (!elevenRes.ok) {
      const errText = await elevenRes.text();
      console.error("ElevenLabs error:", elevenRes.status, errText);
      return new Response(
        JSON.stringify({ error: `ElevenLabs API error: ${elevenRes.status}` }),
        {
          status: 502,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        },
      );
    }

    // Stream audio back to client
    const audioBuffer = await elevenRes.arrayBuffer();

    return new Response(audioBuffer, {
      status: 200,
      headers: {
        ...corsHeaders,
        "Content-Type": "audio/mpeg",
        "Cache-Control": "no-store",
        "X-Voice-Id": resolvedVoiceId,
      },
    });
  } catch (err) {
    console.error("echo-voice error:", err);
    return new Response(JSON.stringify({ error: "Internal server error" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
