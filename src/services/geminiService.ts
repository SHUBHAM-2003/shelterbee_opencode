import { GoogleGenAI } from '@google/genai';

// Gemini API key should never be exposed to the client.
// Read from environment (Vite exposes it as VITE_GEMINI_API_KEY).
// If not available, we gracefully skip the AI calls.
const GEMINI_API_KEY = (import.meta as any).env?.VITE_GEMINI_API_KEY || (typeof process !== 'undefined' ? (process as any).env?.GEMINI_API_KEY : undefined);

const ai = GEMINI_API_KEY ? new GoogleGenAI({ apiKey: GEMINI_API_KEY }) : null;

export async function getAreaInfo(areaName: string) {
  try {
    if (!ai) {
      // AI not configured in this environment
      return { text: `Area info for ${areaName} (unavailable)`, grounding: [] };
    }

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `What are some popular landmarks, restaurants, and the general vibe of ${areaName}, Bangalore? Keep it brief (under 100 words).`,
      config: {
        tools: [{ googleMaps: {} }],
      },
    });

    return {
      text: response.text,
      grounding: response.candidates?.[0]?.groundingMetadata?.groundingChunks || []
    };
  } catch (error) {
    console.error('Error fetching area info:', error);
    return null;
  }
}
