import { NextResponse } from 'next/server';
import { db } from '@/db/db';
import {
  stock as stockTable,
  products as productsTable,
} from '@/db/schema';
import { eq, or } from 'drizzle-orm';
import { isUuid } from '@/lib/stock-service';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { productId, size: _size, quantity } = body;

    if (!productId || quantity === undefined) {
      return NextResponse.json(
        { valid: false, error: 'Missing required fields' },
        { status: 400 },
      );
    }

    // Look up product and its stock
    // We check both ID and slug to be flexible
    // Note: size is accepted but stock is product-level, not size-specific
    const productWithStock = await db
      .select({
        id: productsTable.id,
        quantity: stockTable.quantity,
      })
      .from(productsTable)
      .leftJoin(stockTable, eq(stockTable.productId, productsTable.id))
      .where(
        isUuid(productId)
          ? or(eq(productsTable.id, productId), eq(productsTable.slug, productId))
          : eq(productsTable.slug, productId)
      )
      .limit(1);

    if (productWithStock.length === 0) {
      return NextResponse.json(
        { valid: false, error: 'Product not found' },
        { status: 404 },
      );
    }

    const availableQuantity = productWithStock[0].quantity || 0;

    // If product has sizes, we still use the same stock table (one record per product)
    // The size parameter is accepted for future compatibility but stock is product-level
    const valid = availableQuantity >= quantity;

    return NextResponse.json({
      valid,
      availableQuantity,
      // If not enough stock, tell the user how many are available
      ...(!valid && { error: `Only ${availableQuantity} available` }),
    });
  } catch (error) {
    console.error('Stock validation API error:', error);
    return NextResponse.json(
      { valid: false, error: 'Internal server error' },
      { status: 500 },
    );
  }
}
