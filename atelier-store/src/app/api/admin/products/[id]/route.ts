import { NextResponse } from 'next/server';
import { db } from '@/db/db';
import {
  products as productsTable,
  categories as categoriesTable,
  stock as stockTable,
  images as imagesTable,
} from '@/db/schema';
import { eq, and } from 'drizzle-orm';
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
        product: productsTable,
        category: categoriesTable,
        stock: stockTable,
        image: imagesTable,
      })
      .from(productsTable)
      .leftJoin(categoriesTable, eq(productsTable.categoryId, categoriesTable.id))
      .leftJoin(stockTable, eq(stockTable.productId, productsTable.id))
      .leftJoin(imagesTable, eq(imagesTable.productId, productsTable.id))
      .where(eq(productsTable.id, id));

    if (result.length === 0) {
      return NextResponse.json(
        { error: 'Product not found' },
        { status: 404 }
      );
    }

    // Group images
    const product = result[0].product;
    const category = result[0].category;
    const stock = result[0].stock;
    const images = result.filter(r => r.image).map(r => r.image!);

    return NextResponse.json({
      product: {
        id: product.id,
        slug: product.slug,
        name: product.name,
        categoryId: product.categoryId,
        category: category ? {
          id: category.id,
          slug: category.slug,
          label: category.label,
          shortLabel: category.shortLabel,
        } : null,
        priceCents: product.priceCents,
        originalPriceCents: product.originalPriceCents,
        isNew: product.isNew,
        description: product.description,
        addedAt: product.addedAt, // date type returns YYYY-MM-DD string
        stockQuantity: stock?.quantity || 0,
        images: images.map(img => ({
          id: img.id,
          url: img.url,
          alt: img.alt,
          sortOrder: img.sortOrder,
          isPrimary: img.isPrimary,
        })),
        onSale: !!product.originalPriceCents,
      },
    });
  } catch (error) {
    console.error('Error fetching product:', error);
    return NextResponse.json(
      { error: 'Failed to fetch product' },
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

    // Check if product exists
    const existingProduct = await db
      .select({ id: productsTable.id })
      .from(productsTable)
      .where(eq(productsTable.id, id))
      .limit(1);
    if (existingProduct.length === 0) {
      return NextResponse.json(
        { error: 'Product not found' },
        { status: 404 }
      );
    }

    const formData = await request.formData();

    // Extract form fields
    const name = formData.get('name') as string;
    const slug = formData.get('slug') as string;
    const categoryId = formData.get('categoryId') as string;
    const priceCents = parseInt(formData.get('priceCents') as string);
    const originalPriceCentsStr = formData.get('originalPriceCents') as string;
    const originalPriceCents = originalPriceCentsStr && originalPriceCentsStr.trim() !== '' ? parseInt(originalPriceCentsStr) : null;
    const isNew = formData.get('isNew') === 'true';
    const description = formData.get('description') as string || '';
    const addedAt = formData.get('addedAt') as string;
    const stockQuantity = parseInt(formData.get('stockQuantity') as string) || 0;

    // Validate required fields
    if (!name || !slug || !categoryId || isNaN(priceCents)) {
      return NextResponse.json(
        { error: 'Missing required fields: name, slug, categoryId, priceCents' },
        { status: 400 }
      );
    }

    // Check slug uniqueness (excluding current product)
    const existingSlug = await db
      .select({ id: productsTable.id })
      .from(productsTable)
      .where(and(eq(productsTable.slug, slug), eq(productsTable.id, id)))
      .limit(1);
    // Actually we want to check if ANOTHER product has this slug
    const otherWithSlug = await db
      .select({ id: productsTable.id })
      .from(productsTable)
      .where(and(eq(productsTable.slug, slug)))
      .limit(1);
    if (otherWithSlug.length > 0 && otherWithSlug[0].id !== id) {
      return NextResponse.json(
        { error: 'Slug already exists' },
        { status: 400 }
      );
    }

    // Update product
    await db
      .update(productsTable)
      .set({
        slug,
        name,
        categoryId,
        priceCents,
        originalPriceCents: originalPriceCents ?? null,
        isNew,
        description,
        addedAt,
        updatedAt: new Date(),
      })
      .where(eq(productsTable.id, id));

    // Update stock
    await db
      .update(stockTable)
      .set({
        quantity: stockQuantity,
        updatedAt: new Date(),
      })
      .where(eq(stockTable.productId, id));

    // Handle images - delete existing and recreate
    const imageUrls = formData.getAll('imageUrls') as string[];
    const imageAlts = formData.getAll('imageAlts') as string[];
    const imageSortOrders = formData.getAll('imageSortOrders') as string[];
    const imageIsPrimary = formData.getAll('imageIsPrimary') as string[];
    const imageIds = formData.getAll('imageIds') as string[]; // existing image IDs to keep

    // Delete all existing images and recreate
    await db
      .delete(imagesTable)
      .where(eq(imagesTable.productId, id));

    // Insert/update images
    for (let i = 0; i < imageUrls.length; i++) {
      if (imageUrls[i]) {
        await db.insert(imagesTable).values({
          id: nanoid(),
          productId: id,
          url: imageUrls[i],
          alt: imageAlts[i] || name,
          sortOrder: parseInt(imageSortOrders[i]) || i,
          isPrimary: imageIsPrimary[i] === 'true' || i === 0,
        });
      }
    }

    return NextResponse.json({ id, slug });
  } catch (error) {
    console.error('Error updating product:', error);
    return NextResponse.json(
      { error: 'Failed to update product' },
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

    // Check if product exists
    const existingProduct = await db
      .select({ id: productsTable.id })
      .from(productsTable)
      .where(eq(productsTable.id, id))
      .limit(1);
    if (existingProduct.length === 0) {
      return NextResponse.json(
        { error: 'Product not found' },
        { status: 404 }
      );
    }

    // Delete product (cascades to stock and images via DB foreign keys)
    await db
      .delete(productsTable)
      .where(eq(productsTable.id, id));

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting product:', error);
    return NextResponse.json(
      { error: 'Failed to delete product' },
      { status: 500 }
    );
  }
}