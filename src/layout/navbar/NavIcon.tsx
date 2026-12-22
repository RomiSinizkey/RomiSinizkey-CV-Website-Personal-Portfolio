import type { SectionName } from "@/data/navigation";

// SVG path data on a 24x24 grid. All icons are outlines, except the solid "home".
const ICON_PATHS: Record<SectionName, string> = {
  home: "M12 2 3 9v11a2 2 0 0 0 2 2h4v-7h6v7h4a2 2 0 0 0 2-2V9z",
  about: "M12 12a4 4 0 1 0-4-4 4 4 0 0 0 4 4Zm0 2c-4.418 0-8 2.239-8 5v1h16v-1c0-2.761-3.582-5-8-5Z",
  projects: "M4 7h16M7 7V5a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v2m-13 0v11a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7",
  education: "m3 8 9-5 9 5-9 5-9-5Zm3 3.5v4.2c0 .8.48 1.52 1.22 1.83L12 20l4.78-2.47A2.05 2.05 0 0 0 18 15.7v-4.2",
  experience: "M12 3 4 14h5l-1 7 8-11h-5l1-7Z",
  skills: "m14.7 6.3 3 3M5 19l4.25-1 8.84-8.84a1.5 1.5 0 0 0 0-2.12l-1.13-1.13a1.5 1.5 0 0 0-2.12 0L6 14.75 5 19Z",
  languages: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Zm-7-9h14M12 3a14.5 14.5 0 0 1 0 18M12 3a14.5 14.5 0 0 0 0 18",
};

export default function NavIcon({ section }: { section: SectionName }) {
  const style = section === "home" ? { fill: "currentColor" } : { fill: "none", stroke: "currentColor", strokeWidth: 2 };

  return (
    <svg viewBox="0 0 24 24" {...style} aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d={ICON_PATHS[section]} />
    </svg>
  );
}
