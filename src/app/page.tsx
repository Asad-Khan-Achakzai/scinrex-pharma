import { AudiencePanel } from '@/components/home/audience-panel';
import { CategoryGrid } from '@/components/home/category-grid';
import { CompanyIntro } from '@/components/home/company-intro';
import { ContactBand } from '@/components/home/contact-band';
import { HeroSlide } from '@/components/home/hero-slide';
import { HeroSlider } from '@/components/home/hero-slider';
import { ProductShowcase } from '@/components/home/product-showcase';
import { QualityBand } from '@/components/home/quality-band';
import { TrustStrip } from '@/components/home/trust-strip';
import { JsonLd } from '@/components/seo/json-ld';
import { toCardData } from '@/lib/content/card-data';
import {
  getAllCategories,
  getPage,
  getProductById,
  getProducts,
  getSiteSettings,
  getSlides,
} from '@/lib/content/repository';
import { buildMetadata } from '@/lib/seo/metadata';
import { organizationJsonLd, websiteJsonLd } from '@/lib/seo/structured-data';

export async function generateMetadata() {
  const site = await getSiteSettings();
  return buildMetadata({
    title: site.name,
    description: site.description,
    path: '/',
    absoluteTitle: true,
  });
}

export default async function HomePage() {
  const [site, slides, products, allCategories, about, quality] = await Promise.all([
    getSiteSettings(),
    getSlides(),
    getProducts(),
    getAllCategories(),
    getPage('about'),
    getPage('quality'),
  ]);

  const slideProducts = await Promise.all(
    slides.map(async (slide) => (slide.productId ? getProductById(slide.productId) : null)),
  );

  const cards = products.map((product) => toCardData(product, allCategories));
  const manySlides = slides.length > 1;

  return (
    <main id="main" tabIndex={-1} className="flex-1 outline-none">
      <JsonLd data={[organizationJsonLd(site), websiteJsonLd(site)]} />

      {slides.length > 0 ? (
        <section aria-label="Featured campaigns">
          <HeroSlider label="Featured product campaigns">
            {slides.map((slide, index) => (
              <HeroSlide
                key={slide.id}
                slide={slide}
                productImage={slideProducts[index]?.images.primary}
                overline={site.name}
                support={slideProducts[index]?.tagline}
                first={index === 0}
                hasControls={manySlides}
              />
            ))}
          </HeroSlider>
        </section>
      ) : null}

      <TrustStrip items={site.trustItems} />
      <CategoryGrid
        categories={allCategories}
        counts={Object.fromEntries(
          allCategories.map((category) => [
            category.id,
            products.filter((product) => product.categoryId === category.id).length,
          ]),
        )}
      />
      <ProductShowcase products={products} cards={cards} />
      <CompanyIntro about={about} />
      <QualityBand quality={quality} />
      <AudiencePanel />
      <ContactBand site={site} />
    </main>
  );
}
