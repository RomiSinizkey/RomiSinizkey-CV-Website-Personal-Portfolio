import type { SectionName } from "@/data/navigation";
import { profile, socialLink } from "@/data/profile";
import { publicFile } from "@/lib/publicFile";

export type AiIntentKey =
  | "home"
  | "projects"
  | "experience"
  | "education"
  | "about"
  | "skills"
  | "languages"
  | "availability"
  | "resume"
  | "contact"
  | "github";

/** Where the visitor can read more: a section of the home page, or an address that opens in a new tab. */
type IntentTarget = { section: SectionName } | { href: string };

interface AiIntent {
  /** Lowercase words or phrases without punctuation; see detectIntent for how they are matched. */
  keywords: string[];
  /** Vague words, used only when no regular keyword matches. */
  fallbackKeywords?: string[];
  /** Match only when they are the whole message. */
  exactKeywords?: string[];
  /** Facts come from the profile, so they are never written twice. */
  reply: string;
  target: IntentTarget;
}

const contact = {
  reply: "Email, LinkedIn, GitHub and the resume are in the Contact section.",
  target: { section: "contact" },
} satisfies Partial<AiIntent>;

/** An external link, or the Contact section when the profile does not have it. */
function link(href: string | undefined, reply: string): Pick<AiIntent, "reply" | "target"> {
  return href ? { reply, target: { href } } : contact;
}

/** The most common questions, offered as buttons. Each is understood like a typed message. */
export const TOPICS = ["Projects", "Experience", "Skills", "Availability", "Resume", "Contact"];

/** What the assistant understands, how it answers and where the visitor can read more. */
export const AI_INTENTS: Record<AiIntentKey, AiIntent> = {
  home: {
    keywords: [
      "home",
      "go home",
      "back home",
      "main page",
      "landing page",
      "homepage",
      "start over",
      "go to top",
      "back to top",
      "to the top",
    ],
    exactKeywords: ["start", "top"],
    reply: "Home is at the top of the page.",
    target: { section: "home" },
  },

  projects: {
    keywords: [
      "project",
      "projects",
      "portfolio",
      "my work",
      "show projects",
      "show my projects",
      "portfolio projects",
      "case studies",
      "showcase",
      "what have you built",
      "stuff you built",
    ],
    fallbackKeywords: ["work"],
    reply: `Projects: ${profile.projects.map(({ name }) => name).join(", ")}.`,
    target: { section: "projects" },
  },

  experience: {
    keywords: [
      "experience",
      "work experience",
      "job",
      "career",
      "employment",
      "employer",
      "where did you work",
      "where do you work",
      "work history",
      "professional experience",
      "resume experience",
      "cv experience",
    ],
    reply: profile.experience
      .map(({ title, company, type, years }) => `${title} at ${company}${type ? ` (${type.toLowerCase()})` : ""}, ${years}.`)
      .join("\n"),
    target: { section: "experience" },
  },

  education: {
    keywords: [
      "education",
      "school",
      "university",
      "degree",
      "studies",
      "academic",
      "college",
      "courses",
      "certification",
      "certifications",
      "where did you study",
    ],
    reply: profile.education.map(({ degree, institution, years }) => `${degree}, ${institution}, ${years}.`).join("\n"),
    target: { section: "education" },
  },

  about: {
    keywords: [
      "about you",
      "who are you",
      "bio",
      "summary",
      "tell me about yourself",
      "tell me about you",
      "intro",
      "introduction",
    ],
    fallbackKeywords: ["about", "profile"],
    reply: `${profile.fullName}: ${profile.headline.replace(" | ", " and ")}.`,
    target: { section: "about" },
  },

  skills: {
    keywords: [
      "skills",
      "skill",
      "stack",
      "tech stack",
      "technologies",
      "tools",
      "frameworks",
      "what do you know",
      "your stack",
      "tech",
      "programming",
    ],
    reply: profile.skills.map(({ group, items }) => `${group}: ${items.join(", ")}.`).join("\n"),
    target: { section: "skills" },
  },

  languages: {
    keywords: [
      "language",
      "languages",
      "english",
      "hebrew",
      "russian",
      "spoken languages",
      "what languages",
      "how is your english",
      "how is your hebrew",
    ],
    reply: `Spoken languages: ${profile.languages.join(", ")}.`,
    target: { section: "education" },
  },

  availability: {
    keywords: ["available", "availability", "hire", "hiring", "open to work", "internship", "looking for"],
    reply: `${profile.availability}.`,
    target: { section: "contact" },
  },

  resume: {
    keywords: ["resume", "cv", "c v", "curriculum vitae"],
    ...link(profile.cv && publicFile(profile.cv), "The resume is a PDF."),
  },

  contact: {
    keywords: [
      "contact",
      "how do i contact",
      "how can i contact",
      "email",
      "mail",
      "phone",
      "reach",
      "reach out",
      "message",
      "send a message",
      "linkedin",
      "connect",
      "get in touch",
      "where can i reach you",
    ],
    ...contact,
  },

  github: {
    keywords: [
      "github",
      "open github",
      "open my github",
      "github profile",
      "github page",
      "github link",
      "repo",
      "repositories",
      "source code",
      "code",
      "view code",
    ],
    ...link(socialLink("GitHub"), "The code is on GitHub."),
  },
};
