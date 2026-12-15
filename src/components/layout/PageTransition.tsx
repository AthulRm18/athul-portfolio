/** Fades the page in with plain CSS, so it never waits for the scripts to load. */
export function PageTransition({ children }: { children: React.ReactNode }) {
  return <div className="page-fade-in">{children}</div>;
}
