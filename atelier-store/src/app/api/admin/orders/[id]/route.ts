import { NextResponse } from 'next/server';
import { db } from '@/db/db';
import {
  orders as ordersTable,
  orderItems as orderItemsTable,
  user as userTable,
  products as productsTable,
} from '@/db/schema';
import { eq, and } from 'drizzle-orm';
import { verifyAdminRole, createAdminErrorResponse } from '@/lib/admin-auth';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { user: sessionUser, isAdmin } = await verifyAdminRole(request);
    if (!isAdmin) {
      return createAdminErrorResponse(403, 'Admin access required');
    }

    const { id } = await params;

    const orderResult = await db
      .select({
        order: ordersTable,
        user: userTable,
      })
      .from(ordersTable)
      .leftJoin(userTable, eq(ordersTable.userId, userTable.id))
      .where(eq(ordersTable.id, id));

    if (orderResult.length === 0) {
      return NextResponse.json(
        { error: 'Order not found' },
        { status: 404 }
      );
    }

    const order = orderResult[0].order;
    const customer = orderResult[0].user;

    // Get order items
    const itemsResult = await db
      .select({
        item: orderItemsTable,
        product: productsTable,
      })
      .from(orderItemsTable)
      .leftJoin(productsTable, eq(orderItemsTable.productId, productsTable.id))
      .where(eq(orderItemsTable.orderId, id));

    const items = itemsResult.map(row => ({
      id: row.item.id,
      productId: row.item.productId,
      product: row.product ? {
        id: row.product.id,
        slug: row.product.slug,
        name: row.product.name,
      } : null,
      priceCents: row.item.priceCents,
      quantity: row.item.quantity,
      size: row.item.size,
      name: row.item.name,
      imageUrl: row.item.imageUrl,
    }));

    return NextResponse.json({
      order: {
        id: order.id,
        userId: order.userId,
        customer: customer ? {
          id: customer.id,
          name: customer.name,
          email: customer.email,
        } : null,
        status: order.status,
        paymentIntentId: order.paymentIntentId,
        stripeCustomerId: order.stripeCustomerId,
        stripeSessionId: order.stripeSessionId,
        totalCents: order.totalCents,
        currency: order.currency,
        shippingAddress: order.shippingAddress ? JSON.parse(order.shippingAddress) : null,
        billingAddress: order.billingAddress ? JSON.parse(order.billingAddress) : null,
        metadata: order.metadata ? JSON.parse(order.metadata) : null,
        paidAt: order.paidAt ? order.paidAt.toISOString() : null,
        failureMessage: order.failureMessage,
        createdAt: order.createdAt?.toISOString() || new Date().toISOString(),
        updatedAt: order.updatedAt?.toISOString() || new Date().toISOString(),
        items,
      },
    });
  } catch (error) {
    console.error('Error fetching order:', error);
    return NextResponse.json(
      { error: 'Failed to fetch order' },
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
    const body = await request.json();
    const { status } = body;

    // Valid statuses
    const validStatuses = ['pending', 'succeeded', 'failed', 'cancelled'];
    if (!status || !validStatuses.includes(status)) {
      return NextResponse.json(
        { error: 'Invalid status. Must be one of: pending, succeeded, failed, cancelled' },
        { status: 400 }
      );
    }

    // Check if order exists
    const existingOrder = await db
      .select({ id: ordersTable.id, status: ordersTable.status, paidAt: ordersTable.paidAt })
      .from(ordersTable)
      .where(eq(ordersTable.id, id))
      .limit(1);
    if (existingOrder.length === 0) {
      return NextResponse.json(
        { error: 'Order not found' },
        { status: 404 }
      );
    }

    // Validate status transition
    const currentStatus = existingOrder[0].status;
    const validTransitions: Record<string, string[]> = {
      pending: ['succeeded', 'failed', 'cancelled'],
      failed: ['cancelled'],
      // succeeded and cancelled are terminal states — no further transitions
    };

    // Idempotent same-status no-op: reject to avoid accidental re-processing
    if (currentStatus === status) {
      return NextResponse.json(
        { error: `Order is already in status '${status}'` },
        { status: 400 }
      );
    }

    if (validTransitions[currentStatus] && !validTransitions[currentStatus].includes(status)) {
      return NextResponse.json(
        { error: `Cannot transition from ${currentStatus} to ${status}` },
        { status: 400 }
      );
    }

    // Prevent marking an order as succeeded without payment confirmation
    if (status === 'succeeded' && currentStatus === 'pending') {
      // Only allow if the order has been paid via Stripe webhook
      // (webhook sets paidAt; manual admin override without paidAt is blocked)
      if (!existingOrder[0].paidAt) {
        return NextResponse.json(
          { error: 'Cannot mark order as succeeded without payment confirmation' },
          { status: 400 }
        );
      }
    }

    // Update order status
    const updateData: any = {
      status,
      updatedAt: new Date(),
    };

    if (status === 'succeeded' && !existingOrder[0].paidAt) {
      updateData.paidAt = new Date();
    }

    await db
      .update(ordersTable)
      .set(updateData)
      .where(eq(ordersTable.id, id));

    return NextResponse.json({ id, status });
  } catch (error) {
    console.error('Error updating order:', error);
    return NextResponse.json(
      { error: 'Failed to update order' },
      { status: 500 }
    );
  }
}