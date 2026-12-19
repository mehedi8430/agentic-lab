import { NextResponse } from 'next/server';
import { db } from '@/db/db';
import { orders as ordersTable, orderItems as orderItemsTable } from '@/db/schema';
import { eq, and } from 'drizzle-orm';
import { auth } from '@/lib/auth';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    // Authenticate the user
    const session = await auth.api.getSession({ headers: request.headers });
    if (!session?.user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const { id } = await params;
    console.log('Fetching order by ID:', id, 'for user:', session.user.id);

    // First try to look up by UUID (order ID from account page) AND user ownership
    let order = await db
      .select()
      .from(ordersTable)
      .where(and(eq(ordersTable.id, id), eq(ordersTable.userId, session.user.id)))
      .limit(1);

    // If not found, try looking up by Stripe session ID (from checkout success page) AND user ownership
    if (order.length === 0) {
      console.log('Order not found by UUID, trying stripeSessionId');
      order = await db
        .select()
        .from(ordersTable)
        .where(and(eq(ordersTable.stripeSessionId, id), eq(ordersTable.userId, session.user.id)))
        .limit(1);
    }

    console.log('Order found:', order.length > 0 ? order[0].id : 'none');

    if (order.length === 0) {
      return NextResponse.json(
        { error: 'Order not found' },
        { status: 404 }
      );
    }

    const items = await db
      .select()
      .from(orderItemsTable)
      .where(eq(orderItemsTable.orderId, order[0].id));

    return NextResponse.json({
      order: {
        ...order[0],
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