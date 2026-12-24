import { useState } from "react";
import { isUnderConstruction } from "@/data/navigation";
import { AI_INTENTS, type AiIntentKey } from "./aiIntents";
import { detectIntent } from "./detectIntent";

interface ChatMessage {
  id: string;
  role: "ai" | "user";
  text: string;
  /** What an answer is about. Not set when the assistant could not answer. */
  intent?: AiIntentKey;
}

const WELCOME: ChatMessage = { id: "welcome", role: "ai", text: "What would you like to know?" };

function answer(intent: AiIntentKey) {
  const { reply, target } = AI_INTENTS[intent];
  const isUnfinished = "section" in target && isUnderConstruction(target.section);
  return isUnfinished ? `${reply}\n\nThat section of the site is still being finished.` : reply;
}

/** Honest about not understanding, after a short "typing" pause. */
async function fallbackAnswer() {
  await new Promise((resolve) => setTimeout(resolve, 650));
  return "I can't answer that one. I only have short answers about these topics:";
}

/** The chat's messages. Everything runs in the browser from fixed answers; no AI service is involved. */
export function useConversation() {
  const [messages, setMessages] = useState([WELCOME]);
  const [isReplying, setIsReplying] = useState(false);

  const addMessage = (message: Omit<ChatMessage, "id">) =>
    setMessages((current) => [...current, { ...message, id: `${current.length}` }]);

  const send = async (message: string) => {
    const intent = detectIntent(message) ?? undefined;
    addMessage({ role: "user", text: message });
    setIsReplying(true);

    addMessage({ role: "ai", text: intent ? answer(intent) : await fallbackAnswer(), intent });
    setIsReplying(false);
  };

  return { messages, isReplying, send };
}
