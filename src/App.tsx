import { useState } from "react";
import { Navigate, Routes, Route, useLocation } from "react-router-dom";
import RootLayout from "./layout/RootLayout";
import LogoLoader from "./components/effects/LogoLoader";

import HomePage from "./pages/HomePage";
import AboutPage from "./pages/AboutPage";
import EducationPage from "./pages/EducationPage";
import ExperiencePage from "./pages/ExperiencePage";
import ProjectsPage from "./pages/ProjectsPage";

/**
 * Any address without a page goes to Home. "#skills-section"-style links (the navbar's hrefs, opened in a
 * new tab or shared) also arrive here, because HashRouter reads them as a path; Home then scrolls to that section.
 */
function RedirectToHome() {
  const { pathname } = useLocation();
  return <Navigate to="/" replace state={{ scrollTo: pathname.slice(1) }} />;
}

export default function App() {
  const [ready, setReady] = useState(false);

  return (
    <>
      <LogoLoader onDone={() => setReady(true)} />
      <div style={{ visibility: ready ? "visible" : "hidden" }}>
        <Routes>
          <Route path="/" element={<RootLayout ready={ready} />}>
            <Route index element={<HomePage />} />
            <Route path="about" element={<AboutPage />} />
            <Route path="education" element={<EducationPage />} />
            <Route path="experience" element={<ExperiencePage />} />
            <Route path="projects" element={<ProjectsPage />} />
          </Route>
          <Route path="*" element={<RedirectToHome />} />
        </Routes>
      </div>
    </>
  );
}
