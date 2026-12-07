import type { Category, ImageAsset, Product } from './schemas';

/**
 * The fields a product card and the catalogue search need. Deliberately
 * small: this is the build-time index that is shipped to the browser.
 */
export type ProductCardData = {
  id: string;
  slug: string;
  name: string;
  genericName?: string;
  categoryId: string;
  categoryName?: string;
  shortDescription?: string;
  image?: ImageAsset;
  /** Ingredient names, for search only. */
  ingredients: string[];
  launchDate?: string;
  /** Draft shown for review. Not a sign that the content is approved. */
  pendingConfirmation?: boolean;
};

export function toCardData(product: Product, categories: Category[]): ProductCardData {
  const category = categories.find((item) => item.id === product.categoryId);
  return {
    id: product.id,
    slug: product.slug,
    name: product.name,
    genericName: product.genericName,
    categoryId: product.categoryId,
    categoryName: category?.name,
    shortDescription: product.shortDescription,
    image: product.images.primary,
    ingredients: product.composition?.items.map((item) => item.name) ?? [],
    launchDate: product.launchDate,
    pendingConfirmation: product.status === 'draft',
  };
}
