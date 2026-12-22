/** Address of a file in public/. The base path keeps it valid under the GitHub Pages sub-path. */
export function publicFile(name: string) {
  return `${import.meta.env.BASE_URL}${name}`;
}
