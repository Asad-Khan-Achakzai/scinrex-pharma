import type { Metadata } from 'next';

import { PageHeader } from '@/components/layout/page-header';
import { ProductBrowser } from '@/components/product/product-browser';
import { JsonLd } from '@/components/seo/json-ld';
import type { Crumb } from '@/components/ui/breadcrumb';
import { toCardData } from '@/lib/content/card-data';
import { getAllCategories, getCategories, getProducts } from '@/lib/content/repository';
import { buildMetadata } from '@/lib/seo/metadata';
import { breadcrumbJsonLd, productListJsonLd } from '@/lib/seo/structured-data';

const crumbs: Crumb[] = [
  { label: 'Home', href: '/' },
  { label: 'Products', href: '/products' },
];

// Filtered addresses (?q=, ?category=, ?sort=) all canonicalise to /products.
export const metadata: Metadata = buildMetadata({ title: 'Products', path: '/products' });

export default async function ProductsPage() {
  const [products, categories, allCategories] = await Promise.all([getProducts(), getCategories(), getAllCategories()]);

  return (
    <main id="main" tabIndex={-1} className="flex-1 outline-none">
      <JsonLd data={[breadcrumbJsonLd(crumbs), productListJsonLd('Products', products)]} />
      <PageHeader title="Products" crumbs={crumbs} />
      <div className="container-page py-10 md:py-14">
        <ProductBrowser
          products={products.map((product) => toCardData(product, allCategories))}
          categories={categories.map(({ id, slug, name }) => ({ id, slug, name }))}
        />
      </div>
    </main>
  );
}
