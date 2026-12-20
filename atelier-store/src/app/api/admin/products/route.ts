import { NextResponse } from 'next/server';
import { db } from '@/db/db';
import {
  products as productsTable,
  categories as categoriesTable,
  stock as stockTable,
  images as imagesTable,
} from '@/db/schema';
import { eq, desc, asc, ilike, or, and } from 'drizzle-orm';
import { verifyAdminRole, createAdminErrorResponse } from '@/lib/admin-auth';

export async function GET(request: Request) {
  try {
    const { user, isAdmin } = await verifyAdminRole(request);
    if (!isAdmin) {
      return createAdminErrorResponse(403, 'Admin access required');
    }

    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');
    const search = searchParams.get('search') || '';
    const categoryId = searchParams.get('categoryId') || '';
    const isNew = searchParams.get('isNew');
    const onSale = searchParams.get('onSale');
    const stockStatus = searchParams.get('stockStatus'); // 'in', 'low', 'out'
    const sortBy = searchParams.get('sortBy') || 'addedAt';
    const sortOrder = searchParams.get('sortOrder') || 'desc';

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
    if (isNew === 'true') {
      conditions.push(eq(productsTable.isNew, true));
    }
    if (onSale === 'true') {
      conditions.push(
        and(
          // originalPriceCents is not null means on sale
        )
      );
    }
    // Note: stockStatus filter would require joining stock table, handle separately if needed

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

    // Determine order by
    let orderByClause;
    switch (sortBy) {
      case 'name':
        orderByClause = sortOrder === 'asc' ? asc(productsTable.name) : desc(productsTable.name);
        break;
      case 'price':
        orderByClause = sortOrder === 'asc' ? asc(productsTable.priceCents) : desc(productsTable.priceCents);
        break;
      case 'stock':
        // Can't easily sort by stock without subquery
        orderByClause = sortOrder === 'asc' ? asc(productsTable.addedAt) : desc(productsTable.addedAt);
        break;
      case 'addedAt':
      default:
        orderByClause = sortOrder === 'asc' ? asc(productsTable.addedAt) : desc(productsTable.addedAt);
        break;
    }

    // Get total count
    const countResult = await db
      .select({ count: productsTable.id })
      .from(productsTable)
      .where(whereClause ? whereClause : undefined);
    const total = countResult.length;

    // Get products with relations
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
      .leftJoin(imagesTable, and(eq(imagesTable.productId, productsTable.id), eq(imagesTable.isPrimary, true)))
      .where(whereClause ? whereClause : undefined)
      .orderBy(orderByClause)
      .limit(limit)
      .offset(offset);

    // Group images by product (we only fetch primary image for list)
    const products = result.map(row => ({
      id: row.product.id,
      slug: row.product.slug,
      name: row.product.name,
      categoryId: row.product.categoryId,
      category: row.category ? {
        id: row.category.id,
        slug: row.category.slug,
        label: row.category.label,
      } : null,
      priceCents: row.product.priceCents,
      originalPriceCents: row.product.originalPriceCents,
      isNew: row.product.isNew,
      description: row.product.description,
      addedAt: row.product.addedAt, // date type returns YYYY-MM-DD string
      stockQuantity: row.stock?.quantity || 0,
      primaryImage: row.image ? {
        url: row.image.url,
        alt: row.image.alt,
      } : null,
      onSale: !!row.product.originalPriceCents,
    }));

    return NextResponse.json({
      products,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error('Error fetching products:', error);
    return NextResponse.json(
      { error: 'Failed to fetch products' },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    // console.log('Cookie header:', request.headers.get('cookie'));
    const { user, isAdmin } = await verifyAdminRole(request);
    console.log('Verify admin result:', JSON.stringify({ user, isAdmin }));
    if (!isAdmin) {
      return createAdminErrorResponse(403, 'Admin access required');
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

    // Check slug uniqueness
    const existingSlug = await db
      .select({ id: productsTable.id })
      .from(productsTable)
      .where(eq(productsTable.slug, slug))
      .limit(1);
    if (existingSlug.length > 0) {
      return NextResponse.json(
        { error: 'Slug already exists' },
        { status: 400 }
      );
    }

    // Create product
    const productId = crypto.randomUUID();
    console.log('Creating product with:', { originalPriceCents, originalPriceCentsType: typeof originalPriceCents });
    await db.insert(productsTable).values({
      id: productId,
      slug,
      name,
      categoryId,
      priceCents,
      originalPriceCents: originalPriceCents,
      isNew,
      description,
      addedAt,
    });

    // Create stock record
    await db.insert(stockTable).values({
      id: crypto.randomUUID(),
      productId,
      quantity: stockQuantity,
    });

    // Handle image uploads
    const images = formData.getAll('images') as File[];
    if (images && images.length > 0) {
      // For now, we'll store image URLs directly (in real app, upload to storage)
      // The images should be uploaded first via /api/admin/upload
      // Here we expect image URLs in a separate field
      const imageUrls = formData.getAll('imageUrls') as string[];
      const imageAlts = formData.getAll('imageAlts') as string[];
      const imageSortOrders = formData.getAll('imageSortOrders') as string[];
      const imageIsPrimary = formData.getAll('imageIsPrimary') as string[];

      for (let i = 0; i < imageUrls.length; i++) {
        if (imageUrls[i]) {
          await db.insert(imagesTable).values({
            id: crypto.randomUUID(),
            productId,
            url: imageUrls[i],
            alt: imageAlts[i] || name,
            sortOrder: parseInt(imageSortOrders[i]) || i,
            isPrimary: imageIsPrimary[i] === 'true' || i === 0,
          });
        }
      }
    }

    return NextResponse.json({ id: productId, slug }, { status: 201 });
  } catch (error) {
    console.error('Error creating product:', error);
    return NextResponse.json(
      { error: 'Failed to create product' },
      { status: 500 }
    );
  }
}