interface Props {
  as: "h1" | "h2";
  heading: string;
  children: string;
}

/**
 * Tells screen readers what the Under Construction overlay shows to everyone else. The overlay is only a picture of
 * the words, and the unfinished content under it is inert, so without this there would be nothing to read.
 */
export function UnderConstructionNotice({ as: Heading, heading, children }: Props) {
  return (
    <div className="sr-only">
      <Heading>{heading}</Heading>
      <p>{children}</p>
    </div>
  );
}
