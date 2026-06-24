/**
 * Echo Voice — ElevenLabs TTS via Supabase Edge Function
 * API key never touches the browser — proxied through echo-voice Edge Function
 * Falls back to Web Speech API if Edge Function unavailable
 *
 * Voice: J.P. McNealy's cloned voice from ElevenLabs
 */

import type { Race, Amendment } from "./ballotData";

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL as string;
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY as string;
const EDGE_FUNCTION_URL = `${SUPABASE_URL}/functions/v1/echo-voice`;

const SYSTEM_PROMPT = `You are a voter education assistant for civicDrum, a community-owned voting rights platform in Louisville, Kentucky.

Your job is to explain ballot items to voters in plain, conversational language — the way a trusted neighbor explains something important over the front porch.

Rules:
- Grade 3 to Grade 4 reading level. Short sentences. Common words only.
- Never use political jargon.
- Be completely nonpartisan. Do not favor any candidate or party.
- Explain what the office or measure does in real life — how it affects daily life.
- Keep each explanation to 3-5 sentences maximum.
- End with exactly one sentence starting with: "You are choosing..."
- Never tell voters who to vote for.
- Speak in second person: "you," "your community," "your neighborhood."`;

export async function explainBallotItem(
  item: Race | Amendment,
): Promise<string> {
  const apiKey = import.meta.env.VITE_ANTHROPIC_API_KEY;
  if (!apiKey) return item.plainLanguage;

  const prompt =
    item.type === "amendment"
      ? `Explain this Kentucky constitutional amendment in plain language:\n\nTitle: ${(item as Amendment).title}\nNumber: ${(item as Amendment).number}\n\nReference: ${item.plainLanguage}`
      : `Explain this ballot race in plain language:\n\nOffice: ${(item as Race).office}\n${(item as Race).district ? `District: ${(item as Race).district}\n` : ""}Candidates: ${(item as Race).candidates.map((c: { name: string; party: string; incumbent?: boolean }) => `${c.name} (${c.party}${c.incumbent ? ", current officeholder" : ""})`).join(", ")}\n\nReference: ${item.plainLanguage}`;

  try {
    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01",
        "anthropic-dangerous-direct-browser-access": "true",
      },
      body: JSON.stringify({
        model: "claude-sonnet-4-6",
        max_tokens: 200,
        system: SYSTEM_PROMPT,
        messages: [{ role: "user", content: prompt }],
      }),
    });
    if (!res.ok) return item.plainLanguage;
    const data = await res.json();
    return data.content?.[0]?.text || item.plainLanguage;
  } catch {
    return item.plainLanguage;
  }
}

export async function buildVoiceScript(
  items: (Race | Amendment)[],
  _neighborhood: string,
): Promise<
  Array<{ item: Race | Amendment; explanation: string; index: number }>
> {
  return Promise.all(
    items.map(async (item, index) => ({
      item,
      explanation: await explainBallotItem(item),
      index,
    })),
  );
}

export class VoiceReader {
  private currentAudio: HTMLAudioElement | null = null;
  private synth: SpeechSynthesis | null = null;
  private stopped = false;
  private useEdgeFunction = true;
  public speaking = false;

  constructor() {
    this.synth = "speechSynthesis" in window ? window.speechSynthesis : null;
  }

  async speak(text: string, onEnd?: () => void): Promise<void> {
    this.stop();
    this.stopped = false;
    this.speaking = true;

    // Wrap onEnd to check stopped flag before firing
    const safeOnEnd = () => {
      if (!this.stopped) onEnd?.();
    };

    if (this.useEdgeFunction && SUPABASE_URL && SUPABASE_ANON_KEY) {
      try {
        await this._speakElevenLabs(text, safeOnEnd);
        return;
      } catch (err) {
        console.warn(
          "ElevenLabs Edge Function unavailable — falling back to Web Speech:",
          err,
        );
        this.useEdgeFunction = false;
      }
    }

    if (!this.stopped) {
      this._speakWebSpeech(text, safeOnEnd);
    }
  }

  private async _speakElevenLabs(
    text: string,
    onEnd?: () => void,
  ): Promise<void> {
    const res = await fetch(EDGE_FUNCTION_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
        apikey: SUPABASE_ANON_KEY,
      },
      body: JSON.stringify({ text }),
    });

    if (!res.ok) {
      const body = await res.text();
      throw new Error(`Edge Function ${res.status}: ${body}`);
    }

    const audioBlob = await res.blob();
    const audioUrl = URL.createObjectURL(audioBlob);

    this.currentAudio = new Audio(audioUrl);

    this.currentAudio.onended = () => {
      this.speaking = false;
      URL.revokeObjectURL(audioUrl);
      if (!this.stopped) onEnd?.();
    };

    this.currentAudio.onerror = () => {
      this.speaking = false;
      URL.revokeObjectURL(audioUrl);
      if (!this.stopped) this._speakWebSpeech(text, onEnd);
    };

    if (!this.stopped) {
      await this.currentAudio.play();
    } else {
      URL.revokeObjectURL(audioUrl);
    }
  }

  private _speakWebSpeech(text: string, onEnd?: () => void): void {
    if (!this.synth || this.stopped) {
      this.speaking = false;
      return;
    }

    const voices = this.synth.getVoices();
    const voice =
      voices.find((v) => v.name.includes("Samantha")) ||
      voices.find((v) => v.name.includes("Google US English")) ||
      voices.find((v) => v.lang === "en-US") ||
      null;

    const utterance = new SpeechSynthesisUtterance(text);
    if (voice) utterance.voice = voice;
    utterance.rate = 0.88;
    utterance.pitch = 1.0;
    utterance.volume = 1.0;
    utterance.onend = () => {
      this.speaking = false;
      if (!this.stopped) onEnd?.();
    };
    utterance.onerror = () => {
      this.speaking = false;
    };
    this.synth.speak(utterance);
  }

  pause(): void {
    this.currentAudio?.pause();
    this.synth?.pause();
  }

  resume(): void {
    this.currentAudio?.play();
    this.synth?.resume();
  }

  stop(): void {
    this.stopped = true;
    this.speaking = false;

    if (this.currentAudio) {
      this.currentAudio.onended = null;
      this.currentAudio.onerror = null;
      this.currentAudio.pause();
      this.currentAudio.src = "";
      this.currentAudio = null;
    }

    this.synth?.cancel();
  }

  isSupported(): boolean {
    return !!(SUPABASE_URL && SUPABASE_ANON_KEY) || "speechSynthesis" in window;
  }
}
