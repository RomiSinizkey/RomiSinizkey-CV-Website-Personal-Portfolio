import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { prefersReducedMotion } from "@/hooks/useReducedMotion";
import { cn } from "@/lib/cn";
import { ChatBackground } from "./ChatBackground";
import { useConversation } from "./useConversation";
import { useIntentAction } from "./useIntentAction";
import "./ChatWindow.css";

export function ChatWindow({ onClose }: { onClose: () => void }) {
  // Moving within the site closes the chat, so the destination is visible.
  // External links open in a new tab, so the chat stays open for those.
  const runIntentAction = useIntentAction(onClose);
  const { messages, isReplying, send } = useConversation(runIntentAction);

  const [draft, setDraft] = useState("");
  const [followMessages, setFollowMessages] = useState(true);
  const [isScrolling, setIsScrolling] = useState(false);

  const inputRef = useRef<HTMLTextAreaElement | null>(null);
  const listRef = useRef<HTMLDivElement | null>(null);
  const listEndRef = useRef<HTMLDivElement | null>(null);
  const scrollTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  const hasContent = draft.trim().length > 0;

  // Start in the input. On touch screens that would open the keyboard over the chat, so start at the messages.
  useEffect(() => {
    const isTouch = window.matchMedia("(pointer: coarse)").matches;
    (isTouch ? listRef : inputRef).current?.focus({ preventScroll: true });
  }, []);

  // Grow the input with its text.
  useEffect(() => {
    const input = inputRef.current;
    if (!input) return;
    input.style.height = "auto";
    input.style.height = `${Math.min(input.scrollHeight, 110)}px`;
  }, [draft]);

  // Keep the newest message in view, unless the visitor scrolled up.
  useEffect(() => {
    if (!followMessages) return;
    requestAnimationFrame(() => {
      const list = listRef.current;
      if (list) list.scrollTop = list.scrollHeight;
    });
  }, [messages, isReplying, followMessages]);

  // The input bar hides while the messages are scrolling.
  const onScroll = () => {
    const list = listRef.current;
    if (!list) return;

    setIsScrolling(true);
    if (scrollTimeout.current) clearTimeout(scrollTimeout.current);
    scrollTimeout.current = setTimeout(() => setIsScrolling(false), 320);

    setFollowMessages(list.scrollHeight - list.scrollTop - list.clientHeight < 12);
  };

  const submit = () => {
    if (!hasContent || isReplying) return;

    setDraft("");
    setFollowMessages(true);
    void send(draft.trim());
    inputRef.current?.focus(); // the send button may have had it, and is now disabled
  };

  return (
    <div className="aiw-shell">
      <div className="aiw-bg-fixed" aria-hidden="true">
        <ChatBackground />
      </div>

      <div className="aiw-topbar">
        <div className="aiw-topbar__meta">
          <div className="aiw-topbar__dot" />
          <span className="aiw-topbar__label">AI Assistant</span>
        </div>

        <button type="button" onClick={onClose} className="aiw-inline-close" aria-label="Close chat">
          ✕
        </button>
      </div>

      <div className="aiw-main">
        <div className="aiw-messages-stage">
          <div
            ref={listRef}
            className="aiw-messages-list"
            onScroll={onScroll}
            // A log announces new messages to screen readers. Focusable, so the keyboard can scroll it.
            role="log"
            aria-label="Messages"
            tabIndex={0}
          >
            <AnimatePresence initial={false}>
              {messages.map(({ id, role, text }) => (
                <motion.div
                  key={id}
                  initial={{ opacity: 0, y: 14, scale: 0.985 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 8 }}
                  transition={{ duration: 0.2, ease: "easeOut" }}
                  className={`aiw-message-row is-${role}`}
                >
                  <div className={`aiw-message-bubble is-${role}`}>
                    <span className="sr-only">{role === "ai" ? "Assistant:" : "You:"}</span>
                    <p className="aiw-message-text">{text}</p>
                  </div>
                </motion.div>
              ))}

              {isReplying && (
                <motion.div
                  key="typing"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.18, ease: "easeOut" }}
                  className="aiw-message-row is-ai"
                  aria-hidden="true"
                >
                  <div className="aiw-message-bubble is-ai is-typing">
                    <span className="aiw-typing-dot" />
                    <span className="aiw-typing-dot" />
                    <span className="aiw-typing-dot" />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <div ref={listEndRef} />
          </div>

          {!followMessages && (
            <button
              type="button"
              className="aiw-scroll-bottom-btn"
              onClick={() => {
                setFollowMessages(true);
                listRef.current?.focus({ preventScroll: true }); // this button is about to disappear
                listEndRef.current?.scrollIntoView({
                  behavior: prefersReducedMotion() ? "instant" : "smooth",
                  block: "end",
                });
              }}
              aria-label="Scroll to bottom"
            >
              ↓
            </button>
          )}
        </div>

        <div className={cn("aiw-input-bar", isScrolling && "hide-on-scroll")}>
          <div className="aiw-input-shell-modern">
            <textarea
              id="portfolio-assistant-input"
              ref={inputRef}
              value={draft}
              rows={1}
              placeholder="Ask something..."
              aria-label="Message"
              onChange={(event) => setDraft(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter" && !event.shiftKey) {
                  event.preventDefault();
                  submit();
                }
              }}
              className="aiw-textarea"
            />

            <button
              type="button"
              onClick={submit}
              className={cn("Btn", !hasContent && "is-disabled")}
              disabled={!hasContent || isReplying}
              aria-label="Send message"
            >
              <svg height="1.2em" className="arrow" aria-hidden="true" viewBox="0 0 512 512">
                <path d="M233.4 105.4c12.5-12.5 32.8-12.5 45.3 0l192 192c12.5 12.5 12.5 32.8 0 45.3s-32.8 12.5-45.3 0L256 173.3 86.6 342.6c-12.5 12.5-32.8 12.5-45.3 0s-12.5-32.8 0-45.3l192-192z"></path>
              </svg>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
