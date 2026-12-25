export type Social = { label: string; href: string };

export type EducationItem = {
  institution: string;
  degree: string;
  years?: string;
  details?: string[];
};

export type ExperienceItem = {
  title: string;
  company: string;
  /** The kind of employment, when it is not a regular job. */
  type?: string;
  years: string;
  /** One sentence, always visible. */
  summary: string;
  /** Visible once the card is opened. */
  bullets: string[];
  tech: string[];
};

export type ProjectItem = {
  name: string;
  desc: string;
  tech: string[];
  link?: string;
  /** A real screenshot from public/, 16:9. Cards look complete without one. */
  image?: { file: string; alt: string };
};

export type Profile = {
  fullName: string;
  /** The large orange line in the hero. */
  role: string;
  /** Titles separated by " | ". The hero shows the ones other than `role` below it. */
  headline: string;
  location?: string;
  summary: string;
  /** One sentence for search results and link previews; read after "<name> is a". */
  shortDescription: string;
  /** Shown with the quick facts in the About section. */
  availability: string;
  socials: Social[];
  education: EducationItem[];
  experience: ExperienceItem[];
  skills: { group: string; items: string[] }[];
  languages: string[];
  projects: ProjectItem[];
  email: string;
  phone?: string;
  /** File name in public/. */
  cv?: string;
};

export const profile: Profile = {
  fullName: "Romi Sinizkey",
  role: "Software Developer",
  headline: "Computer Science Student | Software Developer",
  location: "Israel, Tzur Hadassah",
  summary:
    "3rd-year Computer Science student with strong foundations in algorithms, data structures, operating systems, and web development. I work hands-on with Python, JavaScript, C, C++, and SQL, and I've built features on a live production platform at a startup — full-stack, from customer order search to data management and system integration. Looking for an internship or entry-level role where I can keep growing as a backend, full-stack, or frontend engineer.",
  shortDescription:
    "Software Developer and Computer Science student with experience building web applications using React, TypeScript, and Python.",
  availability: "Open to internship / entry-level roles",
  socials: [
    { label: "GitHub", href: "https://github.com/RomiSinizkey" },
    { label: "LinkedIn", href: "https://www.linkedin.com/in/romi-sinizkey-30a7b7322/" }
  ],
  email: "sinizromi@gmail.com",
  phone: "0544276740",
  cv: "Romi_cv.pdf",
  education: [
    {
      institution: "Jerusalem Multidisciplinary College",
      degree: "B.Sc. in Computer Science",
      years: "2023–2027",
      details: ["Grade: 88", "Algorithms, Data Structures, Systems, and more"]
    }
  ],
  experience: [
    {
      title: "Full-Stack Developer",
      company: "Bridgify",
      type: "Academic Internship",
      years: "Dec 2025 – Apr 2026",
      summary: "Contributed to the development and improvement of a production platform at a travel-tech company.",
      bullets: [
        "Developed new full-stack features as part of the development team, including work on customer order search.",
        "Contributed to setting up a new environment for onboarding new customers.",
        "Reviewed existing code to identify quality issues and code duplication.",
      ],
      tech: ["React", "TypeScript", "Python", "Django", "REST APIs", "Git"],
    },
    {
      title: "Computer Science Tutor",
      company: "Jerusalem Multidisciplinary College",
      years: "2024 – 2025",
      summary: "Tutored students in OOP, Data Structures, C++, and Python.",
      bullets: ["Covered assignments, debugging, and exam prep."],
      tech: ["C++", "Python"],
    },
  ],
  skills: [
    { group: "Frontend", items: ["React", "TypeScript", "JavaScript", "Vite"] },
    { group: "Backend & Systems", items: ["Node.js", "Express", "Python", "FastAPI", "C++", "C"] },
    { group: "Tools", items: ["Docker", "Git", "Linux", "SQL (PostgreSQL/MariaDB/MySQL)", "Playwright", "Pytest"] }
  ],
  languages: ["Hebrew", "English"],
  projects: [
    {
      name: "Smart Order Dashboard",
      desc: "A full-stack order management dashboard with a React and TypeScript UI, an Express REST API, and an SQLite database.",
      tech: ["React", "TypeScript", "Vite", "Express", "SQLite"],
      link: "https://github.com/RomiSinizkey/smart-order-dashboard",
    },
    {
      name: "Web Programming Chatroom",
      desc: "A web chatroom project with Node.js backend and MariaDB database.",
      tech: ["Node.js", "Express", "EJS", "MariaDB"],
      link: "https://github.com/RomiSinizkey/web-programming-chatroom",
    },
    {
      name: "GTA-Clone",
      desc: "GTA clone project (open-source) – gameplay & systems exploration.",
      tech: ["C++", "SFML"],
      link: "https://github.com/GTA-Clone/GTA-Clone",
    },
  ]
};

/** The titles in the headline other than the role, such as "Computer Science Student". */
export function otherTitles({ headline, role }: Pick<Profile, "headline" | "role">) {
  return headline.split(" | ").filter((title) => title !== role);
}

export function socialLink(label: string) {
  return profile.socials.find((social) => social.label === label)?.href;
}
 
