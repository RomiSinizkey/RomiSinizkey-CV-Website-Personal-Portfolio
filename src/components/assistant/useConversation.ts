import { useState } from "react";
import { AI_INTENTS, type AiIntentKey } from "./aiIntents";
import { detectIntent } from "./detectIntent";

interface ChatMessage {
  id: string;
  role: "ai" | "user";
  text: string;
}

const WELCOME: ChatMessage = {
  id: "welcome",
  role: "ai",
  text: "Ask me about Romi — projects, skills, experience, education, contact, or GitHub.",
};

/** Answer when no intent matches, after a short "typing" pause. */
async function fallbackReply(message: string) {
  await new Promise((resolve) => setTimeout(resolve, 650));
  return `I understood: "${message}"`;
}

/** The chat's messages. Everything runs in the browser; no AI service is involved. */
export function useConversation(onIntent: (intent: AiIntentKey) => void) {
  const [messages, setMessages] = useState([WELCOME]);
  const [isReplying, setIsReplying] = useState(false);

  const addMessage = (role: ChatMessage["role"], text: string) =>
    setMessages((current) => [...current, { id: `${Date.now()}-${role}`, role, text }]);

  const send = async (message: string) => {
    const intent = detectIntent(message);
    addMessage("user", message);
    setIsReplying(true);

    addMessage("ai", intent ? AI_INTENTS[intent].reply : await fallbackReply(message));
    setIsReplying(false);

    // Leave the reply on screen for a moment before acting on it.
    if (intent) setTimeout(() => onIntent(intent), 320);
  };

  return { messages, isReplying, send };
}
