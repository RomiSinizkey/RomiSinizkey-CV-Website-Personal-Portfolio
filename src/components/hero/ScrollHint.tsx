import "./ScrollHint.css";

/** Shows that the page continues below the hero. Only decoration: screen readers do not need it. */
export function ScrollHint() {
  return <span className="scrollHint" aria-hidden="true" />;
}
