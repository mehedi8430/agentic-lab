import 'server-only';

import { db } from '../db/db';
import {
  categories as categoriesTable,
  products as productsTable,
  images as imagesTable,
  stock as stockTable,
} from '../db/schema';
import { eq, desc, asc, isNotNull } from 'drizzle-orm';
import type { CategorySlug, ProductWithImages, ShopViewSlug } from './catalog-shared';
export * from './catalog-shared';

// Map database product row to Product type
function mapProductRow(
  product: typeof productsTable.$inferSelect,
  categorySlug: CategorySlug,
  productImages: typeof imagesTable.$inferSelect[],
  stockQuantity: number
): ProductWithImages {
  const primaryImage = productImages.find(img => img.isPrimary) || productImages[0];

  // Ensure priceCents is a valid number
  let priceCents = product.priceCents;
  if (typeof priceCents !== 'number' || priceCents < 0) {
    console.warn(`Invalid priceCents for product ${product.slug}: ${priceCents}`);
    // For now, use 0 to avoid NaN
    priceCents = 0;
  }

  return {
    slug: product.slug,
    name: product.name,
    category: categorySlug,
    price: priceCents / 100,
    originalPrice: product.originalPriceCents ? product.originalPriceCents / 100 : undefined,
    isNew: product.isNew,
    sizes: [], // Will be populated from variants later if needed
    image: primaryImage?.url || '',
    alt: primaryImage?.alt || product.name,
    description: product.description,
    addedAt: product.addedAt.toString().split('T')[0],
    images: productImages.map(img => ({
      url: img.url,
      alt: img.alt,
      sortOrder: img.sortOrder,
      isPrimary: img.isPrimary,
    })),
    stockQuantity,
  };
}

// Get all products with their images and stock
export async function getAllProducts(): Promise<ProductWithImages[]> {
  const result = await db
    .select({
      product: productsTable,
      category: categoriesTable,
      image: imagesTable,
      stock: stockTable,
    })
    .from(productsTable)
    .leftJoin(categoriesTable, eq(productsTable.categoryId, categoriesTable.id))
    .leftJoin(imagesTable, eq(imagesTable.productId, productsTable.id))
    .leftJoin(stockTable, eq(stockTable.productId, productsTable.id))
    .orderBy(desc(productsTable.addedAt));

  // Group by product.slug instead of product.id
  const productMap = new Map<string, {
    product: typeof productsTable.$inferSelect;
    category: typeof categoriesTable.$inferSelect;
    images: typeof imagesTable.$inferSelect[];
    stock: typeof stockTable.$inferSelect | null;
  }>();

  for (const row of result) {
    const existing = productMap.get(row.product.slug);
    if (existing) {
      if (row.image) existing.images.push(row.image);
    } else {
      productMap.set(row.product.slug, {
        product: row.product,
        category: row.category!,
        images: row.image ? [row.image] : [],
        stock: row.stock,
      });
    }
  }

  return Array.from(productMap.values()).map(({ product, category, images, stock }) =>
    mapProductRow(product, category.slug as CategorySlug, images, stock?.quantity || 0)
  );
}

// Get product by slug with images and stock
export async function getProductBySlug(slug: string): Promise<ProductWithImages | undefined> {
  const result = await db
    .select({
      product: productsTable,
      category: categoriesTable,
      image: imagesTable,
      stock: stockTable,
    })
    .from(productsTable)
    .leftJoin(categoriesTable, eq(productsTable.categoryId, categoriesTable.id))
    .leftJoin(imagesTable, eq(imagesTable.productId, productsTable.id))
    .leftJoin(stockTable, eq(stockTable.productId, productsTable.id))
    .where(eq(productsTable.slug, slug));

  if (result.length === 0) return undefined;

  const { product, category, stock } = result[0];
  const images = result.filter(r => r.image).map(r => r.image!);

  return mapProductRow(product, category!.slug as CategorySlug, images, stock?.quantity || 0);
}

// Get products for a collection view (all, category, new-arrivals, sale)
export async function getCollectionProducts(view: ShopViewSlug): Promise<ProductWithImages[]> {
  let whereClause;

  switch (view) {
    case "all":
      whereClause = undefined;
      break;
    case "new-arrivals":
      whereClause = eq(productsTable.isNew, true);
      break;
    case "sale":
      whereClause = isNotNull(productsTable.originalPriceCents);
      break;
    default: {
      // Category slug
      const category = await db
        .select({ id: categoriesTable.id })
        .from(categoriesTable)
        .where(eq(categoriesTable.slug, view));
      if (category.length === 0) return [];
      whereClause = eq(productsTable.categoryId, category[0].id);
    }
  }

  const result = await db
    .select({
      product: productsTable,
      category: categoriesTable,
      image: imagesTable,
      stock: stockTable,
    })
    .from(productsTable)
    .leftJoin(categoriesTable, eq(productsTable.categoryId, categoriesTable.id))
    .leftJoin(imagesTable, eq(imagesTable.productId, productsTable.id))
    .leftJoin(stockTable, eq(stockTable.productId, productsTable.id))
    .where(whereClause ? whereClause : undefined)
    .orderBy(desc(productsTable.addedAt));

  // Group by product
  const productMap = new Map<string, {
    product: typeof productsTable.$inferSelect;
    category: typeof categoriesTable.$inferSelect;
    images: typeof imagesTable.$inferSelect[];
    stock: typeof stockTable.$inferSelect | null;
  }>();

  for (const row of result) {
    const existing = productMap.get(row.product.id);
    if (existing) {
      if (row.image) existing.images.push(row.image);
    } else {
      productMap.set(row.product.id, {
        product: row.product,
        category: row.category!,
        images: row.image ? [row.image] : [],
        stock: row.stock,
      });
    }
  }

  return Array.from(productMap.values()).map(({ product, category, images, stock }) =>
    mapProductRow(product, category.slug as CategorySlug, images, stock?.quantity || 0)
  );
}

// Get all slugs for generateStaticParams
export async function getAllProductSlugs(): Promise<string[]> {
  const result = await db
    .select({ slug: productsTable.slug })
    .from(productsTable);
  return result.map(r => r.slug);
}

// Get category by slug
export async function getCategoryBySlug(slug: string): Promise<typeof categoriesTable.$inferSelect | undefined> {
  const result = await db
    .select()
    .from(categoriesTable)
    .where(eq(categoriesTable.slug, slug));
  return result[0];
}

// Get all categories
export async function getAllCategories(): Promise<typeof categoriesTable.$inferSelect[]> {
  return db.select().from(categoriesTable).orderBy(asc(categoriesTable.sortOrder));
}

// Get stock for a product
export async function getStockForProduct(productId: string): Promise<number> {
  const result = await db
    .select({ quantity: stockTable.quantity })
    .from(stockTable)
    .where(eq(stockTable.productId, productId));
  return result[0]?.quantity || 0;
}

// Get product images
export async function getProductImages(productId: string): Promise<typeof imagesTable.$inferSelect[]> {
  return db
    .select()
    .from(imagesTable)
    .where(eq(imagesTable.productId, productId))
    .orderBy(asc(imagesTable.sortOrder));
}