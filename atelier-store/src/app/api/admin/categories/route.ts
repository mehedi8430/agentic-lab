import { NextResponse } from 'next/server';
import { db } from '@/db/db';
import { categories as categoriesTable, products as productsTable } from '@/db/schema';
import { eq, asc, count } from 'drizzle-orm';
import { verifyAdminRole, createAdminErrorResponse } from '@/lib/admin-auth';
import { nanoid } from 'nanoid';

export async function GET(request: Request) {
  try {
    const { user, isAdmin } = await verifyAdminRole(request);
    if (!isAdmin) {
      return createAdminErrorResponse(403, 'Admin access required');
    }

    const result = await db
      .select({
        category: categoriesTable,
        productCount: count(productsTable.id),
      })
      .from(categoriesTable)
      .leftJoin(productsTable, eq(productsTable.categoryId, categoriesTable.id))
      .groupBy(categoriesTable.id)
      .orderBy(asc(categoriesTable.sortOrder));

    const categories = result.map(row => ({
      id: row.category.id,
      slug: row.category.slug,
      label: row.category.label,
      shortLabel: row.category.shortLabel,
      href: row.category.href,
      sortOrder: row.category.sortOrder,
      productCount: row.productCount,
    }));

    return NextResponse.json({ categories });
  } catch (error) {
    console.error('Error fetching categories:', error);
    return NextResponse.json(
      { error: 'Failed to fetch categories' },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const { user, isAdmin } = await verifyAdminRole(request);
    if (!isAdmin) {
      return createAdminErrorResponse(403, 'Admin access required');
    }

    const body = await request.json();
    const { slug, label, shortLabel, href, sortOrder } = body;

    // Validate required fields
    if (!slug || !label || !shortLabel || !href) {
      return NextResponse.json(
        { error: 'Missing required fields: slug, label, shortLabel, href' },
        { status: 400 }
      );
    }

    // Check slug uniqueness
    const existingSlug = await db
      .select({ id: categoriesTable.id })
      .from(categoriesTable)
      .where(eq(categoriesTable.slug, slug))
      .limit(1);
    if (existingSlug.length > 0) {
      return NextResponse.json(
        { error: 'Slug already exists' },
        { status: 400 }
      );
    }

    const categoryId = nanoid();
    await db.insert(categoriesTable).values({
      id: categoryId,
      slug,
      label,
      shortLabel,
      href,
      sortOrder: sortOrder || 0,
    });

    return NextResponse.json({ id: categoryId, slug }, { status: 201 });
  } catch (error) {
    console.error('Error creating category:', error);
    return NextResponse.json(
      { error: 'Failed to create category' },
      { status: 500 }
    );
  }
}