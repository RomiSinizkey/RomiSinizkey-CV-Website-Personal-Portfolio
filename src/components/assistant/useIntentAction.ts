import { useNavigate } from "react-router-dom";
import { pagePath, sectionId } from "@/data/navigation";
import { AI_INTENTS, type AiIntentKey } from "./aiIntents";

/** Takes the visitor where an intent points. `onNavigate` runs when that changes the page they are on. */
export function useIntentAction(onNavigate: () => void) {
  const navigate = useNavigate();

  return (intent: AiIntentKey) => {
    const { action } = AI_INTENTS[intent];

    switch (action.type) {
      case "openLink":
        window.open(action.href, "_blank", "noopener,noreferrer");
        return;
      case "openPage":
        navigate(pagePath(action.page));
        break;
      case "scrollToSection":
        navigate("/", { state: { scrollTo: sectionId(action.section) } }); // HomePage does the scrolling
        break;
    }
    onNavigate();
  };
}
