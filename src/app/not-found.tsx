import { Search } from 'lucide-react';
import Link from 'next/link';

import { ButtonLink } from '@/components/ui/button';
import { getCategories } from '@/lib/content/repository';

export default async function NotFound() {
  const categories = await getCategories();

  return (
    <main id="main" tabIndex={-1} className="flex-1 outline-none">
      <div className="container-page flex flex-col items-start py-16 md:py-24">
        <p className="type-caption text-accent-strong">404</p>
        <h1 className="type-h1 mt-3 text-primary">Page not found</h1>
        <p className="type-lead measure mt-4 text-secondary">
          The address may be mistyped, or the QR code or product link may be out of date. Try searching our products
          or browsing a category.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <ButtonLink href="/products">
            <Search className="size-5" aria-hidden="true" />
            Browse products
          </ButtonLink>
          <ButtonLink href="/contact" variant="secondary">
            Contact us
          </ButtonLink>
        </div>
        {categories.length > 0 ? (
          <nav aria-label="Product categories" className="mt-12 w-full border-t border-default pt-8">
            <h2 className="type-h4 text-primary">Categories</h2>
            <ul className="mt-4 flex flex-wrap gap-x-6 gap-y-2">
              {categories.map((category) => (
                <li key={category.slug}>
                  <Link href={`/categories/${category.slug}`} className="prose-link font-semibold">
                    {category.name}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ) : null}
      </div>
    </main>
  );
}
