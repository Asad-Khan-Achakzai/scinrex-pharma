import { CategoryRail } from '@/components/home/category-rail';
import { Reveal } from '@/components/motion/reveal';
import { SectionHeading } from '@/components/ui/section-heading';
import type { Category } from '@/lib/content/schemas';

type CategoryGridProps = {
  categories: Category[];
  counts: Record<string, number>;
};

export function CategoryGrid({ categories, counts }: CategoryGridProps) {
  const ordered = [...categories].sort((a, b) => a.order - b.order);
  if (ordered.length === 0) return null;

  return (
    <section aria-labelledby="categories-heading" className="section-y">
      <div className="container-page">
        <CategoryRail
          categories={ordered}
          counts={counts}
          heading={
            <Reveal>
              <SectionHeading
                id="categories-heading"
                overline="Browse"
                title="Product categories"
                description="Choose a health area to see the products listed there."
              />
            </Reveal>
          }
        />
      </div>
    </section>
  );
}
