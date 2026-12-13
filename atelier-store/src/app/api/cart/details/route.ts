import { NextResponse } from 'next/server';
import { db } from '@/db/db';
import {
  products as productsTable,
  images as imagesTable,
  stock as stockTable,
} from '@/db/schema';
import { inArray, eq } from 'drizzle-orm';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { items } = body;

    if (!Array.isArray(items) || items.length === 0) {
      return NextResponse.json({ items: [] });
    }

    const productIdentifiers = items.map((i) => (typeof i === 'object' && i !== null ? i.productId : undefined));

    // Fetch products matching either slug or id
    // Since some might be slugs, let's query by slug first, or both
    const matchedProducts = await db
      .select({
        id: productsTable.id,
        slug: productsTable.slug,
        name: productsTable.name,
        priceCents: productsTable.priceCents,
        stockQuantity: stockTable.quantity,
      })
      .from(productsTable)
      .leftJoin(stockTable, eq(stockTable.productId, productsTable.id))
      .where(inArray(productsTable.slug, productIdentifiers));

    // Also fetch images for these products
    const productIds = matchedProducts.map((p) => p.id);
    const images = productIds.length > 0
      ? await db
        .select({
          productId: imagesTable.productId,
          url: imagesTable.url,
          alt: imagesTable.alt,
          isPrimary: imagesTable.isPrimary,
        })
        .from(imagesTable)
        .where(inArray(imagesTable.productId, productIds))
      : [];

    const enrichedItems = items.map((item) => {
      const product = matchedProducts.find(
        (p) => p.slug === item.productId || p.id === item.productId
      );

      if (!product) return null;

      const productImages = images.filter((img) => img.productId === product.id);
      const primaryImage = productImages.find((img) => img.isPrimary) || productImages[0];

      return {
        productId: item.productId,
        size: item.size,
        quantity: item.quantity,
        price: product.priceCents / 100,
        name: product.name,
        image: primaryImage?.url || '',
        alt: primaryImage?.alt || product.name,
        stockQuantity: product.stockQuantity || 0,
      };
    }).filter(Boolean);

    return NextResponse.json({ items: enrichedItems });
  } catch (error) {
    console.error('Cart details error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch cart details' },
      { status: 500 }
    );
  }
}
