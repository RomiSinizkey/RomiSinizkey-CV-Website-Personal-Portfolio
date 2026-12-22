import { describe, expect, test } from "vitest";
import type { AiIntentKey } from "@/components/assistant/aiIntents";
import { detectIntent } from "@/components/assistant/detectIntent";

const phrasesByIntent: Record<AiIntentKey, string[]> = {
  home: ["home", "go home", "start", "top", "go to top"],
  projects: ["projects", "show me your projects", "portfolio", "work", "my work", "about your work", "github projects", "what have you built"],
  experience: [
    "experience", "Work Experience", "WORK EXPERIENCE!!", "work-experience", "tell me about his work experience",
    "employment", "employment history", "work history", "where did you work", "startup experience", "jobs",
    "resume experience", "cv experience",
  ],
  education: ["education", "where did you study", "tell me about your education"],
  about: ["about me", "about", "About Romi", "who are you?", "tell me about yourself", "profile"],
  skills: ["skills", "tech stack", "tell me about your skills", "what programming languages do you know"],
  languages: ["languages", "how is your english"],
  resume: ["resume", "Résumé", "CV", "C.V.", "cvs", "download your resume", "tell me about your cv"],
  contact: ["contact", "how do I contact you?", "contact me", "email", "linkedin profile"],
  github: ["github", "source code", "github profile"],
};

// Each contains a keyword inside another word, or a keyword that only counts as the whole message.
const unrelatedPhrases = [
  "what laptop do you use", "homework", "coursework", "when did you start", "topic", "stop", "decode this", "preach",
  "hello", "?!", "", "   ",
];

for (const [intent, phrases] of Object.entries(phrasesByIntent)) {
  describe(`${intent} intent`, () => {
    test.each(phrases)("%j", (phrase) => {
      expect(detectIntent(phrase)).toBe(intent);
    });
  });
}

describe("no intent", () => {
  test.each(unrelatedPhrases)("%j", (phrase) => {
    expect(detectIntent(phrase)).toBeNull();
  });
});
