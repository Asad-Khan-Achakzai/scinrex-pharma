import { getAvailablePages, getCategories } from '@/lib/content/repository';

import { HeaderBar } from './header-bar';

export type NavCategory = { slug: string; name: string };

/** Server wrapper: reads the navigation data and hands it to the interactive bar. */
export async function SiteHeader() {
  const [categories, pages] = await Promise.all([getCategories(), getAvailablePages()]);
  return (
    <HeaderBar
      categories={categories.map(({ slug, name }) => ({ slug, name }))}
      showAbout={pages.about}
      showQuality={pages.quality}
    />
  );
}
