import type { HtmlTagDescriptor } from "vite";
import { profile as siteProfile, type Profile } from "./profile";

const SITE_URL = "https://romisinizkey.github.io/RomiSinizkey-CV-Website-Personal-Portfolio/";

/** The browser tab's title: "Projects — <name>" on a page of its own, the full title on Home. */
export function pageTitle(pageLabel?: string, { fullName, role, headline }: Profile = siteProfile) {
  if (pageLabel) return `${pageLabel} — ${fullName}`;
  const otherTitles = headline.split(" | ").filter((title) => title !== role);
  return `${fullName} — ${[role, ...otherTitles].join(" | ")}`;
}

function escapeHtml(text: string) {
  return text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
}

/**
 * Title, link previews and structured data for index.html. vite.config.ts adds them during the build, so search
 * engines and link previews see them without running JavaScript.
 *
 * Everything here is public: do not add the email address or phone number.
 */
export function metadataTags(profile: Profile = siteProfile): HtmlTagDescriptor[] {
  const { fullName, role, shortDescription } = profile;
  const title = pageTitle(undefined, profile);
  const imageAlt = `${fullName} — ${role}`;

  const person = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: fullName,
    jobTitle: role,
    description: shortDescription,
    url: SITE_URL,
    sameAs: profile.socials.map((social) => social.href),
    affiliation: { "@type": "CollegeOrUniversity", name: profile.education[0]?.institution },
    // Without notes in parentheses: "SQL (PostgreSQL/...)" becomes "SQL".
    knowsAbout: profile.skills.flatMap(({ items }) => items.map((item) => item.replace(/\s*\(.*\)$/, ""))),
  };

  const named = {
    description: `${fullName} is a ${shortDescription}`,
    author: fullName,
    "twitter:title": title,
    "twitter:description": shortDescription,
    "twitter:image:alt": imageAlt,
  };
  const openGraph = {
    "og:site_name": fullName,
    "og:title": title,
    "og:description": shortDescription,
    "og:image:alt": imageAlt,
  };

  // Vite escapes attributes, but not what is inside a tag.
  const tags: HtmlTagDescriptor[] = [
    { tag: "title", children: escapeHtml(title) },
    ...Object.entries(named).map(([name, content]) => ({ tag: "meta", attrs: { name, content } })),
    ...Object.entries(openGraph).map(([property, content]) => ({ tag: "meta", attrs: { property, content } })),
    {
      tag: "script",
      attrs: { type: "application/ld+json" },
      children: JSON.stringify(person).replaceAll("<", "\\u003c"),
    },
  ];
  // At the end of <head>: the charset in index.html must come first.
  return tags.map((tag) => ({ ...tag, injectTo: "head" }));
}
