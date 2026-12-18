import { NextResponse } from 'next/server';
import { db } from '@/db/db';
import {
  products as productsTable,
  images as imagesTable,
  stock as stockTable,
} from '@/db/schema';
import { inArray, eq, or } from 'drizzle-orm';

const isUuid = (id: string) =>
  id.length === 36 &&
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { items } = body;

    if (!Array.isArray(items) || items.length === 0) {
      return NextResponse.json({ items: [] });
    }

    const productIdentifiers = items
      .map((i) => (typeof i === 'object' && i !== null ? i.productId : undefined))
      .filter((id): id is string => typeof id === 'string' && id.length > 0);

    if (productIdentifiers.length === 0) {
      return NextResponse.json({ items: [] });
    }

    const uuids = productIdentifiers.filter(isUuid);
    const slugs = productIdentifiers.filter((id) => !isUuid(id));

    const conditions = [];
    if (slugs.length > 0) {
      conditions.push(inArray(productsTable.slug, slugs));
    }
    if (uuids.length > 0) {
      conditions.push(inArray(productsTable.id, uuids));
    }

    if (conditions.length === 0) {
      return NextResponse.json({ items: [] });
    }

    const whereClause = conditions.length > 1 ? or(...conditions) : conditions[0];

    // Fetch products matching either slug or id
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
      .where(whereClause);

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
      if (typeof item !== 'object' || item === null || !item.productId) return null;

      const product = matchedProducts.find(
        (p) => p.slug === item.productId || p.id === item.productId
      );

      if (!product) return null;

      const productImages = images.filter((img) => img.productId === product.id);
      const primaryImage = productImages.find((img) => img.isPrimary) || productImages[0];

      const priceInDollars = typeof product.priceCents === 'number' && !isNaN(product.priceCents)
        ? product.priceCents / 100
        : 0;

      return {
        productId: item.productId,
        size: item.size,
        quantity: typeof item.quantity === 'number' && item.quantity > 0 ? item.quantity : 1,
        price: priceInDollars,
        name: product.name || 'Untitled Product',
        image: primaryImage?.url || '',
        alt: primaryImage?.alt || product.name || 'Product Image',
        stockQuantity: product.stockQuantity || 0,
      };
    }).filter(Boolean);

        const subtotal = enrichedItems.reduce(
      (sum, item) => sum + item!.price * item!.quantity,
      0
    );
    const totalQuantity = enrichedItems.reduce(
      (sum, item) => sum + item!.quantity,
      0
    );

    return NextResponse.json({ items: enrichedItems, subtotal, totalQuantity });
  } catch (error) {
    console.error('Cart details error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch cart details' },
      { status: 500 }
    );
  }
}
