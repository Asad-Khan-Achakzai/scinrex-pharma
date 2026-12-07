import { isProductionBuild } from '@/lib/config/site';

/**
 * Shown on every page of a non-production build, where draft products and
 * pages are visible. It is never rendered on the live site.
 */
export function PreviewBanner() {
  if (isProductionBuild()) return null;
  return (
    <aside
      aria-label="Preview notice"
      data-print="hide"
      className="bg-warning-soft py-2 text-center text-[0.8125rem] leading-snug text-warning"
    >
      <p className="container-page">
        <strong className="font-semibold">Preview build.</strong> Contains draft content awaiting company approval. Not
        for public release.
      </p>
    </aside>
  );
}
