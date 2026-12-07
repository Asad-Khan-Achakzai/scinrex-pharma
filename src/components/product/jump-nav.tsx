export type JumpLink = { id: string; label: string };

/**
 * Links to the sections present on this product (plan Section 5.2).
 *
 * On phones it is the only bar that sticks to the top (the site header
 * scrolls away on product pages); on desktop it sticks below the header.
 * Plain anchors: it works without JavaScript and has no scroll tracking.
 */
export function JumpNav({ links }: { links: JumpLink[] }) {
  if (links.length < 2) return null;
  return (
    <nav
      aria-label="On this page"
      data-print="hide"
      className="sticky top-0 z-30 -mx-(--gutter) mt-8 border-y border-default bg-surface lg:top-(--header-height) lg:mx-0 lg:border-t-0"
    >
      <ul className="scrollbar-none flex h-(--jump-nav-height) items-stretch gap-1 overflow-x-auto ps-[calc(var(--gutter)-0.75rem)] pe-(--gutter) lg:-ms-3 lg:p-0">
        {links.map((link) => (
          <li key={link.id} className="flex shrink-0">
            <a
              href={`#${link.id}`}
              className="type-label inline-flex items-center rounded-sm px-3 text-sm whitespace-nowrap text-secondary -outline-offset-2 transition-colors duration-instant hover:text-brand"
            >
              {link.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
