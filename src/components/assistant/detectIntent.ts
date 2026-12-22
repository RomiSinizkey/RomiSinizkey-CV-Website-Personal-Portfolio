import { AI_INTENTS, type AiIntentKey } from "./aiIntents";

/** Lowercase words separated by single spaces, without accents or punctuation ("Résumé?" -> "resume"). */
function normalize(text: string) {
  return text
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
}

/** Whole words only (with an optional plural "s"), so "top" does not match "laptop". */
function includesKeyword(message: string, keyword: string) {
  const padded = ` ${message} `;
  return padded.includes(` ${keyword} `) || padded.includes(` ${keyword}s `);
}

/**
 * Finds the destination a message asks for, or null when nothing matches.
 * The keyword with the most words wins ("work experience" beats "projects"); on a tie, the intent
 * listed first in AI_INTENTS wins. Fallback keywords count only when no regular keyword matches.
 */
export function detectIntent(message: string): AiIntentKey | null {
  const text = normalize(message);
  if (!text) return null;

  const intents = Object.entries(AI_INTENTS) as [AiIntentKey, (typeof AI_INTENTS)[AiIntentKey]][];

  let best: AiIntentKey | null = null;
  let bestWordCount = 0;

  for (const [key, intent] of intents) {
    if (intent.exactKeywords?.includes(text)) return key;

    for (const keyword of intent.keywords) {
      const wordCount = keyword.split(" ").length;
      if (wordCount > bestWordCount && includesKeyword(text, keyword)) {
        best = key;
        bestWordCount = wordCount;
      }
    }
  }

  if (best) return best;

  return intents.find(([, intent]) => intent.fallbackKeywords?.some((keyword) => includesKeyword(text, keyword)))?.[0] ?? null;
}
