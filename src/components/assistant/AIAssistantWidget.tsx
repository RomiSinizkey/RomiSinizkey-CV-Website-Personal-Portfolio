import { useCallback, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChatWindow } from "./ChatWindow";
import { LauncherButton } from "./LauncherButton";
import { useModalDialog } from "./useModalDialog";

/** The "ASK AI" button and the chat it opens. Hidden until the intro has finished (`ready`). */
export function AIAssistantWidget({ ready }: { ready: boolean }) {
  const [open, setOpen] = useState(false);
  const [chatKey, setChatKey] = useState(0);

  const close = useCallback(() => {
    setOpen(false);
    setChatKey((key) => key + 1); // a new chat next time, even when reopened during the closing animation
  }, []);
  const dialogRef = useModalDialog<HTMLElement>(open, close);

  if (!ready) return null;

  return (
    <>
      <AnimatePresence>
        {open ? (
          <>
            {/* A shortcut for the mouse; the keyboard has Escape and the close button. */}
            <motion.div
              aria-hidden="true"
              className="fixed inset-0 z-2147483640 bg-black/45 backdrop-blur-[4px]"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={close}
            />

            <motion.section
              ref={dialogRef}
              id="portfolio-ai-chat"
              role="dialog"
              aria-modal="true"
              aria-label="AI Assistant"
              initial={{ opacity: 0, y: 18, scale: 0.985 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.985 }}
              transition={{ duration: 0.22, ease: "easeOut" }}
              className="fixed right-[12px] top-[86px] z-2147483641 sm:right-[8px] sm:top-[92px]"
            >
              <ChatWindow key={chatKey} onClose={close} />
            </motion.section>
          </>
        ) : null}
      </AnimatePresence>

      {/* The button is removed while the chat is open, so it takes the focus back when it returns. */}
      {!open && <LauncherButton onOpen={() => setOpen(true)} autoFocus={chatKey > 0} />}
    </>
  );
}
