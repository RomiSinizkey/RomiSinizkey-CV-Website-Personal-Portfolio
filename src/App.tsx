import { useCallback, useState, type ReactNode } from "react";
import { MotionConfig } from "framer-motion";
import { Navigate, Routes, Route, useLocation } from "react-router-dom";
import { currentSectionId, PAGE_NAMES, pagePath, type PageName } from "@/data/navigation";
import { RootLayout } from "@/layout/RootLayout";
import { LogoLoader } from "@/components/effects/LogoLoader";

import { HomePage } from "@/pages/HomePage";
import { AboutPage } from "@/pages/AboutPage";
import { EducationPage } from "@/pages/EducationPage";
import { ExperiencePage } from "@/pages/ExperiencePage";
import { ProjectsPage } from "@/pages/ProjectsPage";

const PAGES: Record<PageName, ReactNode> = {
  home: <HomePage />,
  about: <AboutPage />,
  projects: <ProjectsPage />,
  education: <EducationPage />,
  experience: <ExperiencePage />,
};

/**
 * Any address without a page goes to Home. "#skills-section"-style links (the navbar's hrefs, opened in a
 * new tab or shared) also arrive here, because HashRouter reads them as a path; Home then scrolls to that section.
 */
function RedirectToHome() {
  const { pathname } = useLocation();
  return <Navigate to="/" replace state={{ scrollTo: currentSectionId(pathname.slice(1)) }} />;
}

export function App() {
  const [ready, setReady] = useState(false);
  const showPage = useCallback(() => setReady(true), []);

  return (
    // With reduced motion, framer-motion fades elements in without moving them.
    <MotionConfig reducedMotion="user">
      <LogoLoader onDone={showPage} />
      <div style={{ visibility: ready ? "visible" : "hidden" }}>
        <Routes>
          <Route element={<RootLayout ready={ready} />}>
            {PAGE_NAMES.map((name) => (
              <Route key={name} path={pagePath(name)} element={PAGES[name]} />
            ))}
          </Route>
          <Route path="*" element={<RedirectToHome />} />
        </Routes>
      </div>
    </MotionConfig>
  );
}
