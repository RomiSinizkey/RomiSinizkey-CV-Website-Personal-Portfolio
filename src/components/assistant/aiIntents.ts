import type { PageName, SectionName } from "@/data/navigation";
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
  | "resume"
  | "contact"
  | "github";

type IntentAction =
  | { type: "scrollToSection"; section: SectionName }
  | { type: "openPage"; page: PageName }
  | { type: "openLink"; href: string };

interface AiIntent {
  /** Lowercase words or phrases without punctuation; see detectIntent for how they are matched. */
  keywords: string[];
  /** Vague words, used only when no regular keyword matches. */
  fallbackKeywords?: string[];
  /** Match only when they are the whole message. */
  exactKeywords?: string[];
  reply: string;
  action: IntentAction;
}

// The contact links (Contact / Resume / LinkedIn / GitHub) are under the hero title.
const showContactLinks = {
  reply: "Here’s the contact area.",
  action: { type: "scrollToSection", section: "home" },
} satisfies Partial<AiIntent>;

/** An external link, or the contact links when the profile does not have it. */
function openLink(href: string | undefined, reply: string): Pick<AiIntent, "reply" | "action"> {
  return href ? { reply, action: { type: "openLink", href } } : showContactLinks;
}

/** What the assistant understands, how it answers and where it takes the visitor. */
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
    reply: "Taking you back to Home.",
    action: { type: "scrollToSection", section: "home" },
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
    reply: "Got it — taking you to Projects.",
    action: { type: "scrollToSection", section: "projects" },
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
    reply: "Sure — opening Experience.",
    action: { type: "openPage", page: "experience" },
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
    reply: "Opening Education.",
    action: { type: "openPage", page: "education" },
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
    reply: "Opening About.",
    action: { type: "openPage", page: "about" },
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
    reply: "Taking you to Skills.",
    action: { type: "scrollToSection", section: "skills" },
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
    reply: "Languages are next to Education.",
    action: { type: "scrollToSection", section: "education" },
  },

  resume: {
    keywords: ["resume", "cv", "c v", "curriculum vitae"],
    ...openLink(profile.cv && publicFile(profile.cv), "Opening the resume in a new tab."),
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
    ...showContactLinks,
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
    ...openLink(socialLink("GitHub"), "Opening GitHub in a new tab."),
  },
};
