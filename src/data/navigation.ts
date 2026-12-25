type SectionInfo = {
  /** In the navbar and the browser tab. */
  label: string;
  /** Heading above the content, when it differs from the label. */
  title?: string;
  /** Address of the section's own page. Sections without one exist only on the home page. */
  route?: `/${string}`;
  /** Desktop navbar: listed in the "More" dropdown instead of directly in the bar. */
  inMoreMenu?: boolean;
  /** Published site only: covered by the Under Construction overlay and not clickable. */
  underConstruction?: boolean;
};

/**
 * Every section of the site, in home-page order. The home page, routes, navbar, assistant and
 * Under Construction overlay all read this list. After adding a section here, TypeScript points to
 * the places that still need its content (HomePage), page (App, if it has a route) and icon (NavIcon).
 */
const sections = {
  home: { label: "Home", route: "/" },
  about: { label: "About", title: "About Me", route: "/about" },
  projects: { label: "Projects", title: "Featured Projects", route: "/projects", underConstruction: true },
  experience: { label: "Experience", route: "/experience", underConstruction: true },
  // In "More" because the bar has no room for a fifth link on the narrowest tablets.
  skills: { label: "Skills", title: "Technical Skills", inMoreMenu: true, underConstruction: true },
  education: {
    label: "Education",
    title: "Education and Languages",
    route: "/education",
    inMoreMenu: true,
    underConstruction: true,
  },
  contact: { label: "Contact", inMoreMenu: true },
} satisfies Record<string, SectionInfo>;

export type SectionName = keyof typeof sections;

/** Sections that also have their own page. */
export type PageName = {
  [Name in SectionName]: (typeof sections)[Name] extends { route: string } ? Name : never;
}[SectionName];

export const SECTIONS: Record<SectionName, SectionInfo> = sections;
export const SECTION_NAMES = Object.keys(sections) as SectionName[];
export const PAGE_NAMES = SECTION_NAMES.filter((name): name is PageName => SECTIONS[name].route !== undefined);

export function sectionTitle(name: SectionName) {
  return SECTIONS[name].title ?? SECTIONS[name].label;
}

/** The section's element id on the home page; "#<id>" is also its shareable link. */
export function sectionId(name: SectionName) {
  return `${name}-section`;
}

/** Sections that became part of another one. Their links may have been shared, so they still work. */
const MOVED_SECTIONS: Record<string, SectionName> = { "languages-section": "education" };

/** The element id to scroll to for a "#<id>" link. */
export function currentSectionId(linkedId: string) {
  const movedTo = MOVED_SECTIONS[linkedId];
  return movedTo ? sectionId(movedTo) : linkedId;
}

export function pagePath(name: PageName): string {
  return sections[name].route;
}

export function sectionForPath(pathname: string) {
  return PAGE_NAMES.find((name) => pagePath(name) === pathname);
}

/** An unrecognized spelling of an address (such as "/projects/") counts as under construction, to be safe. */
export function isUnderConstruction(name: SectionName | undefined) {
  return import.meta.env.PROD && (name === undefined || SECTIONS[name].underConstruction === true);
}
