import type { ReactNode } from "react";
import { Link } from "react-router-dom";

interface SectionLayoutProps {
  heading: string;
  /** On the home page: a second-level heading and no Home link. Otherwise the section is a page of its own. */
  embedded: boolean;
  children: ReactNode;
}

/** The heading and width that every content section shares. */
export function SectionLayout({ heading, embedded, children }: SectionLayoutProps) {
  const Heading = embedded ? "h2" : "h1";

  const content = (
    <div className="section-content">
      <div className="section-header">
        <Heading className="section-title">{heading}</Heading>
        {!embedded && (
          <Link to="/" className="section-home-link">
            ← Home
          </Link>
        )}
      </div>
      {children}
    </div>
  );

  // HomePage wraps embedded sections in a <section> with an id.
  return embedded ? content : <div className="section">{content}</div>;
}
