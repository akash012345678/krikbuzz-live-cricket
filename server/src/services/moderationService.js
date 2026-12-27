import { GoogleGenAI } from '@google/genai';

const MODERATION_PROMPT = `You are a strict content moderator for a live cricket fan chat.
Classify the following user message for:
- harassment or bullying
- hate speech or slurs
- threats or violence
- sexual abuse or explicit content
- spam, scams, or malicious links
- other clearly harmful content

Respond ONLY with valid JSON in this exact format:
{"decision": "approved" | "rejected", "reason": "brief explanation"}`;

export const moderateMessage = async (text) => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return {
      decision: 'error',
      reason: 'Moderation service is not configured',
    };
  }

  try {
    const ai = new GoogleGenAI({ apiKey });
    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash-lite',
      contents: `${MODERATION_PROMPT}\n\nMessage: "${text}"`,
      config: {
        responseMimeType: 'application/json',
        temperature: 0,
      },
    });

    const rawText = response?.text;
    if (!rawText) {
      return { decision: 'error', reason: 'Empty moderation response' };
    }

    const parsed = JSON.parse(rawText);
    if (parsed.decision !== 'approved' && parsed.decision !== 'rejected') {
      return { decision: 'error', reason: 'Malformed moderation decision' };
    }

    return {
      decision: parsed.decision,
      reason: parsed.reason || '',
    };
  } catch (error) {
    return {
      decision: 'error',
      reason: error.message || 'Moderation API failure',
    };
  }
};
