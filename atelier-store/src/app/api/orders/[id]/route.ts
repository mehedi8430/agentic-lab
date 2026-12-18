import { NextResponse } from 'next/server';
import { db } from '@/db/db';
import { orders as ordersTable, orderItems as orderItemsTable } from '@/db/schema';
import { eq } from 'drizzle-orm';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    // Look up order by stripeSessionId since success page passes Stripe session ID
    const order = await db
      .select()
      .from(ordersTable)
      .where(eq(ordersTable.stripeSessionId, id))
      .limit(1);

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