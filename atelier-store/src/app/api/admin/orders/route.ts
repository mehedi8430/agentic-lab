import { NextResponse } from 'next/server';
import { db } from '@/db/db';
import {
  orders as ordersTable,
  orderItems as orderItemsTable,
  user as userTable,
} from '@/db/schema';
import { eq, desc, asc, ilike, or, and, count, sql } from 'drizzle-orm';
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
    const status = searchParams.get('status') || '';
    const dateFrom = searchParams.get('dateFrom') || '';
    const dateTo = searchParams.get('dateTo') || '';
    const sortBy = searchParams.get('sortBy') || 'createdAt';
    const sortOrder = searchParams.get('sortOrder') || 'desc';

    const offset = (page - 1) * limit;

    // Build where conditions
    const conditions = [];
    if (search) {
      conditions.push(
        or(
          ilike(ordersTable.id, `%${search}%`),
          ilike(userTable.email, `%${search}%`),
          ilike(userTable.name, `%${search}%`)
        )
      );
    }
    if (status) {
      conditions.push(eq(ordersTable.status, status));
    }
    if (dateFrom) {
      conditions.push(sql`${ordersTable.createdAt} >= ${dateFrom}`);
    }
    if (dateTo) {
      conditions.push(sql`${ordersTable.createdAt} <= ${dateTo}`);
    }

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

    // Determine order by
    let orderByClause;
    switch (sortBy) {
      case 'total':
        orderByClause = sortOrder === 'asc' ? asc(ordersTable.totalCents) : desc(ordersTable.totalCents);
        break;
      case 'status':
        orderByClause = sortOrder === 'asc' ? asc(ordersTable.status) : desc(ordersTable.status);
        break;
      case 'customer':
        orderByClause = sortOrder === 'asc' ? asc(userTable.email) : desc(userTable.email);
        break;
      case 'createdAt':
      default:
        orderByClause = sortOrder === 'asc' ? asc(ordersTable.createdAt) : desc(ordersTable.createdAt);
        break;
    }

    // Get total count
    const countResult = await db
      .select({ count: ordersTable.id })
      .from(ordersTable)
      .leftJoin(userTable, eq(ordersTable.userId, userTable.id))
      .where(whereClause ? whereClause : undefined);
    const total = countResult.length;

    // Get orders with user info
    const result = await db
      .select({
        order: ordersTable,
        user: userTable,
      })
      .from(ordersTable)
      .leftJoin(userTable, eq(ordersTable.userId, userTable.id))
      .where(whereClause ? whereClause : undefined)
      .orderBy(orderByClause)
      .limit(limit)
      .offset(offset);

    // Get item counts for each order
    const orderIds = result.map(r => r.order.id);
    let itemCounts: Record<string, number> = {};
    if (orderIds.length > 0) {
      const itemCountResults = await db
        .select({
          orderId: orderItemsTable.orderId,
          count: count(orderItemsTable.id),
        })
        .from(orderItemsTable)
        .where(sql`${orderItemsTable.orderId} IN (${sql.join(orderIds.map(id => sql`${id}`), sql`, `)})`)
        .groupBy(orderItemsTable.orderId);
      itemCountResults.forEach(r => { itemCounts[r.orderId] = r.count; });
    }

    const orders = result.map(row => ({
      id: row.order.id,
      userId: row.order.userId,
      customer: row.user ? {
        id: row.user.id,
        name: row.user.name,
        email: row.user.email,
      } : null,
      status: row.order.status,
      paymentIntentId: row.order.paymentIntentId,
      stripeCustomerId: row.order.stripeCustomerId,
      stripeSessionId: row.order.stripeSessionId,
      totalCents: row.order.totalCents,
      currency: row.order.currency,
      shippingAddress: row.order.shippingAddress,
      billingAddress: row.order.billingAddress,
      metadata: row.order.metadata,
      paidAt: row.order.paidAt ? row.order.paidAt.toISOString() : null,
      failureMessage: row.order.failureMessage,
      createdAt: row.order.createdAt?.toISOString() || new Date().toISOString(),
      updatedAt: row.order.updatedAt?.toISOString() || new Date().toISOString(),
      itemCount: itemCounts[row.order.id] || 0,
    }));

    return NextResponse.json({
      orders,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error('Error fetching orders:', error);
    return NextResponse.json(
      { error: 'Failed to fetch orders' },
      { status: 500 }
    );
  }
}