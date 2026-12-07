import type { Metadata } from 'next';
import Image from 'next/image';
import { notFound } from 'next/navigation';

import { PageHeader } from '@/components/layout/page-header';
import { ProductBrowser } from '@/components/product/product-browser';
import { JsonLd } from '@/components/seo/json-ld';
import type { Crumb } from '@/components/ui/breadcrumb';
import { ButtonLink } from '@/components/ui/button';
import { CategoryIcon } from '@/components/ui/category-icon';
import { toCardData } from '@/lib/content/card-data';
import { getAllCategories, getCategoryBySlug, getProducts } from '@/lib/content/repository';
import { buildMetadata } from '@/lib/seo/metadata';
import { breadcrumbJsonLd, productListJsonLd } from '@/lib/seo/structured-data';

type PageProps = { params: Promise<{ slug: string }> };

/** Known categories are built ahead of time. Any other address reaches the page and is rejected. */
export const dynamicParams = true;

export async function generateStaticParams() {
  const categories = await getAllCategories();
  return categories.map((category) => ({ slug: category.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const category = await getCategoryBySlug(slug);
  if (!category) return {};
  return buildMetadata({
    title: category.seo?.title ?? category.name,
    description: category.seo?.description ?? category.description,
    path: `/categories/${category.slug}`,
    image: category.seo?.image ?? category.image,
  });
}

export default async function CategoryPage({ params }: PageProps) {
  const { slug } = await params;
  const category = await getCategoryBySlug(slug);
  if (!category) notFound();

  const [allProducts, allCategories] = await Promise.all([getProducts(), getAllCategories()]);
  const products = allProducts.filter((product) => product.categoryId === category.id);

  const crumbs: Crumb[] = [
    { label: 'Home', href: '/' },
    { label: 'Products', href: '/products' },
    { label: category.name, href: `/categories/${category.slug}` },
  ];

  return (
    <main id="main" tabIndex={-1} className="flex-1 outline-none">
      <JsonLd data={[breadcrumbJsonLd(crumbs), productListJsonLd(category.name, products)]} />
      <PageHeader
        title={category.name}
        description={category.description}
        crumbs={crumbs}
        aside={
          category.image ? (
            <div className="relative aspect-4/3 w-56 overflow-hidden rounded-lg border border-default bg-surface">
              <Image src={category.image.src} alt={category.image.alt} fill sizes="224px" className="object-cover" />
            </div>
          ) : (
            <span className="grid size-20 place-items-center rounded-xl bg-brand-soft text-brand">
              <CategoryIcon name={category.icon} className="size-9" />
            </span>
          )
        }
      />
      <div className="container-page py-10 md:py-14">
        {/* The same browser as the catalogue, scoped to this category. */}
        <ProductBrowser products={products.map((product) => toCardData(product, allCategories))} categories={[]} />
        <div className="mt-12 border-t border-default pt-8">
          <ButtonLink href="/products" variant="secondary">
            View all products
          </ButtonLink>
        </div>
      </div>
    </main>
  );
}
