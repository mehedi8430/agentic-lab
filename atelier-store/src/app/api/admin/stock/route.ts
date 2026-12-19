import { NextResponse } from 'next/server';
import { db } from '@/db/db';
import {
  stock as stockTable,
  products as productsTable,
  categories as categoriesTable,
  images as imagesTable,
} from '@/db/schema';
import { eq, desc, asc, ilike, or, and, sql } from 'drizzle-orm';
import { verifyAdminRole, createAdminErrorResponse } from '@/lib/admin-auth';

export async function GET(request: Request) {
  try {
    const { user, isAdmin } = await verifyAdminRole(request);
    if (!isAdmin) {
      return createAdminErrorResponse(403, 'Admin access required');
    }

    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '50');
    const search = searchParams.get('search') || '';
    const stockStatus = searchParams.get('stockStatus'); // 'in', 'low', 'out'
    const categoryId = searchParams.get('categoryId') || '';
    const sortBy = searchParams.get('sortBy') || 'quantity';
    const sortOrder = searchParams.get('sortOrder') || 'asc';

    const offset = (page - 1) * limit;

    // Build where conditions
    const conditions = [];
    if (search) {
      conditions.push(
        or(
          ilike(productsTable.name, `%${search}%`),
          ilike(productsTable.slug, `%${search}%`)
        )
      );
    }
    if (categoryId) {
      conditions.push(eq(productsTable.categoryId, categoryId));
    }
    if (stockStatus) {
      switch (stockStatus) {
        case 'out':
          conditions.push(eq(stockTable.quantity, 0));
          break;
        case 'low':
          conditions.push(and(
            sql`${stockTable.quantity} > 0`,
            sql`${stockTable.quantity} <= 10`
          ));
          break;
        case 'in':
          conditions.push(sql`${stockTable.quantity} > 10`);
          break;
      }
    }

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

    // Determine order by
    let orderByClause;
    switch (sortBy) {
      case 'name':
        orderByClause = sortOrder === 'asc' ? asc(productsTable.name) : desc(productsTable.name);
        break;
      case 'quantity':
        orderByClause = sortOrder === 'asc' ? asc(stockTable.quantity) : desc(stockTable.quantity);
        break;
      case 'sku':
        orderByClause = sortOrder === 'asc' ? asc(productsTable.slug) : desc(productsTable.slug);
        break;
      default:
        orderByClause = sortOrder === 'asc' ? asc(stockTable.quantity) : desc(stockTable.quantity);
        break;
    }

    // Get total count
    const countResult = await db
      .select({ count: productsTable.id })
      .from(productsTable)
      .leftJoin(stockTable, eq(stockTable.productId, productsTable.id))
      .where(whereClause ? whereClause : undefined);
    const total = countResult.length;

    // Get stock with product info
    const result = await db
      .select({
        product: productsTable,
        category: categoriesTable,
        stock: stockTable,
        primaryImage: imagesTable,
      })
      .from(productsTable)
      .leftJoin(categoriesTable, eq(productsTable.categoryId, categoriesTable.id))
      .leftJoin(stockTable, eq(stockTable.productId, productsTable.id))
      .leftJoin(imagesTable, and(eq(imagesTable.productId, productsTable.id), eq(imagesTable.isPrimary, true)))
      .where(whereClause ? whereClause : undefined)
      .orderBy(orderByClause)
      .limit(limit)
      .offset(offset);

    const stockItems = result.map(row => {
      const quantity = row.stock?.quantity || 0;
      let status: 'in' | 'low' | 'out' = 'in';
      if (quantity === 0) status = 'out';
      else if (quantity <= 10) status = 'low';

      return {
        productId: row.product.id,
        productSlug: row.product.slug,
        productName: row.product.name,
        category: row.category ? {
          id: row.category.id,
          slug: row.category.slug,
          label: row.category.label,
        } : null,
        quantity,
        status,
        priceCents: row.product.priceCents,
        primaryImage: row.primaryImage ? {
          url: row.primaryImage.url,
          alt: row.primaryImage.alt,
        } : null,
      };
    });

    return NextResponse.json({
      stockItems,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error('Error fetching stock:', error);
    return NextResponse.json(
      { error: 'Failed to fetch stock' },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request) {
  try {
    const { user, isAdmin } = await verifyAdminRole(request);
    if (!isAdmin) {
      return createAdminErrorResponse(403, 'Admin access required');
    }

    const body = await request.json();
    const { updates } = body; // Array of { productId, quantity }

    if (!Array.isArray(updates) || updates.length === 0) {
      return NextResponse.json(
        { error: 'Updates array is required' },
        { status: 400 }
      );
    }

    // Validate each update
    for (const update of updates) {
      if (!update.productId || typeof update.quantity !== 'number' || update.quantity < 0) {
        return NextResponse.json(
          { error: 'Each update must have productId and non-negative quantity' },
          { status: 400 }
        );
      }
    }

    // Perform bulk update
    const results = [];
    for (const update of updates) {
      const result = await db
        .update(stockTable)
        .set({
          quantity: update.quantity,
          updatedAt: new Date(),
        })
        .where(eq(stockTable.productId, update.productId))
        .returning({ productId: stockTable.productId, quantity: stockTable.quantity });

      if (result.length > 0) {
        results.push(result[0]);
      }
    }

    return NextResponse.json({ updated: results });
  } catch (error) {
    console.error('Error updating stock:', error);
    return NextResponse.json(
      { error: 'Failed to update stock' },
      { status: 500 }
    );
  }
}