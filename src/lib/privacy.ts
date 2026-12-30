import { TARGET_GEMINI_MODEL } from './storage';
import { Pupil } from '../types/literacy';

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Replaces every real pupil name (case-insensitive whole-word match, plus
 * first-name-only match when unambiguous across the pupil roster) with the
 * pupil's anonymous code (e.g. "Pupil A1") in a single pass so no personal
 * names leave the browser.
 */
export function anonymizeText(text: string, pupils: Pupil[]): string {
  if (!text || pupils.length === 0) return text;

  const validPupils = pupils.filter(
    (p) => p.name.trim().length > 0 && p.code.trim().length > 0,
  );
  if (validPupils.length === 0) return text;

  // Count first-name frequencies (case-insensitive) to ensure we only replace unambiguous first names
  const firstNameCounts = new Map<string, number>();
  const codeWords = new Set<string>();

  for (const pupil of validPupils) {
    const first = pupil.name.trim().split(/\s+/)[0]?.toLowerCase() ?? '';
    if (first.length >= 2) {
      firstNameCounts.set(first, (firstNameCounts.get(first) ?? 0) + 1);
    }
    for (const token of pupil.code.trim().toLowerCase().split(/\s+/)) {
      if (token) codeWords.add(token);
    }
  }

  // Build lookup map of lowercased phrase -> anonymous code
  const replacementMap = new Map<string, string>();
  const patterns: string[] = [];

  for (const pupil of validPupils) {
    const fullName = pupil.name.trim();
    const code = pupil.code.trim();
    const fullLower = fullName.toLowerCase();

    if (fullLower !== code.toLowerCase() && !replacementMap.has(fullLower)) {
      replacementMap.set(fullLower, code);
      patterns.push(fullName);
    }

    const parts = fullName.split(/\s+/);
    const firstName = parts[0] ?? '';
    const firstLower = firstName.toLowerCase();

    const isUnambiguousFirstName =
      parts.length > 1 &&
      firstName.length >= 2 &&
      (firstNameCounts.get(firstLower) ?? 0) === 1 &&
      !codeWords.has(firstLower) &&
      firstLower !== code.toLowerCase() &&
      !replacementMap.has(firstLower);

    if (isUnambiguousFirstName) {
      replacementMap.set(firstLower, code);
      patterns.push(firstName);
    }
  }

  if (patterns.length === 0) return text;

  // Sort longest patterns first so full names always match before single first names
  patterns.sort((a, b) => b.length - a.length);

  // Match whole words using letter/digit boundaries (handles names with hyphens/apostrophes cleanly)
  const combined = new RegExp(
    `(?<![\\p{L}\\p{N}_])(${patterns.map(escapeRegExp).join('|')})(?![\\p{L}\\p{N}_])`,
    'giu',
  );

  return text.replace(combined, (matched) => {
    return replacementMap.get(matched.toLowerCase()) ?? matched;
  });
}

/**
 * Maps anonymous pupil codes (e.g. "Pupil A1") back to the pupils' real names
 * strictly locally after an external response returns.
 */
export function deanonymizeText(text: string, pupils: Pupil[]): string {
  if (!text || pupils.length === 0) return text;

  const replacementMap = new Map<string, string>();
  const codePatterns: string[] = [];

  for (const pupil of pupils) {
    const code = pupil.code.trim();
    const name = pupil.name.trim();
    if (!code || !name) continue;
    const codeLower = code.toLowerCase();
    if (!replacementMap.has(codeLower)) {
      replacementMap.set(codeLower, name);
      codePatterns.push(code);
    }
  }

  if (codePatterns.length === 0) return text;

  // Longest code first so "Pupil A10" matches before "Pupil A1"
  codePatterns.sort((a, b) => b.length - a.length);

  const combined = new RegExp(
    `(?<![\\p{L}\\p{N}_])(${codePatterns.map(escapeRegExp).join('|')})(?![\\p{L}\\p{N}_])`,
    'giu',
  );

  return text.replace(combined, (matched) => {
    return replacementMap.get(matched.toLowerCase()) ?? matched;
  });
}

interface GeminiGenerateContentResponse {
  candidates?: Array<{
    content?: {
      parts?: Array<{
        text?: string;
      }>;
    };
  }>;
  error?: {
    code?: number;
    message?: string;
    status?: string;
  };
}

/**
 * Calls the Gemini API (model: gemini-3.5-flash-lite) with automatic UK GDPR
 * PII anonymisation before sending and local deanonymisation on the response.
 */
export async function callGeminiSafely(
  prompt: string,
  pupils: Pupil[],
  apiKey: string,
): Promise<string> {
  const trimmedKey = apiKey.trim();
  if (!trimmedKey) {
    throw new Error(
      'No Gemini API key is configured. Click "API Key" in the top bar to save your local key first.',
    );
  }

  const trimmedPrompt = prompt.trim();
  if (!trimmedPrompt) {
    throw new Error('Cannot send an empty prompt to Gemini.');
  }

  const anonymizedPrompt = anonymizeText(trimmedPrompt, pupils);
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    TARGET_GEMINI_MODEL,
  )}:generateContent`;

  let response: Response;
  try {
    response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': trimmedKey,
      },
      body: JSON.stringify({
        contents: [
          {
            role: 'user',
            parts: [{ text: anonymizedPrompt }],
          },
        ],
      }),
    });
  } catch {
    throw new Error(
      'Unable to reach the Gemini API. Please check your internet connection and try again.',
    );
  }

  let payload: GeminiGenerateContentResponse | null = null;
  try {
    payload = (await response.json()) as GeminiGenerateContentResponse;
  } catch {
    payload = null;
  }

  if (!response.ok) {
    if (response.status === 400 || response.status === 401 || response.status === 403) {
      throw new Error(
        payload?.error?.message ||
          'Gemini rejected the API key. Please double-check your saved key in API Key settings.',
      );
    }
    if (response.status === 429) {
      throw new Error(
        'Gemini rate limit reached. Please pause a moment and try again.',
      );
    }
    throw new Error(
      payload?.error?.message ||
        `Gemini request failed with status ${response.status}.`,
    );
  }

  const parts = payload?.candidates?.[0]?.content?.parts ?? [];
  const rawText = parts
    .map((part) => (typeof part.text === 'string' ? part.text : ''))
    .join('')
    .trim();

  if (!rawText) {
    throw new Error('Gemini returned an empty response. Please try again.');
  }

  return deanonymizeText(rawText, pupils);
}
