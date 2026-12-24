import { useNavigate } from "react-router-dom";
import { isUnderConstruction, sectionId, type SectionName } from "@/data/navigation";
import { AI_INTENTS, TOPICS, type AiIntentKey } from "./aiIntents";

/** Below an answer: the way to the place it is about. Not offered while that section is under construction. */
export function AnswerLink({ intent, onNavigate }: { intent: AiIntentKey; onNavigate: () => void }) {
  const navigate = useNavigate();
  const { target } = AI_INTENTS[intent];

  if ("href" in target) {
    return (
      <div className="aiw-options">
        <a href={target.href} target="_blank" rel="noreferrer" className="aiw-option">
          Open in a new tab
        </a>
      </div>
    );
  }
  if (isUnderConstruction(target.section)) return null;

  const show = (section: SectionName) => {
    navigate("/", { state: { scrollTo: sectionId(section) } }); // HomePage does the scrolling
    onNavigate();
  };

  return (
    <div className="aiw-options">
      <button type="button" className="aiw-option" onClick={() => show(target.section)}>
        Show on page
      </button>
    </div>
  );
}

/** Below a question from the assistant: what it can answer. */
export function TopicButtons({ onSelect }: { onSelect: (topic: string) => void }) {
  return (
    <div className="aiw-options">
      {TOPICS.map((topic) => (
        <button key={topic} type="button" className="aiw-option" onClick={() => onSelect(topic)}>
          {topic}
        </button>
      ))}
    </div>
  );
}
