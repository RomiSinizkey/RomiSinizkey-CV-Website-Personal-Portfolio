import { useEffect, useLayoutEffect, useState } from "react";
import { Outlet, useLocation, useNavigationType } from "react-router-dom";
import { AIAssistantWidget } from "@/components/assistant/AIAssistantWidget";
import { LuminousCursor } from "@/components/effects/LuminousCursor";
import { ScrollProgressBar } from "@/components/effects/ScrollProgressBar";
import { ScrollReactiveBackground } from "@/components/effects/ScrollReactiveBackground";
import { UnderConstructionNotice } from "@/components/effects/UnderConstructionNotice";
import { UnderConstructionOverlay } from "@/components/effects/UnderConstructionOverlay";
import { pageTitle } from "@/data/metadata";
import { isUnderConstruction, sectionForPath, SECTIONS } from "@/data/navigation";
import { TopNavbar } from "./navbar/TopNavbar";
import "./RootLayout.css";

interface Props {
  ready?: boolean;
}

export function RootLayout({ ready = false }: Props) {
  const location = useLocation();
  const navigationType = useNavigationType();
  // The history entry the site was loaded or refreshed on (HomePage uses it to tell a refresh from back/forward).
  const [initialKey] = useState(location.key);
  const isHome = location.pathname === "/";
  const section = sectionForPath(location.pathname);
  const shouldShowOverlay = isUnderConstruction(section);

  useEffect(() => {
    document.title = pageTitle(section && section !== "home" ? SECTIONS[section].label : undefined);
  }, [section]);

  // Open new pages at the top. Back/forward/refresh ("POP") are left to the browser, and
  // links to a home-page section are scrolled by HomePage. "instant" overrides the global smooth scrolling.
  useLayoutEffect(() => {
    if (navigationType === "POP" || location.state?.scrollTo) return;
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [location, navigationType]);

  return (
    <div className="root-layout">
      <div className="background-fixed">
        <ScrollReactiveBackground ready={ready} />
      </div>

      {/* "is-subpage" adds top spacing so standalone pages start below the fixed navbar (see RootLayout.css). */}
      <div className={isHome ? "content-wrapper" : "content-wrapper is-subpage"}>
        {/* Rendered inside .content-wrapper so it shares a stacking context with the navbar and
            ASK AI launcher, which sit above it (overlay z-index 99998 < navbar 99999). */}
        {shouldShowOverlay && <UnderConstructionOverlay />}
        {/* It hides the normal mouse pointer, which the intro's Skip button needs. */}
        {ready && <LuminousCursor />}
        <ScrollProgressBar />
        <TopNavbar />
        <AIAssistantWidget ready={ready} />
        <main id="main-content">
          {shouldShowOverlay && (
            <UnderConstructionNotice as="h1" heading="Under construction">
              This page is not finished yet. Use the navigation to visit another part of the site.
            </UnderConstructionNotice>
          )}
          {/* inert while the overlay covers this page (same condition), so its hidden content cannot be focused or clicked. */}
          <div inert={shouldShowOverlay}>
            <Outlet context={{ ready, isInitialEntry: location.key === initialKey }} />
          </div>
        </main>
      </div>
    </div>
  );
}