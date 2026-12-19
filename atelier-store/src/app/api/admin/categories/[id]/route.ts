import { NextResponse } from 'next/server';
import { db } from '@/db/db';
import { categories as categoriesTable, products as productsTable } from '@/db/schema';
import { eq, count } from 'drizzle-orm';
import { verifyAdminRole, createAdminErrorResponse } from '@/lib/admin-auth';
import { nanoid } from 'nanoid';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { user, isAdmin } = await verifyAdminRole(request);
    if (!isAdmin) {
      return createAdminErrorResponse(403, 'Admin access required');
    }

    const { id } = await params;

    const result = await db
      .select({
        category: categoriesTable,
        productCount: count(productsTable.id),
      })
      .from(categoriesTable)
      .leftJoin(productsTable, eq(productsTable.categoryId, categoriesTable.id))
      .where(eq(categoriesTable.id, id))
      .groupBy(categoriesTable.id);

    if (result.length === 0) {
      return NextResponse.json(
        { error: 'Category not found' },
        { status: 404 }
      );
    }

    const category = result[0].category;
    return NextResponse.json({
      category: {
        id: category.id,
        slug: category.slug,
        label: category.label,
        shortLabel: category.shortLabel,
        href: category.href,
        sortOrder: category.sortOrder,
        productCount: result[0].productCount,
      },
    });
  } catch (error) {
    console.error('Error fetching category:', error);
    return NextResponse.json(
      { error: 'Failed to fetch category' },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { user, isAdmin } = await verifyAdminRole(request);
    if (!isAdmin) {
      return createAdminErrorResponse(403, 'Admin access required');
    }

    const { id } = await params;

    // Check if category exists
    const existingCategory = await db
      .select({ id: categoriesTable.id })
      .from(categoriesTable)
      .where(eq(categoriesTable.id, id))
      .limit(1);
    if (existingCategory.length === 0) {
      return NextResponse.json(
        { error: 'Category not found' },
        { status: 404 }
      );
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

    // Check slug uniqueness (excluding current category)
    const otherWithSlug = await db
      .select({ id: categoriesTable.id })
      .from(categoriesTable)
      .where(eq(categoriesTable.slug, slug))
      .limit(1);
    if (otherWithSlug.length > 0 && otherWithSlug[0].id !== id) {
      return NextResponse.json(
        { error: 'Slug already exists' },
        { status: 400 }
      );
    }

    // Update category
    await db
      .update(categoriesTable)
      .set({
        slug,
        label,
        shortLabel,
        href,
        sortOrder: sortOrder || 0,
      })
      .where(eq(categoriesTable.id, id));

    return NextResponse.json({ id, slug });
  } catch (error) {
    console.error('Error updating category:', error);
    return NextResponse.json(
      { error: 'Failed to update category' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { user, isAdmin } = await verifyAdminRole(request);
    if (!isAdmin) {
      return createAdminErrorResponse(403, 'Admin access required');
    }

    const { id } = await params;

    // Check if category exists
    const existingCategory = await db
      .select({ id: categoriesTable.id })
      .from(categoriesTable)
      .where(eq(categoriesTable.id, id))
      .limit(1);
    if (existingCategory.length === 0) {
      return NextResponse.json(
        { error: 'Category not found' },
        { status: 404 }
      );
    }

    // Check if category has products
    const productsInCategory = await db
      .select({ id: productsTable.id })
      .from(productsTable)
      .where(eq(productsTable.categoryId, id))
      .limit(1);
    if (productsInCategory.length > 0) {
      return NextResponse.json(
        { error: 'Cannot delete category with existing products. Move or delete products first.' },
        { status: 400 }
      );
    }

    // Delete category
    await db
      .delete(categoriesTable)
      .where(eq(categoriesTable.id, id));

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting category:', error);
    return NextResponse.json(
      { error: 'Failed to delete category' },
      { status: 500 }
    );
  }
}