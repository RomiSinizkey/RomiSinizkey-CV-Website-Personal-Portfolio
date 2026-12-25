import { describe, expect, test } from "vitest";
import { AI_INTENTS, TOPICS, type AiIntentKey } from "@/components/assistant/aiIntents";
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
  availability: ["availability", "are you available", "can I hire you", "internships", "are you looking for a job"],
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

test("every suggested topic has an answer about it", () => {
  expect(TOPICS.map(detectIntent)).toEqual(TOPICS.map((topic) => topic.toLowerCase()));
});

test("answers do not contain the email address or phone number", () => {
  const answers = Object.values(AI_INTENTS).map(({ reply }) => reply).join();
  expect(answers).not.toContain("@");
  expect(answers).not.toMatch(/\d{3}[ -]?\d{3,}/);
});

test("the experience answer names every role with its dates", () => {
  expect(AI_INTENTS.experience.reply).toBe(
    "Full-Stack Developer at Bridgify (academic internship), Dec 2025 – Apr 2026.\n" +
      "Computer Science Tutor at Jerusalem Multidisciplinary College, 2024 – 2025."
  );
});

describe("no intent", () => {
  test.each(unrelatedPhrases)("%j", (phrase) => {
    expect(detectIntent(phrase)).toBeNull();
  });
});
