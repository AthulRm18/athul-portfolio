/**
 * Page frame: two hairline rails that run the full height of the page, and
 * full-width rules between sections with a dot wherever a rule crosses a rail.
 * Both must sit in a full-width parent so the rails line up everywhere.
 */
export function FrameRails() {
  return (
    <div aria-hidden className="page-frame pointer-events-none absolute inset-y-0 z-[2]">
      <span className="page-frame-rail left-0" />
      <span className="page-frame-rail right-0" />
    </div>
  );
}

export function FrameRule() {
  return (
    <div aria-hidden className="pointer-events-none relative z-[3] h-0 w-full">
      <span className="page-frame-rule" />
      <div className="page-frame absolute top-0 h-0">
        <span className="page-frame-dot -left-[3px]" />
        <span className="page-frame-dot -right-[3px]" />
      </div>
    </div>
  );
}
